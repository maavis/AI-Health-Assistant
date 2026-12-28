import { describe, expect, it } from "vitest";
import { detectEmergencySymptoms } from "@/lib/emergency/detectEmergency";
import { consultationRequestSchema } from "@/lib/validations/consultation";
import {
  medicationLogSchema,
  medicationSchema,
  parseMedicationTimes,
} from "@/lib/validations/medication";

describe("Medication & Consultation Validation Rules", () => {
  describe("medicationSchema & parseMedicationTimes", () => {
    it("parses deduplicated HH:MM times and ignores invalid tokens", () => {
      expect(
        parseMedicationTimes("08:00, 20:30; 08:00  99:99 abc 13:15"),
      ).toEqual(["08:00", "20:30", "13:15"]);
    });

    it("requires explicit doctorConfirmed confirmation and valid date ordering", () => {
      const unconfirmed = medicationSchema.safeParse({
        name: "Tansiyon İlacı",
        iconType: "tablet",
        purpose: "Kan basıncı düzenleme",
        dosage: "1 tablet (5 mg)",
        usageInstructions: "Sabah aç karnına",
        scheduleSlots: ["morning"],
        scheduleTimes: ["08:00"],
        startDate: "2026-12-01",
        endDate: "",
        prescribingDoctor: "Aile Hekimliği",
        prescriptionDate: "2026-12-01",
        isActive: true,
        doctorConfirmed: false,
      });
      expect(unconfirmed.success).toBe(false);

      const badRange = medicationSchema.safeParse({
        name: "Tansiyon İlacı",
        iconType: "tablet",
        purpose: "",
        dosage: "1 tablet",
        usageInstructions: "",
        scheduleSlots: ["morning"],
        scheduleTimes: [],
        startDate: "2026-12-20",
        endDate: "2026-12-10",
        prescribingDoctor: "",
        prescriptionDate: "",
        isActive: true,
        doctorConfirmed: true,
      });
      expect(badRange.success).toBe(false);

      const valid = medicationSchema.safeParse({
        name: "Tansiyon İlacı",
        iconType: "tablet",
        purpose: "Kan basıncı kontrolü",
        dosage: "1 tablet",
        usageInstructions: "Sabah kahvaltı öncesi",
        scheduleSlots: ["morning", "evening"],
        scheduleTimes: ["08:00", "20:00"],
        startDate: "2026-12-01",
        endDate: "2027-03-01",
        prescribingDoctor: "Dr. Aile Hekimi",
        prescriptionDate: "2026-12-01",
        isActive: true,
        doctorConfirmed: true,
      });
      expect(valid.success).toBe(true);
    });

    it("validates medication log payloads strictly", () => {
      expect(
        medicationLogSchema.safeParse({
          medicationId: "11111111-1111-4111-8111-111111111111",
          logDate: "2026-12-28",
          timeSlot: "morning",
          status: "taken",
        }).success,
      ).toBe(true);

      expect(
        medicationLogSchema.safeParse({
          medicationId: "invalid",
          logDate: "28-12-2026",
          timeSlot: "midnight",
          status: "taken",
        }).success,
      ).toBe(false);
    });
  });

  describe("consultationRequestSchema & emergency deflection", () => {
    it("requires explicit integration acknowledgement for consultation drafts", () => {
      const missingAck = consultationRequestSchema.safeParse({
        consultationType: "video_audio",
        preferredTimeWindow: "Hafta içi 10:00-12:00",
        subject: "Rutin kontrol",
        complaintSummary: "Tahlil sonuçlarım hakkında rutin bilgi almak istiyorum.",
        attachedReportId: null,
        integrationAcknowledged: false,
      });
      expect(missingAck.success).toBe(false);

      const valid = consultationRequestSchema.safeParse({
        consultationType: "written",
        preferredTimeWindow: "",
        subject: "Rutin tansiyon takibi",
        complaintSummary: "Son bir haftalık ölçümlerimi paylaşmak istiyorum.",
        attachedReportId: null,
        integrationAcknowledged: true,
      });
      expect(valid.success).toBe(true);
    });

    it("flags emergency symptoms before an online consultation request can proceed", () => {
      const emergency = detectEmergencySymptoms(
        "Göğsümde şiddetli baskı var ve nefes alamıyorum",
      );
      expect(emergency.isEmergency).toBe(true);
      expect(emergency.guidanceMessage).toContain("112");
    });
  });
});
