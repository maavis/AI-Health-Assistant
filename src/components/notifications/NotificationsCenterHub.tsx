"use client";

import Link from "next/link";
import {
  useActionState,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import {
  deleteReadNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  saveNotificationPreferencesAction,
  type NotificationActionResult,
} from "@/lib/notifications/actions";
import type { NotificationPreferencesView } from "@/lib/notifications/service";
import type { NotificationRow, NotificationType } from "@/types/database";

interface NotificationsCenterHubProps {
  readonly schemaReady: boolean;
  readonly notifications: readonly NotificationRow[];
  readonly preferences: NotificationPreferencesView;
}

const INITIAL_PREF_STATE: NotificationActionResult = { status: "idle" };

function formatDateTimeTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getTypeMeta(type: NotificationType): {
  readonly label: string;
  readonly variant: "active" | "planned" | "neutral";
} {
  switch (type) {
    case "call_started":
      return { label: "Canlı Görüşme Başladı", variant: "active" };
    case "consultation_accepted":
      return { label: "Talep Kabul Edildi", variant: "active" };
    case "reminder_5m":
      return { label: "5 Dakika Hatırlatması", variant: "planned" };
    case "reminder_10m":
      return { label: "10 Dakika Hatırlatması", variant: "planned" };
    case "doctor_reply":
      return { label: "Doktor Yanıtı", variant: "active" };
    case "new_message":
      return { label: "Yeni Mesaj", variant: "neutral" };
    case "appointment_change":
      return { label: "Randevu Değişikliği", variant: "planned" };
    default:
      return { label: "Sistem Bildirimi", variant: "neutral" };
  }
}

function getSafeHref(url: string | null): string | null {
  if (url && url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }
  return null;
}

function subscribeNoop(): () => void {
  return () => {};
}

function getBrowserNotificationPermissionSnapshot():
  | "unsupported"
  | NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return window.Notification.permission;
}

function getServerNotificationPermissionSnapshot():
  | "unsupported"
  | NotificationPermission {
  return "default";
}

export function NotificationsCenterHub({
  schemaReady,
  notifications: initialNotifications,
  preferences,
}: NotificationsCenterHubProps) {
  const [readIds, setReadIds] = useState<readonly string[]>([]);
  const [markedAllRead, setMarkedAllRead] = useState(false);
  const [clearedRead, setClearedRead] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [confirmClearRead, setConfirmClearRead] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isMutating, startMutation] = useTransition();

  const detectedBrowserPermission = useSyncExternalStore(
    subscribeNoop,
    getBrowserNotificationPermissionSnapshot,
    getServerNotificationPermissionSnapshot,
  );
  const [permissionOverride, setPermissionOverride] = useState<
    "unsupported" | NotificationPermission | null
  >(null);
  const browserPermission = permissionOverride ?? detectedBrowserPermission;
  const [browserPushNote, setBrowserPushNote] = useState<string | null>(null);

  const [prefState, prefFormAction, isSavingPrefs] = useActionState(
    saveNotificationPreferencesAction,
    INITIAL_PREF_STATE,
  );

  const items = initialNotifications
    .map((item) =>
      markedAllRead || readIds.includes(item.id)
        ? { ...item, is_read: true }
        : item,
    )
    .filter((item) => !(clearedRead && item.is_read));

  const unreadCount = items.filter((item) => !item.is_read).length;
  const readCount = items.length - unreadCount;
  const filteredItems =
    filter === "unread" ? items.filter((item) => !item.is_read) : items;

  const handleMarkSingleRead = (id: string) => {
    setActionFeedback(null);
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    startMutation(async () => {
      const res = await markNotificationReadAction(id);
      if (res.status === "error" && res.message) {
        setActionFeedback(res.message);
      }
    });
  };

  const handleMarkAllRead = () => {
    setActionFeedback(null);
    setMarkedAllRead(true);
    startMutation(async () => {
      const res = await markAllNotificationsReadAction();
      if (res.message) setActionFeedback(res.message);
    });
  };

  const handleClearRead = () => {
    setActionFeedback(null);
    startMutation(async () => {
      const res = await deleteReadNotificationsAction();
      setConfirmClearRead(false);
      if (res.status === "success") {
        setClearedRead(true);
      }
      if (res.message) setActionFeedback(res.message);
    });
  };

  const handleRequestBrowserPermission = async () => {
    setBrowserPushNote(null);
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermissionOverride("unsupported");
      setBrowserPushNote(
        "Tarayıcınız masaüstü/tarayıcı bildirimlerini desteklemiyor. Uygulama içi bildirimleri kullanmaya devam edebilirsiniz.",
      );
      return;
    }

    try {
      const result = await window.Notification.requestPermission();
      setPermissionOverride(result);
      if (result === "granted") {
        setBrowserPushNote(
          "Tarayıcı bildirim izni verildi. Aşağıdaki tercihlerden tarayıcı bildirimlerini kaydedebilirsiniz.",
        );
      } else if (result === "denied") {
        setBrowserPushNote(
          "Tarayıcı bildirim izni reddedildi. Tarayıcı site ayarlarından dilediğiniz zaman açabilirsiniz.",
        );
      }
    } catch {
      setBrowserPushNote("Tarayıcı bildirim izni alınırken bir sorun oluştu.");
    }
  };

  return (
    <div className="space-y-6">
      {!schemaReady ? (
        <Alert variant="warning" title="Bildirim tabloları kurulum bekliyor">
          <code>notifications</code> ve <code>notification_preferences</code>{" "}
          tabloları Supabase projenizde henüz oluşturulmamış. Hazırlanan{" "}
          <code>202612280003_notifications_and_live_consultations.sql</code>{" "}
          migration dosyasını uyguladıktan sonra bildirim geçmişi ve ayarları
          etkinleşecektir.
        </Alert>
      ) : null}

      {actionFeedback ? (
        <Alert variant="info" title="Bildirim durumu">
          {actionFeedback}
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Notification History */}
        <section
          aria-label="Bildirim geçmişi"
          className="space-y-4 lg:col-span-7"
        >
          <Card className="space-y-4 bg-[#fffdf9]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  aria-pressed={filter === "all"}
                  className={cn(
                    "min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                    filter === "all"
                      ? "bg-[#687c60] text-white"
                      : "bg-[#ede5d8] text-[#403d35] hover:bg-[#e1d6c4]",
                  )}
                >
                  Tümü ({items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("unread")}
                  aria-pressed={filter === "unread"}
                  className={cn(
                    "min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                    filter === "unread"
                      ? "bg-[#687c60] text-white"
                      : "bg-[#ede5d8] text-[#403d35] hover:bg-[#e1d6c4]",
                  )}
                >
                  Okunmamış ({unreadCount})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {unreadCount > 0 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={isMutating}
                    onClick={handleMarkAllRead}
                  >
                    Tümünü Okundu İşaretle
                  </Button>
                ) : null}
                {readCount > 0 ? (
                  confirmClearRead ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="danger"
                        disabled={isMutating}
                        onClick={handleClearRead}
                      >
                        Evet, Temizle
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setConfirmClearRead(false)}
                      >
                        Vazgeç
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setConfirmClearRead(true)}
                      className="text-[#9c2b23] hover:bg-[#fdf0ee]"
                    >
                      Okunmuşları Temizle
                    </Button>
                  )
                ) : null}
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#e5dccb] bg-[#f7f3ea] p-6 text-base text-[#5c5549]">
                {filter === "unread"
                  ? "Okunmamış bildiriminiz bulunmuyor."
                  : "Henüz bir bildiriminiz yok. Doktor görüşmesi talepleriniz onaylandığında, hatırlatma zamanı geldiğinde veya doktorunuz görüşmeyi başlattığında bildirimler burada görünecektir."}
              </div>
            ) : (
              <ul className="space-y-3">
                {filteredItems.map((item) => {
                  const meta = getTypeMeta(item.type);
                  const safeHref = getSafeHref(item.action_url);
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "rounded-2xl border p-4 transition-colors",
                        item.is_read
                          ? "border-[#e5dccb] bg-[#faf7f2]"
                          : "border-[#a3b49a] bg-[#edf2ea]",
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                          {!item.is_read ? (
                            <Badge variant="active">Yeni</Badge>
                          ) : null}
                        </div>
                        <span className="text-sm text-[#645e53]">
                          {formatDateTimeTr(item.created_at)}
                        </span>
                      </div>

                      <h2 className="font-heading mt-2 text-xl font-semibold text-[#2e2b25]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-base leading-relaxed text-[#403d35]">
                        {item.body}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        {safeHref ? (
                          <Link
                            href={safeHref}
                            onClick={() => {
                              if (!item.is_read) handleMarkSingleRead(item.id);
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#687c60] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#53664c]"
                          >
                            {item.type === "call_started"
                              ? "Görüşmeye Katıl"
                              : "İlgili Sayfayı Aç"}
                          </Link>
                        ) : null}
                        {!item.is_read ? (
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={isMutating}
                            onClick={() => handleMarkSingleRead(item.id)}
                          >
                            Okundu İşaretle
                          </Button>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="space-y-2 border-[#d6cbb7] bg-[#f7f3ea]">
            <h2 className="font-heading text-xl font-semibold text-[#2e2b25]">
              Bildirim Gizliliği ve Gerçek Olay Kuralı
            </h2>
            <p className="text-base leading-relaxed text-[#403d35]">
              Şifayı Kaptım bildirimlerinde hassas sağlık şikâyetleriniz,
              ilaçlarınız veya kişisel sağlık verileriniz yer almaz. Doktorunuz
              tarafından kabul edilmemiş veya başlatılmamış bir görüşme için
              otomatik &ldquo;görüşme başladı&rdquo; bildirimi gönderilmez.
            </p>
          </Card>
        </section>

        {/* Notification Preferences */}
        <section
          aria-label="Bildirim ayarları"
          className="space-y-4 lg:col-span-5"
        >
          <Card className="space-y-5 bg-[#fffdf9]">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Bildirim Tercihlerim
              </h2>
              <p className="text-base text-[#5c5549]">
                Hangi durumlarda ve nasıl bilgilendirilmek istediğinizi
                seçebilirsiniz.
              </p>
            </div>

            {prefState.status === "success" && prefState.message ? (
              <Alert variant="success" title="Ayarlar kaydedildi">
                {prefState.message}
              </Alert>
            ) : null}

            {prefState.status === "error" && prefState.message ? (
              <Alert variant="error" title="Ayarlar kaydedilemedi">
                {prefState.message}
              </Alert>
            ) : null}

            {/* Browser Push Permission Box */}
            <div className="space-y-3 rounded-2xl border border-[#d6cbb7] bg-[#f7f3ea] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-bold text-[#2e2b25]">
                  Tarayıcı Bildirim İzni
                </span>
                <Badge
                  variant={
                    browserPermission === "granted" ? "active" : "neutral"
                  }
                >
                  {browserPermission === "granted"
                    ? "İzin Verildi"
                    : browserPermission === "denied"
                      ? "Engellendi"
                      : browserPermission === "unsupported"
                        ? "Desteklenmiyor"
                        : "Henüz Sorulmadı"}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-[#4a443b]">
                Tarayıcı bildirimleri yalnızca açık onayınızla etkinleşir.
                Tarayıcı kapalıyken arka plan push bildirimleri için sunucu
                Web Push (VAPID) servisi kurulumu gereklidir.
              </p>
              {browserPermission !== "granted" &&
              browserPermission !== "unsupported" ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleRequestBrowserPermission}
                >
                  Tarayıcı Bildirim İzni Ver
                </Button>
              ) : null}
              {browserPushNote ? (
                <p className="text-sm font-medium text-[#4f6148]">
                  {browserPushNote}
                </p>
              ) : null}
            </div>

            <form action={prefFormAction} className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="inAppEnabled"
                  defaultChecked={preferences.inAppEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">Uygulama içi bildirimler</strong>
                  <span className="text-sm text-[#5c5549]">
                    Üst menüdeki zil simgesinde ve bildirim merkezinde göster.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="browserPushEnabled"
                  defaultChecked={preferences.browserPushEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">Tarayıcı push bildirimleri</strong>
                  <span className="text-sm text-[#5c5549]">
                    Tarayıcı izni açıkken görüşme başladığında cihaz uyarısı
                    göster.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="reminder10mEnabled"
                  defaultChecked={preferences.reminder10mEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">
                    Görüşmeye 10 dakika kala hatırlat
                  </strong>
                  <span className="text-sm text-[#5c5549]">
                    Cihaz ve kamera hazırlığı için ön hatırlatma al.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="reminder5mEnabled"
                  defaultChecked={preferences.reminder5mEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">
                    Görüşmeye 5 dakika kala hatırlat
                  </strong>
                  <span className="text-sm text-[#5c5549]">
                    Bekleme odasına geçmeniz için son hatırlatma al.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="newMessageEnabled"
                  defaultChecked={preferences.newMessageEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">Yeni mesaj bildirimleri</strong>
                  <span className="text-sm text-[#5c5549]">
                    Doktorunuz yazılı yanıt veya mesaj gönderdiğinde haber ver.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ebe3d4] bg-[#faf7f2] p-3.5 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="appointmentChangeEnabled"
                  defaultChecked={preferences.appointmentChangeEnabled}
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
                />
                <span>
                  <strong className="block">
                    Randevu ve durum değişikliği bildirimleri
                  </strong>
                  <span className="text-sm text-[#5c5549]">
                    Görüşme kabul edildiğinde, saati değiştiğinde veya
                    başladığında bildir.
                  </span>
                </span>
              </label>

              <Button
                type="submit"
                isLoading={isSavingPrefs}
                loadingText="Kaydediliyor..."
                className="w-full"
              >
                Bildirim Tercihlerini Kaydet
              </Button>
            </form>
          </Card>
        </section>
      </div>
    </div>
  );
}
