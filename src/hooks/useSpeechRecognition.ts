"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cleanTurkishTranscript } from "@/lib/nlp/cleanTurkishTranscript";

interface BrowserSpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionAlternative | undefined;
}

interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionResult | undefined;
}

interface BrowserSpeechRecognitionEvent {
  readonly resultIndex: number;
  readonly results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent {
  readonly error: string;
}

interface BrowserSpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type BrowserSpeechRecognitionConstructor =
  new () => BrowserSpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
}

export type SpeechRecognitionStatus =
  | "idle"
  | "requesting"
  | "listening"
  | "ready"
  | "error"
  | "unsupported";

export type SpeechPermissionState =
  | "unknown"
  | "granted"
  | "prompt"
  | "denied";

export interface UseSpeechRecognitionResult {
  readonly isSupported: boolean;
  readonly isListening: boolean;
  readonly status: SpeechRecognitionStatus;
  readonly permissionState: SpeechPermissionState;
  readonly interimTranscript: string;
  readonly cleanedTranscript: string;
  readonly errorMessage: string | null;
  readonly startListening: () => void;
  readonly stopListening: () => void;
  readonly clearTranscript: () => void;
  readonly dismissError: () => void;
}

const MAX_SESSION_DURATION_MS = 45_000;
const SILENCE_TIMEOUT_MS = 12_000;

function getSpeechRecognitionConstructor():
  | BrowserSpeechRecognitionConstructor
  | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function subscribeSupport(): () => void {
  return () => {};
}

function getClientSupportSnapshot(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

function getServerSupportSnapshot(): boolean {
  return false;
}

function mapSpeechErrorToTurkish(errorCode: string): {
  readonly message: string;
  readonly denied: boolean;
} {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return {
        message:
          "Mikrofon izni verilmedi. Tarayıcı adres çubuğundan mikrofon iznini açabilir veya şikâyetinizi doğrudan yazabilirsiniz.",
        denied: true,
      };
    case "no-speech":
      return {
        message:
          "Ses algılanamadı. Mikrofonunuzun açık olduğundan emin olup tekrar deneyebilir veya yazılı girişi kullanabilirsiniz.",
        denied: false,
      };
    case "audio-capture":
      return {
        message:
          "Kullanılabilir bir mikrofon bulunamadı. Cihaz ayarlarınızı kontrol edin veya şikâyetinizi yazarak iletin.",
        denied: false,
      };
    case "network":
      return {
        message:
          "Tarayıcının ses tanıma servisine geçici olarak ulaşılamadı. Lütfen tekrar deneyin veya yazılı girişi kullanın.",
        denied: false,
      };
    case "aborted":
      return {
        message: "Sesli dinleme durduruldu.",
        denied: false,
      };
    default:
      return {
        message:
          "Sesli giriş sırasında beklenmeyen bir sorun oluştu. Şikâyetinizi metin kutusundan yazarak iletmeye devam edebilirsiniz.",
        denied: false,
      };
  }
}

/**
 * SSR-safe Web Speech API hook configured for Turkish (tr-TR) voice complaint input.
 * - Starts ONLY on explicit user action (never auto-starts on mount)
 * - Cleans transcripts locally with zero-dependency Turkish NLP
 * - Never sends raw audio to any backend or logs health transcripts
 * - Guarantees microphone and timer cleanup on stop or unmount
 */
export interface UseSpeechRecognitionOptions {
  readonly onFinalTranscript?: (cleanedText: string) => void;
}

export function useSpeechRecognition(
  lang: string = "tr-TR",
  options?: UseSpeechRecognitionOptions,
): UseSpeechRecognitionResult {
  const isSupported = useSyncExternalStore(
    subscribeSupport,
    getClientSupportSnapshot,
    getServerSupportSnapshot,
  );

  const [status, setStatus] = useState<SpeechRecognitionStatus>("idle");
  const [permissionState, setPermissionState] =
    useState<SpeechPermissionState>("unknown");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [cleanedTranscript, setCleanedTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const finalBufferRef = useRef("");
  const interimBufferRef = useRef("");
  const hadErrorRef = useRef(false);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onFinalTranscriptRef = useRef(options?.onFinalTranscript);

  useEffect(() => {
    onFinalTranscriptRef.current = options?.onFinalTranscript;
  }, [options?.onFinalTranscript]);

  const clearTimers = useCallback(() => {
    if (maxTimerRef.current !== null) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (silenceTimerRef.current !== null) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const detachRecognition = useCallback(
    (mode: "stop" | "abort") => {
      clearTimers();
      const instance = recognitionRef.current;
      if (!instance) {
        return;
      }

      if (mode === "abort") {
        instance.onstart = null;
        instance.onresult = null;
        instance.onerror = null;
        instance.onend = null;
        recognitionRef.current = null;
        try {
          instance.abort();
        } catch {
          // Ignore browser state errors when already stopped.
        }
      } else {
        try {
          instance.stop();
        } catch {
          recognitionRef.current = null;
        }
      }
    },
    [clearTimers],
  );

  // Query microphone permission passively if browser supports Permissions API
  useEffect(() => {
    if (
      !isSupported ||
      typeof navigator === "undefined" ||
      !("permissions" in navigator)
    ) {
      return;
    }

    let cancelled = false;
    let permissionStatus: PermissionStatus | null = null;

    const handleChange = () => {
      if (!cancelled && permissionStatus) {
        setPermissionState(permissionStatus.state);
      }
    };

    navigator.permissions
      .query({ name: "microphone" as PermissionName })
      .then((result) => {
        if (cancelled) {
          return;
        }
        permissionStatus = result;
        setPermissionState(result.state);
        result.addEventListener("change", handleChange);
      })
      .catch(() => {
        // Safari/Firefox may not support querying "microphone" permission; fallback safely.
      });

    return () => {
      cancelled = true;
      permissionStatus?.removeEventListener("change", handleChange);
    };
  }, [isSupported]);

  // Always release microphone and timers on unmount
  useEffect(() => {
    return () => {
      detachRecognition("abort");
    };
  }, [detachRecognition]);

  const stopListening = useCallback(() => {
    detachRecognition("stop");
  }, [detachRecognition]);

  const startListening = useCallback(() => {
    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      setStatus("unsupported");
      setErrorMessage(
        "Bu tarayıcı Türkçe sesli girişi (Web Speech API) desteklemiyor. Şikâyetinizi yazılı olarak iletmeye devam edebilirsiniz.",
      );
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setStatus("error");
      setErrorMessage(
        "Mikrofon kullanımı için güvenli bağlantı (HTTPS veya localhost) gereklidir. Şikâyetinizi yazarak iletebilirsiniz.",
      );
      return;
    }

    // Abort any stale instance cleanly before creating a new session
    detachRecognition("abort");

    finalBufferRef.current = "";
    interimBufferRef.current = "";
    hadErrorRef.current = false;
    setErrorMessage(null);
    setInterimTranscript("");
    setCleanedTranscript("");
    setStatus("requesting");

    const recognition = new SpeechCtor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    const resetSilenceTimer = () => {
      if (silenceTimerRef.current !== null) {
        clearTimeout(silenceTimerRef.current);
      }
      silenceTimerRef.current = setTimeout(() => {
        detachRecognition("stop");
      }, SILENCE_TIMEOUT_MS);
    };

    recognition.onstart = () => {
      setPermissionState("granted");
      setStatus("listening");
      resetSilenceTimer();
      maxTimerRef.current = setTimeout(() => {
        detachRecognition("stop");
      }, MAX_SESSION_DURATION_MS);
    };

    recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
      resetSilenceTimer();
      let finalSegment = "";
      let interimSegment = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const alternative = result?.[0];
        if (!result || !alternative) {
          continue;
        }
        if (result.isFinal) {
          finalSegment += `${alternative.transcript} `;
        } else {
          interimSegment += `${alternative.transcript} `;
        }
      }

      if (finalSegment.trim().length > 0) {
        finalBufferRef.current = `${finalBufferRef.current} ${finalSegment}`.trim();
      }
      interimBufferRef.current = interimSegment.trim();

      const livePreview = `${finalBufferRef.current} ${interimBufferRef.current}`.trim();
      setInterimTranscript(livePreview);
    };

    recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
      hadErrorRef.current = true;
      clearTimers();

      if (event.error === "aborted") {
        setStatus("idle");
        return;
      }

      const mapped = mapSpeechErrorToTurkish(event.error);
      if (mapped.denied) {
        setPermissionState("denied");
      }
      setErrorMessage(mapped.message);
      setStatus("error");
    };

    recognition.onend = () => {
      clearTimers();
      recognitionRef.current = null;

      const rawCombined =
        `${finalBufferRef.current} ${interimBufferRef.current}`.trim();
      const cleaned = cleanTurkishTranscript(rawCombined);

      setInterimTranscript("");

      if (cleaned.length > 0) {
        setCleanedTranscript(cleaned);
        setErrorMessage(null);
        setStatus("ready");
        onFinalTranscriptRef.current?.(cleaned);
      } else if (!hadErrorRef.current) {
        setStatus("idle");
        setErrorMessage(
          "Anlamlı bir konuşma metni yakalanamadı. Tekrar deneyebilir veya şikâyetinizi yazabilirsiniz.",
        );
      }
    };

    try {
      recognition.start();
    } catch {
      detachRecognition("abort");
      setStatus("error");
      setErrorMessage(
        "Mikrofon başlatılamadı. Lütfen tekrar deneyin veya yazılı girişi kullanın.",
      );
    }
  }, [clearTimers, detachRecognition, lang]);

  const clearTranscript = useCallback(() => {
    setCleanedTranscript("");
    setInterimTranscript("");
    setStatus("idle");
  }, []);

  const dismissError = useCallback(() => {
    setErrorMessage(null);
    if (status === "error" || status === "unsupported") {
      setStatus("idle");
    }
  }, [status]);

  const effectiveStatus: SpeechRecognitionStatus =
    !isSupported && status === "idle" ? "unsupported" : status;

  return {
    isSupported,
    isListening: status === "listening" || status === "requesting",
    status: effectiveStatus,
    permissionState,
    interimTranscript,
    cleanedTranscript,
    errorMessage,
    startListening,
    stopListening,
    clearTranscript,
    dismissError,
  };
}
