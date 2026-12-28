"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { ChatSessionSummary } from "@/types/chat";

interface ChatSessionSidebarProps {
  readonly sessions: readonly ChatSessionSummary[];
  readonly activeSessionId: string | null;
  readonly isMobileOpen: boolean;
  readonly onCloseMobile: () => void;
  readonly onNewChat: () => void;
  readonly onDeleteSession: (sessionId: string) => Promise<void>;
  readonly isStreaming: boolean;
}

function formatSessionDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export function ChatSessionSidebar({
  sessions,
  activeSessionId,
  isMobileOpen,
  onCloseMobile,
  onNewChat,
  onDeleteSession,
  isStreaming,
}: ChatSessionSidebarProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isMobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleConfirmDelete = async (sessionId: string) => {
    setDeletingId(sessionId);
    try {
      await onDeleteSession(sessionId);
    } finally {
      setDeletingId(null);
      setConfirmingId(null);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-[#e5dccb] p-4">
        <h2 className="font-heading text-base font-semibold text-[#2e2b25]">
          Sohbet Geçmişi
        </h2>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Sohbet geçmişi panelini kapat"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-sm font-medium text-[#403d35] hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60] lg:hidden"
        >
          ✕
        </button>
      </div>

      <div className="p-3">
        <Button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          disabled={isStreaming}
          className="w-full"
        >
          + Yeni Sohbet Başlat
        </Button>
      </div>

      <nav
        aria-label="Geçmiş sohbet oturumları"
        className="flex-1 overflow-y-auto px-3 pb-4"
      >
        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d5cab7] bg-[#f7f3ea] p-4 text-center text-sm leading-relaxed text-[#5c5549]">
            Henüz kayıtlı bir görüşmeniz yok. İlk şikâyetinizi yazarak yeni bir
            sohbet başlatabilirsiniz.
          </div>
        ) : (
          <ul className="space-y-1.5">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isConfirming = confirmingId === session.id;
              const isDeleting = deletingId === session.id;

              return (
                <li
                  key={session.id}
                  className={cn(
                    "rounded-2xl border transition-colors",
                    isActive
                      ? "border-[#b5c4ae] bg-[#edf2ea]"
                      : "border-transparent hover:border-[#e0d6c5] hover:bg-[#f7f3ea]",
                  )}
                >
                  <div className="flex items-center gap-1 p-1.5">
                    <Link
                      href={`/chat/${session.id}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={onCloseMobile}
                      className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center rounded-xl px-2.5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
                    >
                      <span className="truncate text-sm font-semibold text-[#2e2b25]">
                        {session.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-[#645e53]">
                        <span>{formatSessionDate(session.updatedAt)}</span>
                        {session.hasEmergencyFlag ? (
                          <Badge
                            variant="planned"
                            className="border-[#dfb4ae] bg-[#fdf0ee] px-1.5 py-0 text-[10px] text-[#8a261f]"
                          >
                            Acil
                          </Badge>
                        ) : null}
                      </span>
                    </Link>

                    {!isConfirming ? (
                      <button
                        type="button"
                        disabled={isStreaming || isDeleting}
                        onClick={() => setConfirmingId(session.id)}
                        aria-label={`"${session.title}" sohbetini sil`}
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-[#645e53] transition-colors hover:bg-[#fdf0ee] hover:text-[#9c2b23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23] disabled:opacity-50"
                      >
                        Sil
                      </button>
                    ) : null}
                  </div>

                  {isConfirming ? (
                    <div
                      role="group"
                      aria-label="Sohbet silme onayı"
                      className="border-t border-[#e3b5b0] bg-[#fdf0ee] px-3 py-2.5 text-xs"
                    >
                      <p className="font-semibold text-[#8a261f]">
                        Bu sohbet kalıcı olarak silinsin mi?
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          type="button"
                          variant="danger"
                          isLoading={isDeleting}
                          loadingText="Siliniyor..."
                          onClick={() => void handleConfirmDelete(session.id)}
                          className="min-h-[36px] flex-1 px-2.5 py-1 text-xs"
                        >
                          Evet, Sil
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isDeleting}
                          onClick={() => setConfirmingId(null)}
                          className="min-h-[36px] flex-1 px-2.5 py-1 text-xs"
                        >
                          Vazgeç
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Sohbet oturumları"
        className="hidden w-72 shrink-0 flex-col rounded-3xl border border-[#dcd2c0] bg-[#fffdf9] shadow-xs lg:flex"
      >
        {sidebarContent}
      </aside>

      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Sohbet geçmişi menüsü"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#2e2b25]/45 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-[#dcd2c0] bg-[#fffdf9] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
