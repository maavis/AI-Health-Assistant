export const FACILITY_CATEGORIES = [
  "all",
  "emergency",
  "hospital",
  "family_health",
  "pharmacy",
] as const;

export type FacilityCategory = (typeof FACILITY_CATEGORIES)[number];

export type ResolvedFacilityType =
  | "emergency"
  | "hospital"
  | "family_health"
  | "pharmacy";

export interface GeoCoordinates {
  readonly lat: number;
  readonly lng: number;
}

export interface FacilityItem {
  readonly id: string;
  readonly name: string;
  readonly type: ResolvedFacilityType;
  readonly typeLabel: string;
  /** True ONLY when OpenStreetMap explicitly tags emergency=yes (never guessed). */
  readonly hasVerifiedEmergency: boolean;
  readonly lat: number;
  readonly lng: number;
  readonly distanceMeters: number;
  readonly address: string | null;
  readonly phone: string | null;
  readonly openingHours: string | null;
  readonly directionsUrl: string;
}

export interface NearbyFacilitiesResponse {
  readonly facilities: readonly FacilityItem[];
  readonly center: GeoCoordinates;
  readonly radiusMeters: number;
  readonly category: FacilityCategory;
  readonly totalCount: number;
  readonly source: string;
  readonly attribution: string;
  readonly fetchedAt: string;
  readonly cached: boolean;
  readonly verificationNote: string;
}
