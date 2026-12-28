import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/profile");

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/login?reason=config_missing`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?reason=auth_callback_error`);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    logSafeSecurityEvent("auth_callback_exchange_failed", {
      code: error.code ?? "unknown",
    });
    return NextResponse.redirect(`${origin}/login?reason=auth_callback_error`);
  }

  return NextResponse.redirect(`${origin}${nextPath}`);
}
