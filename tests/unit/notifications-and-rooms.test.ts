import { describe, expect, it } from "vitest";
import { appConfig } from "@/lib/config";
import {
  generateJoinToken,
  generateRoomCode,
  hashJoinToken,
  isJoinTokenExpired,
  ROOM_TOKEN_TTL_MS,
  verifyJoinTokenHash,
} from "@/lib/consultations/roomSecurity";
import { consultationRequestSchema } from "@/lib/validations/consultation";
import {
  CONSULTATION_NOTIFICATION_TEMPLATES,
  createNotificationSchema,
  notificationPreferencesSchema,
} from "@/lib/validations/notification";

describe("Brand Identity (Şifayı Kaptım)", () => {
  it("exposes Şifayı Kaptım brand name and slogan", () => {
    expect(appConfig.name).toBe("Şifayı Kaptım");
    expect(appConfig.slogan).toBe("Sağlığın hep yanında.");
  });
});

describe("Notification Validation & Templates", () => {
  it("validates notification preferences cleanly", () => {
    const parsed = notificationPreferencesSchema.safeParse({
      inAppEnabled: true,
      browserPushEnabled: false,
      reminder10mEnabled: true,
      reminder5mEnabled: true,
      newMessageEnabled: true,
      appointmentChangeEnabled: true,
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects open redirect / external action URLs in notifications", () => {
    for (const badUrl of [
      "https://evil.example/phish",
      "//evil.example/room",
      "javascript:alert(1)",
    ]) {
      const res = createNotificationSchema.safeParse({
        type: "call_started",
        title: "Görüşme başladı",
        body: "Doktorunuz görüşmeyi başlattı.",
        actionUrl: badUrl,
      });
      expect(res.success).toBe(false);
    }

    const safeRes = createNotificationSchema.safeParse({
      type: "call_started",
      title: "Görüşme başladı",
      body: "Doktorunuz görüşmeyi başlattı. Şimdi katılabilirsiniz.",
      actionUrl: "/consultations/11111111-1111-4111-8111-111111111111/room",
    });
    expect(safeRes.success).toBe(true);
  });

  it("provides PHI-free Turkish templates for real consultation lifecycle events", () => {
    expect(CONSULTATION_NOTIFICATION_TEMPLATES.consultation_accepted.body).toContain(
      "kabul etti",
    );
    expect(CONSULTATION_NOTIFICATION_TEMPLATES.reminder_10m.body).toContain(
      "10 dakika",
    );
    expect(CONSULTATION_NOTIFICATION_TEMPLATES.reminder_5m.body).toContain(
      "5 dakika",
    );
    expect(CONSULTATION_NOTIFICATION_TEMPLATES.call_started.body).toContain(
      "başlattı",
    );
  });
});

describe("Consultation Request Audio/Video/Written Modes", () => {
  it("accepts separate video, audio, and written consultation modes", () => {
    for (const mode of ["video", "audio", "written"] as const) {
      const res = consultationRequestSchema.safeParse({
        consultationType: mode,
        preferredTimeWindow: "Hafta içi 10:00 - 12:00",
        subject: "Rutin tansiyon takibi",
        complaintSummary: "Son bir haftadaki tansiyon ölçümlerimi paylaşmak istiyorum.",
        attachedReportId: null,
        integrationAcknowledged: true,
      });
      expect(res.success).toBe(true);
    }
  });
});

describe("Secure Consultation Room Tokens", () => {
  it("generates high-entropy unpredictable room codes (>= 32 chars)", () => {
    const codeA = generateRoomCode();
    const codeB = generateRoomCode();
    expect(codeA.length).toBeGreaterThanOrEqual(32);
    expect(codeB.length).toBeGreaterThanOrEqual(32);
    expect(codeA).not.toBe(codeB);
  });

  it("hashes and verifies ephemeral join tokens in constant time", () => {
    const token = generateJoinToken();
    const hash = hashJoinToken(token);

    expect(token.length).toBe(64);
    expect(hash.length).toBe(64);
    expect(hash).not.toBe(token);
    expect(verifyJoinTokenHash(token, hash)).toBe(true);
    expect(verifyJoinTokenHash(`${token}x`, hash)).toBe(false);
    expect(verifyJoinTokenHash("invalid-token", hash)).toBe(false);
  });

  it("enforces short-lived join token expiration", () => {
    const now = new Date("2026-12-28T12:00:00.000Z");
    const activeExpiry = new Date(
      now.getTime() + ROOM_TOKEN_TTL_MS,
    ).toISOString();
    const expiredExpiry = new Date(now.getTime() - 1000).toISOString();

    expect(isJoinTokenExpired(activeExpiry, now)).toBe(false);
    expect(isJoinTokenExpired(expiredExpiry, now)).toBe(true);
    expect(isJoinTokenExpired("not-a-date", now)).toBe(true);
  });
});
