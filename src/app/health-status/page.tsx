import type { Metadata } from "next";
import Link from "next/link";
import { HealthStatusHub } from "@/components/health/HealthStatusHub";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import { HeartVitalsIllustration } from "@/components/ui/BotanicalIllustrations";
import { Card } from "@/components/ui/Card";
import { loadHealthMeasurementsOverview } from "@/lib/health/measurementsService";
import {
  getTodayIsoDate,
  loadMedicationsOverview,
} from "@/lib/medications/service";

export const metadata: Metadata = {
  title: "Sağlık Durumum ve Grafikler",
  description:
    "Kendi girdiğiniz tansiyon, nabız, kan şekeri, kilo, boy, uyku, su ve yürüyüş ölçümlerini haftalık ve aylık grafiklerle takip edin.",
};

export default async function HealthStatusPage() {
  const [measurementsOverview, medicationsOverview] = await Promise.all([
    loadHealthMeasurementsOverview(),
    loadMedicationsOverview(),
  ]);

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="flex flex-col justify-between gap-5 rounded-[2rem] border border-[#dcd2c0] bg-[#ede5d8] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="active">Kişisel Sağlık Grafikleri</Badge>
              <Badge variant="neutral">8 Ölçüm Türü · Haftalık & Aylık</Badge>
            </div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
              Sağlık Durumum ve <em className="italic">Ölçüm Grafiklerim</em>
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[#403d35] sm:text-lg">
              Tansiyon, nabız, kan şekeri, kilo, boy, uyku süresi, günlük su
              tüketimi ve yürüyüş verilerinizi düzenli kaydedin; değişimleri
              anlaşılır grafiklerle takip edin.
            </p>
          </div>
          <HeartVitalsIllustration className="h-20 w-20 shrink-0" />
        </section>

        {measurementsOverview.isAuthenticated ? (
          <HealthStatusHub
            schemaReady={measurementsOverview.schemaReady}
            todayIso={getTodayIsoDate()}
            measurements={measurementsOverview.measurements}
            medicationAdherence={medicationsOverview.adherence}
          />
        ) : (
          <Card className="space-y-5 bg-[#fffdf9] p-6 sm:p-8">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Sağlık ölçümlerinizi güvenle takip etmek için giriş yapın
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[#403d35]">
                Tansiyon, kan şekeri, nabız ve kilo gibi ölçümleriniz kişisel
                sağlık verisidir ve yalnızca kendi oturumunuzda (RLS korumalı)
                saklanır.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login?next=/health-status"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
              >
                Giriş Yap
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-white px-6 py-3 text-base font-semibold text-[#403d35] hover:bg-[#ede5d8]"
              >
                Yeni Hesap Oluştur
              </Link>
            </div>
          </Card>
        )}
      </Container>
    </div>
  );
}
