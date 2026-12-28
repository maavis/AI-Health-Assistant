import { z } from "zod";
import {
  listSessionMessages,
  listUserChatSessions,
} from "@/lib/ai/chatService";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ChatMessageItem, ChatSessionSummary } from "@/types/chat";

const uuidSchema = z.string().uuid();

export interface ChatWorkspaceInitialData {
  readonly sessions: readonly ChatSessionSummary[];
  readonly activeSessionId: string | null;
  readonly initialMessages: readonly ChatMessageItem[];
  readonly sessionNotFound: boolean;
}

/**
 * Loads the authenticated user's chat sessions and optional active session messages
 * on the server using parallel queries.
 */
export async function loadChatWorkspaceData(
  requestedSessionId?: string,
): Promise<ChatWorkspaceInitialData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  if (!requestedSessionId) {
    const sessions = await listUserChatSessions(supabase, user.id, 30);
    return {
      sessions,
      activeSessionId: null,
      initialMessages: [],
      sessionNotFound: false,
    };
  }

  const validId = uuidSchema.safeParse(requestedSessionId);
  if (!validId.success) {
    const sessions = await listUserChatSessions(supabase, user.id, 30);
    return {
      sessions,
      activeSessionId: null,
      initialMessages: [],
      sessionNotFound: true,
    };
  }

  const [sessions, messages] = await Promise.all([
    listUserChatSessions(supabase, user.id, 30),
    listSessionMessages(supabase, user.id, validId.data, 60),
  ]);

  const existsInUserSessions = sessions.some((s) => s.id === validId.data);

  if (!existsInUserSessions) {
    return {
      sessions,
      activeSessionId: null,
      initialMessages: [],
      sessionNotFound: true,
    };
  }

  return {
    sessions,
    activeSessionId: validId.data,
    initialMessages: messages,
    sessionNotFound: false,
  };
}
