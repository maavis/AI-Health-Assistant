import { headers } from "next/headers";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}

const MAX_STORE_SIZE = 2000;
const store = new Map<string, RateLimitEntry>();

function pruneExpiredEntries(now: number): void {
  if (store.size < MAX_STORE_SIZE) {
    return;
  }

  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

async function getClientIdentifier(): Promise<string> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp.slice(0, 64);
    }
  }

  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }

  return "local";
}

/**
 * Lightweight server-side sliding-window rate limiter keyed by an explicit identifier
 * (e.g., authenticated user ID).
 */
export function checkKeyedRateLimit(
  action: string,
  identifier: string,
  maxAttempts: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  pruneExpiredEntries(now);

  const safeId = identifier.trim().slice(0, 64) || "unknown";
  const key = `${action}:${safeId}`;
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxAttempts) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Lightweight server-side sliding-window rate limiter for auth endpoints.
 * Note: Uses in-memory state suitable for single-instance / dev environments;
 * multi-instance production deployments can swap in a distributed store in Phase 10.
 */
export async function checkRateLimit(
  action: string,
  maxAttempts: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const clientId = await getClientIdentifier();
  return checkKeyedRateLimit(action, clientId, maxAttempts, windowMs);
}
