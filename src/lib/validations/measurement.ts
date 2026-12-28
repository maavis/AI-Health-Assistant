import { z } from "zod";
import {
  HEALTH_METRIC_TYPES,
  type HealthMetricType,
} from "@/types/database";

const TIME_HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface MetricDefinition {
  readonly type: HealthMetricType;
  readonly label: string;
  readonly unit: string;
  readonly primaryLabel: string;
  readonly secondaryLabel?: string;
  readonly min: number;
  readonly max: number;
  readonly secondaryMin?: number;
  readonly secondaryMax?: number;
  readonly placeholder: string;
  readonly secondaryPlaceholder?: string;
  readonly step: string;
}

export const HEALTH_METRIC_DEFINITIONS: Readonly<
  Record<HealthMetricType, MetricDefinition>
> = {
  blood_pressure: {
    type: "blood_pressure",
    label: "Tansiyon",
    unit: "mmHg",
    primaryLabel: "Büyük Tansiyon (Sistolik)",
    secondaryLabel: "Küçük Tansiyon (Diyastolik)",
    min: 50,
    max: 260,
    secondaryMin: 30,
    secondaryMax: 160,
    placeholder: "Örn. 120",
    secondaryPlaceholder: "Örn. 80",
    step: "1",
  },
  heart_rate: {
    type: "heart_rate",
    label: "Nabız",
    unit: "atım/dk",
    primaryLabel: "Nabız Değeri",
    min: 30,
    max: 220,
    placeholder: "Örn. 72",
    step: "1",
  },
  blood_glucose: {
    type: "blood_glucose",
    label: "Kan Şekeri",
    unit: "mg/dL",
    primaryLabel: "Kan Şekeri Değeri",
    min: 30,
    max: 600,
    placeholder: "Örn. 96",
    step: "1",
  },
  weight: {
    type: "weight",
    label: "Kilo",
    unit: "kg",
    primaryLabel: "Kilo (kg)",
    min: 20,
    max: 300,
    placeholder: "Örn. 72.5",
    step: "0.1",
  },
  height: {
    type: "height",
    label: "Boy",
    unit: "cm",
    primaryLabel: "Boy (cm)",
    min: 80,
    max: 240,
    placeholder: "Örn. 168",
    step: "0.5",
  },
  sleep_hours: {
    type: "sleep_hours",
    label: "Uyku Süresi",
    unit: "saat",
    primaryLabel: "Uyku Süresi (saat)",
    min: 0.5,
    max: 24,
    placeholder: "Örn. 7.5",
    step: "0.5",
  },
  water_ml: {
    type: "water_ml",
    label: "Günlük Su Tüketimi",
    unit: "mL",
    primaryLabel: "Su Miktarı (mL)",
    min: 50,
    max: 10000,
    placeholder: "Örn. 2000",
    step: "50",
  },
  steps: {
    type: "steps",
    label: "Günlük Hareket / Yürüyüş",
    unit: "adım",
    primaryLabel: "Adım Sayısı",
    min: 0,
    max: 100000,
    placeholder: "Örn. 5500",
    step: "100",
  },
};

export const healthMeasurementSchema = z
  .object({
    metricType: z.enum(HEALTH_METRIC_TYPES),
    valuePrimary: z.coerce
      .number()
      .refine(Number.isFinite, "Geçerli bir sayısal değer girin."),
    valueSecondary: z
      .union([z.literal(""), z.null(), z.undefined(), z.coerce.number()])
      .transform((val) =>
        val === "" || val === null || val === undefined ? null : Number(val),
      ),
    measuredAt: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || !Number.isNaN(Date.parse(value)),
        "Geçerli bir tarih ve saat seçin.",
      )
      .transform((value) =>
        value === "" ? new Date().toISOString() : new Date(value).toISOString(),
      ),
    notes: z
      .string()
      .trim()
      .max(300, "Not en fazla 300 karakter olabilir.")
      .default(""),
  })
  .superRefine((data, ctx) => {
    const def = HEALTH_METRIC_DEFINITIONS[data.metricType];
    if (data.valuePrimary < def.min || data.valuePrimary > def.max) {
      ctx.addIssue({
        code: "custom",
        path: ["valuePrimary"],
        message: `${def.primaryLabel} ${def.min} ile ${def.max} ${def.unit} arasında olmalıdır.`,
      });
    }

    if (data.metricType === "blood_pressure") {
      if (data.valueSecondary === null || !Number.isFinite(data.valueSecondary)) {
        ctx.addIssue({
          code: "custom",
          path: ["valueSecondary"],
          message: "Küçük tansiyon (diyastolik) değeri zorunludur.",
        });
      } else if (
        def.secondaryMin !== undefined &&
        def.secondaryMax !== undefined &&
        (data.valueSecondary < def.secondaryMin ||
          data.valueSecondary > def.secondaryMax)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["valueSecondary"],
          message: `Küçük tansiyon ${def.secondaryMin} ile ${def.secondaryMax} mmHg arasında olmalıdır.`,
        });
      } else if (data.valueSecondary >= data.valuePrimary) {
        ctx.addIssue({
          code: "custom",
          path: ["valueSecondary"],
          message: "Küçük tansiyon, büyük tansiyondan küçük olmalıdır.",
        });
      }
    }
  });

export const measurementIdSchema = z.string().uuid("Geçersiz ölçüm kimliği.");

export const medicationReminderSchema = z.object({
  morningTime: z
    .string()
    .regex(TIME_HHMM_RE, "Sabah saati SS:DD biçiminde olmalıdır."),
  noonTime: z
    .string()
    .regex(TIME_HHMM_RE, "Öğle saati SS:DD biçiminde olmalıdır."),
  eveningTime: z
    .string()
    .regex(TIME_HHMM_RE, "Akşam saati SS:DD biçiminde olmalıdır."),
  nightTime: z
    .string()
    .regex(TIME_HHMM_RE, "Gece saati SS:DD biçiminde olmalıdır."),
  browserNotificationsEnabled: z.boolean().default(false),
  soundEnabled: z.boolean().default(true),
  highContrastAlerts: z.boolean().default(true),
});

export type HealthMeasurementInput = z.infer<typeof healthMeasurementSchema>;
export type MedicationReminderInput = z.infer<typeof medicationReminderSchema>;
