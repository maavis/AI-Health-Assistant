export interface SupabasePublicEnv {
  readonly url: string;
  readonly anonKey: string;
}

type SupabasePublicEnvKey =
  | "NEXT_PUBLIC_SUPABASE_URL"
  | "NEXT_PUBLIC_SUPABASE_ANON_KEY";

/**
 * Strips leading/trailing whitespace and matching single/double quotes that
 * can remain when values are copied from `.env.local` into hosting dashboards
 * such as Vercel Environment Variables.
 */
function normalizeEnvValue(raw: string | undefined): string {
  let value = raw?.trim() ?? "";

  while (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }

  return value;
}

/**
 * Reads an allow-listed public Supabase env key dynamically at runtime on the
 * server only. Prevents Next.js / Turbopack build-time static inlining from
 * freezing stale empty values in Server Components, Server Actions, Route
 * Handlers, or Proxy when hosting env vars are updated or cached.
 */
function readServerRuntimeEnv(key: SupabasePublicEnvKey): string {
  if (typeof window !== "undefined") {
    return "";
  }

  const runtimeEnv: NodeJS.ProcessEnv | undefined =
    typeof process !== "undefined" ? process.env : undefined;

  return normalizeEnvValue(runtimeEnv?.[key]);
}

function readPublicSupabaseEnv(): SupabasePublicEnv {
  // Static dot-access preserves Next.js build-time inlining for browser bundles.
  const staticUrl = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const staticAnonKey = normalizeEnvValue(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  if (typeof window !== "undefined") {
    return {
      url: staticUrl,
      anonKey: staticAnonKey,
    };
  }

  // On the server, prefer live runtime environment variables and fall back to
  // the statically inlined build-time value.
  return {
    url: readServerRuntimeEnv("NEXT_PUBLIC_SUPABASE_URL") || staticUrl,
    anonKey:
      readServerRuntimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY") || staticAnonKey,
  };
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
  const { url, anonKey } = readPublicSupabaseEnv();

  return isValidHttpUrl(url) && anonKey.length > 0;
}

/**
 * Returns validated public Supabase configuration for browser and SSR clients.
 * Throws a clear configuration error if environment variables are missing or invalid.
 */
export function getSupabaseEnv(): SupabasePublicEnv {
  const { url, anonKey } = readPublicSupabaseEnv();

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
