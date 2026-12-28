import OpenAI from "openai";
import { getOpenAIEnv } from "@/lib/ai/env";

const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Creates a server-only OpenAI SDK client with strict timeout and retry bounds.
 */
export function createOpenAIServerClient(): {
  readonly client: OpenAI;
  readonly model: string;
} {
  const { apiKey, model } = getOpenAIEnv();

  const client = new OpenAI({
    apiKey,
    timeout: DEFAULT_TIMEOUT_MS,
    maxRetries: 1,
  });

  return { client, model };
}
