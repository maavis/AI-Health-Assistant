"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MediaPermissionStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unavailable"
  | "error";

export interface MediaDeviceOption {
  readonly deviceId: string;
  readonly label: string;
}

export interface UseMediaDevicesReturn {
  readonly cameraStatus: MediaPermissionStatus;
  readonly micStatus: MediaPermissionStatus;
  readonly cameraError: string | null;
  readonly micError: string | null;
  readonly isCameraOn: boolean;
  readonly isMicOn: boolean;
  readonly videoStream: MediaStream | null;
  readonly combinedStream: MediaStream | null;
  readonly videoDevices: readonly MediaDeviceOption[];
  readonly audioDevices: readonly MediaDeviceOption[];
  readonly selectedVideoDeviceId: string;
  readonly selectedAudioDeviceId: string;
  readonly audioLevel: number;
  readonly requestCamera: (deviceId?: string) => Promise<boolean>;
  readonly requestMicrophone: (deviceId?: string) => Promise<boolean>;
  readonly toggleCamera: () => Promise<void>;
  readonly toggleMicrophone: () => Promise<void>;
  readonly switchVideoDevice: (deviceId: string) => Promise<void>;
  readonly switchAudioDevice: (deviceId: string) => Promise<void>;
  readonly stopCameraOnly: () => void;
  readonly stopAllMedia: () => void;
}

function mapMediaErrorToTurkish(
  error: unknown,
  kind: "camera" | "microphone",
): { readonly status: MediaPermissionStatus; readonly message: string } {
  const label = kind === "camera" ? "Kamera" : "Mikrofon";
  const name =
    error && typeof error === "object" && "name" in error
      ? String((error as { name?: unknown }).name)
      : "";

  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return {
      status: "denied",
      message:
        kind === "camera"
          ? "Kamera izni verilmedi. Tarayıcı adres çubuğundan izni açabilir veya kamera olmadan sesli görüşmeye devam edebilirsiniz."
          : "Mikrofon izni verilmedi. Doktorunuzun sizi duyabilmesi için tarayıcı ayarlarından mikrofon izni verebilirsiniz.",
    };
  }

  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      status: "unavailable",
      message: `${label} cihazı bulunamadı. Cihazınızın bağlı olduğundan emin olun.`,
    };
  }

  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      status: "error",
      message: `${label} şu anda başka bir uygulama tarafından kullanılıyor olabilir.`,
    };
  }

  return {
    status: "error",
    message: `${label} başlatılamadı. Lütfen tekrar deneyin.`,
  };
}

/**
 * Explicit-consent media device hook.
 * NEVER requests camera or microphone automatically on mount.
 * Always stops all active tracks cleanly on unmount or when stopAllMedia() is called.
 */
export function useMediaDevices(): UseMediaDevicesReturn {
  const [cameraStatus, setCameraStatus] =
    useState<MediaPermissionStatus>("idle");
  const [micStatus, setMicStatus] = useState<MediaPermissionStatus>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [combinedStream, setCombinedStream] = useState<MediaStream | null>(
    null,
  );

  const [videoDevices, setVideoDevices] = useState<
    readonly MediaDeviceOption[]
  >([]);
  const [audioDevices, setAudioDevices] = useState<
    readonly MediaDeviceOption[]
  >([]);
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState("");
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);

  const videoTrackRef = useRef<MediaStreamTrack | null>(null);
  const audioTrackRef = useRef<MediaStreamTrack | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const meterTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAudioMeter = useCallback(() => {
    if (meterTimerRef.current) {
      clearInterval(meterTimerRef.current);
      meterTimerRef.current = null;
    }
    if (audioContextRef.current) {
      const ctx = audioContextRef.current;
      audioContextRef.current = null;
      void ctx.close().catch(() => {
        // Ignore close errors
      });
    }
    setAudioLevel(0);
  }, []);

  const syncStreams = useCallback(() => {
    const vTrack = videoTrackRef.current;
    const aTrack = audioTrackRef.current;

    if (typeof MediaStream === "undefined") {
      setVideoStream(null);
      setCombinedStream(null);
      return;
    }

    setVideoStream(vTrack ? new MediaStream([vTrack]) : null);

    const tracks: MediaStreamTrack[] = [];
    if (vTrack) tracks.push(vTrack);
    if (aTrack) tracks.push(aTrack);
    setCombinedStream(tracks.length > 0 ? new MediaStream(tracks) : null);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.enumerateDevices !== "function"
    ) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const vids: MediaDeviceOption[] = [];
      const auds: MediaDeviceOption[] = [];
      let vIdx = 1;
      let aIdx = 1;

      for (const dev of devices) {
        if (dev.kind === "videoinput") {
          vids.push({
            deviceId: dev.deviceId,
            label: dev.label || `Kamera ${vIdx}`,
          });
          vIdx += 1;
        } else if (dev.kind === "audioinput") {
          auds.push({
            deviceId: dev.deviceId,
            label: dev.label || `Mikrofon ${aIdx}`,
          });
          aIdx += 1;
        }
      }

      setVideoDevices(vids);
      setAudioDevices(auds);
    } catch {
      // Enumeration is optional; keep current state
    }
  }, []);

  const startAudioMeter = useCallback(
    (track: MediaStreamTrack) => {
      stopAudioMeter();
      if (typeof window === "undefined") return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx || typeof MediaStream === "undefined") return;

      try {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(new MediaStream([track]));
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        meterTimerRef.current = setInterval(() => {
          if (!audioTrackRef.current || !audioTrackRef.current.enabled) {
            setAudioLevel(0);
            return;
          }
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) {
            const centered = ((data[i] ?? 128) - 128) / 128;
            sum += centered * centered;
          }
          const rms = Math.sqrt(sum / data.length);
          setAudioLevel(Math.min(100, Math.round(rms * 280)));
        }, 140);
      } catch {
        // Audio metering is best-effort
      }
    },
    [stopAudioMeter],
  );

  const stopCameraOnly = useCallback(() => {
    if (videoTrackRef.current) {
      videoTrackRef.current.stop();
      videoTrackRef.current = null;
    }
    setIsCameraOn(false);
    syncStreams();
  }, [syncStreams]);

  const stopAllMedia = useCallback(() => {
    stopAudioMeter();
    if (videoTrackRef.current) {
      videoTrackRef.current.stop();
      videoTrackRef.current = null;
    }
    if (audioTrackRef.current) {
      audioTrackRef.current.stop();
      audioTrackRef.current = null;
    }
    setIsCameraOn(false);
    setIsMicOn(false);
    setVideoStream(null);
    setCombinedStream(null);
  }, [stopAudioMeter]);

  // Guaranteed cleanup on unmount so camera/mic never remain active
  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, [stopAllMedia]);

  const requestCamera = useCallback(
    async (deviceId?: string): Promise<boolean> => {
      setCameraError(null);
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setCameraStatus("unavailable");
        setCameraError(
          "Tarayıcınız kamera erişimini desteklemiyor. Kamera olmadan sesli görüşme yapabilirsiniz.",
        );
        return false;
      }

      setCameraStatus("requesting");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: deviceId ? { deviceId: { exact: deviceId } } : true,
          audio: false,
        });

        const newTrack = stream.getVideoTracks()[0];
        if (!newTrack) {
          setCameraStatus("unavailable");
          setCameraError("Kamera akışı alınamadı.");
          return false;
        }

        if (videoTrackRef.current) {
          videoTrackRef.current.stop();
        }
        videoTrackRef.current = newTrack;
        const settings =
          typeof newTrack.getSettings === "function"
            ? newTrack.getSettings()
            : {};
        if (settings.deviceId) {
          setSelectedVideoDeviceId(settings.deviceId);
        }

        setCameraStatus("granted");
        setIsCameraOn(true);
        syncStreams();
        await refreshDevices();
        return true;
      } catch (err) {
        const mapped = mapMediaErrorToTurkish(err, "camera");
        setCameraStatus(mapped.status);
        setCameraError(mapped.message);
        setIsCameraOn(false);
        return false;
      }
    },
    [refreshDevices, syncStreams],
  );

  const requestMicrophone = useCallback(
    async (deviceId?: string): Promise<boolean> => {
      setMicError(null);
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setMicStatus("unavailable");
        setMicError("Tarayıcınız mikrofon erişimini desteklemiyor.");
        return false;
      }

      setMicStatus("requesting");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId ? { deviceId: { exact: deviceId } } : true,
          video: false,
        });

        const newTrack = stream.getAudioTracks()[0];
        if (!newTrack) {
          setMicStatus("unavailable");
          setMicError("Mikrofon akışı alınamadı.");
          return false;
        }

        if (audioTrackRef.current) {
          audioTrackRef.current.stop();
        }
        audioTrackRef.current = newTrack;
        const settings =
          typeof newTrack.getSettings === "function"
            ? newTrack.getSettings()
            : {};
        if (settings.deviceId) {
          setSelectedAudioDeviceId(settings.deviceId);
        }

        setMicStatus("granted");
        setIsMicOn(true);
        syncStreams();
        startAudioMeter(newTrack);
        await refreshDevices();
        return true;
      } catch (err) {
        const mapped = mapMediaErrorToTurkish(err, "microphone");
        setMicStatus(mapped.status);
        setMicError(mapped.message);
        setIsMicOn(false);
        return false;
      }
    },
    [refreshDevices, startAudioMeter, syncStreams],
  );

  const toggleCamera = useCallback(async () => {
    if (videoTrackRef.current && isCameraOn) {
      stopCameraOnly();
      return;
    }
    await requestCamera(selectedVideoDeviceId || undefined);
  }, [isCameraOn, requestCamera, selectedVideoDeviceId, stopCameraOnly]);

  const toggleMicrophone = useCallback(async () => {
    if (audioTrackRef.current) {
      const nextEnabled = !audioTrackRef.current.enabled;
      audioTrackRef.current.enabled = nextEnabled;
      setIsMicOn(nextEnabled);
      if (!nextEnabled) {
        setAudioLevel(0);
      }
      return;
    }
    await requestMicrophone(selectedAudioDeviceId || undefined);
  }, [requestMicrophone, selectedAudioDeviceId]);

  const switchVideoDevice = useCallback(
    async (deviceId: string) => {
      setSelectedVideoDeviceId(deviceId);
      if (isCameraOn) {
        await requestCamera(deviceId);
      }
    },
    [isCameraOn, requestCamera],
  );

  const switchAudioDevice = useCallback(
    async (deviceId: string) => {
      setSelectedAudioDeviceId(deviceId);
      if (micStatus === "granted") {
        await requestMicrophone(deviceId);
      }
    },
    [micStatus, requestMicrophone],
  );

  return {
    cameraStatus,
    micStatus,
    cameraError,
    micError,
    isCameraOn,
    isMicOn,
    videoStream,
    combinedStream,
    videoDevices,
    audioDevices,
    selectedVideoDeviceId,
    selectedAudioDeviceId,
    audioLevel,
    requestCamera,
    requestMicrophone,
    toggleCamera,
    toggleMicrophone,
    switchVideoDevice,
    switchAudioDevice,
    stopCameraOnly,
    stopAllMedia,
  };
}
