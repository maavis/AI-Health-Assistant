import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { HealthServicesHub } from "@/components/services/HealthServicesHub";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Sağlık Hizmetleri",
  description:
    "Yakınımdaki eczaneler, aile sağlığı merkezleri, doktor bilgileri ve resmî randevu erişimi.",
};

interface ServicesPageProps {
  readonly searchParams: Promise<{
    readonly tab?: string;
  }>;
}

function parseTab(
  raw: string | undefined,
): "pharmacy" | "family_health" | "doctors" {
  if (raw === "family_health" || raw === "doctors" || raw === "pharmacy") {
    return raw;
  }
  return "pharmacy";
}

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const params = await searchParams;
  const initialSection = parseTab(params.tab);

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#e4dbcd] bg-[#eff6f2] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">OpenStreetMap Canlı Konum Verisi</Badge>
            <Badge variant="neutral">Konumunuz Saklanmaz</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2c2621] sm:text-4xl">
            Yakınımdaki <em className="italic">Sağlık Hizmetleri</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#4a423b] sm:text-lg">
            Çevrenizdeki eczaneleri, aile sağlığı merkezlerini harita ve büyük
            yazılı liste üzerinden görüntüleyin; yol tarifi alın veya kendi
            aile sağlığı merkezinizi seçin.
          </p>
        </section>

        <HealthServicesHub initialSection={initialSection} />
      </Container>
    </div>
  );
}
