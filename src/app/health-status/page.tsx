import type { Metadata } from "next";
import Link from "next/link";
import { HealthStatusHub } from "@/components/health/HealthStatusHub";
import { Badge } from "@/components/ui/Badge";
import { HeartVitalsIllustration } from "@/components/ui/BotanicalIllustrations";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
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
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">Kişisel Sağlık Grafikleri</Badge>
            <Badge variant="neutral">8 Ölçüm Türü · Haftalık & Aylık</Badge>
          </>
        }
        title={
          <>
            Sağlık Durumum ve{" "}
            <em className="italic text-[#364f2f]">Ölçüm Grafiklerim</em>
          </>
        }
        description="Tansiyon, nabız, kan şekeri, kilo, boy, uyku süresi, günlük su tüketimi ve yürüyüş verilerinizi düzenli kaydedin; değişimleri anlaşılır grafiklerle takip edin."
        aside={<HeartVitalsIllustration className="h-20 w-20" />}
      />

      {measurementsOverview.isAuthenticated ? (
        <HealthStatusHub
          schemaReady={measurementsOverview.schemaReady}
          todayIso={getTodayIsoDate()}
          measurements={measurementsOverview.measurements}
          medicationAdherence={medicationsOverview.adherence}
        />
      ) : (
        <Card className="space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              Sağlık ölçümlerinizi güvenle takip etmek için giriş yapın
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#464137]">
              Tansiyon, kan şekeri, nabız ve kilo gibi ölçümleriniz kişisel
              sağlık verisidir ve yalnızca kendi oturumunuzda (RLS korumalı)
              saklanır.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login?next=/health-status"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-6 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_8px_rgba(54,79,47,0.18)] transition-colors hover:bg-[#385031]"
            >
              Giriş Yap
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-6 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
            >
              Yeni Hesap Oluştur
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
