"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { deleteHealthReportAction } from "@/lib/reports/actions";
import {
  REPORT_SEVERITY_LABELS,
  type HealthReportListItem,
  type ReportDateRange,
} from "@/types/report";

interface ReportHistorySectionProps {
  readonly reports: readonly HealthReportListItem[];
  readonly totalReportsCount: number;
  readonly filteredReportsCount: number;
  readonly currentPage: number;
  readonly totalPages: number;
  readonly searchQuery: string;
  readonly dateRange: ReportDateRange;
}

const DATE_RANGE_LABELS: Record<ReportDateRange, string> = {
  all: "Tüm Tarihler",
  "7d": "Son 7 Gün",
  "30d": "Son 30 Gün",
  "90d": "Son 90 Gün",
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ReportHistorySection({
  reports,
  totalReportsCount,
  filteredReportsCount,
  currentPage,
  totalPages,
  searchQuery,
  dateRange,
}: ReportHistorySectionProps) {
  const router = useRouter();
  const [queryText, setQueryText] = useState(searchQuery);
  const [selectedRange, setSelectedRange] = useState<ReportDateRange>(dateRange);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly variant: "success" | "error";
    readonly message: string;
  } | null>(null);

  const hasActiveFilters = searchQuery.length > 0 || dateRange !== "all";

  const buildDashboardUrl = (
    nextQ: string,
    nextRange: ReportDateRange,
    nextPage: number,
  ): string => {
    const params = new URLSearchParams();
    const trimmed = nextQ.trim();
    if (trimmed) {
      params.set("q", trimmed);
    }
    if (nextRange !== "all") {
      params.set("dateRange", nextRange);
    }
    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }
    const qs = params.toString();
    return qs ? `/dashboard?${qs}` : "/dashboard";
  };

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(buildDashboardUrl(queryText, selectedRange, 1));
  };

  const handleClearFilters = () => {
    setQueryText("");
    setSelectedRange("all");
    router.push("/dashboard");
  };

  const handleConfirmDelete = async (reportId: string) => {
    setDeletingId(reportId);
    setFeedback(null);
    try {
      const result = await deleteHealthReportAction(reportId);
      setFeedback({
        variant: result.ok ? "success" : "error",
        message: result.message,
      });
      if (result.ok) {
        setConfirmDeleteId(null);
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="report-history-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2
            id="report-history-heading"
            className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50"
          >
            Rapor Geçmişi ({filteredReportsCount})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            En yeni raporlar üstte listelenir. Başlığa ve tarih aralığına göre
            filtreleyebilirsiniz.
          </p>
        </div>

        <Link
          href="/reports/new"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:text-sm dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          + Yeni Rapor Oluştur
        </Link>
      </div>

      <Card className="p-4">
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="space-y-1.5 sm:col-span-6">
            <Label htmlFor="dashboard-report-search">Başlığa göre ara</Label>
            <Input
              id="dashboard-report-search"
              type="search"
              maxLength={80}
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Örn. Boğaz ağrısı, baş ağrısı..."
            />
          </div>

          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="dashboard-date-range">Tarih aralığı</Label>
            <Select
              id="dashboard-date-range"
              value={selectedRange}
              onChange={(e) => {
                const next = e.target.value as ReportDateRange;
                setSelectedRange(next);
                router.push(buildDashboardUrl(queryText, next, 1));
              }}
            >
              {(Object.keys(DATE_RANGE_LABELS) as ReportDateRange[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {DATE_RANGE_LABELS[key]}
                  </option>
                ),
              )}
            </Select>
          </div>

          <div className="flex items-center gap-2 sm:col-span-3">
            <Button type="submit" className="flex-1">
              Ara
            </Button>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="secondary"
                onClick={handleClearFilters}
              >
                Temizle
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      {feedback ? (
        <Alert
          variant={feedback.variant}
          title={feedback.variant === "success" ? "Başarılı" : "Hata"}
        >
          {feedback.message}
        </Alert>
      ) : null}

      {reports.length === 0 ? (
        <Card className="py-10 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {totalReportsCount === 0
                ? "Henüz kayıtlı bir sağlık raporunuz yok"
                : "Arama kriterlerine uygun rapor bulunamadı"}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {totalReportsCount === 0
                ? "İlk görüşmenizden doktor görüşmesine hazırlık raporu oluşturabilir veya yeni rapor formuyla şikâyetlerinizi düzenleyebilirsiniz."
                : "Farklı bir başlık arayabilir veya aktif tarih filtrelerini temizleyebilirsiniz."}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClearFilters}
                >
                  Filtreleri Temizle
                </Button>
              ) : (
                <>
                  <Link
                    href="/chat"
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    Sohbete Git
                  </Link>
                  <Link
                    href="/reports/new"
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    Manuel Rapor Oluştur
                  </Link>
                </>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <ul className="space-y-3">
          {reports.map((report) => {
            const isConfirming = confirmDeleteId === report.id;
            const isDeleting = deletingId === report.id;

            return (
              <li key={report.id}>
                <Card className="space-y-3 p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/reports/${report.id}`}
                          className="text-base font-semibold text-slate-900 underline-offset-4 hover:text-teal-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-slate-50 dark:hover:text-teal-300"
                        >
                          {report.title}
                        </Link>
                        <Badge variant="neutral">
                          Şiddet: {REPORT_SEVERITY_LABELS[report.severity]}
                        </Badge>
                        {report.symptomsCount > 0 ? (
                          <Badge variant="active">
                            {report.symptomsCount} belirti
                          </Badge>
                        ) : null}
                      </div>

                      <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {report.summary}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Tarih: {formatShortDate(report.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/reports/${report.id}`}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      >
                        İncele / Yazdır
                      </Link>
                      {!isConfirming ? (
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(report.id)}
                          className="min-h-[44px] px-3 text-xs text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/50"
                        >
                          Sil
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {isConfirming ? (
                    <div
                      role="group"
                      aria-label="Rapor silme onayı"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs dark:border-rose-900 dark:bg-rose-950/40"
                    >
                      <span className="font-medium text-rose-900 dark:text-rose-200">
                        Bu rapor kalıcı olarak silinsin mi?
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="danger"
                          isLoading={isDeleting}
                          loadingText="Siliniyor..."
                          onClick={() => void handleConfirmDelete(report.id)}
                          className="min-h-[36px] px-3 py-1 text-xs"
                        >
                          Evet, Sil
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-3 py-1 text-xs"
                        >
                          Vazgeç
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Rapor sayfalama"
          className="flex items-center justify-between gap-3 pt-2"
        >
          <span className="text-xs text-slate-600 dark:text-slate-400">
            Sayfa {currentPage} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={buildDashboardUrl(searchQuery, dateRange, currentPage - 1)}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                ← Önceki
              </Link>
            ) : null}
            {currentPage < totalPages ? (
              <Link
                href={buildDashboardUrl(searchQuery, dateRange, currentPage + 1)}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Sonraki →
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </section>
  );
}
