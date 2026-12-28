import {
  buildMetricSummary,
  calculateTodayWaterTotalMl,
  filterMeasurementsByDays,
} from "@/lib/health/measurementsService";
import {
  buildMedicationAdherenceStats,
  getTodayIsoDate,
  type MedicationAdherenceStats,
} from "@/lib/medications/service";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ChatSessionRow,
  HealthMeasurementRow,
  HealthReportRow,
  MedicationLogRow,
  MedicationRow,
} from "@/types/database";

export interface RecentActivityItem {
  readonly id: string;
  readonly kind: "report" | "chat" | "medication" | "measurement";
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly timestamp: string;
}

export interface HomeDashboardData {
  readonly isAuthenticated: boolean;
  readonly displayName: string | null;
  readonly todayIso: string;
  readonly activeMedications: readonly MedicationRow[];
  readonly todayMedicationLogs: readonly MedicationLogRow[];
  readonly adherence: MedicationAdherenceStats;
  readonly bloodPressureSeries: readonly HealthMeasurementRow[];
  readonly weightSeries: readonly HealthMeasurementRow[];
  readonly latestBloodPressureLabel: string | null;
  readonly todayWaterMl: number;
  readonly recentReports: readonly Pick<
    HealthReportRow,
    "id" | "title" | "created_at" | "severity"
  >[];
  readonly totalReportCount: number;
  readonly recentActivities: readonly RecentActivityItem[];
}

function emptyDashboard(todayIso: string): HomeDashboardData {
  return {
    isAuthenticated: false,
    displayName: null,
    todayIso,
    activeMedications: [],
    todayMedicationLogs: [],
    adherence: buildMedicationAdherenceStats([], [], todayIso),
    bloodPressureSeries: [],
    weightSeries: [],
    latestBloodPressureLabel: null,
    todayWaterMl: 0,
    recentReports: [],
    totalReportCount: 0,
    recentActivities: [],
  };
}

export async function loadHomeDashboardData(): Promise<HomeDashboardData> {
  const todayIso = getTodayIsoDate();

  if (!isSupabaseConfigured()) {
    return emptyDashboard(todayIso);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return emptyDashboard(todayIso);
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoIso = thirtyDaysAgo.toISOString();
    const thirtyDaysAgoDate = thirtyDaysAgoIso.slice(0, 10);

    const [
      profileRes,
      reportsRes,
      reportsCountRes,
      sessionsRes,
      medsRes,
      logs30Res,
      measurementsRes,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("health_reports")
        .select("id, title, created_at, severity")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("health_reports")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("chat_sessions")
        .select("id, title, updated_at, has_emergency_flag")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(3),
      supabase
        .from("medications")
        .select(
          "id, user_id, name, icon_type, purpose, dosage, usage_instructions, schedule_slots, schedule_times, start_date, end_date, prescribing_doctor, prescription_date, is_active, created_at, updated_at",
        )
        .eq("user_id", user.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(16),
      supabase
        .from("medication_logs")
        .select(
          "id, user_id, medication_id, log_date, time_slot, status, taken_at, created_at, updated_at",
        )
        .eq("user_id", user.id)
        .gte("log_date", thirtyDaysAgoDate)
        .order("log_date", { ascending: false })
        .limit(300),
      supabase
        .from("health_measurements")
        .select(
          "id, user_id, metric_type, value_primary, value_secondary, unit, measured_at, notes, created_at, updated_at",
        )
        .eq("user_id", user.id)
        .gte("measured_at", thirtyDaysAgoIso)
        .order("measured_at", { ascending: false })
        .limit(120),
    ]);

    const displayName =
      profileRes.data?.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "") ||
      null;

    const recentReports = reportsRes.error ? [] : (reportsRes.data ?? []);
    const activeMedications = medsRes.error ? [] : (medsRes.data ?? []);
    const allLogs30 = logs30Res.error ? [] : (logs30Res.data ?? []);
    const todayMedicationLogs = allLogs30.filter(
      (log) => log.log_date === todayIso,
    );
    const measurements: HealthMeasurementRow[] = measurementsRes.error
      ? []
      : (measurementsRes.data ?? []).map((row) => ({
          ...row,
          value_primary: Number(row.value_primary),
          value_secondary:
            row.value_secondary === null ? null : Number(row.value_secondary),
        }));

    const recentSessions: readonly Pick<
      ChatSessionRow,
      "id" | "title" | "updated_at" | "has_emergency_flag"
    >[] = sessionsRes.error ? [] : (sessionsRes.data ?? []);

    const adherence = buildMedicationAdherenceStats(
      activeMedications,
      allLogs30,
      todayIso,
    );

    const bpSnap = buildMetricSummary(measurements, "blood_pressure");
    const latestBloodPressureLabel =
      bpSnap.latest && bpSnap.latest.value_secondary !== null
        ? `${Math.round(bpSnap.latest.value_primary)}/${Math.round(bpSnap.latest.value_secondary)} mmHg`
        : null;

    const medNameById = new Map<string, string>();
    for (const med of activeMedications) {
      medNameById.set(med.id, med.name);
    }

    const activities: RecentActivityItem[] = [
      ...recentReports.map((r) => ({
        id: `report-${r.id}`,
        kind: "report" as const,
        title: r.title,
        subtitle: "Sağlık Raporu",
        href: `/reports/${r.id}`,
        timestamp: r.created_at,
      })),
      ...recentSessions.map((s) => ({
        id: `chat-${s.id}`,
        kind: "chat" as const,
        title: s.title || "AI Sağlık Asistanı Görüşmesi",
        subtitle: s.has_emergency_flag
          ? "Sohbet · Acil Uyarı Kaydedildi"
          : "AI Sağlık Asistanı Görüşmesi",
        href: `/chat/${s.id}`,
        timestamp: s.updated_at,
      })),
      ...todayMedicationLogs.slice(0, 3).map((l) => ({
        id: `med-${l.id}`,
        kind: "medication" as const,
        title: medNameById.get(l.medication_id) ?? "İlaç Takibi",
        subtitle:
          l.status === "taken"
            ? "Bugün alındı olarak işaretlendi"
            : "Bugün alınmadı olarak işaretlendi",
        href: "/medications",
        timestamp: l.updated_at,
      })),
      ...measurements.slice(0, 3).map((m) => ({
        id: `meas-${m.id}`,
        kind: "measurement" as const,
        title:
          m.metric_type === "blood_pressure" && m.value_secondary !== null
            ? `Tansiyon: ${Math.round(m.value_primary)}/${Math.round(m.value_secondary)} mmHg`
            : `Sağlık Ölçümü: ${m.value_primary} ${m.unit}`,
        subtitle: "Sağlık Durumum Kaydı",
        href: "/health-status",
        timestamp: m.measured_at,
      })),
    ].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    return {
      isAuthenticated: true,
      displayName,
      todayIso,
      activeMedications,
      todayMedicationLogs,
      adherence,
      bloodPressureSeries: filterMeasurementsByDays(
        measurements,
        "blood_pressure",
        14,
      ),
      weightSeries: filterMeasurementsByDays(measurements, "weight", 30),
      latestBloodPressureLabel,
      todayWaterMl: calculateTodayWaterTotalMl(measurements, todayIso),
      recentReports,
      totalReportCount: reportsCountRes.count ?? recentReports.length,
      recentActivities: activities.slice(0, 6),
    };
  } catch {
    return emptyDashboard(todayIso);
  }
}
