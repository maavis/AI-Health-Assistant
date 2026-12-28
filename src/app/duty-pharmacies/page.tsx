import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { DutyPharmaciesHub } from "@/components/services/DutyPharmaciesHub";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Nöbetçi Eczaneler",
  description:
    "İl/ilçe seçimi veya konum izniyle nöbetçi eczane erişimi ve resmî TİTCK/e-Devlet sorgulama rehberi.",
};

export default function DutyPharmaciesPage() {
  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="space-y-3 rounded-[2rem] border border-[#dfc2b8] bg-[#f6ebe7] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="planned">Nöbetçi Eczane Rehberi</Badge>
            <Badge variant="neutral">Tahmini Veri Gösterilmez</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Nöbetçi <em className="italic">Eczaneler</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35] sm:text-lg">
            Gece, hafta sonu ve resmî tatillerde açık nöbetçi eczanelere
            güvenilir ve doğrulanmış kaynaklar üzerinden hızla ulaşın.
          </p>
        </section>

        <DutyPharmaciesHub />
      </Container>
    </div>
  );
}
