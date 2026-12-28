export interface OpenAIServerEnv {
  readonly apiKey: string;
  readonly model: string;
}

const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";
const SAFE_MODEL_PATTERN = /^[a-zA-Z0-9._-]{2,64}$/;

function assertServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error(
      "OpenAI sunucu yapılandırması istemci (tarayıcı) tarafında kullanılamaz.",
    );
  }
}

/**
 * Checks whether OPENAI_API_KEY is available on the server without throwing or exposing secrets.
 */
export function isOpenAIConfigured(): boolean {
  assertServerOnly();
  const apiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  return apiKey.length >= 20;
}

/**
 * Returns validated server-side OpenAI credentials and model selection.
 */
export function getOpenAIEnv(): OpenAIServerEnv {
  assertServerOnly();

  const apiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  if (apiKey.length < 20) {
    throw new Error(
      "Eksik veya geçersiz OPENAI_API_KEY sunucu ortam değişkeni.",
    );
  }

  const rawModel = process.env.OPENAI_MODEL?.trim() ?? "";
  const model =
    rawModel.length > 0 && SAFE_MODEL_PATTERN.test(rawModel)
      ? rawModel
      : DEFAULT_OPENAI_MODEL;

  return { apiKey, model };
}
