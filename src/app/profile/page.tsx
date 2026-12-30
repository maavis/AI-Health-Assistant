import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeleteHealthProfileCard } from "@/components/profile/DeleteHealthProfileCard";
import { HealthProfileForm } from "@/components/profile/HealthProfileForm";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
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
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        tone="sage"
        badges={
          <>
            <Badge variant="active">RLS Korumalı Oturum</Badge>
            {isNewHealthProfile ? (
              <Badge variant="planned">Profil Henüz Doldurulmadı</Badge>
            ) : null}
          </>
        }
        title={
          <>
            Sağlık Profili ve{" "}
            <em className="italic text-[#364f2f]">Gizlilik</em>
          </>
        }
        description={
          <>
            Oturum açan hesap:{" "}
            <span className="font-semibold text-[#2d2a24]">{email}</span>
          </>
        }
        aside={
          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Güvenli Çıkış
            </Button>
          </form>
        }
      />

      <Alert variant="info" title="KVKK ve Veri Gizliliği Bilgilendirmesi">
        Girdiğiniz sağlık bilgileri özel nitelikli kişisel veri (PHI) olarak
        korunur. Verileriniz PostgreSQL Row Level Security (RLS) kurallarıyla
        yalnızca kendi hesabınıza izole edilir, sunucu loglarına yazılmaz ve
        istediğiniz zaman aşağıdan kalıcı olarak silinebilir. Bu uygulama tıbbi
        teşhis veya tedavi yerine geçmez.
      </Alert>

      {isNewHealthProfile ? (
        <Alert variant="warning" title="Sağlık profilinizi oluşturun">
          Henüz kayıtlı bir sağlık profiliniz bulunmuyor. Aşağıdaki temel
          bilgileri doldurarak asistan yanıtlarının ve doktor raporlarının size
          özel hazırlanmasını sağlayabilirsiniz.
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
    </div>
  );
}
