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
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25] sm:text-3xl">
              Hoş geldiniz, {displayName}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#5c5549]">
              Doktor görüşmesine hazırlık şikâyet raporlarınızı, son
              görüşmelerinizi ve temel sağlık profilinizi tek yerden güvenle
              yönetebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/chat"
              className="inline-flex min-h-[48px] items-center rounded-2xl bg-[#687c60] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#52644b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Sohbete Dön
            </Link>
            <Link
              href="/reports/new"
              className="inline-flex min-h-[48px] items-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-2.5 text-base font-semibold text-[#403d35] transition-colors hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Rapor Oluştur
            </Link>
          </div>
        </section>

        <section
          aria-label="Özet istatistikler"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Card className="space-y-2 bg-[#edf2ea] border-[#c8d6c1]">
            <p className="text-xs font-bold uppercase tracking-wide text-[#4f6148]">
              Toplam Rapor
            </p>
            <p className="font-heading text-3xl font-bold tabular-nums text-[#2e2b25]">
              {data.totalReportsCount}
            </p>
            <p className="text-sm text-[#403d35]">
              Hekim görüşmesine hazır kayıtlı şikâyet raporunuz
            </p>
          </Card>

          <Card className="space-y-2 bg-[#ede5d8] border-[#dcd2c0]">
            <p className="text-xs font-bold uppercase tracking-wide text-[#5c5549]">
              Son Görüşmeler
            </p>
            <p className="font-heading text-3xl font-bold tabular-nums text-[#2e2b25]">
              {data.recentSessions.length}
            </p>
            <Link
              href="/chat"
              className="inline-block text-sm font-semibold text-[#4f6148] underline-offset-4 hover:underline"
            >
              Sohbet geçmişine git →
            </Link>
          </Card>

          <Card className="space-y-2 bg-[#f6ebe7] border-[#dfc2b8] sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#72443a]">
                Sağlık Profili
              </p>
              <Badge variant={data.hasHealthProfile ? "active" : "planned"}>
                {data.hasHealthProfile ? "Kayıtlı" : "Eksik"}
              </Badge>
            </div>
            <p className="text-sm text-[#403d35]">
              {data.hasHealthProfile
                ? "Alerji, kronik durum ve ilaç bilgileriniz güncel."
                : "Raporlarınızın eksiksiz olması için sağlık profilinizi tamamlayın."}
            </p>
            <Link
              href="/profile"
              className="inline-block text-sm font-semibold text-[#4f6148] underline-offset-4 hover:underline"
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

          <aside
            aria-label="Son görüşmeler ve hızlı erişim"
            className="space-y-5 lg:col-span-4"
          >
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
                  Son Raporlar
                </h2>
                <Badge variant="neutral">{data.recentReports.length}</Badge>
              </div>
              {data.recentReports.length === 0 ? (
                <p className="text-sm leading-relaxed text-[#5c5549]">
                  Henüz oluşturulmuş rapor bulunmuyor.
                </p>
              ) : (
                <ul className="divide-y divide-[#ebe3d4]">
                  {data.recentReports.map((item) => (
                    <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/reports/${item.id}`}
                        className="block rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
                      >
                        <p className="truncate text-base font-semibold text-[#2e2b25] hover:text-[#4f6148]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#645e53]">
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
                <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
                  Son Görüşmeler
                </h2>
                <Link
                  href="/chat"
                  className="text-sm font-semibold text-[#4f6148] hover:underline"
                >
                  Tümü
                </Link>
              </div>

              {data.recentSessions.length === 0 ? (
                <p className="text-sm leading-relaxed text-[#5c5549]">
                  Henüz kayıtlı sohbet oturumu yok.
                </p>
              ) : (
                <ul className="divide-y divide-[#ebe3d4]">
                  {data.recentSessions.map((session) => (
                    <li
                      key={session.id}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Link
                        href={`/chat/${session.id}`}
                        className="min-w-0 flex-1 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
                      >
                        <p className="truncate text-base font-semibold text-[#2e2b25] hover:text-[#4f6148]">
                          {session.title}
                        </p>
                        <p className="text-xs text-[#645e53]">
                          {formatShortDate(session.updatedAt)}
                        </p>
                      </Link>
                      <Link
                        href={`/reports/new?conversationId=${session.id}`}
                        className="shrink-0 rounded-xl border border-[#d5cab7] bg-[#f7f3ea] px-3 py-1.5 text-xs font-semibold text-[#4f6148] hover:bg-[#edf2ea]"
                      >
                        Raporla
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
                Hızlı Erişim
              </h2>
              <div className="flex flex-col gap-2">
                <Link
                  href="/profile"
                  className="inline-flex min-h-[44px] items-center justify-between rounded-xl border border-[#e0d6c5] bg-[#fffdf9] px-3.5 text-sm font-semibold text-[#403d35] hover:bg-[#ede5d8]"
                >
                  <span>Sağlık Profili</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/services"
                  className="inline-flex min-h-[44px] items-center justify-between rounded-xl border border-[#e0d6c5] bg-[#fffdf9] px-3.5 text-sm font-semibold text-[#403d35] hover:bg-[#ede5d8]"
                >
                  <span>Sağlık Hizmetleri</span>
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
