import type { Metadata } from "next";
import { ConsultationRoomExperience } from "@/components/consultations/ConsultationRoomExperience";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Kamera ve Mikrofon Hazırlığı",
  description:
    "Doktor görüşmesine katılmadan önce kamera ve mikrofonunuzu açık izinle test edin.",
};

export default function ConsultationPreviewPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">Görüşme Öncesi Kontrol</Badge>
            <Badge variant="neutral">Kayıt Yapılmaz</Badge>
          </>
        }
        title={
          <>
            Kamera ve Mikrofon{" "}
            <em className="italic text-[#364f2f]">Hazırlığı</em>
          </>
        }
        description="Görüntülü veya sesli doktor görüşmeniz öncesinde kameranızı, mikrofonunuzu ve bekleme odası adımlarını önceden deneyebilirsiniz."
      />

      <ConsultationRoomExperience
        consultationId={null}
        subject="Cihaz ve Bekleme Odası Hazırlık Testi"
        consultationType="video"
        consultationStatus="pending_integration"
        isPreviewMode
      />
    </div>
  );
}
