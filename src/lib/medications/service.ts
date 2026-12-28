import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  MedicationLogRow,
  MedicationReminderRow,
  MedicationRow,
} from "@/types/database";

export interface DailyAdherencePoint {
  readonly dateIso: string;
  readonly shortLabel: string;
  readonly taken: number;
  readonly scheduled: number;
  readonly percent: number;
}

export interface MedicationAdherenceStats {
  readonly dailyTaken: number;
  readonly dailyScheduled: number;
  readonly dailyPercent: number;
  readonly weeklyPoints: readonly DailyAdherencePoint[];
  readonly weeklyPercent: number;
  readonly monthlyPoints: readonly DailyAdherencePoint[];
  readonly monthlyPercent: number;
}

export interface MedicationsOverview {
  readonly isAuthenticated: boolean;
  readonly schemaReady: boolean;
  readonly todayIso: string;
  readonly activeMedications: readonly MedicationRow[];
  readonly pastMedications: readonly MedicationRow[];
  readonly todayLogs: readonly MedicationLogRow[];
  readonly recentLogs: readonly MedicationLogRow[];
  readonly adherence: MedicationAdherenceStats;
  readonly reminderSettings: MedicationReminderRow | null;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  return toLocalIsoDate(now);
}

function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildMedicationAdherenceStats(
  activeMedications: readonly MedicationRow[],
  logs: readonly MedicationLogRow[],
  todayIso: string,
): MedicationAdherenceStats {
  const dailySlotCapacity = activeMedications.reduce(
    (sum, med) => sum + med.schedule_slots.length,
    0,
  );

  const takenByDate = new Map<string, number>();
  for (const log of logs) {
    if (log.status === "taken") {
      takenByDate.set(log.log_date, (takenByDate.get(log.log_date) ?? 0) + 1);
    }
  }

  const baseDate = new Date(`${todayIso}T12:00:00`);
  const dayFormatter = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });

  const buildWindow = (days: number): DailyAdherencePoint[] => {
    const points: DailyAdherencePoint[] = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - offset);
      const iso = toLocalIsoDate(d);
      const taken = Math.min(takenByDate.get(iso) ?? 0, Math.max(dailySlotCapacity, takenByDate.get(iso) ?? 0));
      const scheduled = dailySlotCapacity;
      const percent =
        scheduled > 0 ? Math.min(100, Math.round((taken / scheduled) * 100)) : 0;
      points.push({
        dateIso: iso,
        shortLabel: days <= 7 ? dayFormatter.format(d) : String(d.getDate()),
        taken,
        scheduled,
        percent,
      });
    }
    return points;
  };

  const weeklyPoints = buildWindow(7);
  const monthlyPoints = buildWindow(30);

  const todayPoint = weeklyPoints[weeklyPoints.length - 1] ?? {
    dateIso: todayIso,
    shortLabel: "Bugün",
    taken: 0,
    scheduled: dailySlotCapacity,
    percent: 0,
  };

  const avgPercent = (pts: readonly DailyAdherencePoint[]): number => {
    const withSchedule = pts.filter((p) => p.scheduled > 0);
    if (withSchedule.length === 0) {
      return 0;
    }
    const totalTaken = withSchedule.reduce((s, p) => s + p.taken, 0);
    const totalScheduled = withSchedule.reduce((s, p) => s + p.scheduled, 0);
    return totalScheduled > 0
      ? Math.min(100, Math.round((totalTaken / totalScheduled) * 100))
      : 0;
  };

  return {
    dailyTaken: todayPoint.taken,
    dailyScheduled: todayPoint.scheduled,
    dailyPercent: todayPoint.percent,
    weeklyPoints,
    weeklyPercent: avgPercent(weeklyPoints),
    monthlyPoints,
    monthlyPercent: avgPercent(monthlyPoints),
  };
}

export async function loadMedicationsOverview(): Promise<MedicationsOverview> {
  const todayIso = getTodayIsoDate();
  const emptyAdherence = buildMedicationAdherenceStats([], [], todayIso);

  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      todayIso,
      activeMedications: [],
      pastMedications: [],
      todayLogs: [],
      recentLogs: [],
      adherence: emptyAdherence,
      reminderSettings: null,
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
      todayIso,
      activeMedications: [],
      pastMedications: [],
      todayLogs: [],
      recentLogs: [],
      adherence: emptyAdherence,
      reminderSettings: null,
    };
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoIso = toLocalIsoDate(thirtyDaysAgo);

  const [medsRes, logs30Res, remindersRes] = await Promise.all([
    supabase
      .from("medications")
      .select(
        "id, user_id, name, icon_type, purpose, dosage, usage_instructions, schedule_slots, schedule_times, start_date, end_date, prescribing_doctor, prescription_date, is_active, created_at, updated_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(60),
    supabase
      .from("medication_logs")
      .select(
        "id, user_id, medication_id, log_date, time_slot, status, taken_at, created_at, updated_at",
      )
      .eq("user_id", user.id)
      .gte("log_date", thirtyDaysAgoIso)
      .order("log_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(400),
    supabase
      .from("medication_reminders")
      .select(
        "id, user_id, morning_time, noon_time, evening_time, night_time, browser_notifications_enabled, sound_enabled, high_contrast_alerts, created_at, updated_at",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (remindersRes.error && !isMissingTableError(remindersRes.error)) {
    logSafeSecurityEvent("medication_reminders_load_failed", {
      code: remindersRes.error.code ?? "db_error",
    });
  }

  if (medsRes.error || logs30Res.error) {
    const firstError = medsRes.error ?? logs30Res.error;
    const missingTable = isMissingTableError(firstError);
    if (!missingTable) {
      logSafeSecurityEvent("medications_overview_load_failed", {
        code: firstError?.code ?? "db_error",
      });
    }

    return {
      isAuthenticated: true,
      schemaReady: !missingTable,
      todayIso,
      activeMedications: [],
      pastMedications: [],
      todayLogs: [],
      recentLogs: [],
      adherence: emptyAdherence,
      reminderSettings: null,
    };
  }

  const allMeds = medsRes.data ?? [];
  const activeMedications = allMeds.filter((m) => m.is_active);
  const allLogs30 = logs30Res.data ?? [];
  const todayLogs = allLogs30.filter((log) => log.log_date === todayIso);

  return {
    isAuthenticated: true,
    schemaReady: true,
    todayIso,
    activeMedications,
    pastMedications: allMeds.filter((m) => !m.is_active),
    todayLogs,
    recentLogs: allLogs30.slice(0, 30),
    adherence: buildMedicationAdherenceStats(activeMedications, allLogs30, todayIso),
    reminderSettings: remindersRes.error ? null : (remindersRes.data ?? null),
  };
}
