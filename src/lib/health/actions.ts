"use server";

import { revalidatePath } from "next/cache";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  healthProfileSchema,
  parseHealthItemList,
} from "@/lib/validations/healthProfile";

export interface HealthProfileFormValues {
  readonly fullName: string;
  readonly ageRange: string;
  readonly biologicalSex: string;
  readonly bloodType: string;
  readonly allergies: string;
  readonly chronicConditions: string;
  readonly medications: string;
  readonly emergencyNote: string;
  readonly kvkkConsent: boolean;
}

export interface HealthProfileActionState {
  readonly status: "idle" | "error" | "success";
  readonly message?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly values?: HealthProfileFormValues;
}

export interface DeleteHealthProfileState {
  readonly status: "idle" | "error" | "success";
  readonly message?: string;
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

export async function upsertHealthProfileAction(
  _prevState: HealthProfileActionState,
  formData: FormData,
): Promise<HealthProfileActionState> {
  const rawValues: HealthProfileFormValues = {
    fullName: getStringField(formData, "fullName"),
    ageRange: getStringField(formData, "ageRange"),
    biologicalSex: getStringField(formData, "biologicalSex"),
    bloodType: getStringField(formData, "bloodType"),
    allergies: getStringField(formData, "allergies"),
    chronicConditions: getStringField(formData, "chronicConditions"),
    medications: getStringField(formData, "medications"),
    emergencyNote: getStringField(formData, "emergencyNote"),
    kvkkConsent: formData.get("kvkkConsent") === "on",
  };

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Supabase ortam değişkenleri henüz yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.",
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
      message: "Oturumunuz doğrulanamadı. Lütfen yeniden giriş yapın.",
      values: rawValues,
    };
  }

  const parsed = healthProfileSchema.safeParse({
    fullName: rawValues.fullName,
    ageRange: rawValues.ageRange || null,
    biologicalSex: rawValues.biologicalSex || null,
    bloodType: rawValues.bloodType || null,
    allergies: parseHealthItemList(rawValues.allergies),
    chronicConditions: parseHealthItemList(rawValues.chronicConditions),
    medications: parseHealthItemList(rawValues.medications),
    emergencyNote: rawValues.emergencyNote,
    kvkkConsent: rawValues.kvkkConsent,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen sağlık profili alanlarındaki hataları düzeltin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: rawValues,
    };
  }

  const nowIso = new Date().toISOString();

  const [profileUpdate, healthUpsert] = await Promise.all([
    supabase.from("profiles").upsert(
      {
        id: user.id,
        full_name: parsed.data.fullName,
        kvkk_consent_at: nowIso,
      },
      { onConflict: "id" },
    ),
    supabase.from("health_profiles").upsert(
      {
        user_id: user.id,
        age_range: parsed.data.ageRange,
        biological_sex: parsed.data.biologicalSex,
        blood_type: parsed.data.bloodType,
        allergies: parsed.data.allergies,
        chronic_conditions: parsed.data.chronicConditions,
        medications: parsed.data.medications,
        emergency_note: parsed.data.emergencyNote,
      },
      { onConflict: "user_id" },
    ),
  ]);

  if (profileUpdate.error || healthUpsert.error) {
    logSafeSecurityEvent("health_profile_upsert_failed", {
      profileError: profileUpdate.error?.code ?? "none",
      healthError: healthUpsert.error?.code ?? "none",
    });
    return {
      status: "error",
      message:
        "Sağlık profiliniz kaydedilirken bir hata oluştu. Bilgileriniz korundu; lütfen tekrar deneyin.",
      values: rawValues,
    };
  }

  revalidatePath("/profile");

  return {
    status: "success",
    message: "Sağlık profiliniz güvenle kaydedildi.",
    values: {
      ...rawValues,
      fullName: parsed.data.fullName,
      allergies: parsed.data.allergies.join(", "),
      chronicConditions: parsed.data.chronicConditions.join(", "),
      medications: parsed.data.medications.join(", "),
      emergencyNote: parsed.data.emergencyNote,
    },
  };
}

export async function deleteHealthProfileAction(
  _prevState: DeleteHealthProfileState,
  formData: FormData,
): Promise<DeleteHealthProfileState> {
  const confirmed = formData.get("confirmDelete") === "on";

  if (!confirmed) {
    return {
      status: "error",
      message:
        "Sağlık profili verilerinizi silmek için önce onay kutusunu işaretlemelisiniz.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Supabase ortam değişkenleri henüz yapılandırılmamış.",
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
      message: "Oturumunuz doğrulanamadı. Lütfen yeniden giriş yapın.",
    };
  }

  const { error } = await supabase
    .from("health_profiles")
    .delete()
    .eq("user_id", user.id);

  if (error) {
    logSafeSecurityEvent("health_profile_delete_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: "Sağlık profili silinirken bir sorun oluştu. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/profile");

  return {
    status: "success",
    message: "Sağlık profili kayıtlarınız kalıcı olarak silindi.",
  };
}
