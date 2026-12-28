import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { HealthMeasurementRow } from "@/types/database";

export {
  buildMetricSummary,
  calculateTodayWaterTotalMl,
  filterMeasurementsByDays,
  type MetricSummarySnapshot,
} from "@/lib/health/measurementsAnalytics";

export interface HealthMeasurementsOverview {
  readonly isAuthenticated: boolean;
  readonly schemaReady: boolean;
  readonly measurements: readonly HealthMeasurementRow[];
}

export async function loadHealthMeasurementsOverview(): Promise<HealthMeasurementsOverview> {
  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      measurements: [],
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
      measurements: [],
    };
  }

  const thirtyDaysAgo = new Date(
    Date.now() - 35 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from("health_measurements")
    .select(
      "id, user_id, metric_type, value_primary, value_secondary, unit, measured_at, notes, created_at, updated_at",
    )
    .eq("user_id", user.id)
    .gte("measured_at", thirtyDaysAgo)
    .order("measured_at", { ascending: false })
    .limit(240);

  if (error) {
    const missingTable = isMissingTableError(error);
    if (!missingTable) {
      logSafeSecurityEvent("health_measurements_load_failed", {
        code: error.code ?? "db_error",
      });
    }

    return {
      isAuthenticated: true,
      schemaReady: !missingTable,
      measurements: [],
    };
  }

  return {
    isAuthenticated: true,
    schemaReady: true,
    measurements: (data ?? []).map((row) => ({
      ...row,
      value_primary: Number(row.value_primary),
      value_secondary:
        row.value_secondary === null ? null : Number(row.value_secondary),
    })),
  };
}
