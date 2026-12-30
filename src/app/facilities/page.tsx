import type { Metadata } from "next";
import { FacilitiesFinder } from "@/components/facilities/FacilitiesFinder";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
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
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">OpenStreetMap Canlı Veri</Badge>
            <Badge variant="neutral">Açık İzinli Konum / Manuel İl-İlçe</Badge>
          </>
        }
        title={
          <>
            Yakındaki{" "}
            <em className="italic text-[#364f2f]">Sağlık Kuruluşları</em>
          </>
        }
        description="Çevrenizdeki hastaneleri, doğrulanmış acil servisleri, aile sağlığı merkezlerini ve eczaneleri harita ve erişilebilir liste üzerinde görüntüleyin."
      />

      <FacilitiesFinder initialCategory={initialCategory} />
    </div>
  );
}
