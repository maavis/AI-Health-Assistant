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
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ChatSessionRow,
  HealthMeasurementRow,
  HealthMetricType,
  HealthReportRow,
  MedicationLogRow,
  MedicationRow,
  NotificationRow,
} from "@/types/database";

export interface RecentActivityItem {
  readonly id: string;
  readonly kind: "report" | "chat" | "medication" | "measurement";
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly timestamp: string;
}

export interface SevenDayTrendPoint {
  readonly dateIso: string;
  readonly dayLabel: string;
  readonly value: number | null;
}

export interface SevenDayHealthTrend {
  readonly hasData: boolean;
  readonly metricLabel: string;
  readonly unit: string;
  readonly measurementCountLast7Days: number;
  readonly summaryText: string;
  readonly latestReadingText: string | null;
  readonly points: readonly SevenDayTrendPoint[];
}

export interface HomeDashboardData {
  readonly isAuthenticated: boolean;
  readonly displayName: string | null;
  readonly email: string | null;
  readonly greetingPrefix: string;
  readonly todayIso: string;
  readonly todayDateLabel: string;
  readonly todayWeekdayLabel: string;
  readonly activeMedications: readonly MedicationRow[];
  readonly todayMedicationLogs: readonly MedicationLogRow[];
  readonly adherence: MedicationAdherenceStats;
  readonly remainingRemindersCount: number;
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
  readonly recentNotifications: readonly NotificationRow[];
  readonly unreadNotificationCount: number;
  readonly sevenDayTrend: SevenDayHealthTrend;
}

const ISTANBUL_TZ = "Europe/Istanbul";

function getIstanbulDateParts(now: Date): {
  readonly todayIso: string;
  readonly todayDateLabel: string;
  readonly todayWeekdayLabel: string;
  readonly greetingPrefix: string;
} {
  const isoParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ISTANBUL_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = isoParts.find((p) => p.type === "year")?.value ?? "2026";
  const month = isoParts.find((p) => p.type === "month")?.value ?? "01";
  const day = isoParts.find((p) => p.type === "day")?.value ?? "01";
  const todayIso = `${year}-${month}-${day}`;

  const todayDateLabel = new Intl.DateTimeFormat("tr-TR", {
    timeZone: ISTANBUL_TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const rawWeekday = new Intl.DateTimeFormat("tr-TR", {
    timeZone: ISTANBUL_TZ,
    weekday: "long",
  }).format(now);
  const todayWeekdayLabel =
    rawWeekday.length > 0
      ? rawWeekday.charAt(0).toLocaleUpperCase("tr-TR") + rawWeekday.slice(1)
      : rawWeekday;

  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: ISTANBUL_TZ,
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10);

  let greetingPrefix = "Günaydın!";
  if (!Number.isNaN(hour)) {
    if (hour >= 5 && hour < 12) {
      greetingPrefix = "Günaydın!";
    } else if (hour >= 12 && hour < 18) {
      greetingPrefix = "İyi günler!";
    } else if (hour >= 18 && hour < 23) {
      greetingPrefix = "İyi akşamlar!";
    } else {
      greetingPrefix = "İyi geceler!";
    }
  }

  return {
    todayIso,
    todayDateLabel,
    todayWeekdayLabel,
    greetingPrefix,
  };
}

function buildLastSevenDateSlots(
  todayIso: string,
): readonly { readonly dateIso: string; readonly dayLabel: string }[] {
  const baseDate = new Date(`${todayIso}T12:00:00Z`);
  const dayFmt = new Intl.DateTimeFormat("tr-TR", {
    weekday: "short",
    timeZone: "UTC",
  });

  const slots: { dateIso: string; dayLabel: string }[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(baseDate);
    d.setUTCDate(baseDate.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    const raw = dayFmt.format(d).replace(".", "");
    const label =
      raw.length > 0
        ? raw.charAt(0).toLocaleUpperCase("tr-TR") + raw.slice(1)
        : raw;
    slots.push({ dateIso: iso, dayLabel: label });
  }
  return slots;
}

const METRIC_PRIORITY: readonly {
  readonly type: HealthMetricType;
  readonly label: string;
  readonly unit: string;
}[] = [
  { type: "blood_pressure", label: "Büyük Tansiyon", unit: "mmHg" },
  { type: "heart_rate", label: "Nabız", unit: "atım/dk" },
  { type: "blood_glucose", label: "Kan Şekeri", unit: "mg/dL" },
  { type: "weight", label: "Kilo", unit: "kg" },
  { type: "sleep_hours", label: "Uyku Süresi", unit: "saat" },
  { type: "steps", label: "Günlük Adım", unit: "adım" },
  { type: "water_ml", label: "Su Tüketimi", unit: "mL" },
];

function buildSevenDayTrend(
  isAuthenticated: boolean,
  todayIso: string,
  measurements: readonly HealthMeasurementRow[],
  adherence: MedicationAdherenceStats,
  latestBloodPressureLabel: string | null,
): SevenDayHealthTrend {
  const slots = buildLastSevenDateSlots(todayIso);
  const slotDateSet = new Set(slots.map((s) => s.dateIso));

  if (!isAuthenticated) {
    return {
      hasData: false,
      metricLabel: "Sağlık Ölçümleri",
      unit: "",
      measurementCountLast7Days: 0,
      summaryText: "Kişisel sağlık özetinizi görmek için oturum açın.",
      latestReadingText: null,
      points: slots.map((s) => ({ ...s, value: null })),
    };
  }

  const last7Measurements = measurements.filter((m) =>
    slotDateSet.has(m.measured_at.slice(0, 10)),
  );

  for (const candidate of METRIC_PRIORITY) {
    const matching = last7Measurements.filter(
      (m) => m.metric_type === candidate.type,
    );
    if (matching.length === 0) {
      continue;
    }

    const grouped = new Map<string, number[]>();
    for (const row of matching) {
      const dateKey = row.measured_at.slice(0, 10);
      const list = grouped.get(dateKey) ?? [];
      list.push(row.value_primary);
      grouped.set(dateKey, list);
    }

    const points: SevenDayTrendPoint[] = slots.map((slot) => {
      const vals = grouped.get(slot.dateIso);
      if (!vals || vals.length === 0) {
        return { ...slot, value: null };
      }
      const avg = vals.reduce((sum, v) => sum + v, 0) / vals.length;
      return {
        ...slot,
        value: Math.round(avg * 10) / 10,
      };
    });

    const latestForCandidate = matching[0];
    const latestReadingText =
      candidate.type === "blood_pressure" && latestBloodPressureLabel
        ? `Son ölçüm: ${latestBloodPressureLabel}`
        : latestForCandidate
          ? `Son ${candidate.label.toLocaleLowerCase("tr-TR")}: ${latestForCandidate.value_primary} ${candidate.unit}`
          : null;

    return {
      hasData: true,
      metricLabel: candidate.label,
      unit: candidate.unit,
      measurementCountLast7Days: last7Measurements.length,
      summaryText: `Son 7 günde ${last7Measurements.length} sağlık ölçümü kaydedildi.`,
      latestReadingText,
      points,
    };
  }

  // If no measurements yet, fall back to real 7-day medication adherence ONLY if user has scheduled medications
  if (adherence.dailyScheduled > 0) {
    const adherenceByDate = new Map<string, number>();
    for (const pt of adherence.weeklyPoints) {
      adherenceByDate.set(pt.dateIso, pt.percent);
    }

    return {
      hasData: true,
      metricLabel: "İlaç Kullanım Uyumu",
      unit: "%",
      measurementCountLast7Days: 0,
      summaryText: `Haftalık ilaç takip uyumunuz %${adherence.weeklyPercent}.`,
      latestReadingText: `Bugün: ${adherence.dailyTaken}/${adherence.dailyScheduled} doz alındı`,
      points: slots.map((slot) => ({
        ...slot,
        value: adherenceByDate.get(slot.dateIso) ?? 0,
      })),
    };
  }

  return {
    hasData: false,
    metricLabel: "Sağlık Ölçümleri",
    unit: "",
    measurementCountLast7Days: 0,
    summaryText: "Son 7 günde henüz kayıtlı ölçümünüz bulunmuyor.",
    latestReadingText: null,
    points: slots.map((s) => ({ ...s, value: null })),
  };
}

function emptyDashboard(now: Date): HomeDashboardData {
  const dateParts = getIstanbulDateParts(now);
  const adherence = buildMedicationAdherenceStats([], [], dateParts.todayIso);

  return {
    isAuthenticated: false,
    displayName: null,
    email: null,
    greetingPrefix: dateParts.greetingPrefix,
    todayIso: dateParts.todayIso,
    todayDateLabel: dateParts.todayDateLabel,
    todayWeekdayLabel: dateParts.todayWeekdayLabel,
    activeMedications: [],
    todayMedicationLogs: [],
    adherence,
    remainingRemindersCount: 0,
    bloodPressureSeries: [],
    weightSeries: [],
    latestBloodPressureLabel: null,
    todayWaterMl: 0,
    recentReports: [],
    totalReportCount: 0,
    recentActivities: [],
    recentNotifications: [],
    unreadNotificationCount: 0,
    sevenDayTrend: buildSevenDayTrend(
      false,
      dateParts.todayIso,
      [],
      adherence,
      null,
    ),
  };
}

export async function loadHomeDashboardData(): Promise<HomeDashboardData> {
  const now = new Date();
  const dateParts = getIstanbulDateParts(now);
  const todayIso = dateParts.todayIso || getTodayIsoDate();

  if (!isSupabaseConfigured()) {
    return emptyDashboard(now);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return emptyDashboard(now);
    }

    const thirtyDaysAgo = new Date(now);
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
      notificationsRes,
      unreadNotifRes,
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
      supabase
        .from("notifications")
        .select(
          "id, user_id, type, title, body, action_url, related_consultation_id, is_read, read_at, created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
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

    const recentNotifications: readonly NotificationRow[] =
      notificationsRes.error || isMissingTableError(notificationsRes.error)
        ? []
        : (notificationsRes.data ?? []);
    const unreadNotificationCount =
      unreadNotifRes.error || isMissingTableError(unreadNotifRes.error)
        ? 0
        : (unreadNotifRes.count ?? 0);

    const adherence = buildMedicationAdherenceStats(
      activeMedications,
      allLogs30,
      todayIso,
    );
    const remainingRemindersCount = Math.max(
      0,
      adherence.dailyScheduled - adherence.dailyTaken,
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
      email: user.email ?? null,
      greetingPrefix: dateParts.greetingPrefix,
      todayIso,
      todayDateLabel: dateParts.todayDateLabel,
      todayWeekdayLabel: dateParts.todayWeekdayLabel,
      activeMedications,
      todayMedicationLogs,
      adherence,
      remainingRemindersCount,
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
      recentNotifications,
      unreadNotificationCount,
      sevenDayTrend: buildSevenDayTrend(
        true,
        todayIso,
        measurements,
        adherence,
        latestBloodPressureLabel,
      ),
    };
  } catch {
    return emptyDashboard(now);
  }
}
