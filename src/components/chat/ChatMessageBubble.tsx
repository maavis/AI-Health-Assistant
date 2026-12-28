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
          "max-w-[92%] space-y-2 rounded-3xl border px-5 py-4 text-base leading-relaxed shadow-2xs sm:max-w-prose",
          isUser
            ? "rounded-br-md border-[#335a4a] bg-[#3d6b58] text-white"
            : "rounded-bl-md border-[#e3d9c8] bg-[#fffdf9] text-[#2c2621]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={cn(
              "font-semibold",
              isUser ? "text-[#e4f0ea]" : "text-[#355e4d]",
            )}
          >
            {isUser ? "Siz" : "AI Sağlık Asistanı"}
          </span>

          <div className="flex items-center gap-2">
            {message.emergencyCategory ? (
              <Badge
                variant="planned"
                className="border-[#e3b5b0] bg-[#fdf0ee] text-[#8a261f]"
              >
                Acil Uyarı
              </Badge>
            ) : null}
            {timeLabel ? (
              <time
                dateTime={message.createdAt}
                className={cn(
                  "tabular-nums",
                  isUser ? "text-[#dbeae2]" : "text-[#6b6056]",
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
              className="flex items-center gap-2 text-sm text-[#5c5249]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#3d6b58]"
              />
              Yanıt hazırlanıyor...
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
});
