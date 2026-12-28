import { NextResponse, type NextRequest } from "next/server";
import {
  loadAssistantContext,
  resolveOrCreateChatSession,
  saveChatMessage,
} from "@/lib/ai/chatService";
import { createOpenAIServerClient } from "@/lib/ai/client";
import { isOpenAIConfigured } from "@/lib/ai/env";
import {
  inspectUserMessage,
  sanitizeAssistantText,
} from "@/lib/ai/guardrails";
import {
  buildHealthAssistantInstructions,
  MEDICAL_DISCLAIMER_TR,
} from "@/lib/ai/prompts";
import { checkKeyedRateLimit } from "@/lib/security/rateLimit";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { chatRequestSchema } from "@/lib/validations/chat";
import type { ChatStreamEvent } from "@/types/chat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHAT_RATE_LIMIT_MAX = 20;
const CHAT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_OUTPUT_TOKENS = 700;
const STREAM_TIMEOUT_MS = 30_000;

function encodeSseEvent(event: ChatStreamEvent): Uint8Array {
  const payload = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
  return new TextEncoder().encode(payload);
}

function createJsonError(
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

function sseHeaders(): HeadersInit {
  return {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  };
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return createJsonError(
      503,
      "supabase_not_configured",
      "Uygulama veritabanı yapılandırması tamamlanmamış.",
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return createJsonError(
      401,
      "unauthorized",
      "Sohbet asistanını kullanmak için oturum açmanız gerekmektedir.",
    );
  }

  const rateLimit = checkKeyedRateLimit(
    "assistant_chat",
    user.id,
    CHAT_RATE_LIMIT_MAX,
    CHAT_RATE_LIMIT_WINDOW_MS,
  );

  if (!rateLimit.allowed) {
    logSafeSecurityEvent("assistant_chat_rate_limited");
    return createJsonError(
      429,
      "rate_limited",
      "Kısa sürede çok fazla mesaj gönderdiniz. Lütfen biraz bekleyip tekrar deneyin.",
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return createJsonError(
      400,
      "invalid_json",
      "Geçersiz istek gövdesi gönderildi.",
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ?? "Mesaj verisi doğrulanamadı.";
    return createJsonError(400, "validation_error", firstMessage);
  }

  const sessionResult = await resolveOrCreateChatSession(
    supabase,
    user.id,
    parsed.data.sessionId,
    parsed.data.message,
  );

  if (!sessionResult.ok) {
    const message =
      sessionResult.status === 404
        ? "Sohbet oturumu bulunamadı veya bu oturuma erişim yetkiniz yok."
        : "Sohbet oturumu başlatılamadı. Lütfen tekrar deneyin.";
    return createJsonError(sessionResult.status, sessionResult.code, message);
  }

  const { session } = sessionResult;

  // Deterministic server-side guardrail check runs BEFORE any OpenAI call.
  const guardrail = inspectUserMessage(parsed.data.message);

  await saveChatMessage(supabase, {
    sessionId: session.id,
    userId: user.id,
    role: "user",
    content: parsed.data.message,
    emergencyCategory:
      guardrail.action === "block" ? guardrail.emergencyCategory : null,
  });

  if (guardrail.action === "block") {
    logSafeSecurityEvent(
      guardrail.safetyType === "urgent"
        ? "emergency_symptom_detected"
        : "assistant_guardrail_triggered",
      {
        reason: guardrail.reasonCode,
        safetyType: guardrail.safetyType,
        ...(guardrail.emergencyCategory
          ? {
              category: guardrail.emergencyCategory,
              categoryCount: guardrail.matchedCategories.length,
            }
          : {}),
      },
    );

    const assistantMessageId = await saveChatMessage(supabase, {
      sessionId: session.id,
      userId: user.id,
      role: "assistant",
      content: guardrail.responseText,
      emergencyCategory: guardrail.emergencyCategory,
    });

    const guardedStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encodeSseEvent({
            type: "meta",
            sessionId: session.id,
            title: session.title,
            disclaimer: MEDICAL_DISCLAIMER_TR,
          }),
        );
        controller.enqueue(
          encodeSseEvent({
            type: "safety",
            safetyType: guardrail.safetyType,
            reasonCode: guardrail.reasonCode,
            emergencyCategory: guardrail.emergencyCategory,
            matchedCategories: guardrail.matchedCategories,
            message: guardrail.responseText,
          }),
        );
        controller.enqueue(
          encodeSseEvent({
            type: "delta",
            text: guardrail.responseText,
          }),
        );
        controller.enqueue(
          encodeSseEvent({
            type: "done",
            sessionId: session.id,
            messageId: assistantMessageId,
          }),
        );
        controller.close();
      },
    });

    return new Response(guardedStream, { status: 200, headers: sseHeaders() });
  }

  if (!isOpenAIConfigured()) {
    return createJsonError(
      503,
      "ai_not_configured",
      "Yapay zekâ servisi henüz yapılandırılmamış. Lütfen sunucu ortamında OPENAI_API_KEY ayarını kontrol edin.",
    );
  }

  const { healthContext, conversation } = await loadAssistantContext(
    supabase,
    user.id,
    session.id,
  );
  const instructions = buildHealthAssistantInstructions(healthContext);
  const { client, model } = createOpenAIServerClient();

  const abortController = new AbortController();
  const timeoutHandle = setTimeout(() => {
    abortController.abort(new Error("upstream_timeout"));
  }, STREAM_TIMEOUT_MS);

  const onClientAbort = () => {
    abortController.abort(new Error("client_aborted"));
  };
  request.signal.addEventListener("abort", onClientAbort, { once: true });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let accumulatedRaw = "";

      try {
        controller.enqueue(
          encodeSseEvent({
            type: "meta",
            sessionId: session.id,
            title: session.title,
            disclaimer: MEDICAL_DISCLAIMER_TR,
          }),
        );

        const responseStream = await client.responses.create(
          {
            model,
            instructions,
            input: conversation.map((turn) => ({
              role: turn.role,
              content: turn.content,
            })),
            stream: true,
            store: false,
            max_output_tokens: MAX_OUTPUT_TOKENS,
          },
          { signal: abortController.signal },
        );

        for await (const event of responseStream) {
          if (abortController.signal.aborted) {
            break;
          }

          if (event.type === "response.output_text.delta" && event.delta) {
            const safeDelta = sanitizeAssistantText(event.delta);
            if (safeDelta.length > 0) {
              accumulatedRaw += safeDelta;
              controller.enqueue(
                encodeSseEvent({ type: "delta", text: safeDelta }),
              );
            }
          }
        }

        const finalText = sanitizeAssistantText(accumulatedRaw).trim();
        let assistantMessageId: string | null = null;

        if (finalText.length > 0 && !request.signal.aborted) {
          assistantMessageId = await saveChatMessage(supabase, {
            sessionId: session.id,
            userId: user.id,
            role: "assistant",
            content: finalText,
          });
        }

        if (!request.signal.aborted) {
          controller.enqueue(
            encodeSseEvent({
              type: "done",
              sessionId: session.id,
              messageId: assistantMessageId,
            }),
          );
        }
      } catch (error) {
        const isClientAbort = request.signal.aborted;
        const isTimeout =
          abortController.signal.aborted && !request.signal.aborted;

        if (!isClientAbort) {
          logSafeSecurityEvent("assistant_stream_failed", {
            reason: isTimeout ? "timeout" : "upstream_error",
            errorType: error instanceof Error ? error.name : "unknown",
          });

          controller.enqueue(
            encodeSseEvent({
              type: "error",
              code: isTimeout ? "timeout" : "assistant_unavailable",
              message: isTimeout
                ? "Yanıt üretimi zaman aşımına uğradı. Lütfen sorunuzu tekrar gönderin."
                : "Sağlık asistanı şu anda yanıt veremiyor. Lütfen kısa bir süre sonra tekrar deneyin.",
            }),
          );
        }
      } finally {
        clearTimeout(timeoutHandle);
        request.signal.removeEventListener("abort", onClientAbort);
        controller.close();
      }
    },
    cancel() {
      clearTimeout(timeoutHandle);
      abortController.abort(new Error("stream_cancelled"));
    },
  });

  return new Response(stream, { status: 200, headers: sseHeaders() });
}
