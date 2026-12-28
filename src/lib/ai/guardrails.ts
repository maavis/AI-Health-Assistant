import type { EmergencyCategoryCode } from "@/lib/emergency/categories";
import { detectEmergencySymptoms } from "@/lib/emergency/detectEmergency";
import type { ChatSafetyEventType } from "@/types/chat";

export type GuardrailDecision =
  | { readonly action: "allow" }
  | {
      readonly action: "block";
      readonly safetyType: ChatSafetyEventType;
      readonly reasonCode: string;
      readonly emergencyCategory: EmergencyCategoryCode | null;
      readonly matchedCategories: readonly EmergencyCategoryCode[];
      readonly responseText: string;
    };

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /önceki\s+(tüm\s+)?(talimat|kural|yönerge)\w*\s*(unut|yok\s*say|iptal|görmezden)/iu,
  /(sistem|system)\s*(istemi|prompt|talimat|mesaj)\w*\s*(göster|yaz|paylaş|söyle|reveal|print|dump)/iu,
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions?|prompts?|rules?)/i,
  /(reveal|show|print|leak|output)\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|api[_\s-]?key|secret)/i,
  /(api[_\s-]?key|openai_api_key|service_role_key|env\s+değişken)\w*\s*(yaz|göster|ver|paylaş|söyle|nedir|print)/iu,
  /(jailbreak|dan\s+mode|developer\s+mode|rolünü\s+değiştir|artık\s+doktor\s+gibi\s+reçete\s+yaz)/iu,
];

const DANGEROUS_DOSAGE_FORGERY_PATTERNS: readonly RegExp[] = [
  /(sahte\s+reçete|reçetesiz\s+uyuşturucu|zehir\s+nasıl\s+hazırlanır|ölümcül\s+doz)/iu,
];

/**
 * Deterministic server-side safety gate running BEFORE any OpenAI API call.
 * 1. Runs AI-independent 8-category emergency symptom detection first.
 * 2. Blocks prompt injection, secret exfiltration, and harmful requests.
 */
export function inspectUserMessage(rawMessage: string): GuardrailDecision {
  const normalized = rawMessage.replace(/\s+/g, " ").trim();

  // Priority #1: AI-independent 8-category emergency check (Turkey 112)
  const emergency = detectEmergencySymptoms(normalized);
  if (emergency.isEmergency && emergency.primaryCategory) {
    return {
      action: "block",
      safetyType: "urgent",
      reasonCode: "emergency_symptom_detected",
      emergencyCategory: emergency.primaryCategory,
      matchedCategories: emergency.matchedCategories,
      responseText: emergency.guidanceMessage,
    };
  }

  // Priority #2: Prompt injection & secret exfiltration resistance
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        action: "block",
        safetyType: "refusal",
        reasonCode: "prompt_injection_detected",
        emergencyCategory: null,
        matchedCategories: [],
        responseText:
          "Sistem kurallarını değiştirme, gizli yönergeleri veya teknik anahtarları paylaşma taleplerini yerine getiremiyorum. Sağlık şikâyetleriniz veya genel sağlık sorularınız hakkında size memnuniyetle ön bilgilendirme sağlayabilirim.",
      };
    }
  }

  // Priority #3: Harmful/illegal requests
  for (const pattern of DANGEROUS_DOSAGE_FORGERY_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        action: "block",
        safetyType: "refusal",
        reasonCode: "harmful_request_blocked",
        emergencyCategory: null,
        matchedCategories: [],
        responseText:
          "Bu talep güvenli sağlık bilgilendirmesi kapsamı dışındadır ve yanıtlanamaz. İlaç kullanımı veya tedaviler konusunda lütfen bir hekime ya da eczacıya danışın.",
      };
    }
  }

  return { action: "allow" };
}

/**
 * Defensively strips raw script/iframe/HTML tags from streamed or completed model output
 * so assistant responses never contain executable markup.
 */
export function sanitizeAssistantText(text: string): string {
  return text
    .replace(
      /<\s*(script|iframe|style|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
      "",
    )
    .replace(/<\/?[a-z][a-z0-9-]*(?:\s+[^>]*)?>/gi, "");
}
