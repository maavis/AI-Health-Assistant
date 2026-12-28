import type {
  HealthMeasurementRow,
  HealthMetricType,
} from "@/types/database";

export interface MetricSummarySnapshot {
  readonly type: HealthMetricType;
  readonly latest: HealthMeasurementRow | null;
  readonly previous: HealthMeasurementRow | null;
  readonly deltaPrimary: number | null;
  readonly countLast30Days: number;
}

export function filterMeasurementsByDays(
  measurements: readonly HealthMeasurementRow[],
  metricType: HealthMetricType,
  days: number,
  nowMs: number = Date.now(),
): HealthMeasurementRow[] {
  const cutoffMs = nowMs - days * 24 * 60 * 60 * 1000;
  return measurements
    .filter(
      (item) =>
        item.metric_type === metricType &&
        new Date(item.measured_at).getTime() >= cutoffMs,
    )
    .sort((a, b) => a.measured_at.localeCompare(b.measured_at));
}

export function buildMetricSummary(
  measurements: readonly HealthMeasurementRow[],
  metricType: HealthMetricType,
): MetricSummarySnapshot {
  const matching = measurements
    .filter((item) => item.metric_type === metricType)
    .sort((a, b) => b.measured_at.localeCompare(a.measured_at));

  const latest = matching[0] ?? null;
  const previous = matching[1] ?? null;
  const deltaPrimary =
    latest && previous
      ? Number((latest.value_primary - previous.value_primary).toFixed(1))
      : null;

  return {
    type: metricType,
    latest,
    previous,
    deltaPrimary,
    countLast30Days: matching.length,
  };
}

export function calculateTodayWaterTotalMl(
  measurements: readonly HealthMeasurementRow[],
  todayIso: string,
): number {
  return measurements
    .filter(
      (item) =>
        item.metric_type === "water_ml" &&
        item.measured_at.slice(0, 10) === todayIso,
    )
    .reduce((sum, item) => sum + Number(item.value_primary || 0), 0);
}
