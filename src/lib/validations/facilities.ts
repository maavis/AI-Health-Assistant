import { z } from "zod";
import { FACILITY_CATEGORIES } from "@/types/facilities";

export const MIN_SEARCH_RADIUS_M = 500;
export const MAX_SEARCH_RADIUS_M = 25_000;
export const DEFAULT_SEARCH_RADIUS_M = 5_000;

export const nearbyFacilitiesQuerySchema = z.object({
  lat: z.coerce
    .number()
    .refine(Number.isFinite, "Geçerli bir enlem değeri girin.")
    .min(-90, "Enlem -90 ile 90 arasında olmalıdır.")
    .max(90, "Enlem -90 ile 90 arasında olmalıdır."),
  lng: z.coerce
    .number()
    .refine(Number.isFinite, "Geçerli bir boylam değeri girin.")
    .min(-180, "Boylam -180 ile 180 arasında olmalıdır.")
    .max(180, "Boylam -180 ile 180 arasında olmalıdır."),
  radius: z.coerce
    .number()
    .int("Arama yarıçapı tam sayı olmalıdır.")
    .min(MIN_SEARCH_RADIUS_M, `Yarıçap en az ${MIN_SEARCH_RADIUS_M} m olabilir.`)
    .max(
      MAX_SEARCH_RADIUS_M,
      `Yarıçap en fazla ${MAX_SEARCH_RADIUS_M} m olabilir.`,
    )
    .default(DEFAULT_SEARCH_RADIUS_M),
  category: z.enum(FACILITY_CATEGORIES).default("all"),
});

export type NearbyFacilitiesQuery = z.infer<typeof nearbyFacilitiesQuerySchema>;
