export interface AppConfig {
  readonly name: string;
  readonly url: string;
  readonly description: string;
}

const DEFAULT_APP_NAME = "AI Health Assistant";
const DEFAULT_APP_URL = "http://localhost:3000";

function normalizeUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    return DEFAULT_APP_URL;
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch {
    // Fallback to safe local default when env variable is malformed.
  }

  return DEFAULT_APP_URL;
}

export const appConfig: AppConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME?.trim() || DEFAULT_APP_NAME,
  url: normalizeUrl(process.env.NEXT_PUBLIC_APP_URL?.trim()),
  description:
    "Modern, güvenli ve sürdürülebilir yapay zeka destekli sağlık asistanı web uygulaması.",
};

