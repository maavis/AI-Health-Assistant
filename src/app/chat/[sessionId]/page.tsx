import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatSkeleton } from "@/components/chat/ChatSkeleton";
import { ChatWorkspaceServer } from "@/components/chat/ChatWorkspaceServer";

export const metadata: Metadata = {
  title: "Sohbet Oturumu",
  description: "Kayıtlı sağlık görüşmenizi görüntüleyin ve devam edin.",
};

interface ChatSessionPageProps {
  readonly params: Promise<{ readonly sessionId: string }>;
}

export default async function ChatSessionPage({
  params,
}: ChatSessionPageProps) {
  const { sessionId } = await params;

  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ChatWorkspaceServer sessionId={sessionId} />
    </Suspense>
  );
}
