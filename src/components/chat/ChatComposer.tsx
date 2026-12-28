"use client";

import {
  useEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validations/chat";

interface ChatComposerProps {
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly onSubmit: () => void;
  readonly onStop: () => void;
  readonly isStreaming: boolean;
  /** Reserved extension slot for Phase 6 Web Speech API microphone control. */
  readonly leadingAction?: ReactNode;
  /** Optional status/preview/error strip rendered directly above the input row. */
  readonly statusBanner?: ReactNode;
  readonly inputRef?: RefObject<HTMLTextAreaElement | null>;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  leadingAction,
  statusBanner,
  inputRef,
}: ChatComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = inputRef ?? internalRef;
  const charCount = value.length;
  const isOverLimit = charCount > MAX_CHAT_MESSAGE_LENGTH;
  const isNearLimit = charCount >= MAX_CHAT_MESSAGE_LENGTH - 200;
  const canSend = !isStreaming && value.trim().length > 0 && !isOverLimit;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value, textareaRef]);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) {
      onSubmit();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="border-t border-slate-200/80 bg-white p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900/90"
    >
      {statusBanner ? <div className="mb-3">{statusBanner}</div> : null}

      <div className="flex items-end gap-2">
        {leadingAction ? <div className="shrink-0">{leadingAction}</div> : null}

        <div className="min-w-0 flex-1">
          <label htmlFor="chat-complaint-input" className="sr-only">
            Sağlık şikâyetinizi veya sorunuzu yazın
          </label>
          <textarea
            ref={textareaRef}
            id="chat-complaint-input"
            name="message"
            rows={1}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
            placeholder="Şikâyetinizi veya sağlık sorunuzu yazın... (Göndermek için Enter, yeni satır için Shift+Enter)"
            aria-invalid={isOverLimit || undefined}
            aria-describedby="chat-composer-meta"
            className={cn(
              "block max-h-42 min-h-[44px] w-full resize-none rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-400",
              isOverLimit
                ? "border-rose-500 focus-visible:outline-rose-600"
                : "border-slate-300 dark:border-slate-700",
            )}
          />
        </div>

        {isStreaming ? (
          <Button
            type="button"
            variant="danger"
            onClick={onStop}
            className="shrink-0 px-4"
          >
            Durdur
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={!canSend}
            className="shrink-0 px-4"
          >
            Gönder
          </Button>
        )}
      </div>

      <div
        id="chat-composer-meta"
        className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <span>Enter: Gönder · Shift+Enter: Yeni satır</span>
        <span
          className={cn(
            "tabular-nums",
            isOverLimit
              ? "font-semibold text-rose-700 dark:text-rose-400"
              : isNearLimit
                ? "font-medium text-amber-700 dark:text-amber-300"
                : undefined,
          )}
        >
          {charCount} / {MAX_CHAT_MESSAGE_LENGTH}
        </span>
      </div>
    </form>
  );
}
