// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  inspectSupabaseConfigDiagnostic,
  logSupabaseConfigDiagnostic,
} from "@/lib/supabase/diagnostics";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

const ORIGINAL_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ORIGINAL_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ORIGINAL_VERCEL_ENV = process.env.VERCEL_ENV;
const ORIGINAL_PUBLISHABLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function restoreEnv(): void {
  if (ORIGINAL_URL === undefined) {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  } else {
    process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_URL;
  }

  if (ORIGINAL_ANON === undefined) {
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  } else {
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL_ANON;
  }

  if (ORIGINAL_VERCEL_ENV === undefined) {
    delete process.env.VERCEL_ENV;
  } else {
    process.env.VERCEL_ENV = ORIGINAL_VERCEL_ENV;
  }

  if (ORIGINAL_PUBLISHABLE === undefined) {
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  } else {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ORIGINAL_PUBLISHABLE;
  }
}

describe("Supabase Public Environment Configuration", () => {
  afterEach(() => {
    restoreEnv();
  });

  it("accepts clean https URL and non-empty public key at server runtime", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-public-key-value";

    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabaseEnv()).toEqual({
      url: "https://example.supabase.co",
      anonKey: "test-public-key-value",
    });
  });

  it("strips accidental whitespace and surrounding quotes copied into hosting env vars", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = '  "https://example.supabase.co"  ';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "  'test-public-key-value'  ";

    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabaseEnv()).toEqual({
      url: "https://example.supabase.co",
      anonKey: "test-public-key-value",
    });
  });

  it("rejects missing, empty, quote-only, or non-http URLs", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = '""';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-public-key-value";
    expect(isSupabaseConfigured()).toBe(false);
    expect(() => getSupabaseEnv()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "example.supabase.co";
    expect(isSupabaseConfigured()).toBe(false);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "   ";
    expect(isSupabaseConfigured()).toBe(false);
    expect(() => getSupabaseEnv()).toThrow(/NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  });

  it("skips logging when configuration succeeds and logs only safe booleans on failure without leaking secrets", () => {
    const secretLikeUrl = "https://secret-project-ref.supabase.co";
    const secretLikeKey = "sb_publishable_SUPER_SECRET_TEST_KEY_999";

    process.env.NEXT_PUBLIC_SUPABASE_URL = secretLikeUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = secretLikeKey;
    process.env.VERCEL_ENV = "production";

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      // Healthy configuration: no diagnostic log emitted
      expect(logSupabaseConfigDiagnostic("sign_up_action")).toBeNull();
      expect(warnSpy).not.toHaveBeenCalled();

      // Explicit inspection confirms client can be constructed when configured
      expect(inspectSupabaseConfigDiagnostic("sign_up_action")).toEqual({
        codePath: "sign_up_action",
        vercelEnv: "production",
        isConfigured: true,
        urlEnvDefined: true,
        urlNonEmpty: true,
        urlStartsWithHttp: true,
        urlValid: true,
        anonKeyEnvDefined: true,
        anonKeyNonEmpty: true,
        hasPublishableKeyVar: false,
        canCreateClient: true,
      });

      // Failed configuration (invalid URL with secret-like ref): emits safe boolean-only log
      process.env.NEXT_PUBLIC_SUPABASE_URL = "secret-project-ref.supabase.co";
      const failedSnapshot = logSupabaseConfigDiagnostic("sign_up_action");

      expect(failedSnapshot).toEqual({
        codePath: "sign_up_action",
        vercelEnv: "production",
        isConfigured: false,
        urlEnvDefined: true,
        urlNonEmpty: true,
        urlStartsWithHttp: false,
        urlValid: false,
        anonKeyEnvDefined: true,
        anonKeyNonEmpty: true,
        hasPublishableKeyVar: false,
        canCreateClient: false,
      });

      expect(warnSpy).toHaveBeenCalledTimes(1);
      const rawLog = String(warnSpy.mock.calls[0]?.[0] ?? "");
      expect(rawLog).not.toContain("secret-project-ref");
      expect(rawLog).not.toContain("SUPER_SECRET_TEST_KEY");
      expect(rawLog).not.toContain(secretLikeUrl);
      expect(rawLog).not.toContain(secretLikeKey);

      const parsed = JSON.parse(rawLog) as Record<string, unknown>;
      expect(parsed.event).toBe("supabase_config_diagnostic");
      expect(parsed.codePath).toBe("sign_up_action");
      expect(parsed.vercelEnv).toBe("production");
      expect(parsed.isConfigured).toBe(false);
      expect(parsed.canCreateClient).toBe(false);
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("accurately flags invalid URL, alternate publishable var, and preview environment", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "missing-protocol.supabase.co";
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "alt-key-present";
    process.env.VERCEL_ENV = "preview";

    const snapshot = inspectSupabaseConfigDiagnostic("proxy");
    expect(snapshot).toEqual({
      codePath: "proxy",
      vercelEnv: "preview",
      isConfigured: false,
      urlEnvDefined: true,
      urlNonEmpty: true,
      urlStartsWithHttp: false,
      urlValid: false,
      anonKeyEnvDefined: false,
      anonKeyNonEmpty: false,
      hasPublishableKeyVar: true,
      canCreateClient: false,
    });
  });
});
