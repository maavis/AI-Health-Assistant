"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { Button } from "@/components/ui/Button";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { cn } from "@/lib/cn";
import { mergeTranscriptIntoDraft } from "@/lib/nlp/cleanTurkishTranscript";

interface ChatComposerWithVoiceProps {
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly onSubmit: () => void;
  readonly onStop: () => void;
  readonly isStreaming: boolean;
  /** Optional override for leadingAction slot if caller supplies a custom control. */
  readonly customLeadingAction?: ReactNode;
  /** Called immediately when voice dictation finishes so emergency checks run on voice input too. */
  readonly onVoiceTranscriptReady?: (cleanedText: string) => void;
}

function MicrophoneIcon({ isListening }: { readonly isListening: boolean }) {
  if (isListening) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
      >
        <rect x="6" y="6" width="12" height="12" rx="2.5" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

/**
 * Isolated leaf composer integrating Turkish Web Speech API (`tr-TR`) into
 * `ChatComposer`'s `leadingAction` slot. Keeping voice state in this leaf
 * prevents interim transcript updates from re-rendering the chat message list.
 */
export function ChatComposerWithVoice({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  customLeadingAction,
  onVoiceTranscriptReady,
}: ChatComposerWithVoiceProps) {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const [showUnsupportedNotice, setShowUnsupportedNotice] = useState(false);

  const {
    isSupported,
    isListening,
    status,
    permissionState,
    interimTranscript,
    cleanedTranscript,
    errorMessage,
    startListening,
    stopListening,
    clearTranscript,
    dismissError,
  } = useSpeechRecognition("tr-TR", {
    onFinalTranscript: onVoiceTranscriptReady,
  });

  // Stop active browser speech recognition if assistant streaming begins
  useEffect(() => {
    if (isStreaming && isListening) {
      stopListening();
    }
  }, [isStreaming, isListening, stopListening]);

  const handleMicToggle = () => {
    if (isStreaming) {
      return;
    }

    if (!isSupported) {
      setShowUnsupportedNotice((prev) => !prev);
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleApplyTranscript = () => {
    if (!cleanedTranscript) {
      return;
    }

    const nextDraft = mergeTranscriptIntoDraft(value, cleanedTranscript);
    onChange(nextDraft);
    clearTranscript();

    // Focus textarea so the user can review/edit before explicitly clicking Gönder
    inputRef.current?.focus();
  };

  const handleSubmit = () => {
    if (isListening) {
      stopListening();
    }
    onSubmit();
  };

  const micLabel = !isSupported
    ? "Sesli giriş bu tarayıcıda desteklenmiyor — bilgi için dokunun"
    : isListening
      ? "Sesli dinlemeyi durdur"
      : "Türkçe sesli şikâyet girişini başlat";

  const voiceMicButton = (
    <button
      type="button"
      onClick={handleMicToggle}
      disabled={isStreaming}
      aria-label={micLabel}
      aria-pressed={isListening}
      title={micLabel}
      className={cn(
        "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-50",
        isListening
          ? "border-rose-600 bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600 dark:border-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500"
          : !isSupported || permissionState === "denied"
            ? "border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            : "border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:bg-teal-50/70 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-teal-600 dark:hover:bg-teal-950/50 dark:hover:text-teal-200",
      )}
    >
      <MicrophoneIcon isListening={isListening} />
      <span className="hidden sm:inline">
        {isListening ? "Durdur" : "Sesli"}
      </span>
    </button>
  );

  let statusBanner: ReactNode = null;

  if (status === "requesting" || status === "listening") {
    statusBanner = (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col gap-2 rounded-xl border border-teal-300 bg-teal-50/90 px-3.5 py-2.5 text-xs text-teal-950 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-100"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-rose-600 motion-reduce:animate-none"
            />
            <span>
              {status === "requesting"
                ? "Mikrofon izni bekleniyor..."
                : "Dinleniyor (Türkçe · tr-TR)… Durdurmak için dokunun"}
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={stopListening}
            className="min-h-[32px] px-2.5 py-1 text-xs"
          >
            Dinlemeyi Bitir
          </Button>
        </div>

        {interimTranscript ? (
          <p className="rounded-lg bg-white/80 px-2.5 py-1.5 text-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              Algılanan:{" "}
            </span>
            {interimTranscript}
          </p>
        ) : (
          <p className="text-teal-800/90 dark:text-teal-200/90">
            Şikâyetinizi sakin ve anlaşılır bir sesle söyleyebilirsiniz. Ham ses
            kaydınız sunucuya gönderilmez.
          </p>
        )}
      </div>
    );
  } else if (status === "ready" && cleanedTranscript) {
    statusBanner = (
      <div
        role="region"
        aria-label="Sesli metin önizleme ve onay"
        className="space-y-2.5 rounded-xl border border-teal-300 bg-teal-50/80 p-3.5 text-xs text-slate-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-slate-100"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-teal-900 dark:text-teal-200">
            Sesli giriş temizlendi — göndermeden önce kontrol edin
          </p>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">
            Otomatik gönderilmez
          </span>
        </div>

        <p className="rounded-lg border border-teal-200/80 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 dark:border-teal-900 dark:bg-slate-900 dark:text-slate-100">
          {cleanedTranscript}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleApplyTranscript}
            className="min-h-[38px] px-3.5 py-1.5 text-xs"
          >
            Metin Kutusuna Aktar ve Düzenle
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={startListening}
            className="min-h-[38px] px-3 py-1.5 text-xs"
          >
            Tekrar Söyle
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={clearTranscript}
            className="min-h-[38px] px-3 py-1.5 text-xs"
          >
            İptal Et
          </Button>
        </div>
      </div>
    );
  } else if (errorMessage) {
    statusBanner = (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100"
      >
        <p className="flex-1 leading-relaxed">{errorMessage}</p>
        <Button
          type="button"
          variant="ghost"
          onClick={dismissError}
          className="min-h-[32px] px-2.5 py-1 text-xs"
        >
          Kapat
        </Button>
      </div>
    );
  } else if (!isSupported && showUnsupportedNotice) {
    statusBanner = (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
      >
        <p className="flex-1 leading-relaxed">
          Bu tarayıcı Web Speech API Türkçe sesli girişini desteklemiyor.
          Şikâyetinizi aşağıdaki metin kutusundan yazarak kesintisiz
          iletebilirsiniz.
        </p>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowUnsupportedNotice(false)}
          className="min-h-[32px] px-2.5 py-1 text-xs"
        >
          Kapat
        </Button>
      </div>
    );
  }

  return (
    <ChatComposer
      value={value}
      onChange={onChange}
      onSubmit={handleSubmit}
      onStop={onStop}
      isStreaming={isStreaming}
      leadingAction={customLeadingAction ?? voiceMicButton}
      statusBanner={statusBanner}
      inputRef={inputRef}
    />
  );
}
