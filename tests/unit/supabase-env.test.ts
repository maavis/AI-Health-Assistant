// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

const ORIGINAL_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ORIGINAL_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
});
