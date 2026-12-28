import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatSkeleton } from "@/components/chat/ChatSkeleton";
import { ChatWorkspaceServer } from "@/components/chat/ChatWorkspaceServer";

export const metadata: Metadata = {
  title: "Sağlık Sohbeti",
  description:
    "Şifayı Kaptım ile şikâyetlerinizi yazılı veya sesli olarak paylaşın ve güvenli ön bilgilendirme alın.",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ChatWorkspaceServer />
    </Suspense>
  );
}
