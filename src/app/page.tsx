import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { appConfig } from "@/lib/config";
import type { DirectoryEntry, InfrastructureItem } from "@/types";

const INFRASTRUCTURE_ITEMS: readonly InfrastructureItem[] = [
  {
    id: "nextjs",
    name: "Next.js App Router",
    description:
      "Sunucu ve istemci bileşenlerini destekleyen modern yönlendirme ve temel güvenlik başlıkları.",
    status: "active",
    statusLabel: "Aktif",
  },
  {
    id: "typescript",
    name: "TypeScript Strict Mode",
    description:
      "Sıkı tip denetimi ile erken hata tespiti ve güvenli, sürdürülebilir kod tabanı.",
    status: "active",
    statusLabel: "Aktif",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    description:
      "Responsive ve erişilebilir arayüzler için yapılandırılmış modern stil altyapısı.",
    status: "active",
    statusLabel: "Aktif",
  },
  {
    id: "eslint",
    name: "ESLint",
    description:
      "Next.js Core Web Vitals ve TypeScript kurallarıyla otomatik kod kalitesi denetimi.",
    status: "active",
    statusLabel: "Aktif",
  },
  {
    id: "supabase",
    name: "Supabase Auth & RLS",
    description:
      "PostgreSQL profilleri, kullanıcı bazlı Row Level Security, oturum yenileme ve sağlık profili katmanı hazırlandı.",
    status: "active",
    statusLabel: "Aktif · Faz 3",
  },
  {
    id: "openai",
    name: "OpenAI & Akıllı Sohbet",
    description:
      "Sunucu tarafı akışlı SSE API (/api/assistant/chat), PII minimizasyonu ve mobil uyumlu sohbet arayüzü (/chat) hazırlandı.",
    status: "active",
    statusLabel: "Aktif · Faz 4–5",
  },
];

const DIRECTORY_ENTRIES: readonly DirectoryEntry[] = [
  { path: "src/app/", purpose: "App Router sayfaları, düzen ve genel stiller" },
  {
    path: "src/components/",
    purpose: "Tekrar kullanılabilir arayüz ve sayfa düzeni bileşenleri",
  },
  {
    path: "src/lib/",
    purpose: "Ortak yardımcı fonksiyonlar ve uygulama yapılandırması",
  },
  { path: "src/hooks/", purpose: "Özel React hook modülleri" },
  { path: "src/types/", purpose: "Paylaşılan TypeScript tip tanımları" },
  { path: "public/", purpose: "Statik varlıklar ve ikonlar" },
];

export default function HomePage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-12">
        <section className="space-y-5">
          <Badge variant="active">Faz 9 · Sağlık Raporlama ve Panel</Badge>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {appConfig.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Güvenli kimlik doğrulama, RLS korumalı sağlık profili, OpenAI
            sağlık asistanı, Türkçe sesli giriş, 8 kategorili 112 acil durum
            kontrolü, yakındaki sağlık kuruluşları haritası ve doktor
            görüşmesine yönelik yazdırılabilir şikâyet raporları hazırlandı.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Kullanıcı Paneli
            </Link>
            <Link
              href="/chat"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Sohbete Başla
            </Link>
            <Link
              href="/facilities"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-300 dark:hover:bg-teal-950/60"
            >
              Yakındaki Kuruluşlar
            </Link>
          </div>
        </section>

        <section aria-labelledby="stack-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="stack-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Teknoloji Altyapısı
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Kurulu temel katmanlar ve ilerleyen fazlarda eklenecek
              entegrasyonlar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INFRASTRUCTURE_ITEMS.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {item.name}
                    </h3>
                    <Badge variant={item.status}>{item.statusLabel}</Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="structure-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="structure-heading"
              className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Modüler Klasör Yapısı
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sürdürülebilir geliştirme için ayrıştırılmış temel dizinler.
            </p>
          </div>

          <Card className="p-0 overflow-hidden">
            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {DIRECTORY_ENTRIES.map((entry) => (
                <li
                  key={entry.path}
                  className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <code className="font-mono text-sm font-medium text-teal-700 dark:text-teal-300">
                    {entry.path}
                  </code>
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {entry.purpose}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </Container>
    </div>
  );
}

