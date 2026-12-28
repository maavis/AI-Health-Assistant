"use server";

import { revalidatePath } from "next/cache";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import {
  isMissingTableError,
  isRlsOrPermissionError,
} from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  HEALTH_METRIC_DEFINITIONS,
  healthMeasurementSchema,
  measurementIdSchema,
  medicationReminderSchema,
} from "@/lib/validations/measurement";

export interface MeasurementActionResult {
  readonly status: "idle" | "success" | "error";
  readonly message?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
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

export async function createHealthMeasurementAction(
  _prevState: MeasurementActionResult,
  formData: FormData,
): Promise<MeasurementActionResult> {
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
      message: "Ölçüm kaydetmek için oturum açmanız gerekir.",
    };
  }

  const parsed = healthMeasurementSchema.safeParse({
    metricType: getString(formData, "metricType"),
    valuePrimary: getString(formData, "valuePrimary"),
    valueSecondary: getString(formData, "valueSecondary"),
    measuredAt: getString(formData, "measuredAt"),
    notes: getString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen ölçüm değerlerini ve aralıklarını kontrol edin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const d = parsed.data;
  const def = HEALTH_METRIC_DEFINITIONS[d.metricType];

  const { error } = await supabase.from("health_measurements").insert({
    user_id: user.id,
    metric_type: d.metricType,
    value_primary: d.valuePrimary,
    value_secondary: d.metricType === "blood_pressure" ? d.valueSecondary : null,
    unit: def.unit,
    measured_at: d.measuredAt,
    notes: d.notes,
  });

  if (error) {
    logSafeSecurityEvent("health_measurement_create_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isMissingTableError(error)
        ? "Sağlık ölçümleri tablosu (health_measurements) henüz erişilebilir değil. Supabase şema önbelleğini yenileyip tekrar deneyin."
        : isRlsOrPermissionError(error)
          ? "Bu ölçüm kaydını ekleme yetkiniz doğrulanamadı."
          : "Ölçüm şu anda kaydedilemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/health-status");
  revalidatePath("/");
  return {
    status: "success",
    message: `${def.label} ölçümünüz başarıyla kaydedildi.`,
  };
}

export async function deleteHealthMeasurementAction(
  measurementId: string,
): Promise<MeasurementActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsedId = measurementIdSchema.safeParse(measurementId);
  if (!parsedId.success) {
    return { status: "error", message: "Geçersiz ölçüm kimliği." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce giriş yapın." };
  }

  const { data, error } = await supabase
    .from("health_measurements")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    logSafeSecurityEvent("health_measurement_delete_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "Ölçüm kaydı silinemedi." };
  }

  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "Ölçüm kaydı bulunamadı veya silme yetkiniz yok.",
    };
  }

  revalidatePath("/health-status");
  revalidatePath("/");
  return { status: "success", message: "Ölçüm kaydı silindi." };
}

export async function saveMedicationRemindersAction(
  _prevState: MeasurementActionResult,
  formData: FormData,
): Promise<MeasurementActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Hatırlatma ayarlarını kaydetmek için giriş yapın.",
    };
  }

  const parsed = medicationReminderSchema.safeParse({
    morningTime: getString(formData, "morningTime") || "08:30",
    noonTime: getString(formData, "noonTime") || "13:00",
    eveningTime: getString(formData, "eveningTime") || "19:30",
    nightTime: getString(formData, "nightTime") || "22:30",
    browserNotificationsEnabled:
      formData.get("browserNotificationsEnabled") === "on",
    soundEnabled: formData.get("soundEnabled") === "on",
    highContrastAlerts: formData.get("highContrastAlerts") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen hatırlatma saatlerini SS:DD biçiminde girin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const { error } = await supabase.from("medication_reminders").upsert(
    {
      user_id: user.id,
      morning_time: parsed.data.morningTime,
      noon_time: parsed.data.noonTime,
      evening_time: parsed.data.eveningTime,
      night_time: parsed.data.nightTime,
      browser_notifications_enabled: parsed.data.browserNotificationsEnabled,
      sound_enabled: parsed.data.soundEnabled,
      high_contrast_alerts: parsed.data.highContrastAlerts,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    logSafeSecurityEvent("medication_reminders_save_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isMissingTableError(error)
        ? "Hatırlatma ayarları tablosu (medication_reminders) henüz erişilebilir değil. Supabase şema önbelleğini yenileyip tekrar deneyin."
        : isRlsOrPermissionError(error)
          ? "Hatırlatma ayarlarını güncelleme yetkiniz doğrulanamadı."
          : "Hatırlatma ayarları kaydedilemedi.",
    };
  }

  revalidatePath("/medications");
  revalidatePath("/");
  return {
    status: "success",
    message: "İlaç hatırlatma ve bildirim ayarlarınız kaydedildi.",
  };
}
