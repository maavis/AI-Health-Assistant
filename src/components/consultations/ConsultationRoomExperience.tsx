"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { useMediaDevices } from "@/hooks/useMediaDevices";
import { cn } from "@/lib/cn";
import {
  WebRTCConsultationClient,
  type WebRtcConnectionState,
} from "@/lib/consultations/webrtcClient";
import type { ConsultationStatus, ConsultationType } from "@/types/database";

export interface ConsultationRoomExperienceProps {
  readonly consultationId: string | null;
  readonly subject: string;
  readonly consultationType: ConsultationType;
  readonly consultationStatus: ConsultationStatus;
  readonly assignedDoctorName?: string;
  readonly assignedDoctorSpecialty?: string;
  readonly scheduledStartAt?: string | null;
  readonly isPreviewMode?: boolean;
}

type RoomStage = "pre_call" | "waiting_room" | "live_call" | "ended";

interface JoinTokenResponse {
  readonly schemaReady?: boolean;
  readonly roomCode?: string;
  readonly joinToken?: string;
  readonly expiresAt?: string;
  readonly roomStatus?: string;
  readonly canJoinLive?: boolean;
  readonly recordingEnabled?: boolean;
  readonly iceServers?: readonly RTCIceServer[];
  readonly hasSignalingProvider?: boolean;
  readonly error?: string;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getEstimatedMinutes(scheduledStartAt?: string | null): number | null {
  if (!scheduledStartAt) return null;
  const targetMs = Date.parse(scheduledStartAt);
  if (Number.isNaN(targetMs)) return null;
  const diffMins = Math.ceil((targetMs - Date.now()) / 60000);
  if (diffMins <= 0) return 0;
  return diffMins;
}

function getConnectionLabel(state: WebRtcConnectionState): {
  readonly label: string;
  readonly variant: "active" | "planned" | "neutral";
} {
  switch (state) {
    case "connected":
      return { label: "Bağlı (Şifreli WebRTC)", variant: "active" };
    case "connecting":
      return { label: "Bağlanıyor...", variant: "planned" };
    case "reconnecting":
      return { label: "Yeniden Bağlanıyor...", variant: "planned" };
    case "signaling_not_configured":
      return { label: "Sinyal Sunucusu Bekleniyor", variant: "planned" };
    case "failed":
    case "disconnected":
      return { label: "Bağlantı Kesildi", variant: "neutral" };
    case "ended":
      return { label: "Sonlandırıldı", variant: "neutral" };
    default:
      return { label: "Hazır", variant: "neutral" };
  }
}

function getWaitingStatusCopy(
  status: ConsultationStatus,
  estimatedMinutes: number | null,
): {
  readonly headline: string;
  readonly description: string;
  readonly badgeText: string;
  readonly badgeVariant: "active" | "planned" | "neutral";
} {
  switch (status) {
    case "live":
      return {
        headline: "Doktorunuz görüşmeyi başlattı. Şimdi katılabilirsiniz.",
        description:
          "Kamera ve mikrofon tercihlerinizi kontrol ettikten sonra aşağıdaki büyük butona tıklayarak görüşmeye katılabilirsiniz.",
        badgeText: "Doktor Hazır — Katılabilirsiniz",
        badgeVariant: "active",
      };
    case "preparing":
      return {
        headline: "Doktorunuz görüşmeye hazırlanıyor.",
        description:
          estimatedMinutes !== null && estimatedMinutes > 0
            ? `Görüşmenizin başlamasına yaklaşık ${estimatedMinutes} dakika kaldı. Doktorunuz odayı açtığında katılım butonu aktifleşecektir.`
            : "Doktorunuz odayı açtığında katılım butonu kendiliğinden aktifleşecektir.",
        badgeText: "Doktor Hazırlanıyor",
        badgeVariant: "planned",
      };
    case "accepted":
      return {
        headline: "Doktorunuz görüşme talebinizi kabul etti.",
        description:
          estimatedMinutes !== null && estimatedMinutes > 0
            ? `Görüşmenizin başlamasına yaklaşık ${estimatedMinutes} dakika kaldı. Görüşme saati geldiğinde bildirim alacaksınız.`
            : "Doktorunuz görüşmeyi başlattığında bildirim alacak ve buradan katılabileceksiniz.",
        badgeText: "Talep Kabul Edildi",
        badgeVariant: "active",
      };
    case "completed":
      return {
        headline: "Bu görüşme tamamlandı.",
        description: "Yeni bir görüşme talebi oluşturmak için görüşmeler sayfasına dönebilirsiniz.",
        badgeText: "Tamamlandı",
        badgeVariant: "neutral",
      };
    case "cancelled":
      return {
        headline: "Bu görüşme talebi iptal edildi.",
        description: "İptal edilmiş bir görüşme odasına katılım yapılamaz.",
        badgeText: "İptal Edildi",
        badgeVariant: "neutral",
      };
    default:
      return {
        headline: "Doktor onayı ve canlı tele-tıp bağlantısı bekleniyor.",
        description:
          "Şu anda canlı bir doktor oturumu başlamamıştır. Doktorunuz görüşmeyi başlatmadan katılım açılmaz; bu sırada kamera ve mikrofonunuzu rahatça test edebilirsiniz.",
        badgeText: "Doktor Onayı Bekleniyor",
        badgeVariant: "planned",
      };
  }
}

export function ConsultationRoomExperience({
  consultationId,
  subject,
  consultationType,
  consultationStatus,
  assignedDoctorName,
  assignedDoctorSpecialty,
  scheduledStartAt,
  isPreviewMode = false,
}: ConsultationRoomExperienceProps) {
  const isVideoConsultation =
    consultationType === "video" || consultationType === "video_audio";

  const [stage, setStage] = useState<RoomStage>("pre_call");
  const [cameraChoice, setCameraChoice] = useState<
    "undecided" | "enabled" | "without_camera"
  >(isVideoConsultation ? "undecided" : "without_camera");

  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [connectionState, setConnectionState] =
    useState<WebRtcConnectionState>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [activeRoomNotice, setActiveRoomNotice] = useState<string | null>(null);

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const liveLocalVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const webrtcRef = useRef<WebRTCConsultationClient | null>(null);

  const media = useMediaDevices();
  const { stopAllMedia } = media;

  // Bind local camera stream to whichever video element is mounted
  useEffect(() => {
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = media.isCameraOn
        ? media.videoStream
        : null;
    }
    if (liveLocalVideoRef.current) {
      liveLocalVideoRef.current.srcObject = media.isCameraOn
        ? media.videoStream
        : null;
    }
  }, [media.videoStream, media.isCameraOn, stage]);

  // Call duration timer while in live_call stage
  useEffect(() => {
    if (stage !== "live_call") {
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  // Clean up WebRTC + media streams on unmount
  useEffect(() => {
    return () => {
      webrtcRef.current?.dispose();
      webrtcRef.current = null;
      stopAllMedia();
    };
  }, [stopAllMedia]);

  const estimatedMinutes = useMemo(
    () => getEstimatedMinutes(scheduledStartAt),
    [scheduledStartAt],
  );
  const waitingCopy = useMemo(
    () => getWaitingStatusCopy(consultationStatus, estimatedMinutes),
    [consultationStatus, estimatedMinutes],
  );
  const canJoinLive =
    !isPreviewMode && consultationStatus === "live" && Boolean(consultationId);

  const doctorDisplayName = assignedDoctorName?.trim()
    ? assignedDoctorName.trim()
    : "Henüz Doktor Atanmadı (Tele-tıp Entegrasyonu Bekleniyor)";

  const consultationTypeLabel =
    consultationType === "audio"
      ? "Sesli Görüşme"
      : consultationType === "video"
        ? "Görüntülü Görüşme"
        : "Görüntülü / Sesli Görüşme";

  const handleEnableCamera = async () => {
    const ok = await media.requestCamera();
    if (ok) {
      setCameraChoice("enabled");
    }
  };

  const handleContinueWithoutCamera = () => {
    media.stopCameraOnly();
    setCameraChoice("without_camera");
  };

  const handleJoinLiveCall = async () => {
    if (!canJoinLive || !consultationId) return;
    setJoinError(null);
    setActiveRoomNotice(null);
    setIsJoining(true);

    try {
      const response = await fetch(
        `/api/consultations/${consultationId}/join-token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
      );

      const data = (await response.json()) as JoinTokenResponse;
      if (!response.ok) {
        setJoinError(
          data.error ?? "Görüşme odasına katılım izni doğrulanamadı.",
        );
        setIsJoining(false);
        return;
      }

      if (data.schemaReady === false || !data.canJoinLive) {
        setJoinError(
          data.error ??
            "Doktorunuz görüşmeyi henüz başlatmadı. Lütfen bekleme odasında bekleyin.",
        );
        setIsJoining(false);
        return;
      }

      const client = new WebRTCConsultationClient({
        iceServers: data.iceServers ?? [],
        hasSignalingProvider: Boolean(data.hasSignalingProvider),
        onStateChange: (nextState) => setConnectionState(nextState),
        onRemoteStream: (remoteStream) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
          }
        },
      });

      webrtcRef.current = client;
      client.start(media.combinedStream);

      if (!data.hasSignalingProvider) {
        setActiveRoomNotice(
          "Kısa süreli güvenli oda bağlantınız doğrulandı (kayıt kapalı). İki taraflı canlı doktor görüntüsü ve sesi için harici WebRTC sinyal/TURN sunucusu (LiveKit, Daily veya Twilio) yapılandırması gereklidir.",
        );
      }

      setElapsedSeconds(0);
      setStage("live_call");
    } catch {
      setJoinError(
        "Görüşme bağlantısı kurulurken bir ağ hatası oluştu. Lütfen tekrar deneyin.",
      );
    } finally {
      setIsJoining(false);
    }
  };

  const handleEndCall = () => {
    webrtcRef.current?.dispose();
    webrtcRef.current = null;
    media.stopAllMedia();
    setShowDeviceSettings(false);
    setElapsedSeconds(0);
    setStage("ended");
  };

  // =========================================================================
  // STAGE 4: POST-CALL SUMMARY
  // =========================================================================
  if (stage === "ended") {
    return (
      <Card className="space-y-5 bg-[#fffdf9] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="active">Görüşme Sonlandırıldı</Badge>
          <Badge variant="neutral">Kamera ve Mikrofon Kapatıldı</Badge>
        </div>
        <h2 className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl">
          Görüşmeniz Güvenle Sonlandırıldı
        </h2>
        <p className="text-base leading-relaxed text-[#403d35]">
          Kamera ve mikrofon erişiminiz tamamen durduruldu. Görüşmeniz
          varsayılan gizlilik kuralları gereği kaydedilmemiştir.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/consultations"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#46613e] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#385031]"
          >
            Doktor Görüşmelerime Dön
          </Link>
          <Link
            href="/reports/new"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-6 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
          >
            Yeni Sağlık Raporu Hazırla
          </Link>
        </div>
      </Card>
    );
  }

  // =========================================================================
  // STAGE 3: LIVE CALL SCREEN
  // =========================================================================
  if (stage === "live_call") {
    const connBadge = getConnectionLabel(connectionState);

    return (
      <div className="space-y-5">
        <Card className="space-y-5 border-[#a3b49a] bg-[#2e352b] p-5 text-[#f7f3ea] sm:p-6">
          {/* Top Call Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#495544] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#d4e0ce]">
                {consultationTypeLabel}
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#f7f3ea]">
                {doctorDisplayName}
              </h2>
              {assignedDoctorSpecialty ? (
                <p className="text-sm text-[#dce5d7]">
                  {assignedDoctorSpecialty}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-label="Görüşme süresi"
                className="rounded-xl bg-[#3f4a3b] px-3.5 py-2 font-mono text-base font-bold text-[#f7f3ea]"
              >
                {formatDuration(elapsedSeconds)}
              </span>
              <Badge variant={connBadge.variant}>{connBadge.label}</Badge>
              <span className="rounded-xl border border-[#46613e] bg-[#3f4a3b] px-3 py-1.5 text-xs font-semibold text-[#edf2ea]">
                Kayıt Yapılmıyor
              </span>
            </div>
          </div>

          {activeRoomNotice ? (
            <div className="rounded-2xl border border-[#8da184] bg-[#3b4637] p-4 text-sm leading-relaxed text-[#f7f3ea]">
              {activeRoomNotice}
            </div>
          ) : null}

          {/* Video / Audio Stage */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Remote Doctor Area */}
            <div className="relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#4f5d49] bg-[#242a22] p-6 text-center lg:col-span-8">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={cn(
                  "h-full w-full rounded-2xl object-cover",
                  connectionState !== "connected" && "hidden",
                )}
              />
              {connectionState !== "connected" ? (
                <div className="max-w-md space-y-3">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#3f4a3b] text-2xl font-semibold text-[#f7f3ea]">
                    Dr
                  </div>
                  <p className="font-heading text-xl font-semibold text-[#f7f3ea]">
                    {doctorDisplayName}
                  </p>
                  <p className="text-sm leading-relaxed text-[#dce5d7]">
                    {connectionState === "reconnecting"
                      ? "Bağlantı yeniden kuruluyor. Lütfen bekleyin..."
                      : connectionState === "signaling_not_configured"
                        ? "Oda güvenlik token'ınız hazır. Gerçek iki taraflı doktor bağlantısı için harici sinyal/TURN servisi entegre edilmelidir."
                        : "Doktorunuzun ses/görüntü akışı bekleniyor..."}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Local Self Preview */}
            <div className="flex min-h-[220px] flex-col justify-between overflow-hidden rounded-3xl border border-[#4f5d49] bg-[#384234] p-4 lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#f7f3ea]">
                  Sizin Görüntünüz
                </span>
                <span className="rounded-lg bg-[#242a22] px-2.5 py-1 text-xs font-semibold text-[#dce5d7]">
                  {media.isCameraOn ? "Kamera Açık" : "Kamera Kapalı"}
                </span>
              </div>

              <div className="my-3 flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#242a22]">
                {media.isCameraOn && media.videoStream ? (
                  <video
                    ref={liveLocalVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center text-sm text-[#dce5d7]">
                    Kameranız kapalı. Görüşmeye sesli olarak devam
                    ediyorsunuz.
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-[#dce5d7]">
                <span>
                  Mikrofon: {media.isMicOn ? "Açık" : "Sessizde"}
                </span>
                <span>Şifreli Akış</span>
              </div>
            </div>
          </div>

          {/* Large Accessible Call Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#495544] pt-4">
            <button
              type="button"
              onClick={() => void media.toggleMicrophone()}
              className={cn(
                "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7f3ea]",
                media.isMicOn
                  ? "bg-[#edf2ea] text-[#2e2b25] hover:bg-[#dfe8da]"
                  : "bg-[#c96a5d] text-white hover:bg-[#b55a4e]",
              )}
            >
              {media.isMicOn ? "Mikrofonu Kapat" : "Mikrofonu Aç"}
            </button>

            {isVideoConsultation ? (
              <button
                type="button"
                onClick={() => void media.toggleCamera()}
                className={cn(
                  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7f3ea]",
                  media.isCameraOn
                    ? "bg-[#edf2ea] text-[#2e2b25] hover:bg-[#dfe8da]"
                    : "bg-[#46613e] text-white hover:bg-[#56684f]",
                )}
              >
                {media.isCameraOn ? "Kamerayı Kapat" : "Kamerayı Aç"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setShowDeviceSettings((prev) => !prev)}
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#8da184] bg-[#3b4637] px-5 py-3 text-base font-semibold text-[#f7f3ea] hover:bg-[#495644]"
            >
              Cihaz Seçimi
            </button>

            {connectionState === "disconnected" ||
            connectionState === "failed" ? (
              <button
                type="button"
                onClick={() => webrtcRef.current?.triggerManualReconnect()}
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[#a3b49a] px-5 py-3 text-base font-bold text-[#2e2b25] hover:bg-[#b5c4ad]"
              >
                Yeniden Bağlan
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleEndCall}
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[#a62b23] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#8c231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7f3ea]"
            >
              Görüşmeyi Sonlandır
            </button>
          </div>

          {showDeviceSettings ? (
            <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#f7f3ea] p-4 text-[#2e2b25] sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="live-mic-select"
                  className="block text-sm font-bold text-[#2e2b25]"
                >
                  Mikrofon Cihazı
                </label>
                <Select
                  id="live-mic-select"
                  value={media.selectedAudioDeviceId}
                  onChange={(e) => void media.switchAudioDevice(e.target.value)}
                >
                  {media.audioDevices.length === 0 ? (
                    <option value="">Varsayılan Mikrofon</option>
                  ) : (
                    media.audioDevices.map((dev) => (
                      <option key={dev.deviceId} value={dev.deviceId}>
                        {dev.label}
                      </option>
                    ))
                  )}
                </Select>
              </div>
              {isVideoConsultation ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="live-cam-select"
                    className="block text-sm font-bold text-[#2e2b25]"
                  >
                    Kamera Cihazı
                  </label>
                  <Select
                    id="live-cam-select"
                    value={media.selectedVideoDeviceId}
                    onChange={(e) =>
                      void media.switchVideoDevice(e.target.value)
                    }
                  >
                    {media.videoDevices.length === 0 ? (
                      <option value="">Varsayılan Kamera</option>
                    ) : (
                      media.videoDevices.map((dev) => (
                        <option key={dev.deviceId} value={dev.deviceId}>
                          {dev.label}
                        </option>
                      ))
                    )}
                  </Select>
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: WAITING ROOM (BEKLEME ODASI)
  // =========================================================================
  if (stage === "waiting_room") {
    return (
      <div className="space-y-6">
        <Card className="space-y-6 border-[#d6cbb7] bg-[#fffdf9] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={waitingCopy.badgeVariant}>
                {waitingCopy.badgeText}
              </Badge>
              <Badge variant="neutral">{consultationTypeLabel}</Badge>
              <Badge variant="neutral">Görüşme Kaydedilmez</Badge>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStage("pre_call")}
            >
              Cihaz Ayarlarına Dön
            </Button>
          </div>

          <div className="space-y-2 rounded-3xl border border-[#d6cbb7] bg-[#edf2ea] p-5 sm:p-6">
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl">
              {waitingCopy.headline}
            </h2>
            <p className="text-base leading-relaxed text-[#403d35]">
              {waitingCopy.description}
            </p>
          </div>

          {joinError ? (
            <Alert variant="error" title="Görüşmeye katılınamadı">
              {joinError}
            </Alert>
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Waiting Room Summary Info */}
            <div className="space-y-4 rounded-2xl border border-[#e5dccb] bg-[#f7f3ea] p-5 lg:col-span-6">
              <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                Görüşme Bilgileri
              </h3>
              <dl className="space-y-3 text-base text-[#403d35]">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#645e53]">
                    Doktor
                  </dt>
                  <dd className="font-semibold text-[#2e2b25]">
                    {doctorDisplayName}
                  </dd>
                  {assignedDoctorSpecialty ? (
                    <dd className="text-sm text-[#5c5549]">
                      {assignedDoctorSpecialty}
                    </dd>
                  ) : null}
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#645e53]">
                    Görüşme Konusu
                  </dt>
                  <dd className="font-medium text-[#2e2b25]">{subject}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#645e53]">
                    Görüşme Türü
                  </dt>
                  <dd className="font-medium text-[#2e2b25]">
                    {consultationTypeLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#645e53]">
                    Tahmini Bekleme Süresi
                  </dt>
                  <dd className="font-medium text-[#2e2b25]">
                    {consultationStatus === "live"
                      ? "Doktorunuz şu an hazır"
                      : estimatedMinutes !== null && estimatedMinutes > 0
                        ? `Yaklaşık ${estimatedMinutes} dakika`
                        : "Doktorunuz görüşme saatini onayladığında görünecektir"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Camera & Mic Status Preview */}
            <div className="space-y-4 rounded-2xl border border-[#e5dccb] bg-[#faf7f2] p-5 lg:col-span-6">
              <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                Kamera ve Mikrofon Durumunuz
              </h3>

              <div className="flex min-h-[170px] items-center justify-center overflow-hidden rounded-2xl border border-[#dcd2c0] bg-[#ede5d8]">
                {media.isCameraOn && media.videoStream ? (
                  <video
                    ref={previewVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center text-base font-medium text-[#403d35]">
                    {isVideoConsultation
                      ? "Kameranız şu an kapalı. İsterseniz kamera olmadan sesli katılabilirsiniz."
                      : "Sesli görüşme modu seçili (kamera kapalı)."}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                {isVideoConsultation ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void media.toggleCamera()}
                  >
                    {media.isCameraOn ? "Kamerayı Kapat" : "Kamerayı Aç"}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void media.toggleMicrophone()}
                >
                  {media.isMicOn ? "Mikrofonu Kapat" : "Mikrofonu Aç"}
                </Button>
              </div>
            </div>
          </div>

          {/* Join Button (strictly disabled until doctor genuinely starts call) */}
          <div className="space-y-3 border-t border-[#e5dccb] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                disabled={!canJoinLive}
                isLoading={isJoining}
                loadingText="Güvenli oda bağlantısı kuruluyor..."
                onClick={() => void handleJoinLiveCall()}
                className="min-h-[56px] px-8 text-lg"
                aria-describedby="join-room-status-hint"
              >
                Görüşmeye Katıl
              </Button>
              <Link
                href="/consultations"
                onClick={() => media.stopAllMedia()}
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
              >
                Bekleme Odasından Ayrıl
              </Link>
            </div>
            <p
              id="join-room-status-hint"
              className="text-sm font-medium text-[#5c5549]"
            >
              {canJoinLive
                ? "Doktorunuz görüşmeyi başlattı. Kısa süreli şifreli bağlantıyla hemen katılabilirsiniz."
                : "Doktorunuz görüşmeyi başlattığında “Görüşmeye Katıl” butonu otomatik olarak aktifleşecektir."}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // =========================================================================
  // STAGE 1: PRE-CALL EXPLICIT CAMERA & MICROPHONE CONSENT SCREEN
  // =========================================================================
  return (
    <div className="space-y-6">
      {isPreviewMode ? (
        <Alert
          variant="info"
          title="Cihaz ve Bekleme Odası Hazırlık Alanı"
        >
          Bu ekranda gerçek bir doktor bağlantısı açılmadan önce kameranızı ve
          mikrofonunuzu güvenle test edebilirsiniz. Hiçbir ses veya görüntü
          kaydedilmez ve dışarıya gönderilmez.
        </Alert>
      ) : null}

      <Card className="space-y-6 border-[#d6cbb7] bg-[#fffdf9] p-6 sm:p-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Görüşme Öncesi Hazırlık</Badge>
            <Badge variant="neutral">{consultationTypeLabel}</Badge>
            <Badge variant="neutral">Açık İzin Gerekli</Badge>
          </div>

          <h2 className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl">
            {isVideoConsultation
              ? "Doktorunuzla görüntülü görüşmeye hazırlanıyorsunuz."
              : "Doktorunuzla sesli görüşmeye hazırlanıyorsunuz."}
          </h2>
          <p className="text-base leading-relaxed text-[#403d35]">
            Hiçbir koşulda sizin açık onayınız olmadan kameranız veya
            mikrofonunuz açılmaz. Görüşmeye geçmeden önce cihazlarınızı
            aşağıdan rahatça kontrol edebilirsiniz.
          </p>
        </div>

        {/* Camera Consent Card (Video Consultations) */}
        {isVideoConsultation ? (
          <div className="space-y-4 rounded-3xl border-2 border-[#c8d4c1] bg-[#edf2ea] p-5 sm:p-6">
            <div className="space-y-1">
              <h3 className="font-heading text-xl font-semibold text-[#2e2b25] sm:text-2xl">
                Kameranızı açmak ister misiniz?
              </h3>
              <p className="text-base text-[#403d35]">
                Kendinizi önizlemede görmek için kamerayı açabilir veya kamera
                kullanmadan sesli olarak devam edebilirsiniz.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={() => void handleEnableCamera()}
                isLoading={media.cameraStatus === "requesting"}
                loadingText="Kamera izni isteniyor..."
                className="min-h-[52px] px-6 text-base"
              >
                {media.isCameraOn ? "Kamera Açık (Yenile)" : "Kamerayı Aç"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleContinueWithoutCamera}
                className="min-h-[52px] px-6 text-base"
              >
                Kamera Olmadan Devam Et
              </Button>
              {media.isCameraOn ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={media.stopCameraOnly}
                  className="min-h-[52px] text-[#9c2b23] hover:bg-[#fdf0ee]"
                >
                  Kamerayı Kapat
                </Button>
              ) : null}
            </div>

            {media.cameraError ? (
              <div
                role="alert"
                className="space-y-3 rounded-2xl border border-[#dfb4ae] bg-[#fdf1ef] p-4"
              >
                <p className="text-base font-semibold text-[#8a261f]">
                  {media.cameraError}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleContinueWithoutCamera}
                >
                  Sesli Görüşme Olarak Devam Et
                </Button>
              </div>
            ) : null}

            {/* Live Self Preview */}
            {media.isCameraOn && media.videoStream ? (
              <div className="space-y-3 rounded-2xl border border-[#b7c7ae] bg-[#fffdf9] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#2e2b25]">
                    Kamera Önizlemeniz (Yalnızca Siz Görüyorsunuz)
                  </span>
                  <Badge variant="active">Kamera Hazır</Badge>
                </div>
                <video
                  ref={previewVideoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label="Görüşme öncesi kamera önizlemesi"
                  className="max-h-[300px] w-full rounded-2xl bg-[#2e352b] object-cover"
                />
                {media.videoDevices.length > 1 ? (
                  <div className="space-y-1">
                    <label
                      htmlFor="precall-camera-select"
                      className="block text-sm font-semibold text-[#2e2b25]"
                    >
                      Kamera Seçimi
                    </label>
                    <Select
                      id="precall-camera-select"
                      value={media.selectedVideoDeviceId}
                      onChange={(e) =>
                        void media.switchVideoDevice(e.target.value)
                      }
                    >
                      {media.videoDevices.map((dev) => (
                        <option key={dev.deviceId} value={dev.deviceId}>
                          {dev.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}
              </div>
            ) : cameraChoice === "without_camera" ? (
              <div className="rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] p-4 text-base text-[#403d35]">
                Kamera olmadan devam etmeyi seçtiniz. Görüşmeniz yalnızca sesli
                olarak hazırlanacaktır; isterseniz sonradan kameranızı
                açabilirsiniz.
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Separate Microphone Consent & Audio Test Card */}
        <div className="space-y-4 rounded-3xl border border-[#d6cbb7] bg-[#f7f3ea] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                Mikrofon İzni ve Ses Testi
              </h3>
              <p className="text-base text-[#403d35]">
                Mikrofon izni kameradan ayrı olarak sorulur. Doktorunuzun sizi
                net duyabilmesi için sesinizi test edebilirsiniz.
              </p>
            </div>
            <Badge variant={media.isMicOn ? "active" : "neutral"}>
              {media.isMicOn
                ? "Mikrofon Açık"
                : media.micStatus === "granted"
                  ? "Mikrofon Sessizde"
                  : "Henüz Açılmadı"}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-3">
            {media.micStatus !== "granted" ? (
              <Button
                type="button"
                variant="secondary"
                isLoading={media.micStatus === "requesting"}
                loadingText="Mikrofon izni isteniyor..."
                onClick={() => void media.requestMicrophone()}
                className="min-h-[52px] px-6 text-base"
              >
                Mikrofonu Aç ve Test Et
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => void media.toggleMicrophone()}
                className="min-h-[52px] px-6 text-base"
              >
                {media.isMicOn ? "Mikrofonu Kapat" : "Mikrofonu Aç"}
              </Button>
            )}
          </div>

          {media.micError ? (
            <Alert variant="error" title="Mikrofon izni sorunu">
              {media.micError}
            </Alert>
          ) : null}

          {media.micStatus === "granted" ? (
            <div className="space-y-3 rounded-2xl border border-[#dcd2c0] bg-[#fffdf9] p-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm font-semibold text-[#2e2b25]">
                  <span>Mikrofon Ses Seviyesi (Konuşarak test edin)</span>
                  <span>{media.isMicOn ? `%${media.audioLevel}` : "Sessiz"}</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Mikrofon ses seviyesi"
                  aria-valuenow={media.isMicOn ? media.audioLevel : 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 w-full overflow-hidden rounded-full bg-[#ede5d8]"
                >
                  <div
                    className="h-full rounded-full bg-[#46613e] transition-all duration-100"
                    style={{ width: `${media.isMicOn ? media.audioLevel : 0}%` }}
                  />
                </div>
              </div>

              {media.audioDevices.length > 1 ? (
                <div className="space-y-1">
                  <label
                    htmlFor="precall-mic-select"
                    className="block text-sm font-semibold text-[#2e2b25]"
                  >
                    Mikrofon Seçimi
                  </label>
                  <Select
                    id="precall-mic-select"
                    value={media.selectedAudioDeviceId}
                    onChange={(e) =>
                      void media.switchAudioDevice(e.target.value)
                    }
                  >
                    {media.audioDevices.map((dev) => (
                      <option key={dev.deviceId} value={dev.deviceId}>
                        {dev.label}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Proceed to Waiting Room */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5dccb] pt-4">
          <p className="text-sm text-[#5c5549]">
            Görüşmeler varsayılan olarak kaydedilmez. İstediğiniz an
            görüşmeden ayrılabilirsiniz.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/consultations"
              onClick={() => media.stopAllMedia()}
              className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
            >
              Geri Dön
            </Link>
            <Button
              type="button"
              onClick={() => setStage("waiting_room")}
              className="min-h-[52px] px-7 text-base"
            >
              Bekleme Odasına Geç
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
