import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatSkeleton } from "@/components/chat/ChatSkeleton";
import { ChatWorkspaceServer } from "@/components/chat/ChatWorkspaceServer";

export const metadata: Metadata = {
  title: "Sağlık Sohbeti",
  description:
    "AI Health Assistant ile şikâyetlerinizi yazılı olarak paylaşın ve güvenli ön bilgilendirme alın.",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ChatWorkspaceServer />
    </Suspense>
  );
}
