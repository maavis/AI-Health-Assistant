import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@/components/layout/Container";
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
    redirect(`/login?next=${encodeURIComponent(`/reports/${id}`)}&reason=session_required`);
  }

  if (result.state === "not_found") {
    return (
      <div className="py-12 sm:py-16">
        <Container className="max-w-xl">
          <Card className="space-y-4 text-center">
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              Rapor bulunamadı
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Aradığınız sağlık raporu silinmiş olabilir veya mevcut kullanıcı
              hesabınıza ait değildir.
            </p>
            <div className="flex justify-center pt-1">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                Kullanıcı Paneline Dön
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 print:py-0">
      <Container className="max-w-4xl print:max-w-none print:px-0">
        <ReportDetailView report={result.report} />
      </Container>
    </div>
  );
}
