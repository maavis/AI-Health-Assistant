import {
  EMERGENCY_CATEGORIES,
  EMERGENCY_NON_GUARANTEE_NOTICE_TR,
  type EmergencyCategoryCode,
  type EmergencyCategoryDefinition,
} from "@/lib/emergency/categories";

export interface EmergencyDetectionResult {
  readonly isEmergency: boolean;
  readonly primaryCategory: EmergencyCategoryCode | null;
  readonly matchedCategories: readonly EmergencyCategoryCode[];
  readonly matchedDefinitions: readonly EmergencyCategoryDefinition[];
  readonly guidanceMessage: string;
  readonly nonGuaranteeNotice: string;
}

const CLAUSE_NEGATION_SUFFIX_RE =
  /\b(?:yok|yoktur|olmadi|olmiyor|olmuyor|degil|degilim|yasamiyorum|hissetmiyorum|gecirmedim|icmedim|almadim|yutmadim)\b/;

/**
 * Normalizes Turkish text and folds diacritics (ç, ğ, ı, ö, ş, ü -> c, g, i, o, s, u)
 * so both keyboard typos and punctuation-free voice transcripts match reliably.
 */
export function normalizeForEmergencyCheck(rawText: string): string {
  const lowered = rawText
    .normalize("NFC")
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");

  return lowered
    .replace(/[^a-z0-9.,;!?\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Splits normalized input into clauses so a negation in one clause
 * (e.g. "nefes darlığım yok") does not suppress a true emergency in another clause
 * (e.g. "ama göğsümde şiddetli baskı var").
 */
function splitIntoClauses(normalizedText: string): string[] {
  return normalizedText
    .split(/[.,;!?]+|\b(?:ama|fakat|ancak|lakin|oysa)\b/)
    .map((clause) => clause.replace(/\s+/g, " ").trim())
    .filter((clause) => clause.length > 0);
}

function matchesCategoryInClause(
  clause: string,
  category: EmergencyCategoryDefinition,
): boolean {
  for (const exclusion of category.exclusionPatterns) {
    if (exclusion.test(clause)) {
      return false;
    }
  }

  // Self-harm category must never be suppressed by casual negation words like "istemiyorum" ("yaşamak istemiyorum")
  const checkNegation = category.code !== "SELF_HARM_CRISIS";
  if (checkNegation && CLAUSE_NEGATION_SUFFIX_RE.test(clause)) {
    // Only suppress when the clause is explicitly negating symptoms rather than describing inability ("nefes alamiyorum")
    const isInabilityPhrase =
      /\b(?:alamiyorum|alamiyor|tutmuyor|kalkmiyor|uyanmiyor|konusamiyor|yutkunamiyor|durmuyor|vermiyor)\b/.test(
        clause,
      );
    if (!isInabilityPhrase) {
      return false;
    }
  }

  for (const pattern of category.directPatterns) {
    if (pattern.test(clause)) {
      return true;
    }
  }

  for (const rule of category.contextRules) {
    const allMatched = rule.allGroups.every((group) =>
      group.some((pattern) => pattern.test(clause)),
    );
    if (allMatched) {
      return true;
    }
  }

  return false;
}

function buildEmergencyGuidanceMessage(
  definitions: readonly EmergencyCategoryDefinition[],
): string {
  const primary = definitions[0];
  if (!primary) {
    return "";
  }

  if (primary.code === "SELF_HARM_CRISIS") {
    return [
      "Çok zor bir dönemden geçiyor olabilirsiniz ve yalnız değilsiniz.",
      "",
      "Lütfen vakit kaybetmeden **112 Acil Çağrı Merkezi**'ni arayın veya en yakın hastanenin acil servisine başvurun. Güvendiğiniz bir yakınınızla hemen iletişime geçmeniz de çok önemlidir.",
      "",
      "- Bu mesaj yapay zekâdan bağımsız acil güvenlik kontrolü tarafından üretilmiştir; tıbbi teşhis veya tedavi yerine geçmez.",
    ].join("\n");
  }

  const categoryTitles = definitions.map((d) => `**${d.label}**`).join(", ");
  const steps = primary.guidanceSteps.map((step) => `- ${step}`).join("\n");

  return [
    `Bildirdiğiniz ifadeler acil tıbbi değerlendirme gerektirebilecek belirtiler (${categoryTitles}) içeriyor olabilir.`,
    "",
    "Lütfen vakit kaybetmeden **112 Acil Çağrı Merkezi**'ni arayın veya en yakın hastanenin acil servisine başvurun.",
    "",
    steps,
    "",
    "Bu yönlendirme yapay zekâdan bağımsız güvenlik kontrolüyle sunulmuştur; tıbbi teşhis veya tedavi önerisi değildir. Acil bir durum yoksa belirtinizi detaylandırarak normal ön bilgilendirmeye devam edebilirsiniz.",
  ].join("\n");
}

/**
 * Deterministic, zero-dependency, AI-independent emergency symptom detector
 * covering all 8 predefined emergency categories.
 * Runs in <5ms in memory with zero network calls and zero PHI logging.
 */
export function detectEmergencySymptoms(
  rawText: string,
): EmergencyDetectionResult {
  const normalized = normalizeForEmergencyCheck(rawText);

  if (!normalized) {
    return {
      isEmergency: false,
      primaryCategory: null,
      matchedCategories: [],
      matchedDefinitions: [],
      guidanceMessage: "",
      nonGuaranteeNotice: EMERGENCY_NON_GUARANTEE_NOTICE_TR,
    };
  }

  const clauses = splitIntoClauses(normalized);
  const matchedDefinitions: EmergencyCategoryDefinition[] = [];

  for (const category of EMERGENCY_CATEGORIES) {
    const matched = clauses.some((clause) =>
      matchesCategoryInClause(clause, category),
    );
    if (matched) {
      matchedDefinitions.push(category);
    }
  }

  if (matchedDefinitions.length === 0) {
    return {
      isEmergency: false,
      primaryCategory: null,
      matchedCategories: [],
      matchedDefinitions: [],
      guidanceMessage: "",
      nonGuaranteeNotice: EMERGENCY_NON_GUARANTEE_NOTICE_TR,
    };
  }

  const matchedCategories = matchedDefinitions.map((d) => d.code);
  const primaryCategory = matchedCategories[0] ?? null;

  return {
    isEmergency: true,
    primaryCategory,
    matchedCategories,
    matchedDefinitions,
    guidanceMessage: buildEmergencyGuidanceMessage(matchedDefinitions),
    nonGuaranteeNotice: EMERGENCY_NON_GUARANTEE_NOTICE_TR,
  };
}
