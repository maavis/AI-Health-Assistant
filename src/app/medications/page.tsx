import type { Metadata } from "next";
import Link from "next/link";
import { MedicationsHub } from "@/components/medications/MedicationsHub";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadMedicationsOverview } from "@/lib/medications/service";

export const metadata: Metadata = {
  title: "İlaçlarım ve Reçetelerim",
  description:
    "Doktorunuzun reçete ettiği ilaçları, sabah-öğle-akşam-gece saatlerini ve geçmiş reçetelerinizi güvenle takip edin.",
};

export default async function MedicationsPage() {
  const overview = await loadMedicationsOverview();

  return (
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">Kişisel İlaç Takibi</Badge>
            <Badge variant="neutral">Yalnızca Size Özel (RLS Korumalı)</Badge>
          </>
        }
        title={
          <>
            İlaçlarım ve <em className="italic text-[#364f2f]">Reçetelerim</em>
          </>
        }
        description="Düzenli kullandığınız ilaçları, sabah–öğle–akşam–gece saatlerinizi, geçmiş reçetelerinizi ve doktorunuzun belirttiği kullanım talimatlarını tek ekrandan kolayca takip edin."
      />

      {overview.isAuthenticated ? (
        <MedicationsHub
          todayIso={overview.todayIso}
          schemaReady={overview.schemaReady}
          activeMedications={overview.activeMedications}
          pastMedications={overview.pastMedications}
          todayLogs={overview.todayLogs}
          recentLogs={overview.recentLogs}
          adherence={overview.adherence}
          reminderSettings={overview.reminderSettings}
        />
      ) : (
        <Card className="space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              İlaçlarınızı güvenle takip etmek için giriş yapın
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#464137]">
              İlaç ve reçete bilgileriniz hassas kişisel sağlık verisidir.
              Yalnızca kendi hesabınızla erişilebilmesi için giriş yapmanız
              gerekir.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[18px] border border-[#e6dfd0] bg-[#f8f5ee] p-4">
              <p className="font-semibold text-[#2d2a24]">İlaç Saatlerim</p>
              <p className="mt-1 text-sm text-[#5c564b]">
                Sabah, öğle, akşam ve gece günlük takip çizelgesi
              </p>
            </div>
            <div className="rounded-[18px] border border-[#d8e1cd] bg-[#eef3e8] p-4">
              <p className="font-semibold text-[#2d2a24]">İlaçlarım</p>
              <p className="mt-1 text-sm text-[#5c564b]">
                Doktor dozu, kullanım amacı ve tarih takibi
              </p>
            </div>
            <div className="rounded-[18px] border border-[#ecd3c8] bg-[#faeae2] p-4">
              <p className="font-semibold text-[#2d2a24]">Geçmiş Reçeteler</p>
              <p className="mt-1 text-sm text-[#5c564b]">
                Önceki reçete tarihleri ve geçmiş kullanım kayıtları
              </p>
            </div>
            <div className="rounded-[18px] border border-[#e7dac1] bg-[#f7eedc] p-4">
              <p className="font-semibold text-[#2d2a24]">Kullanım Bilgileri</p>
              <p className="mt-1 text-sm text-[#5c564b]">
                Doktorun belirttiği sade talimatlar (AI değiştirmez)
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/login?next=/medications"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-6 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_8px_rgba(54,79,47,0.18)] transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              Giriş Yap
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-6 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              Yeni Hesap Oluştur
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
