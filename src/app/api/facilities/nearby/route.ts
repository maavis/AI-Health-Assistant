import { NextResponse, type NextRequest } from "next/server";
import {
  EMERGENCY_VERIFICATION_NOTE_TR,
  fetchNearbyFacilitiesFromOverpass,
  OSM_ATTRIBUTION,
  OSM_DATA_SOURCE,
} from "@/lib/facilities/overpass";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { nearbyFacilitiesQuerySchema } from "@/lib/validations/facilities";
import type {
  FacilityCategory,
  FacilityItem,
  NearbyFacilitiesResponse,
} from "@/types/facilities";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;

interface CachedFacilitiesEntry {
  readonly facilities: readonly FacilityItem[];
  readonly fetchedAt: string;
  readonly expiresAt: number;
}

const facilitiesCache = new Map<string, CachedFacilitiesEntry>();

function pruneCache(now: number): void {
  if (facilitiesCache.size < MAX_CACHE_ENTRIES) {
    return;
  }
  for (const [key, entry] of facilitiesCache.entries()) {
    if (entry.expiresAt <= now) {
      facilitiesCache.delete(key);
    }
  }
}

/**
 * Uses a coarse ~1.1km rounded grid key so exact user GPS coordinates are never stored.
 */
function buildCoarseCacheKey(
  lat: number,
  lng: number,
  radius: number,
  category: FacilityCategory,
): string {
  return `${lat.toFixed(2)}:${lng.toFixed(2)}:${radius}:${category}`;
}

function errorResponse(
  status: number,
  code: string,
  message: string,
  extraHeaders?: Readonly<Record<string, string>>,
): NextResponse {
  return NextResponse.json(
    { error: { code, message } },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(extraHeaders ?? {}),
      },
    },
  );
}

async function handleNearbyRequest(
  rawInput: unknown,
  signal: AbortSignal,
): Promise<NextResponse> {
  const rateLimit = await checkRateLimit(
    "facilities_nearby",
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS,
  );

  if (!rateLimit.allowed) {
    logSafeSecurityEvent("facilities_nearby_rate_limited");
    return errorResponse(
      429,
      "rate_limited",
      "Kısa sürede çok fazla konum araması yaptınız. Lütfen biraz bekleyip tekrar deneyin.",
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  const parsed = nearbyFacilitiesQuerySchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Geçersiz arama parametreleri.";
    return errorResponse(400, "validation_error", firstIssue);
  }

  const { lat, lng, radius, category } = parsed.data;
  const now = Date.now();
  pruneCache(now);

  const cacheKey = buildCoarseCacheKey(lat, lng, radius, category);
  const cached = facilitiesCache.get(cacheKey);

  if (cached && cached.expiresAt > now) {
    const payload: NearbyFacilitiesResponse = {
      facilities: cached.facilities,
      center: { lat, lng },
      radiusMeters: radius,
      category,
      totalCount: cached.facilities.length,
      source: OSM_DATA_SOURCE,
      attribution: OSM_ATTRIBUTION,
      fetchedAt: cached.fetchedAt,
      cached: true,
      verificationNote: EMERGENCY_VERIFICATION_NOTE_TR,
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  try {
    const facilities = await fetchNearbyFacilitiesFromOverpass(
      { lat, lng },
      radius,
      category,
      signal,
    );
    const fetchedAt = new Date().toISOString();

    facilitiesCache.set(cacheKey, {
      facilities,
      fetchedAt,
      expiresAt: now + CACHE_TTL_MS,
    });

    const payload: NearbyFacilitiesResponse = {
      facilities,
      center: { lat, lng },
      radiusMeters: radius,
      category,
      totalCount: facilities.length,
      source: OSM_DATA_SOURCE,
      attribution: OSM_ATTRIBUTION,
      fetchedAt,
      cached: false,
      verificationNote: EMERGENCY_VERIFICATION_NOTE_TR,
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    // Log only non-sensitive error code; never log coordinates
    logSafeSecurityEvent("facilities_upstream_unavailable", { category });
    return errorResponse(
      502,
      "upstream_unavailable",
      "Harita sağlık kuruluşu servisine şu anda ulaşılamadı. Lütfen tekrar deneyin; acil bir durumdaysanız 112'yi arayın.",
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "Geçersiz JSON istek gövdesi.");
  }

  return handleNearbyRequest(body, request.signal);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawQuery = {
    lat: searchParams.get("lat") ?? undefined,
    lng: searchParams.get("lng") ?? undefined,
    radius: searchParams.get("radius") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  };

  return handleNearbyRequest(rawQuery, request.signal);
}
