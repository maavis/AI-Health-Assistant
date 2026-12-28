import { z } from "zod";
import {
  AGE_RANGES,
  BIOLOGICAL_SEX_OPTIONS,
  BLOOD_TYPES,
} from "@/types/database";

const MAX_LIST_ITEMS = 30;
const MAX_ITEM_LENGTH = 60;

/**
 * Parses comma- or newline-separated user input into a clean, deduplicated array.
 */
export function parseHealthItemList(raw: string): string[] {
  const seen = new Set<string>();
  const items: string[] = [];

  for (const part of raw.split(/[,\n]+/)) {
    const cleaned = part.trim().replace(/\s+/g, " ");
    if (!cleaned) {
      continue;
    }

    const dedupeKey = cleaned.toLocaleLowerCase("tr-TR");
    if (seen.has(dedupeKey)) {
      continue;
    }

    seen.add(dedupeKey);
    items.push(cleaned);
  }

  return items;
}

const healthListSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Boş kayıt eklenemez.")
      .max(
        MAX_ITEM_LENGTH,
        `Her bir madde en fazla ${MAX_ITEM_LENGTH} karakter olabilir.`,
      ),
  )
  .max(
    MAX_LIST_ITEMS,
    `Bu alanda en fazla ${MAX_LIST_ITEMS} madde ekleyebilirsiniz.`,
  );

export const healthProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
    .max(120, "Ad Soyad en fazla 120 karakter olabilir."),
  ageRange: z.enum(AGE_RANGES).nullable(),
  biologicalSex: z.enum(BIOLOGICAL_SEX_OPTIONS).nullable(),
  bloodType: z.enum(BLOOD_TYPES).nullable(),
  allergies: healthListSchema,
  chronicConditions: healthListSchema,
  medications: healthListSchema,
  emergencyNote: z
    .string()
    .trim()
    .max(500, "Acil durum notu en fazla 500 karakter olabilir."),
  kvkkConsent: z
    .boolean()
    .refine(
      (value) => value === true,
      "Sağlık profili verilerinizi saklamak için gizlilik onayını işaretlemelisiniz.",
    ),
});

export type HealthProfileInput = z.infer<typeof healthProfileSchema>;
