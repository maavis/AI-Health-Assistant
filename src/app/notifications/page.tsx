import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { NotificationsCenterHub } from "@/components/notifications/NotificationsCenterHub";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { loadNotificationsOverview } from "@/lib/notifications/service";

export const metadata: Metadata = {
  title: "Bildirim Merkezi",
  description:
    "Şifayı Kaptım doktor görüşmesi bildirimleri, hatırlatıcılar ve bildirim tercihlerinizi yönetin.",
};

export default async function NotificationsPage() {
  const overview = await loadNotificationsOverview();

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#d6cbb7] bg-[#ede5d8] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Bildirim Merkezi</Badge>
            <Badge variant="neutral">Gizlilik Odaklı</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Bildirimler ve <em className="italic text-[#4f6148]">Hatırlatıcılar</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35] sm:text-lg">
            Doktor görüşmesi taleplerinizin onayı, 10 ve 5 dakika öncesi
            hatırlatmalar, yeni mesajlar ve görüşme başlangıç bildirimlerini
            buradan takip edebilirsiniz.
          </p>
        </section>

        {overview.isAuthenticated ? (
          <NotificationsCenterHub
            schemaReady={overview.schemaReady}
            notifications={overview.notifications}
            preferences={overview.preferences}
          />
        ) : (
          <Card className="space-y-5 bg-[#fffdf9] p-6 sm:p-8">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Bildirimlerinizi görüntülemek için giriş yapın
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[#403d35]">
                Bildirim geçmişiniz ve tercih ayarlarınız yalnızca sizin
                hesabınıza özeldir ve Row Level Security ile korunur.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login?next=/notifications"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#53664c]"
              >
                Giriş Yap
              </Link>
              <Link
                href="/consultations"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-6 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
              >
                Doktor Görüşmesine Git
              </Link>
            </div>
          </Card>
        )}
      </Container>
    </div>
  );
}
