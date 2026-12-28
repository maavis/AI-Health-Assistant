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
        "inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-2xl border px-3.5 text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60] disabled:cursor-not-allowed disabled:opacity-50",
        isListening
          ? "border-[#a62b23] bg-[#a62b23] text-white hover:bg-[#8c231c] focus-visible:outline-[#a62b23]"
          : !isSupported || permissionState === "denied"
            ? "border-[#dcd2c0] bg-[#ede5d8] text-[#5c5549] hover:bg-[#e3d9c8]"
            : "border-[#d5cab7] bg-[#fffdf9] text-[#403d35] hover:border-[#687c60] hover:bg-[#edf2ea] hover:text-[#2e2b25]",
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
        className="flex flex-col gap-2 rounded-2xl border border-[#b5c4ae] bg-[#edf2ea] px-4 py-3 text-sm text-[#2e2b25]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#a62b23] motion-reduce:animate-none"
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
            className="min-h-[36px] px-3 py-1 text-xs"
          >
            Dinlemeyi Bitir
          </Button>
        </div>

        {interimTranscript ? (
          <p className="rounded-xl bg-[#fffdf9] px-3 py-2 text-[#2e2b25]">
            <span className="font-semibold text-[#5c5549]">Algılanan: </span>
            {interimTranscript}
          </p>
        ) : (
          <p className="text-[#403d35]">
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
        className="space-y-2.5 rounded-2xl border border-[#b5c4ae] bg-[#edf2ea] p-4 text-sm text-[#403d35]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-[#2e2b25]">
            Sesli giriş temizlendi — göndermeden önce kontrol edin
          </p>
          <span className="text-xs text-[#5c5549]">Otomatik gönderilmez</span>
        </div>

        <p className="rounded-xl border border-[#c8d6c1] bg-[#fffdf9] px-3.5 py-2.5 text-base leading-relaxed text-[#2e2b25]">
          {cleanedTranscript}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleApplyTranscript}
            className="min-h-[40px] px-4 py-1.5 text-sm"
          >
            Metin Kutusuna Aktar ve Düzenle
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={startListening}
            className="min-h-[40px] px-4 py-1.5 text-sm"
          >
            Tekrar Söyle
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={clearTranscript}
            className="min-h-[40px] px-4 py-1.5 text-sm"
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
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e5c8a6] bg-[#fdf5ea] px-4 py-3 text-sm text-[#5c3e17]"
      >
        <p className="flex-1 leading-relaxed">{errorMessage}</p>
        <Button
          type="button"
          variant="ghost"
          onClick={dismissError}
          className="min-h-[36px] px-3 py-1 text-xs"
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
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dcd2c0] bg-[#ede5d8] px-4 py-3 text-sm text-[#403d35]"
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
          className="min-h-[36px] px-3 py-1 text-xs"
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
