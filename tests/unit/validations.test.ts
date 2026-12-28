import { describe, expect, it } from "vitest";
import { checkKeyedRateLimit } from "@/lib/security/rateLimit";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import {
  buildSessionTitleFromMessage,
  chatRequestSchema,
  MAX_CHAT_MESSAGE_LENGTH,
} from "@/lib/validations/chat";
import { nearbyFacilitiesQuerySchema } from "@/lib/validations/facilities";
import {
  healthProfileSchema,
  parseHealthItemList,
} from "@/lib/validations/healthProfile";
import {
  escapeIlikeSearch,
  healthReportSchema,
  reportFilterSchema,
} from "@/lib/validations/report";

describe("Security & Validation Schemas", () => {
  describe("auth schemas", () => {
    it("accepts valid registration input and normalizes email", () => {
      const result = registerSchema.safeParse({
        fullName: "  Ayşe Yılmaz  ",
        email: "  AYSE@Example.ORG ",
        password: "StrongPass1",
        confirmPassword: "StrongPass1",
        kvkkConsent: true,
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.fullName).toBe("Ayşe Yılmaz");
        expect(result.data.email).toBe("ayse@example.org");
      }
    });

    it("rejects weak password, mismatched confirmation, and missing KVKK consent", () => {
      const result = registerSchema.safeParse({
        fullName: "Ayşe Yılmaz",
        email: "ayse@example.org",
        password: "weak",
        confirmPassword: "different",
        kvkkConsent: false,
      });

      expect(result.success).toBe(false);
    });

    it("validates login input", () => {
      expect(
        loginSchema.safeParse({ email: "user@example.org", password: "x" })
          .success,
      ).toBe(true);
      expect(
        loginSchema.safeParse({ email: "not-an-email", password: "" }).success,
      ).toBe(false);
    });
  });

  describe("healthProfileSchema & parseHealthItemList", () => {
    it("deduplicates Turkish items case-insensitively", () => {
      const parsed = parseHealthItemList("Polen, polen\nİlaç A, ilaç a , Fıstık");
      expect(parsed).toEqual(["Polen", "İlaç A", "Fıstık"]);
    });

    it("requires explicit KVKK consent to store PHI", () => {
      const result = healthProfileSchema.safeParse({
        fullName: "Mehmet Demir",
        ageRange: "25-34",
        biologicalSex: "male",
        bloodType: "A+",
        allergies: ["Polen"],
        chronicConditions: [],
        medications: [],
        emergencyNote: "",
        kvkkConsent: false,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("chatRequestSchema", () => {
    it("enforces message bounds and derives clean session titles", () => {
      expect(
        chatRequestSchema.safeParse({ message: "İki gündür başım ağrıyor." })
          .success,
      ).toBe(true);
      expect(chatRequestSchema.safeParse({ message: "   " }).success).toBe(
        false,
      );
      expect(
        chatRequestSchema.safeParse({
          message: "a".repeat(MAX_CHAT_MESSAGE_LENGTH + 1),
        }).success,
      ).toBe(false);

      expect(buildSessionTitleFromMessage("  Boğaz   ağrısı  ")).toBe(
        "Boğaz ağrısı",
      );
      expect(buildSessionTitleFromMessage("   ")).toBe("Yeni Görüşme");
    });
  });

  describe("nearbyFacilitiesQuerySchema", () => {
    it("validates coordinate ranges and radius bounds", () => {
      const valid = nearbyFacilitiesQuerySchema.safeParse({
        lat: "40.9909",
        lng: "29.0293",
        radius: "5000",
        category: "emergency",
      });
      expect(valid.success).toBe(true);

      expect(
        nearbyFacilitiesQuerySchema.safeParse({
          lat: "95",
          lng: "29",
        }).success,
      ).toBe(false);

      expect(
        nearbyFacilitiesQuerySchema.safeParse({
          lat: "40",
          lng: "29",
          radius: "50000",
        }).success,
      ).toBe(false);
    });
  });

  describe("healthReportSchema & filter helpers", () => {
    it("blocks saving a report unless userConfirmed is explicitly true", () => {
      const unconfirmed = healthReportSchema.safeParse({
        title: "Baş Ağrısı Özeti",
        summary: "İki gündür devam eden hafif baş ağrısı şikâyeti.",
        symptoms: ["Baş ağrısı"],
        symptomDuration: "2 gündür",
        severity: "mild",
        medicalHistory: "",
        medications: [],
        additionalNotes: "",
        userConfirmed: false,
      });

      expect(unconfirmed.success).toBe(false);
    });

    it("escapes PostgreSQL ILIKE wildcards literally", () => {
      expect(escapeIlikeSearch("50%_test\\path")).toBe("50\\%\\_test\\\\path");
    });

    it("falls back safely on invalid report filter parameters", () => {
      const parsed = reportFilterSchema.parse({
        q: "  baş ağrısı  ",
        dateRange: "invalid_range",
        page: "-3",
      });
      expect(parsed).toEqual({ q: "baş ağrısı", dateRange: "all", page: 1 });
    });
  });

  describe("sanitizeNextPath (open redirect protection)", () => {
    it("allows safe relative paths and rejects external/protocol-relative URLs", () => {
      expect(sanitizeNextPath("/dashboard?tab=reports")).toBe(
        "/dashboard?tab=reports",
      );
      expect(sanitizeNextPath("https://evil.example/phish")).toBe("/profile");
      expect(sanitizeNextPath("//evil.example")).toBe("/profile");
      expect(sanitizeNextPath("/\\evil.example")).toBe("/profile");
      expect(sanitizeNextPath("javascript:alert(1)")).toBe("/profile");
    });
  });

  describe("checkKeyedRateLimit", () => {
    it("allows requests within quota and blocks once limit is exceeded", () => {
      const key = `unit-test-${Date.now()}`;
      expect(checkKeyedRateLimit("test_action", key, 2, 60_000).allowed).toBe(
        true,
      );
      expect(checkKeyedRateLimit("test_action", key, 2, 60_000).allowed).toBe(
        true,
      );
      const blocked = checkKeyedRateLimit("test_action", key, 2, 60_000);
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    });
  });
});
