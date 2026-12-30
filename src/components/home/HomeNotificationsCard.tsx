import Link from "next/link";
import { RedBellIcon } from "@/components/home/HomeIcons";
import type { NotificationRow, NotificationType } from "@/types/database";

interface HomeNotificationsCardProps {
  readonly isAuthenticated: boolean;
  readonly unreadCount: number;
  readonly notifications: readonly NotificationRow[];
}

function getSafeRelativeHref(url: string | null): string {
  if (url && url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }
  return "/notifications";
}

function formatRelativeTimeTr(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 2) {
      return "Az önce";
    }
    if (diffMin < 60) {
      return `${diffMin} dk önce`;
    }
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) {
      return `${diffHour} saat önce`;
    }
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay === 1) {
      return "Dün";
    }
    return `${diffDay} gün önce`;
  } catch {
    return "";
  }
}

function NotificationStatusBadge({ type }: { readonly type: NotificationType }) {
  if (type === "consultation_accepted" || type === "call_started") {
    return (
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4e7f48] text-white"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.3" className="h-4 w-4">
          <path d="m5 10.5 3.2 3.2L15 6.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }

  if (
    type === "reminder_10m" ||
    type === "reminder_5m" ||
    type === "appointment_change"
  ) {
    return (
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ece7dc] text-[#4d473d]"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
          <rect x="3.5" y="4.5" width="13" height="12" rx="2" />
          <path d="M3.5 8.5h13M7 2.8v3M13 2.8v3" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3f78b2] text-white"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <circle cx="10" cy="6.2" r="1.2" />
        <rect x="9" y="9" width="2" height="6" rx="1" />
      </svg>
    </span>
  );
}

export function HomeNotificationsCard({
  isAuthenticated,
  unreadCount,
  notifications,
}: HomeNotificationsCardProps) {
  const topNotifications = notifications.slice(0, 3);

  return (
    <section
      aria-labelledby="home-notifications-heading"
      className="flex flex-col justify-between rounded-[22px] border border-[#e6dfd0] bg-[#fdfbf6] p-5 shadow-[0_2px_10px_rgba(62,56,44,0.035)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <RedBellIcon className="h-5 w-5 shrink-0" />
          <h2
            id="home-notifications-heading"
            className="font-heading text-[18px] leading-snug font-semibold text-[#2d2a24]"
          >
            Son Bildirimler
          </h2>
          {unreadCount > 0 ? (
            <span
              aria-label={`${unreadCount} okunmamış bildirim`}
              className="inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#c0392b] px-1.5 text-[11px] font-bold text-white"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </div>

        <Link
          href="/notifications"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#3f5137] transition-colors hover:text-[#2a3824] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          <span>Tümünü Gör</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Body */}
      <div className="mt-3 flex-1">
        {!isAuthenticated ? (
          <div className="flex h-full min-h-[146px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e0d8c8] bg-[#f8f5ee] p-4 text-center">
            <p className="text-[13px] font-semibold text-[#2d2a24]">
              Bildirimlerinizi görmek için giriş yapın
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#5c564b]">
              Randevu hatırlatmaları ve sağlık bildirimleri oturumunuzda
              güvenle saklanır.
            </p>
            <Link
              href="/login?next=/notifications"
              className="mt-3 inline-flex min-h-[36px] items-center justify-center rounded-full bg-[#4b6742] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3d5635]"
            >
              Giriş Yap
            </Link>
          </div>
        ) : topNotifications.length === 0 ? (
          <div className="flex h-full min-h-[146px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e0d8c8] bg-[#f8f5ee] p-4 text-center">
            <p className="text-[13px] font-semibold text-[#2d2a24]">
              Henüz yeni bildiriminiz yok
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#5c564b]">
              Görüşme güncellemeleri ve hatırlatmalarınız oluştuğunda burada
              listelenir.
            </p>
            <Link
              href="/notifications"
              className="mt-2.5 text-xs font-semibold text-[#3f5937] underline underline-offset-2 hover:text-[#2a3c24]"
            >
              Bildirim ayarlarını aç
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[#efe9dc]">
            {topNotifications.map((item) => {
              const relTime = formatRelativeTimeTr(item.created_at);
              return (
                <li key={item.id}>
                  <Link
                    href={getSafeRelativeHref(item.action_url)}
                    className="-mx-1.5 flex items-start gap-3 rounded-xl px-1.5 py-2.5 transition-colors hover:bg-[#f5f0e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
                  >
                    <NotificationStatusBadge type={item.type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-[#2d2a24]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#5c564b]">
                        {relTime ? `${relTime} · ` : ""}
                        {item.body}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
