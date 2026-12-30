import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReportDetailView } from "@/components/reports/ReportDetailView";
import { Card } from "@/components/ui/Card";
import { loadSingleHealthReport } from "@/lib/reports/service";

export const metadata: Metadata = {
  title: "Sağlık Raporu Detayı",
  description:
    "Kayıtlı sağlık şikâyeti raporunuzu inceleyin, düzenleyin veya yazdırın.",
};

interface ReportDetailPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function ReportDetailPage({
  params,
}: ReportDetailPageProps) {
  const { id } = await params;
  const result = await loadSingleHealthReport(id);

  if (result.state === "unauthenticated") {
    redirect(
      `/login?next=${encodeURIComponent(`/reports/${id}`)}&reason=session_required`,
    );
  }

  if (result.state === "not_found") {
    return (
      <div className="mx-auto max-w-xl py-8">
        <Card className="space-y-4 text-center">
          <h1 className="font-heading text-2xl font-bold text-[#2d2a24]">
            Rapor bulunamadı
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c564b]">
            Aradığınız sağlık raporu silinmiş olabilir veya mevcut kullanıcı
            hesabınıza ait değildir.
          </p>
          <div className="flex justify-center pt-1">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[46px] items-center rounded-full bg-[#46613e] px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#385031]"
            >
              Sağlık Raporlarına Dön
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl print:max-w-none print:p-0">
      <ReportDetailView report={result.report} />
    </div>
  );
}
