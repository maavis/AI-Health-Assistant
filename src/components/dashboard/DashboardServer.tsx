import Link from "next/link";
import { redirect } from "next/navigation";
import { ReportHistorySection } from "@/components/dashboard/ReportHistorySection";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { loadDashboardData } from "@/lib/reports/service";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface DashboardServerProps {
  readonly searchParams: {
    readonly q?: string;
    readonly dateRange?: string;
    readonly page?: string;
  };
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export async function DashboardServer({ searchParams }: DashboardServerProps) {
  if (!isSupabaseConfigured()) {
    redirect("/login?reason=config_missing");
  }

  const data = await loadDashboardData(searchParams);
  if (!data) {
    redirect("/login?next=/dashboard&reason=session_required");
  }

  const displayName = data.fullName || data.email.split("@")[0] || "Kullanıcı";

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant="active">Kişisel Sağlık Paneli · RLS Korumalı</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              Hoş geldiniz, {displayName}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Doktor görüşmesine hazırlık şikâyet raporlarınızı, son
              görüşmelerinizi ve temel sağlık profilinizi tek yerden güvenle
              yönetebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/chat"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Sohbete Dön
            </Link>
            <Link
              href="/reports/new"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Rapor Oluştur
            </Link>
          </div>
        </section>

        <section
          aria-label="Özet istatistikler"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Card className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Toplam Rapor
            </p>
            <p className="text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {data.totalReportsCount}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Hekim görüşmesine hazır kayıtlı şikâyet raporunuz
            </p>
          </Card>

          <Card className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Son Görüşmeler
            </p>
            <p className="text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {data.recentSessions.length}
            </p>
            <Link
              href="/chat"
              className="inline-block text-xs font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
            >
              Sohbet geçmişine git →
            </Link>
          </Card>

          <Card className="space-y-2 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Sağlık Profili
              </p>
              <Badge variant={data.hasHealthProfile ? "active" : "planned"}>
                {data.hasHealthProfile ? "Kayıtlı" : "Eksik"}
              </Badge>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {data.hasHealthProfile
                ? "Alerji, kronik durum ve ilaç bilgileriniz güncel."
                : "Raporlarınızın eksiksiz olması için sağlık profilinizi tamamlayın."}
            </p>
            <Link
              href="/profile"
              className="inline-block text-xs font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
            >
              Profili yönet →
            </Link>
          </Card>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReportHistorySection
              reports={data.reports}
              totalReportsCount={data.totalReportsCount}
              filteredReportsCount={data.filteredReportsCount}
              currentPage={data.currentPage}
              totalPages={data.totalPages}
              searchQuery={data.searchQuery}
              dateRange={data.dateRange}
            />
          </div>

          <aside aria-label="Son görüşmeler ve hızlı erişim" className="space-y-5 lg:col-span-4">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Son Raporlar
                </h2>
                <Badge variant="neutral">{data.recentReports.length}</Badge>
              </div>
              {data.recentReports.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Henüz oluşturulmuş rapor bulunmuyor.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {data.recentReports.map((item) => (
                    <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/reports/${item.id}`}
                        className="block rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      >
                        <p className="truncate text-sm font-medium text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-300">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatShortDate(item.createdAt)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Son Görüşmeler
                </h2>
                <Link
                  href="/chat"
                  className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                >
                  Tümü
                </Link>
              </div>

              {data.recentSessions.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Henüz kayıtlı sohbet oturumu yok.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {data.recentSessions.map((session) => (
                    <li
                      key={session.id}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Link
                        href={`/chat/${session.id}`}
                        className="min-w-0 flex-1 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      >
                        <p className="truncate text-sm font-medium text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-300">
                          {session.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatShortDate(session.updatedAt)}
                        </p>
                      </Link>
                      <Link
                        href={`/reports/new?conversationId=${session.id}`}
                        className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50 dark:border-slate-700 dark:text-teal-300 dark:hover:bg-teal-950/50"
                      >
                        Raporla
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Hızlı Erişim
              </h2>
              <div className="flex flex-col gap-2">
                <Link
                  href="/profile"
                  className="inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200 px-3.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-800/70"
                >
                  <span>Sağlık Profili</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/facilities"
                  className="inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200 px-3.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-800/70"
                >
                  <span>Yakındaki Sağlık Kuruluşları</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
}
