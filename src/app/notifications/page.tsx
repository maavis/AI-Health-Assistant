import type { Metadata } from "next";
import Link from "next/link";
import { NotificationsCenterHub } from "@/components/notifications/NotificationsCenterHub";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadNotificationsOverview } from "@/lib/notifications/service";

export const metadata: Metadata = {
  title: "Bildirim Merkezi",
  description:
    "Şifayı Kaptım doktor görüşmesi bildirimleri, hatırlatıcılar ve bildirim tercihlerinizi yönetin.",
};

export default async function NotificationsPage() {
  const overview = await loadNotificationsOverview();

  return (
    <div className="space-y-5">
      <PageHeader
        tone="cream"
        badges={
          <>
            <Badge variant="active">Bildirim Merkezi</Badge>
            <Badge variant="neutral">Gizlilik Odaklı</Badge>
          </>
        }
        title={
          <>
            Bildirimler ve{" "}
            <em className="italic text-[#364f2f]">Hatırlatıcılar</em>
          </>
        }
        description="Doktor görüşmesi taleplerinizin onayı, 10 ve 5 dakika öncesi hatırlatmalar, yeni mesajlar ve görüşme başlangıç bildirimlerini buradan takip edebilirsiniz."
      />

      {overview.isAuthenticated ? (
        <NotificationsCenterHub
          schemaReady={overview.schemaReady}
          notifications={overview.notifications}
          preferences={overview.preferences}
        />
      ) : (
        <Card className="space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              Bildirimlerinizi görüntülemek için giriş yapın
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#464137]">
              Bildirim geçmişiniz ve tercih ayarlarınız yalnızca sizin
              hesabınıza özeldir ve Row Level Security ile korunur.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login?next=/notifications"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#385031]"
            >
              Giriş Yap
            </Link>
            <Link
              href="/consultations"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-6 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
            >
              Doktor Görüşmesine Git
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
