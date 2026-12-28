import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ConsultationRequestRow } from "@/types/database";

export interface ReportAttachOption {
  readonly id: string;
  readonly title: string;
  readonly created_at: string;
}

export interface ConsultationsOverview {
  readonly isAuthenticated: boolean;
  readonly schemaReady: boolean;
  readonly requests: readonly ConsultationRequestRow[];
  readonly attachableReports: readonly ReportAttachOption[];
}

export interface SingleConsultationResult {
  readonly isAuthenticated: boolean;
  readonly consultation: ConsultationRequestRow | null;
}

const EXTENDED_CONSULTATION_SELECT =
  "id, user_id, consultation_type, preferred_time_window, subject, complaint_summary, attached_report_id, status, assigned_doctor_name, assigned_doctor_specialty, scheduled_start_at, doctor_ready_at, call_started_at, call_ended_at, created_at, updated_at";

const LEGACY_CONSULTATION_SELECT =
  "id, user_id, consultation_type, preferred_time_window, subject, complaint_summary, attached_report_id, status, created_at, updated_at";

export async function loadConsultationsOverview(): Promise<ConsultationsOverview> {
  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      requests: [],
      attachableReports: [],
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      requests: [],
      attachableReports: [],
    };
  }

  const [requestsRes, reportsRes] = await Promise.all([
    supabase
      .from("consultation_requests")
      .select(EXTENDED_CONSULTATION_SELECT)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("health_reports")
      .select("id, title, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (requestsRes.error) {
    const code = requestsRes.error.code ?? "";
    const message = requestsRes.error.message ?? "";

    // If new columns from migration 202612280003 aren't applied yet, gracefully fall back to legacy columns
    if (code === "42703" || message.includes("assigned_doctor_name")) {
      const legacyRes = await supabase
        .from("consultation_requests")
        .select(LEGACY_CONSULTATION_SELECT)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30);

      if (!legacyRes.error) {
        return {
          isAuthenticated: true,
          schemaReady: true,
          requests: (legacyRes.data ?? []) as ConsultationRequestRow[],
          attachableReports: reportsRes.data ?? [],
        };
      }
    }

    const missingTable = isMissingTableError(requestsRes.error);
    if (!missingTable) {
      logSafeSecurityEvent("consultations_overview_load_failed", {
        code: requestsRes.error.code ?? "db_error",
      });
    }

    return {
      isAuthenticated: true,
      schemaReady: !missingTable,
      requests: [],
      attachableReports: reportsRes.data ?? [],
    };
  }

  return {
    isAuthenticated: true,
    schemaReady: true,
    requests: (requestsRes.data ?? []) as ConsultationRequestRow[],
    attachableReports: reportsRes.data ?? [],
  };
}

export async function loadConsultationById(
  consultationId: string,
): Promise<SingleConsultationResult> {
  if (!isSupabaseConfigured()) {
    return { isAuthenticated: false, consultation: null };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isAuthenticated: false, consultation: null };
  }

  const extendedRes = await supabase
    .from("consultation_requests")
    .select(EXTENDED_CONSULTATION_SELECT)
    .eq("id", consultationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (extendedRes.error) {
    const code = extendedRes.error.code ?? "";
    const message = extendedRes.error.message ?? "";
    if (code === "42703" || message.includes("assigned_doctor_name")) {
      const legacyRes = await supabase
        .from("consultation_requests")
        .select(LEGACY_CONSULTATION_SELECT)
        .eq("id", consultationId)
        .eq("user_id", user.id)
        .maybeSingle();

      return {
        isAuthenticated: true,
        consultation: (legacyRes.data as ConsultationRequestRow | null) ?? null,
      };
    }
    return { isAuthenticated: true, consultation: null };
  }

  return {
    isAuthenticated: true,
    consultation: (extendedRes.data as ConsultationRequestRow | null) ?? null,
  };
}
