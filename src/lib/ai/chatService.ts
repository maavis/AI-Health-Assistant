import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildMinimizedHealthContext,
  buildWindowedConversation,
  type ConversationTurn,
} from "@/lib/ai/context";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { buildSessionTitleFromMessage } from "@/lib/validations/chat";
import type { ChatMessageItem, ChatSessionSummary } from "@/types/chat";
import type { ChatMessageRole, Database } from "@/types/database";

type TypedSupabaseClient = SupabaseClient<Database>;

export interface ResolvedChatSession {
  readonly id: string;
  readonly title: string;
}

/**
 * Verifies ownership of an existing session or creates a new session for the authenticated user.
 */
export async function resolveOrCreateChatSession(
  supabase: TypedSupabaseClient,
  userId: string,
  requestedSessionId: string | undefined,
  openingMessage: string,
): Promise<
  | { readonly ok: true; readonly session: ResolvedChatSession }
  | { readonly ok: false; readonly status: 404 | 500; readonly code: string }
> {
  if (requestedSessionId) {
    const { data, error } = await supabase
      .from("chat_sessions")
      .select("id, title")
      .eq("id", requestedSessionId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      logSafeSecurityEvent("chat_session_lookup_failed", {
        code: error.code ?? "db_error",
      });
      return { ok: false, status: 500, code: "session_lookup_failed" };
    }

    if (!data) {
      return { ok: false, status: 404, code: "session_not_found" };
    }

    return { ok: true, session: { id: data.id, title: data.title } };
  }

  const title = buildSessionTitleFromMessage(openingMessage);
  const { data, error } = await supabase
    .from("chat_sessions")
    .insert({
      user_id: userId,
      title,
    })
    .select("id, title")
    .single();

  if (error || !data) {
    logSafeSecurityEvent("chat_session_create_failed", {
      code: error?.code ?? "db_error",
    });
    return { ok: false, status: 500, code: "session_create_failed" };
  }

  return { ok: true, session: { id: data.id, title: data.title } };
}

/**
 * Persists a single chat message owned by the authenticated user.
 */
export async function saveChatMessage(
  supabase: TypedSupabaseClient,
  params: {
    readonly sessionId: string;
    readonly userId: string;
    readonly role: ChatMessageRole;
    readonly content: string;
    readonly emergencyCategory?: string | null;
  },
): Promise<string | null> {
  const boundedContent = params.content.trim().slice(0, 8000);
  if (!boundedContent) {
    return null;
  }

  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      session_id: params.sessionId,
      user_id: params.userId,
      role: params.role,
      content: boundedContent,
      emergency_category: params.emergencyCategory ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    logSafeSecurityEvent("chat_message_insert_failed", {
      role: params.role,
      code: error?.code ?? "db_error",
    });
    return null;
  }

  return data.id;
}

/**
 * Loads minimized health context and windowed recent conversation turns in parallel.
 */
export async function loadAssistantContext(
  supabase: TypedSupabaseClient,
  userId: string,
  sessionId: string,
): Promise<{
  readonly healthContext: string | null;
  readonly conversation: ConversationTurn[];
}> {
  const [healthResult, historyResult] = await Promise.all([
    supabase
      .from("health_profiles")
      .select(
        "age_range, biological_sex, blood_type, allergies, chronic_conditions, medications, emergency_note",
      )
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("chat_messages")
      .select("role, content")
      .eq("session_id", sessionId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(16),
  ]);

  if (healthResult.error) {
    logSafeSecurityEvent("assistant_health_context_fetch_failed", {
      code: healthResult.error.code ?? "db_error",
    });
  }

  if (historyResult.error) {
    logSafeSecurityEvent("assistant_history_fetch_failed", {
      code: historyResult.error.code ?? "db_error",
    });
  }

  const rawTurns: ConversationTurn[] = (historyResult.data ?? [])
    .slice()
    .reverse()
    .map((row) => ({
      role: row.role,
      content: row.content,
    }));

  return {
    healthContext: buildMinimizedHealthContext(healthResult.data ?? null),
    conversation: buildWindowedConversation(rawTurns),
  };
}

/**
 * Lists recent chat sessions for the authenticated user (used by Phase 5 UI).
 */
export async function listUserChatSessions(
  supabase: TypedSupabaseClient,
  userId: string,
  limit: number = 30,
): Promise<ChatSessionSummary[]> {
  const safeLimit = Math.min(Math.max(1, limit), 50);

  const { data, error } = await supabase
    .from("chat_sessions")
    .select("id, title, has_emergency_flag, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(safeLimit);

  if (error || !data) {
    logSafeSecurityEvent("chat_sessions_list_failed", {
      code: error?.code ?? "db_error",
    });
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    hasEmergencyFlag: row.has_emergency_flag,
    updatedAt: row.updated_at,
  }));
}

/**
 * Lists messages for a user-owned chat session in chronological order (used by Phase 5 UI).
 */
export async function listSessionMessages(
  supabase: TypedSupabaseClient,
  userId: string,
  sessionId: string,
  limit: number = 50,
): Promise<ChatMessageItem[]> {
  const safeLimit = Math.min(Math.max(1, limit), 100);

  const { data, error } = await supabase
    .from("chat_messages")
    .select("id, session_id, role, content, emergency_category, created_at")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(safeLimit);

  if (error || !data) {
    logSafeSecurityEvent("chat_messages_list_failed", {
      code: error?.code ?? "db_error",
    });
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    sessionId: row.session_id,
    role: row.role,
    content: row.content,
    emergencyCategory: row.emergency_category,
    createdAt: row.created_at,
  }));
}
