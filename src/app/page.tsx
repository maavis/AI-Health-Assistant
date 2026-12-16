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
    name: "Supabase",
    description:
      "SSR ve istemci SDK temel altyapısı kuruldu; veritabanı, kimlik doğrulama ve RLS Faz 3'te entegre edilecek.",
    status: "active",
    statusLabel: "Altyapı Hazır",
  },
  {
    id: "openai",
    name: "OpenAI API",
    description:
      "Yapay zekâ destekli sağlık asistanı motoru Faz 4'te sunucu tarafında entegre edilecek.",
    status: "planned",
    statusLabel: "Planlanan · Faz 4",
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
        <section className="space-y-4">
          <Badge variant="active">Proje Altyapısı Kuruldu</Badge>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {appConfig.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            İlk aşama olan temel proje altyapısı, modüler klasör yapısı, sıkı
            tip güvenliği ve güvenlik başlıklarıyla hazırlandı. Bir sonraki
            fazlarda kimlik doğrulama, veritabanı ve yapay zeka entegrasyonları
            eklenecektir.
          </p>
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

