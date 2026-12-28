"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReportForm } from "@/components/reports/ReportForm";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { deleteHealthReportAction } from "@/lib/reports/actions";
import {
  REPORT_DISCLAIMER_TR,
  REPORT_SEVERITY_LABELS,
  type HealthReportItem,
} from "@/types/report";

interface ReportDetailViewProps {
  readonly report: HealthReportItem;
}

function formatDateTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ReportDetailView({ report }: ReportDetailViewProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteHealthReportAction(report.id);
      if (!result.ok) {
        setDeleteError(result.message);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ← Kullanıcı Paneline Dön
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={handlePrint}>
            Yazdır / PDF Kaydet
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setIsEditing((prev) => !prev);
              setIsConfirmingDelete(false);
            }}
          >
            {isEditing ? "Önizlemeye Dön" : "Düzenle"}
          </Button>
          {report.conversationId ? (
            <Link
              href={`/chat/${report.conversationId}`}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              İlgili Sohbete Git
            </Link>
          ) : null}
          {!isConfirmingDelete ? (
            <Button
              type="button"
              variant="danger"
              onClick={() => setIsConfirmingDelete(true)}
            >
              Sil
            </Button>
          ) : null}
        </div>
      </div>

      {deleteError ? (
        <div className="print:hidden">
          <Alert variant="error" title="Silme işlemi başarısız">
            {deleteError}
          </Alert>
        </div>
      ) : null}

      {isConfirmingDelete ? (
        <Card className="border-rose-300 bg-rose-50/70 print:hidden dark:border-rose-900 dark:bg-rose-950/40">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                Bu sağlık raporunu kalıcı olarak silmek istiyor musunuz?
              </p>
              <p className="text-xs text-rose-800 dark:text-rose-300">
                Bu işlem geri alınamaz. İlişkili sohbet oturumu silinmez.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="danger"
                isLoading={isDeleting}
                loadingText="Siliniyor..."
                onClick={() => void handleDelete()}
              >
                Evet, Kalıcı Olarak Sil
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isDeleting}
                onClick={() => setIsConfirmingDelete(false)}
              >
                Vazgeç
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {isEditing ? (
        <Card className="print:hidden">
          <ReportForm
            mode="edit"
            reportId={report.id}
            initialValues={{
              title: report.title,
              summary: report.summary,
              symptoms: report.symptoms.join(", "),
              symptomDuration: report.symptomDuration,
              severity: report.severity,
              medicalHistory: report.medicalHistory,
              medications: report.medications.join(", "),
              additionalNotes: report.additionalNotes,
              conversationId: report.conversationId ?? "",
              userConfirmed: true,
            }}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => {
              setIsEditing(false);
              router.refresh();
            }}
          />
        </Card>
      ) : (
        <article className="report-print-sheet space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/90">
          <header className="space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="active">AI Health Assistant · Şikâyet Raporu</Badge>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Oluşturulma: {formatDateTr(report.createdAt)}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {report.title}
            </h1>

            <div
              role="note"
              className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100"
            >
              <strong className="font-semibold">Tıbbi Sorumluluk Reddi:</strong>{" "}
              {REPORT_DISCLAIMER_TR}
            </div>
          </header>

          <section className="report-print-section space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
              1. Şikâyetin Özeti
            </h2>
            <p className="max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {report.summary}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <section className="report-print-section space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                2. Belirtiler
              </h2>
              {report.symptoms.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {report.symptoms.map((symptom) => (
                    <li key={symptom}>{symptom}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Belirtilmedi
                </p>
              )}
            </section>

            <section className="report-print-section space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  3. Başlangıç Zamanı ve Süresi
                </h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {report.symptomDuration || "Belirtilmedi"}
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  4. İfade Edilen Şiddet
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {REPORT_SEVERITY_LABELS[report.severity]}
                </p>
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <section className="report-print-section space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                5. Paylaşılan Sağlık Geçmişi
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {report.medicalHistory || "Belirtilmedi"}
              </p>
            </section>

            <section className="report-print-section space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                6. Bildirilen İlaçlar
              </h2>
              {report.medications.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {report.medications.map((med) => (
                    <li key={med}>{med}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Belirtilmedi
                </p>
              )}
            </section>
          </div>

          <section className="report-print-section space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
              7. Ek Açıklamalar
            </h2>
            <p className="max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {report.additionalNotes || "Belirtilmedi"}
            </p>
          </section>

          <footer className="report-print-section border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <p>
              <strong>Rapor Tarihi:</strong> {formatDateTr(report.createdAt)} ·{" "}
              <strong>Son Güncelleme:</strong> {formatDateTr(report.updatedAt)}
            </p>
            <p className="mt-1">
              <strong>Gizlilik Bilgilendirmesi:</strong> Bu belge kullanıcıya
              özel oturumda oluşturulmuş olup kişisel sağlık verisi (PHI)
              içerebilir. Yalnızca hekiminizle paylaşmanız önerilir.
            </p>
          </footer>
        </article>
      )}
    </div>
  );
}
