import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validations/chat";

/**
 * Pure Turkish hesitation fillers that carry no clinical meaning when spoken
 * as standalone pauses (e.g. "eee", "ııı", "mmm", "aaa", "ööö").
 */
const STANDALONE_HESITATION_RE =
  /(?:^|(?<=[\s,.;:!?]))(?:e{2,}|ı{2,}|a{2,}|ö{2,}|u{2,}|ü{2,}|m{2,}|h+m+|ıh+|ee+h?)(?=$|[\s,.;:!?])/giu;

/**
 * Leading conversational filler phrases at the very beginning of a spoken sentence.
 */
const LEADING_FILLER_RE = /^(?:(?:şey|yani|hani|işte|açıkçası|şimdi)\s*,?\s*)+/iu;

function capitalizeTurkishStart(text: string): string {
  if (!text) {
    return "";
  }
  const firstChar = text.slice(0, 1).toLocaleUpperCase("tr-TR");
  return `${firstChar}${text.slice(1)}`;
}

/**
 * Collapses immediate consecutive duplicate words using Turkish-aware case folding
 * (e.g. "başım başım ağrıyor" -> "başım ağrıyor", "İlaç ilaç" -> "İlaç").
 */
function collapseImmediateDuplicates(text: string): string {
  const tokens = text.split(" ");
  const result: string[] = [];

  for (const token of tokens) {
    if (!token) {
      continue;
    }

    const previous = result[result.length - 1];
    if (previous) {
      const prevNorm = previous
        .replace(/^[.,;:!?]+|[.,;:!?]+$/g, "")
        .toLocaleLowerCase("tr-TR");
      const currNorm = token
        .replace(/^[.,;:!?]+|[.,;:!?]+$/g, "")
        .toLocaleLowerCase("tr-TR");

      if (prevNorm.length > 0 && prevNorm === currNorm) {
        continue;
      }
    }

    result.push(token);
  }

  return result.join(" ");
}

/**
 * Zero-dependency Turkish speech transcript cleaner (NLP preprocessing).
 * - Preserves Turkish Unicode characters (ı, İ, ş, ğ, ü, ö, ç)
 * - Removes control characters, hesitation fillers, and accidental duplicate words
 * - Normalizes whitespace, punctuation spacing, and Turkish sentence capitalization
 * - Enforces maximum chat message length
 */
export function cleanTurkishTranscript(rawTranscript: string): string {
  if (!rawTranscript) {
    return "";
  }

  let text = rawTranscript
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) {
    return "";
  }

  // Remove standalone hesitation sounds ("eee", "ııı", "mmm", etc.)
  text = text.replace(STANDALONE_HESITATION_RE, " ");

  // Collapse excess spaces before checking leading fillers
  text = text.replace(/\s+/g, " ").trim();

  // Remove leading conversational filler words if meaningful text remains
  const withoutLeading = text.replace(LEADING_FILLER_RE, "").trim();
  if (withoutLeading.length > 0) {
    text = withoutLeading;
  }

  // Collapse repeated punctuation and normalize spacing around punctuation
  text = text
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/([.,;:!?]){2,}/g, "$1")
    .replace(/([.,;:!?])(?=[^\s\d])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();

  // Collapse immediate duplicate spoken words
  text = collapseImmediateDuplicates(text);

  // Clean stray leading punctuation left after filler removal
  text = text.replace(/^[,.;:]+\s*/, "").trim();

  if (!text) {
    return "";
  }

  // Capitalize start of text and starts of subsequent sentences (Turkish i -> İ, ı -> I)
  text = capitalizeTurkishStart(text);
  text = text.replace(/([.!?]\s+)(\p{Ll})/gu, (_match, prefix: string, ch: string) => {
    return `${prefix}${ch.toLocaleUpperCase("tr-TR")}`;
  });

  if (text.length > MAX_CHAT_MESSAGE_LENGTH) {
    return text.slice(0, MAX_CHAT_MESSAGE_LENGTH).trimEnd();
  }

  return text;
}

/**
 * Safely merges a cleaned voice transcript into an existing text draft
 * without exceeding the maximum chat message length.
 */
export function mergeTranscriptIntoDraft(
  currentDraft: string,
  cleanedTranscript: string,
): string {
  const cleanPiece = cleanedTranscript.trim();
  if (!cleanPiece) {
    return currentDraft;
  }

  const trimmedDraft = currentDraft.trimEnd();
  if (!trimmedDraft) {
    return cleanPiece.slice(0, MAX_CHAT_MESSAGE_LENGTH);
  }

  const combined = `${trimmedDraft} ${cleanPiece}`;
  return combined.slice(0, MAX_CHAT_MESSAGE_LENGTH);
}
