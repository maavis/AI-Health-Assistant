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
          "max-w-[92%] space-y-2 rounded-[22px] border px-5 py-4 text-base leading-relaxed shadow-2xs sm:max-w-prose",
          isUser
            ? "rounded-br-md border-[#385031] bg-[#46613e] text-white"
            : "rounded-bl-md border-[#e6dfd0] bg-[#fdfbf6] text-[#2d2a24]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={cn(
              "font-semibold",
              isUser ? "text-[#e6f0e2]" : "text-[#364f2f]",
            )}
          >
            {isUser ? "Siz" : "AI Sağlık Asistanı"}
          </span>

          <div className="flex items-center gap-2">
            {message.emergencyCategory ? (
              <Badge
                variant="planned"
                className="border-[#e8bdb7] bg-[#fdf1ef] text-[#84241d]"
              >
                Acil Uyarı
              </Badge>
            ) : null}
            {timeLabel ? (
              <time
                dateTime={message.createdAt}
                className={cn(
                  "tabular-nums",
                  isUser ? "text-[#ddebd8]" : "text-[#5c564b]",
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
                  className="list-disc space-y-1.5 pl-5"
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
            <p
              aria-live="polite"
              className="flex items-center gap-2 text-sm text-[#5c564b]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#46613e]"
              />
              Yanıt hazırlanıyor...
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
});
