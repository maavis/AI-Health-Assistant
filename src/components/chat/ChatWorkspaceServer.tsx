import { redirect } from "next/navigation";
import { ChatWorkspaceWithEmergency } from "@/components/chat/ChatWorkspaceWithEmergency";
import { loadChatWorkspaceData } from "@/lib/chat/loader";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface ChatWorkspaceServerProps {
  readonly sessionId?: string;
}

export async function ChatWorkspaceServer({
  sessionId,
}: ChatWorkspaceServerProps) {
  if (!isSupabaseConfigured()) {
    redirect("/login?reason=config_missing");
  }

  const data = await loadChatWorkspaceData(sessionId);
  if (!data) {
    const nextPath = sessionId ? `/chat/${sessionId}` : "/chat";
    redirect(
      `/login?next=${encodeURIComponent(nextPath)}&reason=session_required`,
    );
  }

  return (
    <ChatWorkspaceWithEmergency
      key={data.activeSessionId ?? "new-chat"}
      initialSessions={data.sessions}
      initialActiveSessionId={data.activeSessionId}
      initialMessages={data.initialMessages}
      sessionNotFound={data.sessionNotFound}
    />
  );
}
