import { describe, expect, it } from "vitest";
import {
  buildMetricSummary,
  calculateTodayWaterTotalMl,
  filterMeasurementsByDays,
} from "@/lib/health/measurementsService";
import { buildMedicationAdherenceStats } from "@/lib/medications/service";
import {
  healthMeasurementSchema,
  medicationReminderSchema,
} from "@/lib/validations/measurement";
import type {
  HealthMeasurementRow,
  MedicationLogRow,
  MedicationRow,
} from "@/types/database";

describe("Health Measurements & Medication Adherence Analytics", () => {
  describe("healthMeasurementSchema", () => {
    it("accepts valid blood pressure with systolic > diastolic and rejects inverted values", () => {
      expect(
        healthMeasurementSchema.safeParse({
          metricType: "blood_pressure",
          valuePrimary: "125",
          valueSecondary: "80",
          measuredAt: "",
          notes: "Sabah ölçümü",
        }).success,
      ).toBe(true);

      expect(
        healthMeasurementSchema.safeParse({
          metricType: "blood_pressure",
          valuePrimary: "75",
          valueSecondary: "120",
          measuredAt: "",
          notes: "",
        }).success,
      ).toBe(false);

      expect(
        healthMeasurementSchema.safeParse({
          metricType: "blood_pressure",
          valuePrimary: "120",
          valueSecondary: "",
          measuredAt: "",
          notes: "",
        }).success,
      ).toBe(false);
    });

    it("enforces realistic numeric ranges for weight, sleep, water, and steps", () => {
      expect(
        healthMeasurementSchema.safeParse({
          metricType: "weight",
          valuePrimary: "74.5",
          valueSecondary: "",
          measuredAt: "",
          notes: "",
        }).success,
      ).toBe(true);

      expect(
        healthMeasurementSchema.safeParse({
          metricType: "sleep_hours",
          valuePrimary: "30",
          valueSecondary: "",
          measuredAt: "",
          notes: "",
        }).success,
      ).toBe(false);
    });
  });

  describe("medicationReminderSchema", () => {
    it("validates HH:MM reminder times", () => {
      expect(
        medicationReminderSchema.safeParse({
          morningTime: "08:30",
          noonTime: "13:00",
          eveningTime: "19:30",
          nightTime: "22:30",
          browserNotificationsEnabled: true,
          soundEnabled: true,
          highContrastAlerts: true,
        }).success,
      ).toBe(true);

      expect(
        medicationReminderSchema.safeParse({
          morningTime: "25:99",
          noonTime: "13:00",
          eveningTime: "19:30",
          nightTime: "22:30",
        }).success,
      ).toBe(false);
    });
  });

  describe("analytics helpers", () => {
    const sampleMeasurements: readonly HealthMeasurementRow[] = [
      {
        id: "m1",
        user_id: "u1",
        metric_type: "weight",
        value_primary: 74,
        value_secondary: null,
        unit: "kg",
        measured_at: "2026-12-27T08:00:00.000Z",
        notes: "",
        created_at: "2026-12-27T08:00:00.000Z",
        updated_at: "2026-12-27T08:00:00.000Z",
      },
      {
        id: "m2",
        user_id: "u1",
        metric_type: "weight",
        value_primary: 73.2,
        value_secondary: null,
        unit: "kg",
        measured_at: "2026-12-28T08:00:00.000Z",
        notes: "",
        created_at: "2026-12-28T08:00:00.000Z",
        updated_at: "2026-12-28T08:00:00.000Z",
      },
      {
        id: "w1",
        user_id: "u1",
        metric_type: "water_ml",
        value_primary: 600,
        value_secondary: null,
        unit: "mL",
        measured_at: "2026-12-28T09:00:00.000Z",
        notes: "",
        created_at: "2026-12-28T09:00:00.000Z",
        updated_at: "2026-12-28T09:00:00.000Z",
      },
      {
        id: "w2",
        user_id: "u1",
        metric_type: "water_ml",
        value_primary: 500,
        value_secondary: null,
        unit: "mL",
        measured_at: "2026-12-28T13:00:00.000Z",
        notes: "",
        created_at: "2026-12-28T13:00:00.000Z",
        updated_at: "2026-12-28T13:00:00.000Z",
      },
    ];

    it("computes metric summary delta and daily water total accurately", () => {
      const weightSnap = buildMetricSummary(sampleMeasurements, "weight");
      expect(weightSnap.latest?.value_primary).toBe(73.2);
      expect(weightSnap.previous?.value_primary).toBe(74);
      expect(weightSnap.deltaPrimary).toBe(-0.8);

      const filtered = filterMeasurementsByDays(
        sampleMeasurements,
        "weight",
        7,
        Date.parse("2026-12-28T14:00:00.000Z"),
      );
      expect(filtered).toHaveLength(2);
      expect(
        calculateTodayWaterTotalMl(sampleMeasurements, "2026-12-28"),
      ).toBe(1100);
    });

    it("calculates daily, weekly, and monthly medication adherence percentages", () => {
      const meds: readonly MedicationRow[] = [
        {
          id: "med-1",
          user_id: "u1",
          name: "Örnek İlaç",
          icon_type: "tablet",
          purpose: "",
          dosage: "1 tablet",
          usage_instructions: "",
          schedule_slots: ["morning", "evening"],
          schedule_times: ["08:00", "20:00"],
          start_date: null,
          end_date: null,
          prescribing_doctor: "",
          prescription_date: null,
          is_active: true,
          created_at: "2026-12-20T08:00:00.000Z",
          updated_at: "2026-12-20T08:00:00.000Z",
        },
      ];

      const logs: readonly MedicationLogRow[] = [
        {
          id: "l1",
          user_id: "u1",
          medication_id: "med-1",
          log_date: "2026-12-28",
          time_slot: "morning",
          status: "taken",
          taken_at: "2026-12-28T08:05:00.000Z",
          created_at: "2026-12-28T08:05:00.000Z",
          updated_at: "2026-12-28T08:05:00.000Z",
        },
        {
          id: "l2",
          user_id: "u1",
          medication_id: "med-1",
          log_date: "2026-12-28",
          time_slot: "evening",
          status: "taken",
          taken_at: "2026-12-28T20:05:00.000Z",
          created_at: "2026-12-28T20:05:00.000Z",
          updated_at: "2026-12-28T20:05:00.000Z",
        },
      ];

      const stats = buildMedicationAdherenceStats(meds, logs, "2026-12-28");
      expect(stats.dailyTaken).toBe(2);
      expect(stats.dailyScheduled).toBe(2);
      expect(stats.dailyPercent).toBe(100);
      expect(stats.weeklyPoints).toHaveLength(7);
      expect(stats.monthlyPoints).toHaveLength(30);
    });
  });
});
