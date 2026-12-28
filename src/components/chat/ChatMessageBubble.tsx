"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import {
  parseSafeMessageBlocks,
  type SafeTextSegment,
} from "@/lib/chat/format";
import type { ChatMessageItem } from "@/types/chat";

interface ChatMessageBubbleProps {
  readonly message: ChatMessageItem;
  readonly isStreaming?: boolean;
}

function renderSegments(
  segments: readonly SafeTextSegment[],
  keyPrefix: string,
) {
  return segments.map((segment, index) =>
    segment.bold ? (
      <strong key={`${keyPrefix}-${index}`} className="font-semibold">
        {segment.text}
      </strong>
    ) : (
      <span key={`${keyPrefix}-${index}`}>{segment.text}</span>
    ),
  );
}

function formatMessageTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export const ChatMessageBubble = memo(function ChatMessageBubble({
  message,
  isStreaming = false,
}: ChatMessageBubbleProps) {
  const isUser = message.role === "user";
  const blocks = parseSafeMessageBlocks(message.content);
  const timeLabel = formatMessageTime(message.createdAt);

  return (
    <article
      aria-label={isUser ? "Sizin mesajınız" : "Sağlık asistanı yanıtı"}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[90%] space-y-2 rounded-2xl border px-4 py-3 text-sm leading-relaxed sm:max-w-prose",
          isUser
            ? "border-teal-700 bg-teal-700 text-white dark:border-teal-600 dark:bg-teal-700"
            : "border-slate-200 bg-white text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={cn(
              "font-semibold",
              isUser
                ? "text-teal-50"
                : "text-teal-800 dark:text-teal-300",
            )}
          >
            {isUser ? "Siz" : "AI Health Assistant"}
          </span>

          <div className="flex items-center gap-2">
            {message.emergencyCategory ? (
              <Badge
                variant="planned"
                className="border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
              >
                Acil Uyarı
              </Badge>
            ) : null}
            {timeLabel ? (
              <time
                dateTime={message.createdAt}
                className={cn(
                  "tabular-nums",
                  isUser
                    ? "text-teal-100/90"
                    : "text-slate-500 dark:text-slate-400",
                )}
              >
                {timeLabel}
              </time>
            ) : null}
          </div>
        </div>

        <div className="space-y-2.5 break-words">
          {blocks.length > 0 ? (
            blocks.map((block, blockIndex) =>
              block.kind === "paragraph" ? (
                <p key={`p-${blockIndex}`}>
                  {renderSegments(block.segments, `p-${blockIndex}`)}
                </p>
              ) : (
                <ul
                  key={`ul-${blockIndex}`}
                  className="list-disc space-y-1 pl-5"
                >
                  {block.items.map((item, itemIndex) => (
                    <li key={`li-${blockIndex}-${itemIndex}`}>
                      {renderSegments(item, `li-${blockIndex}-${itemIndex}`)}
                    </li>
                  ))}
                </ul>
              ),
            )
          ) : isStreaming ? (
            <p className="text-slate-500 dark:text-slate-400">
              Yanıt hazırlanıyor...
            </p>
          ) : null}

          {isStreaming && blocks.length > 0 ? (
            <span
              aria-hidden="true"
              className="inline-block h-4 w-1.5 animate-pulse rounded-xs bg-teal-600 align-middle motion-reduce:animate-none dark:bg-teal-400"
            />
          ) : null}
        </div>
      </div>
    </article>
  );
});
