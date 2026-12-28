import { z } from "zod";
import { REPORT_SEVERITIES } from "@/types/database";
import { REPORT_DATE_RANGES } from "@/types/report";

const MAX_LIST_ITEMS = 30;
const MAX_ITEM_LENGTH = 80;

const reportItemListSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Boş madde eklenemez.")
      .max(
        MAX_ITEM_LENGTH,
        `Her bir madde en fazla ${MAX_ITEM_LENGTH} karakter olabilir.`,
      ),
  )
  .max(
    MAX_LIST_ITEMS,
    `Bu alanda en fazla ${MAX_LIST_ITEMS} madde ekleyebilirsiniz.`,
  );

export const healthReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Rapor başlığı en az 2 karakter olmalıdır.")
    .max(140, "Rapor başlığı en fazla 140 karakter olabilir."),
  summary: z
    .string()
    .trim()
    .min(5, "Şikâyet özeti en az 5 karakter olmalıdır.")
    .max(2000, "Şikâyet özeti en fazla 2000 karakter olabilir."),
  symptoms: reportItemListSchema,
  symptomDuration: z
    .string()
    .trim()
    .max(200, "Belirti başlangıç/süre bilgisi en fazla 200 karakter olabilir."),
  severity: z.enum(REPORT_SEVERITIES),
  medicalHistory: z
    .string()
    .trim()
    .max(1500, "Sağlık geçmişi en fazla 1500 karakter olabilir."),
  medications: reportItemListSchema,
  additionalNotes: z
    .string()
    .trim()
    .max(1500, "Ek açıklamalar en fazla 1500 karakter olabilir."),
  conversationId: z
    .string()
    .uuid("Geçersiz görüşme kimliği.")
    .nullable()
    .optional(),
  userConfirmed: z
    .boolean()
    .refine(
      (value) => value === true,
      "Raporu kaydetmeden önce içeriği kontrol ettiğinizi ve tıbbi teşhis olmadığını onaylamalısınız.",
    ),
});

export const reportDraftRequestSchema = z.object({
  conversationId: z.string().uuid("Geçersiz sohbet oturumu kimliği."),
});

export const reportIdSchema = z
  .string()
  .uuid("Geçersiz rapor kimliği.");

export const reportFilterSchema = z.object({
  q: z
    .string()
    .trim()
    .max(80)
    .optional()
    .default(""),
  dateRange: z.enum(REPORT_DATE_RANGES).catch("all"),
  page: z.coerce.number().int().min(1).max(100).catch(1),
});

export type HealthReportInput = z.infer<typeof healthReportSchema>;
export type ReportFilterInput = z.infer<typeof reportFilterSchema>;

/**
 * Escapes PostgreSQL ILIKE wildcards so user title search behaves literally and safely.
 */
export function escapeIlikeSearch(raw: string): string {
  return raw.replace(/[\\%_]/g, (match) => `\\${match}`);
}
