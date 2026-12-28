import { z } from "zod";

export const MAX_CHAT_MESSAGE_LENGTH = 2000;
export const MAX_SESSION_TITLE_LENGTH = 120;

export const chatRequestSchema = z.object({
  sessionId: z
    .string()
    .uuid("Geçersiz sohbet oturumu kimliği.")
    .optional(),
  message: z
    .string()
    .trim()
    .min(1, "Lütfen sağlık şikâyetinizi veya sorunuzu yazın.")
    .max(
      MAX_CHAT_MESSAGE_LENGTH,
      `Mesajınız en fazla ${MAX_CHAT_MESSAGE_LENGTH} karakter olabilir.`,
    ),
});

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;

/**
 * Derives a clean, safe session title from the user's opening message.
 */
export function buildSessionTitleFromMessage(message: string): string {
  const singleLine = message.replace(/\s+/g, " ").trim();
  if (!singleLine) {
    return "Yeni Görüşme";
  }

  if (singleLine.length <= 64) {
    return singleLine;
  }

  return `${singleLine.slice(0, 61).trimEnd()}...`;
}
