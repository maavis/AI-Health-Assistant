import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Container } from "@/components/layout/Container";
import { ReportForm } from "@/components/reports/ReportForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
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
    <div className="py-8 sm:py-12">
      <Container className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ← Kullanıcı Paneline Dön
          </Link>
          <Badge variant="active">{draftOriginLabel}</Badge>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Yeni Sağlık Şikâyeti Raporu
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Doktor görüşmesi öncesinde şikâyetlerinizi düzenli bir belge hâline
            getirin. Kaydetmeden önce tüm alanları gözden geçirebilirsiniz.
          </p>
        </div>

        <Card>
          <ReportForm mode="create" initialValues={initialValues} />
        </Card>
      </Container>
    </div>
  );
}
