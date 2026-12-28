import type {
  BiologicalSex,
  ChatMessageRole,
  HealthProfileRow,
} from "@/types/database";

export type HealthContextInput = Pick<
  HealthProfileRow,
  | "age_range"
  | "biological_sex"
  | "blood_type"
  | "allergies"
  | "chronic_conditions"
  | "medications"
  | "emergency_note"
>;

export interface ConversationTurn {
  readonly role: ChatMessageRole;
  readonly content: string;
}

const SEX_LABELS_TR: Record<BiologicalSex, string> = {
  female: "Kadın",
  male: "Erkek",
  other: "Diğer",
  prefer_not_to_say: "Belirtilmedi",
};

const DEFAULT_MAX_HISTORY_MESSAGES = 12;
const DEFAULT_MAX_HISTORY_CHARS = 12_000;

/**
 * Redacts accidental direct identifiers (Turkish ID numbers, emails, phone numbers)
 * from free-text medical notes before sending context to OpenAI.
 */
export function redactDirectIdentifiers(text: string): string {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[e-posta gizlendi]")
    .replace(/\b[1-9]\d{10}\b/g, "[kimlik no gizlendi]")
    .replace(/(?:\+90|0)?\s*\(?5\d{2}\)?[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}\b/g, "[telefon gizlendi]")
    .trim();
}

/**
 * Builds a PII-minimized health summary for the LLM context.
 * Intentionally excludes user_id, email, and full_name.
 */
export function buildMinimizedHealthContext(
  healthProfile: HealthContextInput | null,
): string | null {
  if (!healthProfile) {
    return null;
  }

  const lines: string[] = [];

  if (healthProfile.age_range) {
    lines.push(`- Yaş aralığı: ${healthProfile.age_range}`);
  }

  if (
    healthProfile.biological_sex &&
    healthProfile.biological_sex !== "prefer_not_to_say"
  ) {
    lines.push(
      `- Biyolojik cinsiyet: ${SEX_LABELS_TR[healthProfile.biological_sex]}`,
    );
  }

  if (healthProfile.blood_type && healthProfile.blood_type !== "unknown") {
    lines.push(`- Kan grubu: ${healthProfile.blood_type}`);
  }

  if (healthProfile.allergies.length > 0) {
    lines.push(`- Bilinen alerjiler: ${healthProfile.allergies.join(", ")}`);
  }

  if (healthProfile.chronic_conditions.length > 0) {
    lines.push(
      `- Kronik rahatsızlıklar: ${healthProfile.chronic_conditions.join(", ")}`,
    );
  }

  if (healthProfile.medications.length > 0) {
    lines.push(
      `- Düzenli kullanılan ilaçlar: ${healthProfile.medications.join(", ")}`,
    );
  }

  const cleanNote = redactDirectIdentifiers(healthProfile.emergency_note);
  if (cleanNote.length > 0) {
    lines.push(`- Kullanıcının sağlık notu: ${cleanNote.slice(0, 300)}`);
  }

  return lines.length > 0 ? lines.join("\n") : null;
}

/**
 * Windows conversation history by both message count and total character budget,
 * preserving chronological order for the model input.
 */
export function buildWindowedConversation(
  messages: readonly ConversationTurn[],
  maxMessages: number = DEFAULT_MAX_HISTORY_MESSAGES,
  maxChars: number = DEFAULT_MAX_HISTORY_CHARS,
): ConversationTurn[] {
  const recentSlice = messages.slice(-maxMessages);
  const selectedReversed: ConversationTurn[] = [];
  let charBudget = 0;

  for (let i = recentSlice.length - 1; i >= 0; i -= 1) {
    const turn = recentSlice[i];
    if (!turn) {
      continue;
    }

    const sanitized = turn.content.trim();
    if (!sanitized) {
      continue;
    }

    if (
      selectedReversed.length > 0 &&
      charBudget + sanitized.length > maxChars
    ) {
      break;
    }

    const boundedContent =
      sanitized.length > maxChars ? sanitized.slice(0, maxChars) : sanitized;
    selectedReversed.push({ role: turn.role, content: boundedContent });
    charBudget += boundedContent.length;
  }

  return selectedReversed.reverse();
}
