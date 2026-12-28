import { z } from "zod";
import {
  MEDICATION_ICON_TYPES,
  MEDICATION_LOG_STATUSES,
  MEDICATION_TIME_SLOTS,
} from "@/types/database";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const optionalDateSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || ISO_DATE_RE.test(value),
    "Tarih YYYY-AA-GG biçiminde olmalıdır.",
  )
  .transform((value) => (value === "" ? null : value));

export function parseMedicationTimes(raw: string): string[] {
  const seen = new Set<string>();
  const times: string[] = [];

  for (const part of raw.split(/[,\n;\s]+/)) {
    const cleaned = part.trim();
    if (!cleaned) {
      continue;
    }
    if (!TIME_HHMM_RE.test(cleaned)) {
      continue;
    }
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      times.push(cleaned);
    }
  }

  return times.slice(0, 8);
}

export const medicationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "İlaç adı en az 2 karakter olmalıdır.")
      .max(120, "İlaç adı en fazla 120 karakter olabilir."),
    iconType: z.enum(MEDICATION_ICON_TYPES).default("tablet"),
    purpose: z
      .string()
      .trim()
      .max(240, "Kullanım amacı en fazla 240 karakter olabilir."),
    dosage: z
      .string()
      .trim()
      .min(1, "Doktorun belirlediği doz bilgisi zorunludur.")
      .max(120, "Doz bilgisi en fazla 120 karakter olabilir."),
    usageInstructions: z
      .string()
      .trim()
      .max(1000, "Kullanım talimatı en fazla 1000 karakter olabilir."),
    scheduleSlots: z
      .array(z.enum(MEDICATION_TIME_SLOTS))
      .min(1, "En az bir ilaç saati dönemi (Sabah, Öğle, Akşam veya Gece) seçin.")
      .max(4),
    scheduleTimes: z
      .array(z.string().regex(TIME_HHMM_RE, "Saat biçimi SS:DD olmalıdır."))
      .max(8),
    startDate: optionalDateSchema,
    endDate: optionalDateSchema,
    prescribingDoctor: z
      .string()
      .trim()
      .max(120, "Doktor bilgisi en fazla 120 karakter olabilir."),
    prescriptionDate: optionalDateSchema,
    isActive: z.boolean().default(true),
    doctorConfirmed: z
      .boolean()
      .refine(
        (value) => value === true,
        "Bu bilgilerin doktorunuz veya reçeteniz doğrultusunda girildiğini onaylamanız gerekir.",
      ),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.endDate >= data.startDate,
    {
      message: "Bitiş tarihi başlangıç tarihinden önce olamaz.",
      path: ["endDate"],
    },
  );

export const medicationLogSchema = z.object({
  medicationId: z.string().uuid("Geçersiz ilaç kimliği."),
  logDate: z.string().regex(ISO_DATE_RE, "Geçersiz tarih."),
  timeSlot: z.enum(MEDICATION_TIME_SLOTS),
  status: z.enum(MEDICATION_LOG_STATUSES),
});

export const medicationIdSchema = z.string().uuid("Geçersiz ilaç kimliği.");

export type MedicationInput = z.infer<typeof medicationSchema>;
