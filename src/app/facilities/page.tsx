import type { Metadata } from "next";
import { FacilitiesFinder } from "@/components/facilities/FacilitiesFinder";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import {
  FACILITY_CATEGORIES,
  type FacilityCategory,
} from "@/types/facilities";

export const metadata: Metadata = {
  title: "Yakındaki Sağlık Kuruluşları",
  description:
    "Açık izinli konum veya manuel il/ilçe seçimiyle yakındaki hastane, acil servis, aile sağlığı merkezi ve eczaneleri bulun.",
};

interface FacilitiesPageProps {
  readonly searchParams: Promise<{
    readonly category?: string;
  }>;
}

function parseInitialCategory(raw: string | undefined): FacilityCategory {
  if (raw && (FACILITY_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as FacilityCategory;
  }
  return "all";
}

export default async function FacilitiesPage({
  searchParams,
}: FacilitiesPageProps) {
  const params = await searchParams;
  const initialCategory = parseInitialCategory(params.category);

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">OpenStreetMap Canlı Veri</Badge>
            <Badge variant="neutral">Açık İzinli Konum / Manuel İl-İlçe</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Yakındaki Sağlık Kuruluşları
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Çevrenizdeki hastaneleri, doğrulanmış acil servisleri, aile sağlığı
            merkezlerini ve eczaneleri harita ve erişilebilir liste üzerinde
            görüntüleyin.
          </p>
        </section>

        <FacilitiesFinder initialCategory={initialCategory} />
      </Container>
    </div>
  );
}
