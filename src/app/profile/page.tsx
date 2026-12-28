import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { DeleteHealthProfileCard } from "@/components/profile/DeleteHealthProfileCard";
import { HealthProfileForm } from "@/components/profile/HealthProfileForm";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { signOutAction } from "@/lib/auth/actions";
import { getCurrentUserProfileData } from "@/lib/health/profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sağlık Profili",
  description:
    "RLS korumalı kişisel sağlık profili, alerji, kronik durum ve ilaç yönetimi.",
};

export default async function ProfilePage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?reason=config_missing");
  }

  const userData = await getCurrentUserProfileData();
  if (!userData) {
    redirect("/login?next=/profile&reason=session_required");
  }

  const { email, profile, healthProfile } = userData;
  const isNewHealthProfile = healthProfile === null;

  return (
    <div className="py-10 sm:py-14">
      <Container className="max-w-3xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="active">RLS Korumalı Oturum</Badge>
              {isNewHealthProfile ? (
                <Badge variant="planned">Profil Henüz Doldurulmadı</Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              Sağlık Profili ve Gizlilik
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Oturum açan hesap: <span className="font-medium">{email}</span>
            </p>
          </div>

          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Güvenli Çıkış
            </Button>
          </form>
        </div>

        <Alert variant="info" title="KVKK ve Veri Gizliliği Bilgilendirmesi">
          Girdiğiniz sağlık bilgileri özel nitelikli kişisel veri (PHI) olarak
          korunur. Verileriniz PostgreSQL Row Level Security (RLS) kurallarıyla
          yalnızca kendi hesabınıza izole edilir, sunucu loglarına yazılmaz ve
          istediğiniz zaman aşağıdan kalıcı olarak silinebilir. Bu uygulama
          tıbbi teşhis veya tedavi yerine geçmez.
        </Alert>

        {isNewHealthProfile ? (
          <Alert variant="warning" title="Sağlık profilinizi oluşturun">
            Henüz kayıtlı bir sağlık profiliniz bulunmuyor. Aşağıdaki temel
            bilgileri doldurarak ilerleyen fazlardaki asistan yanıtlarının ve
            doktor raporlarının size özel hazırlanmasını sağlayabilirsiniz.
          </Alert>
        ) : null}

        <Card>
          <HealthProfileForm
            initialValues={{
              fullName: profile?.full_name ?? "",
              ageRange: healthProfile?.age_range ?? "",
              biologicalSex: healthProfile?.biological_sex ?? "",
              bloodType: healthProfile?.blood_type ?? "",
              allergies: healthProfile?.allergies.join(", ") ?? "",
              chronicConditions:
                healthProfile?.chronic_conditions.join(", ") ?? "",
              medications: healthProfile?.medications.join(", ") ?? "",
              emergencyNote: healthProfile?.emergency_note ?? "",
              kvkkConsent: Boolean(profile?.kvkk_consent_at),
            }}
          />
        </Card>

        {!isNewHealthProfile ? <DeleteHealthProfileCard /> : null}
      </Container>
    </div>
  );
}
