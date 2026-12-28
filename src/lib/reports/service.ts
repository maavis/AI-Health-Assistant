import { listUserChatSessions } from "@/lib/ai/chatService";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  escapeIlikeSearch,
  reportFilterSchema,
  reportIdSchema,
} from "@/lib/validations/report";
import type { ChatSessionSummary } from "@/types/chat";
import type {
  HealthReportItem,
  HealthReportListItem,
  ReportDateRange,
} from "@/types/report";

export const REPORTS_PAGE_SIZE = 10;

export interface DashboardWorkspaceData {
  readonly userId: string;
  readonly fullName: string;
  readonly email: string;
  readonly hasHealthProfile: boolean;
  readonly totalReportsCount: number;
  readonly filteredReportsCount: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly searchQuery: string;
  readonly dateRange: ReportDateRange;
  readonly recentReports: readonly HealthReportListItem[];
  readonly reports: readonly HealthReportListItem[];
  readonly recentSessions: readonly ChatSessionSummary[];
}

function getDateRangeThresholdIso(dateRange: ReportDateRange): string | null {
  if (dateRange === "all") {
    return null;
  }
  const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
  const threshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return threshold.toISOString();
}

function mapReportListRow(row: {
  id: string;
  conversation_id: string | null;
  title: string;
  summary: string;
  symptoms: string[];
  severity: HealthReportListItem["severity"];
  created_at: string;
  updated_at: string;
}): HealthReportListItem {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    title: row.title,
    summary: row.summary,
    symptomsCount: Array.isArray(row.symptoms) ? row.symptoms.length : 0,
    severity: row.severity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Loads authenticated dashboard summary, recent sessions, and filtered/paginated
 * health reports in parallel using explicit column selection and server-verified getUser().
 */
export async function loadDashboardData(rawParams: {
  readonly q?: string;
  readonly dateRange?: string;
  readonly page?: string;
}): Promise<DashboardWorkspaceData | null> {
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

  const parsedFilters = reportFilterSchema.safeParse({
    q: rawParams.q ?? "",
    dateRange: rawParams.dateRange ?? "all",
    page: rawParams.page ?? 1,
  });

  const filters = parsedFilters.success
    ? parsedFilters.data
    : { q: "", dateRange: "all" as const, page: 1 };

  const offset = (filters.page - 1) * REPORTS_PAGE_SIZE;
  const thresholdIso = getDateRangeThresholdIso(filters.dateRange);

  let filteredQuery = supabase
    .from("health_reports")
    .select(
      "id, conversation_id, title, summary, symptoms, severity, created_at, updated_at",
      { count: "exact" },
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + REPORTS_PAGE_SIZE - 1);

  if (filters.q.length > 0) {
    filteredQuery = filteredQuery.ilike(
      "title",
      `%${escapeIlikeSearch(filters.q)}%`,
    );
  }

  if (thresholdIso) {
    filteredQuery = filteredQuery.gte("created_at", thresholdIso);
  }

  const [
    profileRes,
    healthProfileRes,
    totalCountRes,
    recentReportsRes,
    filteredReportsRes,
    recentSessions,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("health_profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("health_reports")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("health_reports")
      .select(
        "id, conversation_id, title, summary, symptoms, severity, created_at, updated_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(3),
    filteredQuery,
    listUserChatSessions(supabase, user.id, 5),
  ]);

  if (filteredReportsRes.error) {
    logSafeSecurityEvent("dashboard_reports_fetch_failed", {
      code: filteredReportsRes.error.code ?? "db_error",
    });
  }

  const totalReportsCount = totalCountRes.count ?? 0;
  const filteredReportsCount = filteredReportsRes.count ?? 0;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredReportsCount / REPORTS_PAGE_SIZE),
  );

  return {
    userId: user.id,
    fullName: profileRes.data?.full_name?.trim() || "",
    email: user.email ?? "",
    hasHealthProfile: Boolean(healthProfileRes.data?.id),
    totalReportsCount,
    filteredReportsCount,
    totalPages,
    currentPage: Math.min(filters.page, totalPages),
    searchQuery: filters.q,
    dateRange: filters.dateRange,
    recentReports: (recentReportsRes.data ?? []).map(mapReportListRow),
    reports: (filteredReportsRes.data ?? []).map(mapReportListRow),
    recentSessions,
  };
}

/**
 * Loads a single health report strictly owned by the authenticated user.
 */
export async function loadSingleHealthReport(
  reportId: string,
): Promise<
  | { readonly state: "unauthenticated" }
  | { readonly state: "not_found" }
  | { readonly state: "ok"; readonly report: HealthReportItem }
> {
  if (!isSupabaseConfigured()) {
    return { state: "unauthenticated" };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { state: "unauthenticated" };
  }

  const validId = reportIdSchema.safeParse(reportId);
  if (!validId.success) {
    return { state: "not_found" };
  }

  const { data, error } = await supabase
    .from("health_reports")
    .select(
      "id, conversation_id, title, summary, symptoms, symptom_duration, severity, medical_history, medications, additional_notes, created_at, updated_at",
    )
    .eq("id", validId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    logSafeSecurityEvent("single_report_fetch_failed", {
      code: error.code ?? "db_error",
    });
    return { state: "not_found" };
  }

  if (!data) {
    return { state: "not_found" };
  }

  return {
    state: "ok",
    report: {
      id: data.id,
      conversationId: data.conversation_id,
      title: data.title,
      summary: data.summary,
      symptoms: data.symptoms,
      symptomDuration: data.symptom_duration,
      severity: data.severity,
      medicalHistory: data.medical_history,
      medications: data.medications,
      additionalNotes: data.additional_notes,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}
