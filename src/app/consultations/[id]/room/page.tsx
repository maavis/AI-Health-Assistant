import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConsultationRoomExperience } from "@/components/consultations/ConsultationRoomExperience";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadConsultationById } from "@/lib/consultations/service";
import { consultationIdSchema } from "@/lib/validations/consultation";

export const metadata: Metadata = {
  title: "Görüşme Hazırlık ve Bekleme Odası",
  description:
    "Şifayı Kaptım doktor görüşmesi öncesi kamera, mikrofon kontrolü ve bekleme odası.",
};

export default async function ConsultationRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = consultationIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const result = await loadConsultationById(parsedId.data);

  if (!result.isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Card className="space-y-5 p-6 sm:p-8">
          <Badge variant="active">Güvenli Görüşme Odası</Badge>
          <h1 className="font-heading text-3xl font-semibold text-[#2d2a24]">
            Görüşme odasına erişmek için giriş yapın
          </h1>
          <p className="text-[15px] leading-relaxed text-[#464137]">
            Görüşme odalarına yalnızca talebin sahibi olan yetkili kullanıcı
            erişebilir.
          </p>
          <div>
            <Link
              href={`/login?next=/consultations/${parsedId.data}/room`}
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#385031]"
            >
              Giriş Yap
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!result.consultation) {
    notFound();
  }

  const consultation = result.consultation;

  return (
    <div className="space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">Şifreli Görüşme Odası</Badge>
            <Badge variant="neutral">Acil Durumlarda 112</Badge>
          </>
        }
        title={
          <>
            Doktor Görüşmesi{" "}
            <em className="italic text-[#364f2f]">Hazırlık & Bekleme Odası</em>
          </>
        }
        description={
          <>
            Görüşme konusu: <strong>{consultation.subject}</strong>
          </>
        }
      />

      <ConsultationRoomExperience
        consultationId={consultation.id}
        subject={consultation.subject}
        consultationType={consultation.consultation_type}
        consultationStatus={consultation.status}
        assignedDoctorName={consultation.assigned_doctor_name}
        assignedDoctorSpecialty={consultation.assigned_doctor_specialty}
        scheduledStartAt={consultation.scheduled_start_at}
      />
    </div>
  );
}
