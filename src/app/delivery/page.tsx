import type { Metadata } from "next";
import { DeliveryDemoTracker } from "@/components/delivery/DeliveryDemoTracker";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Teslimat Takibi (DEMO)",
  description:
    "Gelecekte mevzuata uygun hizmet entegrasyonuna hazır örnek teslimat takip arayüzü (yalnızca DEMO simülasyon).",
};

export default function DeliveryPage() {
  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-6">
        <section className="space-y-3 rounded-[2rem] border border-[#dfc2b8] bg-[#f6ebe7] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="planned">DEMO / SİMÜLASYON ARAYÜZÜ</Badge>
            <Badge variant="neutral">Gerçek İlaç Siparişi Başlatmaz</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Teslimat Takibi <em className="italic">(Demo Altyapı)</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35] sm:text-lg">
            Gelecekte yalnızca hukuki ve operasyonel onay süreçleri
            tamamlandığında etkinleştirilebilecek teslimat takip deneyiminin
            örnek simülasyon görünümü.
          </p>
        </section>

        <DeliveryDemoTracker />
      </Container>
    </div>
  );
}
