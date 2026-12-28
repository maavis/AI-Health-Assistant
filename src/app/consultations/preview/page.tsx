import type { Metadata } from "next";
import { ConsultationRoomExperience } from "@/components/consultations/ConsultationRoomExperience";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Kamera ve Mikrofon Hazırlığı",
  description:
    "Doktor görüşmesine katılmadan önce kamera ve mikrofonunuzu açık izinle test edin.",
};

export default function ConsultationPreviewPage() {
  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#d6cbb7] bg-[#ede5d8] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Görüşme Öncesi Kontrol</Badge>
            <Badge variant="neutral">Kayıt Yapılmaz</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Kamera ve Mikrofon <em className="italic text-[#4f6148]">Hazırlığı</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35]">
            Görüntülü veya sesli doktor görüşmeniz öncesinde kameranızı,
            mikrofonunuzu ve bekleme odası adımlarını önceden deneyebilirsiniz.
          </p>
        </section>

        <ConsultationRoomExperience
          consultationId={null}
          subject="Cihaz ve Bekleme Odası Hazırlık Testi"
          consultationType="video"
          consultationStatus="pending_integration"
          isPreviewMode
        />
      </Container>
    </div>
  );
}
