import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { logSupabaseConfigDiagnostic } from "@/lib/supabase/diagnostics";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { sanitizeNextPath } from "@/lib/security/redirect";
import type { Database } from "@/types/database";

const PROTECTED_PREFIXES = ["/profile", "/chat", "/dashboard", "/reports"];
const AUTH_ONLY_PATHS = ["/login", "/register"];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAuthOnlyRoute(pathname: string): boolean {
  return AUTH_ONLY_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/**
 * Refreshes the Supabase session cookie and enforces route-level auth guards
 * using server-verified `supabase.auth.getUser()`.
 */
export async function updateSupabaseSession(
  request: NextRequest,
): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;

  if (!isSupabaseConfigured()) {
    logSupabaseConfigDiagnostic("proxy");
    if (isProtectedRoute(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "?reason=config_missing";
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedRoute(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", sanitizeNextPath(`${pathname}${search}`));
    loginUrl.searchParams.set("reason", "session_required");
    return NextResponse.redirect(loginUrl);
  }

  if (user && isAuthOnlyRoute(pathname)) {
    const nextTarget = sanitizeNextPath(
      request.nextUrl.searchParams.get("next"),
      "/profile",
    );
    const redirectUrl = new URL(nextTarget, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
