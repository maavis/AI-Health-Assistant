export interface SupabasePublicEnv {
  readonly url: string;
  readonly anonKey: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Checks whether required public Supabase environment variables are configured.
 * Does not throw and never exposes secret values.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  return isValidHttpUrl(url) && anonKey.length > 0;
}

/**
 * Returns validated public Supabase configuration for browser and SSR clients.
 * Throws a clear configuration error if environment variables are missing or invalid.
 */
export function getSupabaseEnv(): SupabasePublicEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  if (!isValidHttpUrl(url)) {
    throw new Error(
      "Geçersiz veya eksik NEXT_PUBLIC_SUPABASE_URL ortam değişkeni. Lütfen .env.local dosyanızı kontrol edin.",
    );
  }

  if (anonKey.length === 0) {
    throw new Error(
      "Eksik NEXT_PUBLIC_SUPABASE_ANON_KEY ortam değişkeni. Lütfen .env.local dosyanızı kontrol edin.",
    );
  }

  return { url, anonKey };
}
