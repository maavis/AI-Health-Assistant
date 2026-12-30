import type { Metadata } from "next";
import { DeliveryDemoTracker } from "@/components/delivery/DeliveryDemoTracker";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Teslimat Takibi (DEMO)",
  description:
    "Gelecekte mevzuata uygun hizmet entegrasyonuna hazır örnek teslimat takip arayüzü (yalnızca DEMO simülasyon).",
};

export default function DeliveryPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        tone="peach"
        badges={
          <>
            <Badge variant="planned">DEMO / SİMÜLASYON ARAYÜZÜ</Badge>
            <Badge variant="neutral">Gerçek İlaç Siparişi Başlatmaz</Badge>
          </>
        }
        title={
          <>
            Teslimat Takibi{" "}
            <em className="italic text-[#364f2f]">(Demo Altyapı)</em>
          </>
        }
        description="Gelecekte yalnızca hukuki ve operasyonel onay süreçleri tamamlandığında etkinleştirilebilecek teslimat takip deneyiminin örnek simülasyon görünümü."
      />

      <DeliveryDemoTracker />
    </div>
  );
}
