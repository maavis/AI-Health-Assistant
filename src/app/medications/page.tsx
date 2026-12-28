import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { MedicationsHub } from "@/components/medications/MedicationsHub";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { loadMedicationsOverview } from "@/lib/medications/service";

export const metadata: Metadata = {
  title: "İlaçlarım ve Reçetelerim",
  description:
    "Doktorunuzun reçete ettiği ilaçları, sabah-öğle-akşam-gece saatlerini ve geçmiş reçetelerinizi güvenle takip edin.",
};

export default async function MedicationsPage() {
  const overview = await loadMedicationsOverview();

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#e4dbcd] bg-[#f5efe5] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Kişisel İlaç Takibi</Badge>
            <Badge variant="neutral">Yalnızca Size Özel (RLS Korumalı)</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2c2621] sm:text-4xl">
            İlaçlarım ve <em className="italic">Reçetelerim</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#4a423b] sm:text-lg">
            Düzenli kullandığınız ilaçları, sabah–öğle–akşam–gece saatlerinizi,
            geçmiş reçetelerinizi ve doktorunuzun belirttiği kullanım
            talimatlarını tek ekrandan kolayca takip edin.
          </p>
        </section>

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
          <Card className="space-y-5 border-[#d8cdbc] bg-white p-6 sm:p-8">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold text-[#2c2621]">
                İlaçlarınızı güvenle takip etmek için giriş yapın
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[#4a423b]">
                İlaç ve reçete bilgileriniz hassas kişisel sağlık verisidir.
                Yalnızca kendi hesabınızla erişilebilmesi için giriş yapmanız
                gerekir.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-[#fdf8ee] p-4">
                <p className="font-semibold text-[#2c2621]">İlaç Saatlerim</p>
                <p className="mt-1 text-sm text-[#5c5249]">
                  Sabah, öğle, akşam ve gece günlük takip çizelgesi
                </p>
              </div>
              <div className="rounded-2xl bg-[#eff6f2] p-4">
                <p className="font-semibold text-[#2c2621]">İlaçlarım</p>
                <p className="mt-1 text-sm text-[#5c5249]">
                  Doktor dozu, kullanım amacı ve tarih takibi
                </p>
              </div>
              <div className="rounded-2xl bg-[#f9ece8] p-4">
                <p className="font-semibold text-[#2c2621]">Geçmiş Reçeteler</p>
                <p className="mt-1 text-sm text-[#5c5249]">
                  Önceki reçete tarihleri ve geçmiş kullanım kayıtları
                </p>
              </div>
              <div className="rounded-2xl bg-[#f5efe5] p-4">
                <p className="font-semibold text-[#2c2621]">Kullanım Bilgileri</p>
                <p className="mt-1 text-sm text-[#5c5249]">
                  Doktorun belirttiği sade talimatlar (AI değiştirmez)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login?next=/medications"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#3d6b58] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#2f5747]"
              >
                Giriş Yap
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d8cdbc] bg-[#fffdf9] px-6 py-3 text-base font-semibold text-[#2c2621] transition-colors hover:bg-[#f3ede3]"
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
