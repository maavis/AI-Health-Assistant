import { z } from "zod";
import { CONSULTATION_TYPES } from "@/types/database";

export const consultationRequestSchema = z.object({
  consultationType: z.enum(CONSULTATION_TYPES),
  preferredTimeWindow: z
    .string()
    .trim()
    .max(120, "Tercih edilen zaman aralığı en fazla 120 karakter olabilir."),
  subject: z
    .string()
    .trim()
    .min(2, "Görüşme konusu en az 2 karakter olmalıdır.")
    .max(140, "Görüşme konusu en fazla 140 karakter olabilir."),
  complaintSummary: z
    .string()
    .trim()
    .min(5, "Lütfen şikâyetinizi veya sorunuzu kısaca açıklayın.")
    .max(2000, "Açıklama en fazla 2000 karakter olabilir."),
  attachedReportId: z
    .string()
    .uuid("Geçersiz rapor kimliği.")
    .nullable()
    .optional(),
  integrationAcknowledged: z
    .boolean()
    .refine(
      (value) => value === true,
      "Bu kaydın canlı doktor görüşmesi olmadığını ve entegrasyon öncesi talep taslağı olduğunu onaylamalısınız.",
    ),
});

export const consultationIdSchema = z
  .string()
  .uuid("Geçersiz görüşme talebi kimliği.");

export type ConsultationRequestInput = z.infer<
  typeof consultationRequestSchema
>;
