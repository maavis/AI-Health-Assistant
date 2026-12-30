import { createServerClient } from "@supabase/ssr";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

export type SupabaseDiagnosticCodePath =
  | "proxy"
  | "login_page"
  | "register_page"
  | "sign_up_action";

export type SafeVercelEnv =
  | "production"
  | "preview"
  | "development"
  | "local"
  | "other";

export interface SupabaseConfigDiagnosticSnapshot {
  readonly codePath: SupabaseDiagnosticCodePath;
  readonly vercelEnv: SafeVercelEnv;
  readonly isConfigured: boolean;
  readonly urlEnvDefined: boolean;
  readonly urlNonEmpty: boolean;
  readonly urlStartsWithHttp: boolean;
  readonly urlValid: boolean;
  readonly anonKeyEnvDefined: boolean;
  readonly anonKeyNonEmpty: boolean;
  readonly hasPublishableKeyVar: boolean;
  readonly canCreateClient: boolean;
}

function normalizeForCheck(raw: string | undefined): string {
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

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function readSafeVercelEnv(
  env: NodeJS.ProcessEnv | undefined,
): SafeVercelEnv {
  const raw = env?.["VERCEL_ENV"]?.trim().toLowerCase();
  if (!raw) {
    return "local";
  }
  if (raw === "production" || raw === "preview" || raw === "development") {
    return raw;
  }
  return "other";
}

/**
 * Inspects Supabase public environment configuration on the server without
 * exposing any URL, project ref, anon key, or other raw value.
 */
export function inspectSupabaseConfigDiagnostic(
  codePath: SupabaseDiagnosticCodePath,
): SupabaseConfigDiagnosticSnapshot {
  const env: NodeJS.ProcessEnv | undefined =
    typeof process !== "undefined" ? process.env : undefined;

  const vercelEnv = readSafeVercelEnv(env);
  const urlEnvDefined = Boolean(
    env && Object.prototype.hasOwnProperty.call(env, "NEXT_PUBLIC_SUPABASE_URL"),
  );
  const anonKeyEnvDefined = Boolean(
    env &&
      Object.prototype.hasOwnProperty.call(
        env,
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      ),
  );

  const hasPublishableKeyVar = Boolean(
    normalizeForCheck(env?.["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]).length >
      0 ||
      normalizeForCheck(env?.["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY"])
        .length > 0,
  );

  const isConfigured = isSupabaseConfigured();

  let resolvedUrl = normalizeForCheck(env?.["NEXT_PUBLIC_SUPABASE_URL"]);
  let resolvedAnonKey = normalizeForCheck(
    env?.["NEXT_PUBLIC_SUPABASE_ANON_KEY"],
  );

  let canCreateClient = false;

  if (isConfigured) {
    try {
      const resolved = getSupabaseEnv();
      resolvedUrl = resolved.url;
      resolvedAnonKey = resolved.anonKey;

      // Pure in-memory client construction (no DB or network requests).
      createServerClient<Database>(resolved.url, resolved.anonKey, {
        cookies: {
          getAll: () => [],
          setAll: () => {},
        },
      });
      canCreateClient = true;
    } catch {
      canCreateClient = false;
    }
  }

  return {
    codePath,
    vercelEnv,
    isConfigured,
    urlEnvDefined,
    urlNonEmpty: resolvedUrl.length > 0,
    urlStartsWithHttp: /^https?:\/\//i.test(resolvedUrl),
    urlValid: isValidHttpUrl(resolvedUrl),
    anonKeyEnvDefined,
    anonKeyNonEmpty: resolvedAnonKey.length > 0,
    hasPublishableKeyVar,
    canCreateClient,
  };
}

/**
 * Emits a secret-free server diagnostic event through `logSafeSecurityEvent`
 * ONLY when Supabase configuration has failed.
 * Skips unnecessary inspection, client construction, and logging when healthy.
 */
export function logSupabaseConfigDiagnostic(
  codePath: SupabaseDiagnosticCodePath,
): SupabaseConfigDiagnosticSnapshot | null {
  if (typeof window !== "undefined") {
    return null;
  }

  if (isSupabaseConfigured()) {
    return null;
  }

  const snapshot = inspectSupabaseConfigDiagnostic(codePath);

  logSafeSecurityEvent("supabase_config_diagnostic", {
    codePath: snapshot.codePath,
    vercelEnv: snapshot.vercelEnv,
    isConfigured: snapshot.isConfigured,
    urlEnvDefined: snapshot.urlEnvDefined,
    urlNonEmpty: snapshot.urlNonEmpty,
    urlStartsWithHttp: snapshot.urlStartsWithHttp,
    urlValid: snapshot.urlValid,
    anonKeyEnvDefined: snapshot.anonKeyEnvDefined,
    anonKeyNonEmpty: snapshot.anonKeyNonEmpty,
    hasPublishableKeyVar: snapshot.hasPublishableKeyVar,
    canCreateClient: snapshot.canCreateClient,
  });

  return snapshot;
}
