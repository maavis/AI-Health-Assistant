export interface AppConfig {
  readonly name: string;
  readonly slogan: string;
  readonly url: string;
  readonly description: string;
}

const DEFAULT_APP_NAME = "Şifayı Kaptım";
const DEFAULT_APP_SLOGAN = "Sağlığın hep yanında.";
const DEFAULT_APP_URL = "http://localhost:3000";

function normalizeBrandName(rawName: string | undefined): string {
  const trimmed = rawName?.trim();
  if (!trimmed || trimmed.toLowerCase() === "ai health assistant") {
    return DEFAULT_APP_NAME;
  }
  return trimmed;
}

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
  name: normalizeBrandName(process.env.NEXT_PUBLIC_APP_NAME),
  slogan: DEFAULT_APP_SLOGAN,
  url: normalizeUrl(process.env.NEXT_PUBLIC_APP_URL?.trim()),
  description:
    "Şifayı Kaptım — Sağlığın hep yanında. İlaç takibi, sağlık grafikleri, yakındaki eczane ve aile sağlığı merkezleri, doktor görüşmesi ve güvenli yapay zekâ sağlık rehberliği.",
};
