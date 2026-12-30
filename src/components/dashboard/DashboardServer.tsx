import Link from "next/link";
import { redirect } from "next/navigation";
import { ReportHistorySection } from "@/components/dashboard/ReportHistorySection";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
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
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <Badge variant="active">Kişisel Sağlık Paneli · RLS Korumalı</Badge>
        }
        title={
          <>
            Sağlık Raporlarım,{" "}
            <em className="italic text-[#364f2f]">{displayName}</em>
          </>
        }
        description="Doktor görüşmesine hazırlık şikâyet raporlarınızı, son görüşmelerinizi ve temel sağlık profilinizi tek yerden güvenle yönetebilirsiniz."
        actions={
          <>
            <Link
              href="/reports/new"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#46613e] px-5 py-2 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(54,79,47,0.18)] transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              + Yeni Rapor Oluştur
            </Link>
            <Link
              href="/chat"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-5 py-2 text-sm font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              Sohbete Dön
            </Link>
          </>
        }
      />

      <section
        aria-label="Özet istatistikler"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Card tone="sage" className="space-y-1.5">
          <p className="text-xs font-bold tracking-wide text-[#364f2f] uppercase">
            Toplam Rapor
          </p>
          <p className="font-heading text-3xl font-bold tabular-nums text-[#2d2a24]">
            {data.totalReportsCount}
          </p>
          <p className="text-sm text-[#464137]">
            Hekim görüşmesine hazır kayıtlı şikâyet raporunuz
          </p>
        </Card>

        <Card tone="sand" className="space-y-1.5">
          <p className="text-xs font-bold tracking-wide text-[#5c564b] uppercase">
            Son Görüşmeler
          </p>
          <p className="font-heading text-3xl font-bold tabular-nums text-[#2d2a24]">
            {data.recentSessions.length}
          </p>
          <Link
            href="/chat"
            className="inline-block text-sm font-semibold text-[#364f2f] underline-offset-4 hover:underline"
          >
            Sohbet geçmişine git →
          </Link>
        </Card>

        <Card tone="peach" className="space-y-1.5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-wide text-[#7a3e31] uppercase">
              Sağlık Profili
            </p>
            <Badge variant={data.hasHealthProfile ? "active" : "planned"}>
              {data.hasHealthProfile ? "Kayıtlı" : "Eksik"}
            </Badge>
          </div>
          <p className="text-sm text-[#464137]">
            {data.hasHealthProfile
              ? "Alerji, kronik durum ve ilaç bilgileriniz güncel."
              : "Raporlarınızın eksiksiz olması için sağlık profilinizi tamamlayın."}
          </p>
          <Link
            href="/profile"
            className="inline-block text-sm font-semibold text-[#364f2f] underline-offset-4 hover:underline"
          >
            Profili yönet →
          </Link>
        </Card>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
          className="space-y-4 lg:col-span-4"
        >
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold text-[#2d2a24]">
                Son Raporlar
              </h2>
              <Badge variant="neutral">{data.recentReports.length}</Badge>
            </div>
            {data.recentReports.length === 0 ? (
              <p className="text-sm leading-relaxed text-[#5c564b]">
                Henüz oluşturulmuş rapor bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-[#efe9dc]">
                {data.recentReports.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/reports/${item.id}`}
                      className="block rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
                    >
                      <p className="truncate text-[15px] font-semibold text-[#2d2a24] hover:text-[#364f2f]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#5c564b]">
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
              <h2 className="font-heading text-lg font-semibold text-[#2d2a24]">
                Son Görüşmeler
              </h2>
              <Link
                href="/chat"
                className="text-sm font-semibold text-[#364f2f] hover:underline"
              >
                Tümü
              </Link>
            </div>

            {data.recentSessions.length === 0 ? (
              <p className="text-sm leading-relaxed text-[#5c564b]">
                Henüz kayıtlı sohbet oturumu yok.
              </p>
            ) : (
              <ul className="divide-y divide-[#efe9dc]">
                {data.recentSessions.map((session) => (
                  <li
                    key={session.id}
                    className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <Link
                      href={`/chat/${session.id}`}
                      className="min-w-0 flex-1 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
                    >
                      <p className="truncate text-[15px] font-semibold text-[#2d2a24] hover:text-[#364f2f]">
                        {session.title}
                      </p>
                      <p className="text-xs text-[#5c564b]">
                        {formatShortDate(session.updatedAt)}
                      </p>
                    </Link>
                    <Link
                      href={`/reports/new?conversationId=${session.id}`}
                      className="shrink-0 rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-3 py-1 text-xs font-semibold text-[#364f2f] hover:bg-[#eef3e8]"
                    >
                      Raporla
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="font-heading text-lg font-semibold text-[#2d2a24]">
              Hızlı Erişim
            </h2>
            <div className="flex flex-col gap-2">
              <Link
                href="/profile"
                className="inline-flex min-h-[42px] items-center justify-between rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-4 text-sm font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
              >
                <span>Sağlık Profili</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-[42px] items-center justify-between rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-4 text-sm font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
              >
                <span>Sağlık Hizmetleri</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
