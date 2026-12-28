import type { GeoCoordinates } from "@/types/facilities";

const EARTH_RADIUS_METERS = 6_371_008.8;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function isValidCoordinates(coords: GeoCoordinates): boolean {
  return (
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180
  );
}

/**
 * Calculates great-circle distance in meters between two WGS-84 coordinates
 * using the Haversine formula.
 */
export function calculateHaversineDistanceMeters(
  from: GeoCoordinates,
  to: GeoCoordinates,
): number {
  if (!isValidCoordinates(from) || !isValidCoordinates(to)) {
    throw new Error("Geçersiz koordinatlarla mesafe hesaplanamaz.");
  }

  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const a =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const clampedA = Math.min(1, Math.max(0, a));
  const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));

  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Formats a distance in meters into clean Turkish human-readable units.
 */
export function formatDistanceTr(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) {
    return "—";
  }

  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }

  const km = meters / 1000;
  return `${km.toLocaleString("tr-TR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}

/**
 * Builds a verified https:// OpenStreetMap directions URL using strict numeric coordinates.
 */
export function buildSafeDirectionsUrl(
  destination: GeoCoordinates,
  origin?: GeoCoordinates,
): string {
  if (!isValidCoordinates(destination)) {
    return "https://www.openstreetmap.org/";
  }

  const dest = `${destination.lat.toFixed(6)},${destination.lng.toFixed(6)}`;

  if (origin && isValidCoordinates(origin)) {
    const start = `${origin.lat.toFixed(6)},${origin.lng.toFixed(6)}`;
    return `https://www.openstreetmap.org/directions?route=${encodeURIComponent(`${start};${dest}`)}`;
  }

  return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(destination.lat.toFixed(6))}&mlon=${encodeURIComponent(destination.lng.toFixed(6))}#map=16/${encodeURIComponent(destination.lat.toFixed(6))}/${encodeURIComponent(destination.lng.toFixed(6))}`;
}
