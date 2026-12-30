import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ReportForm } from "@/components/reports/ReportForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { listSessionMessages } from "@/lib/ai/chatService";
import { generateHealthReportDraft } from "@/lib/reports/draftGenerator";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Yeni Sağlık Raporu Oluştur",
  description:
    "Hekim görüşmesine hazırlık amacıyla düzenli şikâyet raporu oluşturun.",
};

interface NewReportPageProps {
  readonly searchParams: Promise<{
    readonly conversationId?: string;
  }>;
}

const uuidSchema = z.string().uuid();

export default async function NewReportPage({
  searchParams,
}: NewReportPageProps) {
  if (!isSupabaseConfigured()) {
    redirect("/login?reason=config_missing");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/reports/new&reason=session_required");
  }

  const params = await searchParams;
  const parsedConv = uuidSchema.safeParse(params.conversationId);

  const healthProfileRes = await supabase
    .from("health_profiles")
    .select("allergies, chronic_conditions, medications, emergency_note")
    .eq("user_id", user.id)
    .maybeSingle();

  const healthProfile = healthProfileRes.data ?? null;

  let initialValues = {
    title: "",
    summary: "",
    symptoms: "",
    symptomDuration: "",
    severity: "unspecified",
    medicalHistory: [
      healthProfile?.chronic_conditions.length
        ? `Kronik durumlar: ${healthProfile.chronic_conditions.join(", ")}`
        : "",
      healthProfile?.allergies.length
        ? `Bilinen alerjiler: ${healthProfile.allergies.join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join(" | "),
    medications: healthProfile?.medications.join(", ") ?? "",
    additionalNotes: "",
    conversationId: "",
    userConfirmed: false,
  };

  let draftOriginLabel = "Manuel Hazırlık Formu";

  if (parsedConv.success) {
    const [sessionRes, messages] = await Promise.all([
      supabase
        .from("chat_sessions")
        .select("id, title")
        .eq("id", parsedConv.data)
        .eq("user_id", user.id)
        .maybeSingle(),
      listSessionMessages(supabase, user.id, parsedConv.data, 40),
    ]);

    if (sessionRes.data && messages.some((m) => m.role === "user")) {
      const draft = await generateHealthReportDraft({
        sessionId: sessionRes.data.id,
        sessionTitle: sessionRes.data.title,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        healthProfile,
      });

      initialValues = {
        title: draft.title,
        summary: draft.summary,
        symptoms: draft.symptoms.join(", "),
        symptomDuration: draft.symptomDuration,
        severity: draft.severity,
        medicalHistory: draft.medicalHistory,
        medications: draft.medications.join(", "),
        additionalNotes: draft.additionalNotes,
        conversationId: draft.conversationId ?? sessionRes.data.id,
        userConfirmed: false,
      };
      draftOriginLabel =
        draft.generatedBy === "ai"
          ? "Görüşmeden Hazırlanan Yapay Zekâ Taslağı"
          : "Görüşmeden Hazırlanan Özet Taslak";
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[40px] items-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-4 text-sm font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
        >
          ← Raporlara Dön
        </Link>
        <Badge variant="active">{draftOriginLabel}</Badge>
      </div>

      <PageHeader
        tone="sage"
        title={
          <>
            Yeni Sağlık Şikâyeti{" "}
            <em className="italic text-[#364f2f]">Raporu</em>
          </>
        }
        description="Doktor görüşmesi öncesinde şikâyetlerinizi düzenli bir belge hâline getirin. Kaydetmeden önce tüm alanları gözden geçirebilirsiniz."
      />

      <Card>
        <ReportForm mode="create" initialValues={initialValues} />
      </Card>
    </div>
  );
}
