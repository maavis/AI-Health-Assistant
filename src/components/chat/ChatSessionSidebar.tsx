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
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 p-4 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
          Sohbet Geçmişi
        </h2>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Sohbet geçmişi panelini kapat"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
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
          <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-400">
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
                    "rounded-xl border transition-colors",
                    isActive
                      ? "border-teal-300 bg-teal-50/80 dark:border-teal-800 dark:bg-teal-950/50"
                      : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-900/70",
                  )}
                >
                  <div className="flex items-center gap-1 p-1.5">
                    <Link
                      href={`/chat/${session.id}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={onCloseMobile}
                      className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center rounded-lg px-2.5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                    >
                      <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {session.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{formatSessionDate(session.updatedAt)}</span>
                        {session.hasEmergencyFlag ? (
                          <Badge
                            variant="planned"
                            className="border-rose-300 bg-rose-50 px-1.5 py-0 text-[10px] text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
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
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                      >
                        Sil
                      </button>
                    ) : null}
                  </div>

                  {isConfirming ? (
                    <div
                      role="group"
                      aria-label="Sohbet silme onayı"
                      className="border-t border-rose-200/80 bg-rose-50/70 px-3 py-2.5 text-xs dark:border-rose-900/70 dark:bg-rose-950/40"
                    >
                      <p className="font-medium text-rose-900 dark:text-rose-200">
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
        className="hidden w-72 shrink-0 flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:flex dark:border-slate-800 dark:bg-slate-900/80"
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
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
