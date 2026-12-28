import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { HealthProfileRow, ProfileRow } from "@/types/database";

export interface AuthenticatedUserProfileData {
  readonly userId: string;
  readonly email: string;
  readonly profile: Pick<
    ProfileRow,
    "id" | "full_name" | "kvkk_consent_at" | "updated_at"
  > | null;
  readonly healthProfile: Pick<
    HealthProfileRow,
    | "id"
    | "age_range"
    | "biological_sex"
    | "blood_type"
    | "allergies"
    | "chronic_conditions"
    | "medications"
    | "emergency_note"
    | "updated_at"
  > | null;
}

/**
 * Loads the authenticated user's profile and health profile in parallel using
 * explicit column selection and server-verified `supabase.auth.getUser()`.
 */
export async function getCurrentUserProfileData(): Promise<AuthenticatedUserProfileData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const [profileResult, healthResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, kvkk_consent_at, updated_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("health_profiles")
      .select(
        "id, age_range, biological_sex, blood_type, allergies, chronic_conditions, medications, emergency_note, updated_at",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (profileResult.error) {
    logSafeSecurityEvent("profile_fetch_failed", {
      code: profileResult.error.code ?? "db_error",
    });
  }

  if (healthResult.error) {
    logSafeSecurityEvent("health_profile_fetch_failed", {
      code: healthResult.error.code ?? "db_error",
    });
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: profileResult.data ?? null,
    healthProfile: healthResult.data ?? null,
  };
}
