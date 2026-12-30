import type { Metadata } from "next";
import { DutyPharmaciesHub } from "@/components/services/DutyPharmaciesHub";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Nöbetçi Eczaneler",
  description:
    "İl/ilçe seçimi veya konum izniyle nöbetçi eczane erişimi ve resmî TİTCK/e-Devlet sorgulama rehberi.",
};

export default function DutyPharmaciesPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        tone="peach"
        badges={
          <>
            <Badge variant="planned">Nöbetçi Eczane Rehberi</Badge>
            <Badge variant="neutral">Tahmini Veri Gösterilmez</Badge>
          </>
        }
        title={
          <>
            Nöbetçi <em className="italic text-[#364f2f]">Eczaneler</em>
          </>
        }
        description="Gece, hafta sonu ve resmî tatillerde açık nöbetçi eczanelere güvenilir ve doğrulanmış kaynaklar üzerinden hızla ulaşın."
      />

      <DutyPharmaciesHub />
    </div>
  );
}
