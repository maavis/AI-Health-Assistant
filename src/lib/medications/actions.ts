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
  medicationIdSchema,
  medicationLogSchema,
  medicationSchema,
  parseMedicationTimes,
} from "@/lib/validations/medication";
import type { MedicationLogStatus, MedicationTimeSlot } from "@/types/database";

export interface MedicationActionResult {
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

export async function createMedicationAction(
  _prevState: MedicationActionResult,
  formData: FormData,
): Promise<MedicationActionResult> {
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
      message: "İlaç eklemek için oturum açmanız gerekir.",
    };
  }

  const rawSlots = formData
    .getAll("scheduleSlots")
    .filter((item): item is string => typeof item === "string");

  const parsed = medicationSchema.safeParse({
    name: getString(formData, "name"),
    iconType: getString(formData, "iconType") || "tablet",
    purpose: getString(formData, "purpose"),
    dosage: getString(formData, "dosage"),
    usageInstructions: getString(formData, "usageInstructions"),
    scheduleSlots: rawSlots,
    scheduleTimes: parseMedicationTimes(getString(formData, "scheduleTimes")),
    startDate: getString(formData, "startDate"),
    endDate: getString(formData, "endDate"),
    prescribingDoctor: getString(formData, "prescribingDoctor"),
    prescriptionDate: getString(formData, "prescriptionDate"),
    isActive: formData.get("isActive") !== "false",
    doctorConfirmed: formData.get("doctorConfirmed") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen ilaç formundaki zorunlu alanları kontrol edin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const d = parsed.data;
  const { error } = await supabase.from("medications").insert({
    user_id: user.id,
    name: d.name,
    icon_type: d.iconType,
    purpose: d.purpose,
    dosage: d.dosage,
    usage_instructions: d.usageInstructions,
    schedule_slots: d.scheduleSlots,
    schedule_times: d.scheduleTimes,
    start_date: d.startDate,
    end_date: d.endDate,
    prescribing_doctor: d.prescribingDoctor,
    prescription_date: d.prescriptionDate,
    is_active: d.isActive,
  });

  if (error) {
    logSafeSecurityEvent("medication_create_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isMissingTableError(error)
        ? "İlaç tabloları Supabase projenizde henüz oluşturulmamış veya şema önbelleği güncellenmemiş."
        : isRlsOrPermissionError(error)
          ? "Bu işlem için oturum yetkiniz doğrulanamadı. Lütfen yeniden giriş yapın."
          : "İlaç kaydı şu anda eklenemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/medications");
  revalidatePath("/");
  return {
    status: "success",
    message: "İlacınız doktor/reçete bilgilerinizle güvenli şekilde kaydedildi.",
  };
}

export async function toggleMedicationLogAction(params: {
  readonly medicationId: string;
  readonly logDate: string;
  readonly timeSlot: MedicationTimeSlot;
  readonly status: MedicationLogStatus;
}): Promise<MedicationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsed = medicationLogSchema.safeParse(params);
  if (!parsed.success) {
    return { status: "error", message: "Geçersiz ilaç takip bilgisi." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce giriş yapın." };
  }

  const { error } = await supabase.from("medication_logs").upsert(
    {
      user_id: user.id,
      medication_id: parsed.data.medicationId,
      log_date: parsed.data.logDate,
      time_slot: parsed.data.timeSlot,
      status: parsed.data.status,
      taken_at:
        parsed.data.status === "taken" ? new Date().toISOString() : null,
    },
    { onConflict: "user_id,medication_id,log_date,time_slot" },
  );

  if (error) {
    logSafeSecurityEvent("medication_log_upsert_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isRlsOrPermissionError(error)
        ? "Bu ilaç kaydı üzerinde takip işlemi yapma yetkiniz bulunmuyor."
        : isMissingTableError(error)
          ? "İlaç takip tablosu henüz erişilebilir değil. Lütfen şema önbelleğini yenileyin."
          : "İlaç durumu güncellenemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/medications");
  revalidatePath("/");
  return { status: "success" };
}

export async function setMedicationActiveAction(
  medicationId: string,
  isActive: boolean,
): Promise<MedicationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsedId = medicationIdSchema.safeParse(medicationId);
  if (!parsedId.success) {
    return { status: "error", message: "Geçersiz ilaç kimliği." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce giriş yapın." };
  }

  const { data, error } = await supabase
    .from("medications")
    .update({ is_active: isActive })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    logSafeSecurityEvent("medication_status_update_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "İlaç durumu güncellenemedi." };
  }

  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "İlaç kaydı bulunamadı veya bu işlem için yetkiniz yok.",
    };
  }

  revalidatePath("/medications");
  revalidatePath("/");
  return {
    status: "success",
    message: isActive
      ? "İlaç tekrar aktif listeye alındı."
      : "İlaç geçmiş reçeteler bölümüne taşındı.",
  };
}

export async function deleteMedicationAction(
  medicationId: string,
): Promise<MedicationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsedId = medicationIdSchema.safeParse(medicationId);
  if (!parsedId.success) {
    return { status: "error", message: "Geçersiz ilaç kimliği." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce giriş yapın." };
  }

  const { data, error } = await supabase
    .from("medications")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    logSafeSecurityEvent("medication_delete_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "İlaç kaydı silinemedi." };
  }

  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "İlaç kaydı bulunamadı veya silme yetkiniz yok.",
    };
  }

  revalidatePath("/medications");
  revalidatePath("/");
  return { status: "success", message: "İlaç kaydı kalıcı olarak silindi." };
}
