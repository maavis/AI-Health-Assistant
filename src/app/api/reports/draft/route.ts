import { NextResponse, type NextRequest } from "next/server";
import { listSessionMessages } from "@/lib/ai/chatService";
import { generateHealthReportDraft } from "@/lib/reports/draftGenerator";
import { checkKeyedRateLimit } from "@/lib/security/rateLimit";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reportDraftRequestSchema } from "@/lib/validations/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DRAFT_RATE_LIMIT_MAX = 15;
const DRAFT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function jsonError(
  status: number,
  code: string,
  message: string,
  extraHeaders?: Readonly<Record<string, string>>,
): NextResponse {
  return NextResponse.json(
    { error: { code, message } },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(extraHeaders ?? {}),
      },
    },
  );
}

/**
 * Generates an editable report draft from an authenticated user's chat session.
 * Never persists without explicit user confirmation on the client.
 */
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return jsonError(
      503,
      "supabase_not_configured",
      "Veritabanı yapılandırması tamamlanmamış.",
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonError(
      401,
      "unauthorized",
      "Rapor taslağı oluşturmak için oturum açmanız gerekmektedir.",
    );
  }

  const rateLimit = checkKeyedRateLimit(
    "report_draft",
    user.id,
    DRAFT_RATE_LIMIT_MAX,
    DRAFT_RATE_LIMIT_WINDOW_MS,
  );

  if (!rateLimit.allowed) {
    logSafeSecurityEvent("report_draft_rate_limited");
    return jsonError(
      429,
      "rate_limited",
      "Kısa sürede çok fazla rapor taslağı oluşturdunuz. Lütfen biraz bekleyin.",
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_json", "Geçersiz istek gövdesi.");
  }

  const parsed = reportDraftRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstMsg =
      parsed.error.issues[0]?.message ?? "Geçersiz oturum kimliği.";
    return jsonError(400, "validation_error", firstMsg);
  }

  const { conversationId } = parsed.data;

  // Verify conversation ownership and load context in parallel
  const [sessionResult, messages, healthProfileResult] = await Promise.all([
    supabase
      .from("chat_sessions")
      .select("id, title")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle(),
    listSessionMessages(supabase, user.id, conversationId, 40),
    supabase
      .from("health_profiles")
      .select("allergies, chronic_conditions, medications, emergency_note")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (sessionResult.error) {
    logSafeSecurityEvent("report_draft_session_lookup_failed", {
      code: sessionResult.error.code ?? "db_error",
    });
    return jsonError(
      500,
      "session_lookup_failed",
      "Sohbet oturumu doğrulanamadı.",
    );
  }

  if (!sessionResult.data) {
    return jsonError(
      404,
      "session_not_found",
      "Sohbet oturumu bulunamadı veya bu oturuma erişim yetkiniz yok.",
    );
  }

  const userMessageCount = messages.filter((m) => m.role === "user").length;
  if (userMessageCount === 0) {
    return jsonError(
      400,
      "empty_conversation",
      "Rapor taslağı oluşturmak için görüşmede en az bir şikâyet mesajı bulunmalıdır.",
    );
  }

  const draft = await generateHealthReportDraft({
    sessionId: sessionResult.data.id,
    sessionTitle: sessionResult.data.title,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
    healthProfile: healthProfileResult.data ?? null,
    signal: request.signal,
  });

  return NextResponse.json(
    { draft },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
