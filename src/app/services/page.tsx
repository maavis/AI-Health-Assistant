import type { Metadata } from "next";
import { HealthServicesHub } from "@/components/services/HealthServicesHub";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";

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
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">OpenStreetMap Canlı Konum Verisi</Badge>
            <Badge variant="neutral">Konumunuz Saklanmaz</Badge>
          </>
        }
        title={
          <>
            Yakınımdaki{" "}
            <em className="italic text-[#364f2f]">Sağlık Hizmetleri</em>
          </>
        }
        description="Çevrenizdeki eczaneleri, aile sağlığı merkezlerini harita ve büyük yazılı liste üzerinden görüntüleyin; yol tarifi alın veya kendi aile sağlığı merkezinizi seçin."
      />

      <HealthServicesHub initialSection={initialSection} />
    </div>
  );
}
