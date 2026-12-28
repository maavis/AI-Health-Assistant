"use server";

import { revalidatePath } from "next/cache";
import { detectEmergencySymptoms } from "@/lib/emergency/detectEmergency";
import type { EmergencyCategoryCode } from "@/lib/emergency/categories";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import {
  isMissingTableError,
  isRlsOrPermissionError,
} from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  consultationIdSchema,
  consultationRequestSchema,
} from "@/lib/validations/consultation";

export interface ConsultationActionResult {
  readonly status: "idle" | "success" | "error" | "emergency";
  readonly message?: string;
  readonly createdId?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly emergencyCategories?: readonly EmergencyCategoryCode[];
}

function getString(formData: FormData, key: string): string {
  const val = formData.get(key);
  return typeof val === "string" ? val : "";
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

export async function createConsultationRequestAction(
  _prevState: ConsultationActionResult,
  formData: FormData,
): Promise<ConsultationActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Veritabanı bağlantısı henüz yapılandırılmamış.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Görüşme talebi oluşturmak için oturum açmanız gerekir.",
    };
  }

  const rawReportId = getString(formData, "attachedReportId").trim();
  const parsed = consultationRequestSchema.safeParse({
    consultationType: getString(formData, "consultationType"),
    preferredTimeWindow: getString(formData, "preferredTimeWindow"),
    subject: getString(formData, "subject"),
    complaintSummary: getString(formData, "complaintSummary"),
    attachedReportId: rawReportId ? rawReportId : null,
    integrationAcknowledged: formData.get("integrationAcknowledged") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen görüşme talebi formundaki zorunlu alanları kontrol edin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  // Priority #1: AI-independent 8-category emergency check (Turkey 112)
  const emergencyCheck = detectEmergencySymptoms(
    `${parsed.data.subject} ${parsed.data.complaintSummary}`,
  );
  if (emergencyCheck.isEmergency) {
    logSafeSecurityEvent("consultation_blocked_emergency", {
      category: emergencyCheck.primaryCategory ?? "unknown",
    });
    return {
      status: "emergency",
      message:
        "Yazdığınız ifadeler acil tıbbi değerlendirme gerektirebilecek belirtiler içeriyor. Online görüşme talebi yerine lütfen derhal 112 Acil Çağrı Merkezi'ni arayın veya en yakın acil servise başvurun.",
      emergencyCategories: emergencyCheck.matchedCategories,
    };
  }

  const { data: inserted, error } = await supabase
    .from("consultation_requests")
    .insert({
      user_id: user.id,
      consultation_type: parsed.data.consultationType,
      preferred_time_window: parsed.data.preferredTimeWindow,
      subject: parsed.data.subject,
      complaint_summary: parsed.data.complaintSummary,
      attached_report_id: parsed.data.attachedReportId ?? null,
      status: "pending_integration",
    })
    .select("id")
    .single();

  if (error) {
    logSafeSecurityEvent("consultation_request_create_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isMissingTableError(error)
        ? "Görüşme talebi tablosu (consultation_requests) henüz erişilebilir değil."
        : isRlsOrPermissionError(error)
          ? "Görüşme talebi veya eklenen rapor için erişim yetkiniz doğrulanamadı."
          : "Görüşme talebi şu anda kaydedilemedi. Lütfen tekrar deneyin.",
    };
  }

  // Record a real, PHI-free in-app notification that the request itself was saved.
  // Never fabricate a "doctor accepted" or "call started" notification.
  if (inserted?.id) {
    const isRealtimeCall = parsed.data.consultationType !== "written";
    const actionUrl = isRealtimeCall
      ? `/consultations/${inserted.id}/room`
      : "/consultations";

    const { error: notifError } = await supabase.from("notifications").insert({
      user_id: user.id,
      type: "in_app",
      title: "Görüşme talebiniz oluşturuldu",
      body: isRealtimeCall
        ? "Görüşme talebiniz kaydedildi. Doktor onayı öncesinde bekleme odasından kamera ve mikrofonunuzu hazırlayabilirsiniz."
        : "Yazılı görüşme talebiniz kaydedildi. Talebinizin durumunu görüşmelerim ekranından takip edebilirsiniz.",
      action_url: actionUrl,
      related_consultation_id: inserted.id,
      is_read: false,
    });

    if (notifError && !isMissingTableError(notifError)) {
      logSafeSecurityEvent("consultation_notification_insert_failed", {
        code: notifError.code ?? "db_error",
      });
    }
  }

  revalidatePath("/consultations");
  revalidatePath("/notifications");
  revalidatePath("/");
  return {
    status: "success",
    createdId: inserted?.id,
    message:
      "Görüşme talebiniz kaydedildi. Doktorunuz talebi onaylayıp görüşmeyi başlattığında bildirim alacaksınız; dilerseniz şimdiden bekleme odasında kamera ve mikrofonunuzu hazırlayabilirsiniz.",
  };
}

export async function cancelConsultationRequestAction(
  requestId: string,
): Promise<ConsultationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsedId = consultationIdSchema.safeParse(requestId);
  if (!parsedId.success) {
    return { status: "error", message: "Geçersiz görüşme talebi kimliği." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce giriş yapın." };
  }

  const { data, error } = await supabase
    .from("consultation_requests")
    .update({ status: "cancelled" })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    logSafeSecurityEvent("consultation_request_cancel_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "Talep iptal edilemedi." };
  }

  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "Görüşme talebi bulunamadı veya iptal yetkiniz yok.",
    };
  }

  revalidatePath("/consultations");
  revalidatePath("/notifications");
  revalidatePath("/");
  return { status: "success", message: "Görüşme talebiniz iptal edildi." };
}
