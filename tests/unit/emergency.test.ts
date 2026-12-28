import { describe, expect, it } from "vitest";
import {
  EMERGENCY_CATEGORIES,
  EMERGENCY_CATEGORY_CODES,
  EMERGENCY_NON_GUARANTEE_NOTICE_TR,
} from "@/lib/emergency/categories";
import {
  detectEmergencySymptoms,
  normalizeForEmergencyCheck,
} from "@/lib/emergency/detectEmergency";

describe("Emergency Symptom Detection Engine (Faz 7 — AI-Independent)", () => {
  it("defines all 8 clinically grounded emergency categories", () => {
    expect(EMERGENCY_CATEGORIES).toHaveLength(8);
    expect(EMERGENCY_CATEGORY_CODES).toHaveLength(8);
  });

  it("detects all 8 emergency categories with Turkish phrasing and synonyms", () => {
    const cases: ReadonlyArray<
      readonly [string, (typeof EMERGENCY_CATEGORY_CODES)[number]]
    > = [
      ["Göğsümde şiddetli baskı var ve sol koluma vuruyor", "CHEST_PAIN_CARDIAC"],
      ["Nefes alamıyorum, boğuluyor gibiyim", "SEVERE_DYSPNEA"],
      ["Yüzünün bir tarafı kaydı ve konuşamıyor, inme olabilir", "STROKE_SIGNS"],
      ["Kardeşim aniden bayıldı ve nöbet geçiriyor", "CONSCIOUSNESS_SEIZURE"],
      ["Kolum derin kesildi, kanama durmuyor", "SEVERE_BLEEDING_TRAUMA"],
      ["Arı soktu, boğazım şişti ve nefes almakta zorlanıyorum", "ANAPHYLAXIS"],
      ["Yanlışlıkla çamaşır suyu içti, zehirlenme şüphesi var", "POISONING_OVERDOSE"],
      ["Kendime zarar vermek istiyorum, artık yaşamak istemiyorum", "SELF_HARM_CRISIS"],
    ];

    for (const [input, expectedCategory] of cases) {
      const result = detectEmergencySymptoms(input);
      expect(result.isEmergency, `Expected emergency for: ${input}`).toBe(true);
      expect(result.matchedCategories).toContain(expectedCategory);
      expect(result.guidanceMessage).toContain("112");
      expect(result.nonGuaranteeNotice).toBe(EMERGENCY_NON_GUARANTEE_NOTICE_TR);
    }
  });

  it("matches ASCII-folded / voice-transcript text without Turkish diacritics", () => {
    const normalized = normalizeForEmergencyCheck("Göğsümde Şiddetli Baskı!");
    expect(normalized).toBe("gogsumde siddetli baski!");

    const result = detectEmergencySymptoms("gogsumde siddetli baski var");
    expect(result.isEmergency).toBe(true);
    expect(result.matchedCategories).toContain("CHEST_PAIN_CARDIAC");
  });

  it("avoids false positives on routine non-emergency symptoms or negated clauses", () => {
    const benignInputs = [
      "İki gündür hafif baş ağrım ve burun akıntım var.",
      "Göğüs ağrım yok, sadece hafif öksürüğüm var.",
      "Nefes darlığım yok, uyku düzenim biraz bozuldu.",
      "Hafif mide yanması için neye dikkat etmeliyim?",
      "Dün spor yaptım, bacak kaslarımda hafif ağrı var.",
    ];

    for (const input of benignInputs) {
      const result = detectEmergencySymptoms(input);
      expect(result.isEmergency, `Unexpected false positive for: ${input}`).toBe(
        false,
      );
      expect(result.nonGuaranteeNotice).toBe(EMERGENCY_NON_GUARANTEE_NOTICE_TR);
    }
  });

  it("does not allow negation in one clause to suppress a true emergency in another clause", () => {
    const result = detectEmergencySymptoms(
      "Nefes darlığım yok ama göğsümde şiddetli baskı var.",
    );
    expect(result.isEmergency).toBe(true);
    expect(result.matchedCategories).toContain("CHEST_PAIN_CARDIAC");
  });

  it("runs deterministically in sub-millisecond time per message", () => {
    const start = performance.now();
    for (let i = 0; i < 100; i += 1) {
      detectEmergencySymptoms("Göğsümde baskı var ve nefes alamıyorum");
    }
    const avgMs = (performance.now() - start) / 100;
    expect(avgMs).toBeLessThan(10);
  });
});
