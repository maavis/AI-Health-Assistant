import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConsultationRoomExperience } from "@/components/consultations/ConsultationRoomExperience";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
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
      <div className="py-8 sm:py-12">
        <Container className="max-w-4xl">
          <Card className="space-y-5 bg-[#fffdf9] p-6 sm:p-8">
            <Badge variant="active">Güvenli Görüşme Odası</Badge>
            <h1 className="font-heading text-3xl font-semibold text-[#2e2b25]">
              Görüşme odasına erişmek için giriş yapın
            </h1>
            <p className="text-base leading-relaxed text-[#403d35]">
              Görüşme odalarına yalnızca talebin sahibi olan yetkili kullanıcı
              erişebilir.
            </p>
            <Link
              href={`/login?next=/consultations/${parsedId.data}/room`}
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white hover:bg-[#53664c]"
            >
              Giriş Yap
            </Link>
          </Card>
        </Container>
      </div>
    );
  }

  if (!result.consultation) {
    notFound();
  }

  const consultation = result.consultation;

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#d6cbb7] bg-[#ede5d8] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="active">Şifreli Görüşme Odası</Badge>
            <Badge variant="neutral">Acil Durumlarda 112</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Doktor Görüşmesi <em className="italic text-[#4f6148]">Hazırlık & Bekleme Odası</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35]">
            Görüşme konusu: <strong>{consultation.subject}</strong>
          </p>
        </section>

        <ConsultationRoomExperience
          consultationId={consultation.id}
          subject={consultation.subject}
          consultationType={consultation.consultation_type}
          consultationStatus={consultation.status}
          assignedDoctorName={consultation.assigned_doctor_name}
          assignedDoctorSpecialty={consultation.assigned_doctor_specialty}
          scheduledStartAt={consultation.scheduled_start_at}
        />
      </Container>
    </div>
  );
}
