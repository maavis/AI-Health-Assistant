"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/notifications/actions";
import type { NotificationRow } from "@/types/database";

interface NotificationBellProps {
  readonly isAuthenticated: boolean;
  readonly initialUnreadCount: number;
  readonly initialNotifications: readonly NotificationRow[];
  readonly variant?: "default" | "minimal";
}

function formatShortTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getSafeRelativeHref(url: string | null): string {
  if (url && url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }
  return "/notifications";
}

export function NotificationBell({
  isAuthenticated,
  initialUnreadCount,
  initialNotifications,
  variant = "default",
}: NotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<readonly string[]>([]);
  const [markedAllRead, setMarkedAllRead] = useState(false);
  const [isPending, startTransition] = useTransition();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const notifications = initialNotifications.map((item) =>
    markedAllRead || readIds.includes(item.id)
      ? { ...item, is_read: true }
      : item,
  );
  const optimisticallyClearedUnread = initialNotifications.filter(
    (item) => !item.is_read && readIds.includes(item.id),
  ).length;
  const unreadCount = markedAllRead
    ? 0
    : Math.max(0, initialUnreadCount - optimisticallyClearedUnread);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleNotificationClick = (item: NotificationRow) => {
    const targetHref = getSafeRelativeHref(item.action_url);
    setOpen(false);

    if (!item.is_read) {
      setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      startTransition(async () => {
        await markNotificationReadAction(item.id);
      });
    }

    router.push(targetHref);
  };

  const handleMarkAllRead = () => {
    setMarkedAllRead(true);
    startTransition(async () => {
      await markAllNotificationsReadAction();
    });
  };

  const ariaLabel =
    unreadCount > 0
      ? `Bildirimler, ${unreadCount} okunmamış bildirim var`
      : "Bildirimler";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={cn(
          "relative inline-flex min-h-[42px] min-w-[42px] items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]",
          variant === "minimal"
            ? "rounded-full text-[#37332b] hover:bg-[#ebe4d6]"
            : "min-h-[44px] min-w-[44px] rounded-xl border border-[#d6cbb7] bg-[#fffdf9] px-2.5 text-[#403d35] hover:bg-[#ede5d8]",
          open &&
            (variant === "minimal"
              ? "bg-[#e5ecde] text-[#2e3b29]"
              : "border-[#687c60] bg-[#edf2ea]"),
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          className={variant === "minimal" ? "h-[22px] w-[22px]" : "h-5 w-5"}
        >
          <path
            d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute flex items-center justify-center rounded-full bg-[#c0392b] px-1 text-[11px] font-bold text-white shadow-xs",
              variant === "minimal"
                ? "top-0.5 right-0.5 min-h-[19px] min-w-[19px]"
                : "-top-1 -right-1 min-h-[20px] min-w-[20px]",
            )}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Bildirim Merkezi Özeti"
          className="absolute right-0 z-30 mt-2 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] p-4 shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#e5dccb] pb-3">
            <div>
              <p className="font-heading text-base font-semibold text-[#2e2b25]">
                Bildirimler
              </p>
              <p className="text-xs text-[#645e53]">
                Görüşme ve randevu güncellemeleri
              </p>
            </div>
            {isAuthenticated && unreadCount > 0 ? (
              <button
                type="button"
                disabled={isPending}
                onClick={handleMarkAllRead}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-[#4f6148] hover:bg-[#edf2ea] focus-visible:outline-2 focus-visible:outline-[#687c60]"
              >
                Tümünü oku
              </button>
            ) : null}
          </div>

          <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto">
            {!isAuthenticated ? (
              <div className="space-y-2 rounded-xl bg-[#f7f3ea] p-3 text-sm text-[#403d35]">
                <p>
                  Doktor görüşmesi bildirimlerinizi görmek için oturum açmanız
                  gerekir.
                </p>
                <Link
                  href="/login?next=/notifications"
                  onClick={() => setOpen(false)}
                  className="inline-flex font-semibold text-[#4f6148] underline underline-offset-2"
                >
                  Giriş Yap
                </Link>
              </div>
            ) : notifications.length === 0 ? (
              <div className="rounded-xl bg-[#f7f3ea] p-3 text-sm text-[#5c5549]">
                Henüz okunmamış veya geçmiş bir bildiriminiz bulunmuyor.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNotificationClick(item)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#687c60]",
                    item.is_read
                      ? "border-[#ebe3d4] bg-[#faf7f2] hover:bg-[#f2ece1]"
                      : "border-[#b7c7ae] bg-[#edf2ea] hover:bg-[#e3ece0]",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-[#2e2b25]">
                      {!item.is_read ? (
                        <span
                          aria-label="Okunmamış"
                          className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#4f6148] align-middle"
                        />
                      ) : null}
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a443b]">
                    {item.body}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#645e53]">
                    {formatShortTime(item.created_at)}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="mt-3 border-t border-[#e5dccb] pt-2.5 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-[40px] w-full items-center justify-center rounded-xl bg-[#ede5d8] px-3 py-2 text-sm font-semibold text-[#2e2b25] transition-colors hover:bg-[#e1d6c4]"
            >
              Bildirim Merkezi ve Ayarlar
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
