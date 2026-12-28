import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConsultationRoomExperience } from "@/components/consultations/ConsultationRoomExperience";

function createMockTrack(kind: "video" | "audio") {
  return {
    kind,
    enabled: true,
    stop: vi.fn(),
    getSettings: () => ({ deviceId: `${kind}-device-1` }),
  } as unknown as MediaStreamTrack;
}

function createMockStream(tracks: MediaStreamTrack[]): MediaStream {
  return {
    getTracks: () => tracks,
    getVideoTracks: () => tracks.filter((t) => t.kind === "video"),
    getAudioTracks: () => tracks.filter((t) => t.kind === "audio"),
  } as unknown as MediaStream;
}

describe("ConsultationRoomExperience (Explicit Consent, Waiting Room & Live Call)", () => {
  let mockGetUserMedia: ReturnType<typeof vi.fn>;
  let mockEnumerateDevices: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockGetUserMedia = vi.fn();
    mockEnumerateDevices = vi.fn().mockResolvedValue([
      { deviceId: "video-device-1", kind: "videoinput", label: "Ön Kamera" },
      { deviceId: "audio-device-1", kind: "audioinput", label: "Dahili Mikrofon" },
    ]);

    Object.defineProperty(globalThis, "MediaStream", {
      writable: true,
      value: class MockMediaStream {
        private tracks: MediaStreamTrack[];
        constructor(tracks: MediaStreamTrack[] = []) {
          this.tracks = tracks;
        }
        getTracks() {
          return this.tracks;
        }
        getVideoTracks() {
          return this.tracks.filter((t) => t.kind === "video");
        }
        getAudioTracks() {
          return this.tracks.filter((t) => t.kind === "audio");
        }
      },
    });

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: mockGetUserMedia,
        enumerateDevices: mockEnumerateDevices,
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("never activates camera or microphone automatically and renders explicit consent prompt", () => {
    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Rutin kontrol"
        consultationType="video"
        consultationStatus="pending_integration"
      />,
    );

    expect(mockGetUserMedia).not.toHaveBeenCalled();
    expect(
      screen.getByText("Doktorunuzla görüntülü görüşmeye hazırlanıyorsunuz."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Kameranızı açmak ister misiniz?"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Kamerayı Aç" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Kamera Olmadan Devam Et" }),
    ).toBeInTheDocument();
  });

  it("requests camera ONLY when user clicks Kamerayı Aç and shows self-preview", async () => {
    const videoTrack = createMockTrack("video");
    mockGetUserMedia.mockResolvedValueOnce(createMockStream([videoTrack]));

    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Rutin kontrol"
        consultationType="video"
        consultationStatus="preparing"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Kamerayı Aç" }));

    await waitFor(() => {
      expect(mockGetUserMedia).toHaveBeenCalledWith({
        video: true,
        audio: false,
      });
    });

    expect(screen.getByText("Kamera Hazır")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Görüşme öncesi kamera önizlemesi"),
    ).toBeInTheDocument();
  });

  it("handles camera permission denial calmly and offers audio-only continuation", async () => {
    const deniedError = new DOMException("Permission denied", "NotAllowedError");
    mockGetUserMedia.mockRejectedValueOnce(deniedError);

    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Rutin kontrol"
        consultationType="video"
        consultationStatus="preparing"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Kamerayı Aç" }));

    await waitFor(() => {
      expect(screen.getByText(/Kamera izni verilmedi/i)).toBeInTheDocument();
    });

    expect(
      screen.getByRole("button", { name: "Sesli Görüşme Olarak Devam Et" }),
    ).toBeInTheDocument();
  });

  it("allows continuing without camera and requests microphone separately", async () => {
    const audioTrack = createMockTrack("audio");
    mockGetUserMedia.mockResolvedValueOnce(createMockStream([audioTrack]));

    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Rutin kontrol"
        consultationType="video"
        consultationStatus="accepted"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Kamera Olmadan Devam Et" }),
    );
    expect(mockGetUserMedia).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Kamera olmadan devam etmeyi seçtiniz/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Mikrofonu Aç ve Test Et" }),
    );
    await waitFor(() => {
      expect(mockGetUserMedia).toHaveBeenCalledWith({
        audio: true,
        video: false,
      });
    });

    expect(screen.getByText("Mikrofon Açık")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mikrofonu Kapat" }));
    expect(audioTrack.enabled).toBe(false);
  });

  it("keeps Görüşmeye Katıl disabled in Waiting Room when doctor has not started the call", () => {
    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Tahlil kontrolü"
        consultationType="video"
        consultationStatus="preparing"
        assignedDoctorName="Uzm. Dr. Ayşe Demir"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Bekleme Odasına Geç" }));

    expect(
      screen.getByText("Doktorunuz görüşmeye hazırlanıyor."),
    ).toBeInTheDocument();
    expect(screen.getByText("Uzm. Dr. Ayşe Demir")).toBeInTheDocument();

    const joinBtn = screen.getByRole("button", { name: "Görüşmeye Katıl" });
    expect(joinBtn).toBeDisabled();
  });

  it("enables joining when status is live and stops all media tracks on Görüşmeyi Sonlandır", async () => {
    const videoTrack = createMockTrack("video");
    const audioTrack = createMockTrack("audio");
    mockGetUserMedia
      .mockResolvedValueOnce(createMockStream([videoTrack]))
      .mockResolvedValueOnce(createMockStream([audioTrack]));

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        schemaReady: true,
        roomCode: "a".repeat(48),
        joinToken: "b".repeat(64),
        expiresAt: new Date(Date.now() + 900_000).toISOString(),
        roomStatus: "live",
        canJoinLive: true,
        recordingEnabled: false,
        iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }],
        hasSignalingProvider: false,
      }),
    } as Response);

    render(
      <ConsultationRoomExperience
        consultationId="11111111-1111-4111-8111-111111111111"
        subject="Rutin kontrol"
        consultationType="video"
        consultationStatus="live"
        assignedDoctorName="Uzm. Dr. Mehmet Kaya"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Kamerayı Aç" }));
    await waitFor(() => expect(screen.getByText("Kamera Hazır")).toBeInTheDocument());

    fireEvent.click(
      screen.getByRole("button", { name: "Mikrofonu Aç ve Test Et" }),
    );
    await waitFor(() => expect(screen.getByText("Mikrofon Açık")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Bekleme Odasına Geç" }));

    const joinBtn = screen.getByRole("button", { name: "Görüşmeye Katıl" });
    expect(joinBtn).toBeEnabled();
    fireEvent.click(joinBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/consultations/11111111-1111-4111-8111-111111111111/join-token",
        expect.objectContaining({ method: "POST" }),
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Kayıt Yapılmıyor")).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Görüşmeyi Sonlandır" }),
    );

    expect(videoTrack.stop).toHaveBeenCalled();
    expect(audioTrack.stop).toHaveBeenCalled();
    expect(
      screen.getByText("Görüşmeniz Güvenle Sonlandırıldı"),
    ).toBeInTheDocument();
  });
});
