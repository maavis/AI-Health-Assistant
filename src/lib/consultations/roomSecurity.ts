import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** Short-lived room join token validity: 15 minutes. */
export const ROOM_TOKEN_TTL_MS = 15 * 60 * 1000;

export interface IceServerDescriptor {
  readonly urls: readonly string[];
}

/**
 * Generates a cryptographically unpredictable room code (48 hex chars).
 * Satisfies DB constraint char_length(room_code) >= 32.
 */
export function generateRoomCode(): string {
  return randomBytes(24).toString("hex");
}

/**
 * Generates a high-entropy 256-bit ephemeral join token (64 hex chars).
 * Only the SHA-256 hash of this token is persisted in consultation_rooms.
 */
export function generateJoinToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Computes a SHA-256 hex digest of a join token for safe DB storage.
 */
export function hashJoinToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * Constant-time token verification against a stored SHA-256 hex digest.
 */
export function verifyJoinTokenHash(
  plainToken: string,
  expectedHash: string,
): boolean {
  if (!plainToken || expectedHash.length !== 64) {
    return false;
  }
  const actualHash = hashJoinToken(plainToken);
  const actualBuf = Buffer.from(actualHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Checks whether an ISO expiration timestamp has elapsed.
 */
export function isJoinTokenExpired(
  expiresAtIso: string,
  now: Date = new Date(),
): boolean {
  const expiresMs = Date.parse(expiresAtIso);
  if (Number.isNaN(expiresMs)) {
    return true;
  }
  return now.getTime() >= expiresMs;
}

/**
 * Returns ICE server configuration for WebRTC peer setup.
 * Note: Production NAT traversal requires a dedicated TURN/SFU provider
 * (e.g. LiveKit, Daily, Twilio Video, or Coturn).
 */
export function getWebRtcRuntimeConfig(): {
  readonly iceServers: readonly IceServerDescriptor[];
  readonly hasSignalingProvider: boolean;
} {
  const customStun = process.env.NEXT_PUBLIC_WEBRTC_STUN_URL?.trim();
  const iceServers: IceServerDescriptor[] = [
    {
      urls: [customStun || "stun:stun.l.google.com:19302"],
    },
  ];
  const hasSignalingProvider = Boolean(
    process.env.TELEMEDICINE_SIGNALING_URL?.trim(),
  );

  return {
    iceServers,
    hasSignalingProvider,
  };
}
