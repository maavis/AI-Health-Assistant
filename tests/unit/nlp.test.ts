import { describe, expect, it } from "vitest";
import { cleanTurkishTranscript } from "@/lib/nlp/cleanTurkishTranscript";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validations/chat";

describe("cleanTurkishTranscript (Faz 6 NLP)", () => {
  it("preserves Turkish Unicode characters and applies Turkish capitalization (i -> İ)", () => {
    expect(cleanTurkishTranscript("iki gündür başım ve boğazım ağrıyor")).toBe(
      "İki gündür başım ve boğazım ağrıyor",
    );
    expect(cleanTurkishTranscript("ığdır soğuk. ilaç içtim.")).toBe(
      "Iğdır soğuk. İlaç içtim.",
    );
  });

  it("removes standalone hesitation fillers and leading conversational fillers", () => {
    expect(
      cleanTurkishTranscript("yani şey eee iki gündür ııı öksürüğüm var mmm"),
    ).toBe("İki gündür öksürüğüm var");
  });

  it("collapses consecutive duplicate spoken words case-insensitively", () => {
    expect(cleanTurkishTranscript("Başım başım çok ağrıyor ağrıyor")).toBe(
      "Başım çok ağrıyor",
    );
  });

  it("normalizes punctuation spacing and strips control characters", () => {
    expect(
      cleanTurkishTranscript("ateşim var\u0007 ,   boğazım yanıyor!!ne yapmalıyım?"),
    ).toBe("Ateşim var, boğazım yanıyor! Ne yapmalıyım?");
  });

  it("returns empty string for empty or filler-only input and respects max length", () => {
    expect(cleanTurkishTranscript("   ")).toBe("");
    expect(cleanTurkishTranscript("eee ııı mmm")).toBe("");
    const oversized = "a".repeat(MAX_CHAT_MESSAGE_LENGTH + 250);
    expect(cleanTurkishTranscript(oversized).length).toBeLessThanOrEqual(
      MAX_CHAT_MESSAGE_LENGTH,
    );
  });
});
