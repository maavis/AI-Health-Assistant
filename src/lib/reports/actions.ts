"use server";

import { revalidatePath } from "next/cache";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseHealthItemList } from "@/lib/validations/healthProfile";
import {
  healthReportSchema,
  reportIdSchema,
} from "@/lib/validations/report";

export interface ReportFormValues {
  readonly title: string;
  readonly summary: string;
  readonly symptoms: string;
  readonly symptomDuration: string;
  readonly severity: string;
  readonly medicalHistory: string;
  readonly medications: string;
  readonly additionalNotes: string;
  readonly conversationId: string;
  readonly userConfirmed: boolean;
}

export interface ReportActionState {
  readonly status: "idle" | "error" | "success";
  readonly message?: string;
  readonly reportId?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly values?: ReportFormValues;
}

export interface DeleteReportResult {
  readonly ok: boolean;
  readonly message: string;
}

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function toFieldErrors(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

function extractRawFormValues(formData: FormData): ReportFormValues {
  return {
    title: getStringField(formData, "title"),
    summary: getStringField(formData, "summary"),
    symptoms: getStringField(formData, "symptoms"),
    symptomDuration: getStringField(formData, "symptomDuration"),
    severity: getStringField(formData, "severity") || "unspecified",
    medicalHistory: getStringField(formData, "medicalHistory"),
    medications: getStringField(formData, "medications"),
    additionalNotes: getStringField(formData, "additionalNotes"),
    conversationId: getStringField(formData, "conversationId"),
    userConfirmed: formData.get("userConfirmed") === "on",
  };
}

/**
 * Creates a user-approved health report.
 * Derives user_id strictly from server-verified getUser() and requires explicit userConfirmed.
 */
export async function createHealthReportAction(
  _prevState: ReportActionState,
  formData: FormData,
): Promise<ReportActionState> {
  const rawValues = extractRawFormValues(formData);

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Veritabanı yapılandırması tamamlanmamış.",
      values: rawValues,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message: "Rapor kaydetmek için oturum açmanız gerekmektedir.",
      values: rawValues,
    };
  }

  const parsed = healthReportSchema.safeParse({
    title: rawValues.title,
    summary: rawValues.summary,
    symptoms: parseHealthItemList(rawValues.symptoms),
    symptomDuration: rawValues.symptomDuration,
    severity: rawValues.severity,
    medicalHistory: rawValues.medicalHistory,
    medications: parseHealthItemList(rawValues.medications),
    additionalNotes: rawValues.additionalNotes,
    conversationId: rawValues.conversationId.trim() || null,
    userConfirmed: rawValues.userConfirmed,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen rapor formundaki eksiklikleri veya hataları düzeltin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: rawValues,
    };
  }

  const conversationId = parsed.data.conversationId ?? null;

  if (conversationId) {
    const { data: ownedSession } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!ownedSession) {
      return {
        status: "error",
        message: "İlişkilendirilen sohbet oturumu hesabınıza ait değil.",
        values: rawValues,
      };
    }
  }

  const { data, error } = await supabase
    .from("health_reports")
    .insert({
      user_id: user.id,
      conversation_id: conversationId,
      title: parsed.data.title,
      summary: parsed.data.summary,
      symptoms: parsed.data.symptoms,
      symptom_duration: parsed.data.symptomDuration,
      severity: parsed.data.severity,
      medical_history: parsed.data.medicalHistory,
      medications: parsed.data.medications,
      additional_notes: parsed.data.additionalNotes,
    })
    .select("id")
    .single();

  if (error || !data) {
    logSafeSecurityEvent("health_report_create_failed", {
      code: error?.code ?? "db_error",
    });
    return {
      status: "error",
      message:
        "Rapor kaydedilirken bir sorun oluştu. Girdileriniz korundu; lütfen tekrar deneyin.",
      values: rawValues,
    };
  }

  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Sağlık raporunuz güvenle kaydedildi.",
    reportId: data.id,
    values: rawValues,
  };
}

/**
 * Updates an existing health report strictly owned by the authenticated user.
 */
export async function updateHealthReportAction(
  _prevState: ReportActionState,
  formData: FormData,
): Promise<ReportActionState> {
  const reportIdRaw = getStringField(formData, "reportId");
  const rawValues = extractRawFormValues(formData);

  const validId = reportIdSchema.safeParse(reportIdRaw);
  if (!validId.success) {
    return {
      status: "error",
      message: "Geçersiz rapor kimliği.",
      values: rawValues,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Veritabanı yapılandırması tamamlanmamış.",
      values: rawValues,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message: "Raporu güncellemek için oturum açmanız gerekmektedir.",
      values: rawValues,
    };
  }

  const parsed = healthReportSchema.safeParse({
    title: rawValues.title,
    summary: rawValues.summary,
    symptoms: parseHealthItemList(rawValues.symptoms),
    symptomDuration: rawValues.symptomDuration,
    severity: rawValues.severity,
    medicalHistory: rawValues.medicalHistory,
    medications: parseHealthItemList(rawValues.medications),
    additionalNotes: rawValues.additionalNotes,
    conversationId: rawValues.conversationId.trim() || null,
    userConfirmed: rawValues.userConfirmed,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen form alanlarındaki hataları düzeltin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: rawValues,
    };
  }

  const { data, error } = await supabase
    .from("health_reports")
    .update({
      title: parsed.data.title,
      summary: parsed.data.summary,
      symptoms: parsed.data.symptoms,
      symptom_duration: parsed.data.symptomDuration,
      severity: parsed.data.severity,
      medical_history: parsed.data.medicalHistory,
      medications: parsed.data.medications,
      additional_notes: parsed.data.additionalNotes,
    })
    .eq("id", validId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    logSafeSecurityEvent("health_report_update_failed", {
      code: error?.code ?? "not_found_or_denied",
    });
    return {
      status: "error",
      message:
        "Rapor güncellenemedi. Oturumunuzu kontrol edip tekrar deneyin.",
      values: rawValues,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/reports/${validId.data}`);

  return {
    status: "success",
    message: "Sağlık raporunuz güncellendi.",
    reportId: validId.data,
    values: {
      ...rawValues,
      title: parsed.data.title,
      summary: parsed.data.summary,
      symptoms: parsed.data.symptoms.join(", "),
      symptomDuration: parsed.data.symptomDuration,
      medicalHistory: parsed.data.medicalHistory,
      medications: parsed.data.medications.join(", "),
      additionalNotes: parsed.data.additionalNotes,
    },
  };
}

/**
 * Permanently deletes a health report owned by the authenticated user.
 */
export async function deleteHealthReportAction(
  reportId: string,
): Promise<DeleteReportResult> {
  const validId = reportIdSchema.safeParse(reportId);
  if (!validId.success) {
    return { ok: false, message: "Geçersiz rapor kimliği." };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Veritabanı yapılandırması tamamlanmamış." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Bu işlem için oturum açmanız gerekmektedir." };
  }

  const { error } = await supabase
    .from("health_reports")
    .delete()
    .eq("id", validId.data)
    .eq("user_id", user.id);

  if (error) {
    logSafeSecurityEvent("health_report_delete_failed", {
      code: error.code ?? "db_error",
    });
    return {
      ok: false,
      message: "Rapor silinemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/reports/${validId.data}`);

  return { ok: true, message: "Sağlık raporu kalıcı olarak silindi." };
}
