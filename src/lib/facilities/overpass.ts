import {
  buildSafeDirectionsUrl,
  calculateHaversineDistanceMeters,
  isValidCoordinates,
} from "@/lib/facilities/distance";
import type {
  FacilityCategory,
  FacilityItem,
  GeoCoordinates,
  ResolvedFacilityType,
} from "@/types/facilities";

interface OverpassElement {
  readonly type: "node" | "way" | "relation";
  readonly id: number;
  readonly lat?: number;
  readonly lon?: number;
  readonly center?: { readonly lat: number; readonly lon: number };
  readonly tags?: Readonly<Record<string, string>>;
}

interface OverpassResponse {
  readonly elements?: readonly OverpassElement[];
}

export const OSM_DATA_SOURCE = "OpenStreetMap / Overpass API";
export const OSM_ATTRIBUTION = "© OpenStreetMap katkıda bulunanları (ODbL)";
export const EMERGENCY_VERIFICATION_NOTE_TR =
  "Acil servis etiketi yalnızca OpenStreetMap kaynağında açıkça emergency=yes olarak doğrulanan kurumlar için gösterilir; doğrulanmamış hastaneler acil servis olarak işaretlenmez. Hayati acillerde lütfen 112'yi arayın.";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
] as const;

const REQUEST_TIMEOUT_MS = 12_000;
const MAX_RESULTS = 25;

const TYPE_LABELS_TR: Record<ResolvedFacilityType, string> = {
  emergency: "Acil Servis (Doğrulandı)",
  hospital: "Hastane",
  family_health: "Aile Sağlığı Merkezi / Klinik",
  pharmacy: "Eczane",
};

/**
 * Strictly verifies whether an OpenStreetMap facility explicitly declares
 * an emergency department (`emergency=yes` or `healthcare:speciality` containing `emergency`).
 * Pharmacies are NEVER marked as emergency rooms.
 */
export function isVerifiedEmergencyTag(
  tags: Readonly<Record<string, string>>,
): boolean {
  const amenity = tags.amenity?.toLowerCase();
  const healthcare = tags.healthcare?.toLowerCase();

  if (amenity === "pharmacy" || healthcare === "pharmacy") {
    return false;
  }

  if (tags.emergency?.toLowerCase() === "yes") {
    return true;
  }

  const speciality = tags["healthcare:speciality"]?.toLowerCase() ?? "";
  return speciality
    .split(/[;,]/)
    .map((s) => s.trim())
    .includes("emergency");
}

/**
 * Classifies an OpenStreetMap element strictly from its tags without guessing.
 */
export function classifyOsmFacility(
  tags: Readonly<Record<string, string>>,
): { readonly type: ResolvedFacilityType; readonly hasVerifiedEmergency: boolean } | null {
  const amenity = tags.amenity?.toLowerCase() ?? "";
  const healthcare = tags.healthcare?.toLowerCase() ?? "";
  const nameLower = (tags.name ?? "").toLocaleLowerCase("tr-TR");

  if (amenity === "pharmacy" || healthcare === "pharmacy") {
    return { type: "pharmacy", hasVerifiedEmergency: false };
  }

  const verifiedEmergency = isVerifiedEmergencyTag(tags);

  if (amenity === "hospital" || healthcare === "hospital") {
    return {
      type: verifiedEmergency ? "emergency" : "hospital",
      hasVerifiedEmergency: verifiedEmergency,
    };
  }

  if (
    amenity === "clinic" ||
    amenity === "doctors" ||
    healthcare === "clinic" ||
    healthcare === "centre" ||
    healthcare === "doctor" ||
    nameLower.includes("aile sağlığı") ||
    nameLower.includes("sağlık ocağı")
  ) {
    return {
      type: verifiedEmergency ? "emergency" : "family_health",
      hasVerifiedEmergency: verifiedEmergency,
    };
  }

  return null;
}

function buildAddressFromTags(
  tags: Readonly<Record<string, string>>,
): string | null {
  if (tags["addr:full"]?.trim()) {
    return tags["addr:full"].trim().slice(0, 200);
  }

  const parts = [
    tags["addr:street"],
    tags["addr:housenumber"],
    tags["addr:neighbourhood"] ?? tags["addr:suburb"],
    tags["addr:district"] ?? tags["addr:city"],
  ]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));

  return parts.length > 0 ? parts.join(", ").slice(0, 200) : null;
}

function sanitizePhone(raw: string | undefined): string | null {
  if (!raw) {
    return null;
  }
  const cleaned = raw.replace(/[^\d+\-\s()]/g, "").trim();
  return cleaned.length >= 7 ? cleaned.slice(0, 32) : null;
}

/**
 * Normalizes, strictly filters, deduplicates, and distance-sorts raw Overpass elements.
 * Never fabricates facilities; entries without a valid name or coordinate are skipped.
 */
export function normalizeOverpassElements(
  elements: readonly OverpassElement[],
  center: GeoCoordinates,
  category: FacilityCategory,
  maxResults: number = MAX_RESULTS,
): FacilityItem[] {
  const seen = new Set<string>();
  const items: FacilityItem[] = [];

  for (const element of elements) {
    const tags = element.tags;
    if (!tags) {
      continue;
    }

    const name = (tags.name ?? tags["name:tr"] ?? "").trim();
    if (name.length < 2) {
      continue;
    }

    const lat = element.lat ?? element.center?.lat;
    const lng = element.lon ?? element.center?.lon;
    if (typeof lat !== "number" || typeof lng !== "number") {
      continue;
    }

    const coords: GeoCoordinates = { lat, lng };
    if (!isValidCoordinates(coords)) {
      continue;
    }

    const classified = classifyOsmFacility(tags);
    if (!classified) {
      continue;
    }

    // Strict category filtering: "emergency" returns ONLY verified emergency=yes facilities
    if (category === "emergency" && !classified.hasVerifiedEmergency) {
      continue;
    }
    if (
      category === "hospital" &&
      classified.type !== "hospital" &&
      classified.type !== "emergency"
    ) {
      continue;
    }
    if (category === "family_health" && classified.type !== "family_health") {
      continue;
    }
    if (category === "pharmacy" && classified.type !== "pharmacy") {
      continue;
    }

    const dedupeKey = `${name.toLocaleLowerCase("tr-TR")}:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    const distanceMeters = calculateHaversineDistanceMeters(center, coords);

    items.push({
      id: `${element.type}-${element.id}`,
      name: name.slice(0, 140),
      type: classified.type,
      typeLabel: TYPE_LABELS_TR[classified.type],
      hasVerifiedEmergency: classified.hasVerifiedEmergency,
      lat,
      lng,
      distanceMeters,
      address: buildAddressFromTags(tags),
      phone: sanitizePhone(tags.phone ?? tags["contact:phone"]),
      openingHours: tags.opening_hours?.trim().slice(0, 100) ?? null,
      directionsUrl: buildSafeDirectionsUrl(coords, center),
    });
  }

  items.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return items.slice(0, maxResults);
}

function buildOverpassQuery(
  center: GeoCoordinates,
  radiusMeters: number,
  category: FacilityCategory,
): string {
  const lat = center.lat.toFixed(6);
  const lng = center.lng.toFixed(6);
  const r = Math.round(radiusMeters);

  const filters: string[] = [];

  if (category === "all" || category === "hospital" || category === "emergency") {
    filters.push(`nwr["amenity"="hospital"](around:${r},${lat},${lng});`);
    filters.push(`nwr["healthcare"="hospital"](around:${r},${lat},${lng});`);
  }

  if (category === "all" || category === "family_health" || category === "emergency") {
    filters.push(`nwr["amenity"="clinic"](around:${r},${lat},${lng});`);
    filters.push(`nwr["amenity"="doctors"](around:${r},${lat},${lng});`);
    filters.push(`nwr["healthcare"="centre"](around:${r},${lat},${lng});`);
  }

  if (category === "all" || category === "pharmacy") {
    filters.push(`nwr["amenity"="pharmacy"](around:${r},${lat},${lng});`);
  }

  return `[out:json][timeout:10];(${filters.join("")});out center tags 80;`;
}

/**
 * Fetches live healthcare facilities from OpenStreetMap Overpass API with
 * compliant User-Agent identification, timeout protection, and zero mock data.
 */
export async function fetchNearbyFacilitiesFromOverpass(
  center: GeoCoordinates,
  radiusMeters: number,
  category: FacilityCategory,
  signal?: AbortSignal,
): Promise<FacilityItem[]> {
  const query = buildOverpassQuery(center, radiusMeters, category);
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const onExternalAbort = () => controller.abort();
    signal?.addEventListener("abort", onExternalAbort, { once: true });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Accept: "application/json",
          "User-Agent":
            "AI-Health-Assistant/0.1 (Health Facility Finder; +https://github.com/maavis/AI-Health-Assistant)",
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        lastError = new Error(`overpass_http_${response.status}`);
        continue;
      }

      const json = (await response.json()) as OverpassResponse;
      const elements = Array.isArray(json.elements) ? json.elements : [];

      return normalizeOverpassElements(elements, center, category);
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error("overpass_network_error");
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onExternalAbort);
    }
  }

  throw lastError ?? new Error("overpass_unavailable");
}
