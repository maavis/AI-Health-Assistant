"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ChatComposerWithVoice } from "@/components/chat/ChatComposerWithVoice";
import { ChatMessageBubble } from "@/components/chat/ChatMessageBubble";
import { ChatSessionSidebar } from "@/components/chat/ChatSessionSidebar";
import { MedicalDisclaimerBanner } from "@/components/chat/MedicalDisclaimerBanner";
import { ChatReportModal } from "@/components/reports/ChatReportModal";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { deleteChatSessionAction } from "@/lib/chat/actions";
import { consumeChatSseStream } from "@/lib/chat/sse";
import type { EmergencyCategoryCode } from "@/lib/emergency/categories";
import { detectEmergencySymptoms } from "@/lib/emergency/detectEmergency";
import { buildSessionTitleFromMessage } from "@/lib/validations/chat";
import type {
  ChatMessageItem,
  ChatSafetyEventType,
  ChatSessionSummary,
} from "@/types/chat";

interface ChatWorkspaceProps {
  readonly initialSessions: readonly ChatSessionSummary[];
  readonly initialActiveSessionId: string | null;
  readonly initialMessages: readonly ChatMessageItem[];
  readonly sessionNotFound?: boolean;
  /** Reserved extension slot for Phase 6 voice input control in composer. */
  readonly composerLeadingSlot?: ReactNode;
  /** Extension slot for Phase 7 8-category emergency banner. */
  readonly emergencyBannerSlot?: ReactNode;
  /** Callback notified when client/server deterministic emergency rules trigger. */
  readonly onEmergencyDetected?: (
    categories: readonly EmergencyCategoryCode[],
    sourceLabel: string,
  ) => void;
  readonly onResetEmergency?: () => void;
}

interface SafetyAlertState {
  readonly safetyType: ChatSafetyEventType;
  readonly emergencyCategory: string | null;
  readonly message: string;
}

const STARTER_PROMPTS: readonly {
  readonly title: string;
  readonly prompt: string;
}[] = [
  {
    title: "Boğaz ağrısı ve halsizlik",
    prompt:
      "İki gündür hafif boğaz ağrım ve halsizliğim var. Doktora başvurmadan önce hangi belirtileri takip etmeliyim?",
  },
  {
    title: "Baş ağrısı takibi",
    prompt:
      "Son günlerde özellikle akşamları hafif baş ağrısı yaşıyorum. Hekim görüşmesine hazırlanırken hangi bilgileri not almalıyım?",
  },
  {
    title: "Uyku düzeni ve yorgunluk",
    prompt:
      "Sabahları dinlenmemiş uyanıyorum ve gün içinde çabuk yoruluyorum. Bu şikâyetle hangi branşa başvurmam uygun olur?",
  },
  {
    title: "Mevsimsel alerji belirtileri",
    prompt:
      "Bahar aylarında hapşırma ve göz sulanması yaşıyorum. Alerji konusunda genel bilgilendirme yapabilir misin?",
  },
];

const SCROLL_BOTTOM_THRESHOLD_PX = 96;

export function ChatWorkspace({
  initialSessions,
  initialActiveSessionId,
  initialMessages,
  sessionNotFound = false,
  composerLeadingSlot,
  emergencyBannerSlot,
  onEmergencyDetected,
  onResetEmergency,
}: ChatWorkspaceProps) {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSessionSummary[]>(() => [
    ...initialSessions,
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(
    initialActiveSessionId,
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => [
    ...initialMessages,
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorState, setErrorState] = useState<{
    readonly message: string;
    readonly failedText: string;
  } | null>(null);
  const [safetyAlert, setSafetyAlert] = useState<SafetyAlertState | null>(null);
  const [sidebarFeedback, setSidebarFeedback] = useState<string | null>(null);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isNearBottomRef = useRef(true);

  // Abort active stream on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const container = scrollContainerRef.current;
    if (!container) {
      return;
    }
    container.scrollTo({ top: container.scrollHeight, behavior });
  }, []);

  // Smart auto-scroll: only scroll when the user is already near the bottom
  useEffect(() => {
    if (isNearBottomRef.current) {
      scrollToBottom("auto");
    }
  }, [messages, scrollToBottom]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) {
      return;
    }
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom <= SCROLL_BOTTOM_THRESHOLD_PX;
    isNearBottomRef.current = nearBottom;
    setIsNearBottom(nearBottom);
  };

  const handleStopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  }, []);

  const handleNewChat = useCallback(() => {
    if (isStreaming) {
      return;
    }
    setActiveSessionId(null);
    setMessages([]);
    setErrorState(null);
    setSafetyAlert(null);
    setSidebarFeedback(null);
    onResetEmergency?.();
    router.push("/chat");
  }, [isStreaming, onResetEmergency, router]);

  const handleVoiceTranscriptReady = useCallback(
    (cleanedText: string) => {
      const check = detectEmergencySymptoms(cleanedText);
      if (check.isEmergency && check.matchedCategories.length > 0) {
        onEmergencyDetected?.(check.matchedCategories, "Sesli giriş");
      }
    },
    [onEmergencyDetected],
  );

  const handleDeleteSession = useCallback(
    async (sessionId: string) => {
      setSidebarFeedback(null);
      const result = await deleteChatSessionAction(sessionId);

      if (!result.ok) {
        setSidebarFeedback(result.message);
        return;
      }

      setSessions((prev) => prev.filter((item) => item.id !== sessionId));

      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
        setSafetyAlert(null);
        router.push("/chat");
      }
    },
    [activeSessionId, router],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isStreaming) {
        return;
      }

      setErrorState(null);
      setSidebarFeedback(null);
      setSafetyAlert(null);

      // Immediate AI-independent deterministic check on the client before network/AI
      const clientEmergency = detectEmergencySymptoms(trimmed);
      if (
        clientEmergency.isEmergency &&
        clientEmergency.matchedCategories.length > 0
      ) {
        onEmergencyDetected?.(
          clientEmergency.matchedCategories,
          "Yazılı giriş",
        );
      }

      setInputValue("");
      setIsStreaming(true);
      isNearBottomRef.current = true;
      setIsNearBottom(true);

      const nowIso = new Date().toISOString();
      const tempUserId = `temp-user-${Date.now()}`;
      const tempAssistantId = `temp-assistant-${Date.now()}`;
      const targetSessionId = activeSessionId;

      const optimisticUserMessage: ChatMessageItem = {
        id: tempUserId,
        sessionId: targetSessionId ?? "pending",
        role: "user",
        content: trimmed,
        emergencyCategory: null,
        createdAt: nowIso,
      };

      const optimisticAssistantMessage: ChatMessageItem = {
        id: tempAssistantId,
        sessionId: targetSessionId ?? "pending",
        role: "assistant",
        content: "",
        emergencyCategory: null,
        createdAt: nowIso,
      };

      setMessages((prev) => [
        ...prev,
        optimisticUserMessage,
        optimisticAssistantMessage,
      ]);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      let receivedAssistantText = false;
      let resolvedSessionId = targetSessionId;

      try {
        const response = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify({
            ...(targetSessionId ? { sessionId: targetSessionId } : {}),
            message: trimmed,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          let apiErrorMessage =
            "Mesajınız şu anda işlenemedi. Lütfen tekrar deneyin.";
          try {
            const errorJson = (await response.json()) as {
              error?: { message?: string };
            };
            if (errorJson.error?.message) {
              apiErrorMessage = errorJson.error.message;
            }
          } catch {
            // Keep default Turkish fallback error message.
          }

          // Preserve user message and remove failed optimistic entries
          setMessages((prev) =>
            prev.filter(
              (item) =>
                item.id !== tempUserId && item.id !== tempAssistantId,
            ),
          );
          setInputValue(trimmed);
          setErrorState({ message: apiErrorMessage, failedText: trimmed });
          return;
        }

        const reader = response.body.getReader();

        await consumeChatSseStream(reader, (event) => {
          if (event.type === "meta") {
            resolvedSessionId = event.sessionId;
            setActiveSessionId(event.sessionId);

            setSessions((prev) => {
              const updatedSummary: ChatSessionSummary = {
                id: event.sessionId,
                title: event.title || buildSessionTitleFromMessage(trimmed),
                hasEmergencyFlag:
                  prev.find((s) => s.id === event.sessionId)
                    ?.hasEmergencyFlag ?? false,
                updatedAt: new Date().toISOString(),
              };
              const withoutCurrent = prev.filter(
                (s) => s.id !== event.sessionId,
              );
              return [updatedSummary, ...withoutCurrent];
            });

            if (!targetSessionId && typeof window !== "undefined") {
              window.history.replaceState(null, "", `/chat/${event.sessionId}`);
            }
            return;
          }

          if (event.type === "safety") {
            const matchedList =
              event.matchedCategories && event.matchedCategories.length > 0
                ? event.matchedCategories
                : event.emergencyCategory
                  ? [event.emergencyCategory]
                  : [];

            if (event.safetyType === "urgent" && matchedList.length > 0) {
              onEmergencyDetected?.(matchedList, "Sunucu acil kontrolü");
            } else {
              setSafetyAlert({
                safetyType: event.safetyType,
                emergencyCategory: event.emergencyCategory,
                message: event.message,
              });
            }

            if (event.emergencyCategory && resolvedSessionId) {
              setSessions((prev) =>
                prev.map((s) =>
                  s.id === resolvedSessionId
                    ? { ...s, hasEmergencyFlag: true }
                    : s,
                ),
              );
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === tempAssistantId
                    ? { ...msg, emergencyCategory: event.emergencyCategory }
                    : msg,
                ),
              );
            }
            return;
          }

          if (event.type === "delta") {
            receivedAssistantText = true;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAssistantId
                  ? { ...msg, content: `${msg.content}${event.text}` }
                  : msg,
              ),
            );
            return;
          }

          if (event.type === "done") {
            if (event.messageId) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === tempAssistantId
                    ? {
                        ...msg,
                        id: event.messageId ?? msg.id,
                        sessionId: event.sessionId,
                      }
                    : msg.id === tempUserId
                      ? { ...msg, sessionId: event.sessionId }
                      : msg,
                ),
              );
            }
            return;
          }

          if (event.type === "error") {
            if (!receivedAssistantText) {
              setMessages((prev) =>
                prev.filter((item) => item.id !== tempAssistantId),
              );
              setInputValue(trimmed);
            }
            setErrorState({ message: event.message, failedText: trimmed });
          }
        });
      } catch (error) {
        const isAbort =
          error instanceof DOMException && error.name === "AbortError";

        if (isAbort) {
          if (!receivedAssistantText) {
            setMessages((prev) =>
              prev.filter((item) => item.id !== tempAssistantId),
            );
          }
          return;
        }

        if (!receivedAssistantText) {
          setMessages((prev) =>
            prev.filter(
              (item) =>
                item.id !== tempUserId && item.id !== tempAssistantId,
            ),
          );
          setInputValue(trimmed);
        }

        setErrorState({
          message:
            "Bağlantı sırasında bir sorun oluştu. Mesajınız korundu; lütfen tekrar deneyin.",
          failedText: trimmed,
        });
      } finally {
        abortControllerRef.current = null;
        setIsStreaming(false);
      }
    },
    [activeSessionId, isStreaming, onEmergencyDetected],
  );

  const handleSubmit = () => {
    void sendMessage(inputValue);
  };

  const handleRetry = () => {
    if (!errorState) {
      return;
    }
    const textToRetry = errorState.failedText;
    setErrorState(null);
    void sendMessage(textToRetry);
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const canCreateReport =
    Boolean(activeSessionId) &&
    messages.some((m) => m.role === "user") &&
    !isStreaming;

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] min-h-[540px] w-full gap-4">
      <ChatSessionSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        isMobileOpen={isMobileDrawerOpen}
        onCloseMobile={() => setIsMobileDrawerOpen(false)}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isStreaming={isStreaming}
      />

      <section
        aria-label="Akıllı sağlık sohbeti"
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-[#dcd2c0] bg-[#f7f3ea] shadow-xs"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e5dccb] bg-[#fffdf9] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              aria-label="Sohbet geçmişini aç"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#d5cab7] bg-[#fffdf9] text-sm font-medium text-[#403d35] hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60] lg:hidden"
            >
              ☰
            </button>
            <div className="min-w-0">
              <h1 className="font-heading truncate text-lg font-semibold tracking-tight text-[#2e2b25] sm:text-xl">
                {activeSession ? activeSession.title : "Yeni Sağlık Görüşmesi"}
              </h1>
              <p className="text-sm text-[#645e53]">
                {isStreaming
                  ? "Asistan yanıt oluşturuyor..."
                  : "Yazılı veya Türkçe sesli şikâyet ön bilgilendirme sohbeti"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {canCreateReport ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsReportModalOpen(true)}
                className="px-3.5 text-sm"
              >
                Rapor Oluştur
              </Button>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              disabled={isStreaming}
              onClick={handleNewChat}
              className="hidden sm:inline-flex"
            >
              Yeni Sohbet
            </Button>
          </div>
        </div>

        <div className="space-y-2 border-b border-[#e5dccb] bg-[#f7f3ea] px-3 py-2.5 sm:px-4">
          <MedicalDisclaimerBanner />

          {emergencyBannerSlot}

          {safetyAlert ? (
            <Alert
              variant={safetyAlert.safetyType === "urgent" ? "error" : "warning"}
              title={
                safetyAlert.safetyType === "urgent"
                  ? "Acil Güvenlik Uyarısı — 112"
                  : "Güvenlik Sınırı Bilgilendirmesi"
              }
            >
              <p>{safetyAlert.message}</p>
              {safetyAlert.safetyType === "urgent" ? (
                <div className="mt-2">
                  <a
                    href="tel:112"
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-[#a62b23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8c231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a62b23]"
                  >
                    112 Acil Çağrı Merkezi&apos;ni Ara
                  </a>
                </div>
              ) : null}
            </Alert>
          ) : null}

          {sessionNotFound ? (
            <Alert variant="warning" title="Sohbet oturumu bulunamadı">
              Aradığınız sohbet oturumu silinmiş olabilir veya hesabınıza ait
              değildir. Aşağıdan yeni bir sohbet başlatabilirsiniz.
            </Alert>
          ) : null}

          {sidebarFeedback ? (
            <Alert variant="error" title="İşlem tamamlanamadı">
              {sidebarFeedback}
            </Alert>
          ) : null}
        </div>

        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          aria-live="polite"
          aria-relevant="additions text"
          className="relative flex-1 overflow-y-auto px-3 py-5 sm:px-6"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center space-y-6 py-6 text-center">
              <div className="space-y-2">
                <h2 className="font-heading text-xl font-semibold text-[#2e2b25] sm:text-2xl">
                  Şikâyetinizi nasıl anlatmak istersiniz?
                </h2>
                <p className="text-base leading-relaxed text-[#5c5549]">
                  Yaşadığınız belirtileri, ne zaman başladığını ve eşlik eden
                  durumları sade bir dille yazabilirsiniz. Aşağıdaki örneklerden
                  biriyle de başlayabilirsiniz:
                </p>
              </div>

              <div className="grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void sendMessage(starter.prompt)}
                    className="flex min-h-[48px] flex-col gap-1.5 rounded-2xl border border-[#dcd2c0] bg-[#fffdf9] p-4 text-left transition-colors hover:border-[#687c60] hover:bg-[#edf2ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60] disabled:opacity-60"
                  >
                    <span className="text-base font-semibold text-[#2e2b25]">
                      {starter.title}
                    </span>
                    <span className="text-sm leading-relaxed text-[#5c5549]">
                      {starter.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((message, index) => {
                const isLastAssistantStreaming =
                  isStreaming &&
                  message.role === "assistant" &&
                  index === messages.length - 1;

                return (
                  <ChatMessageBubble
                    key={message.id}
                    message={message}
                    isStreaming={isLastAssistantStreaming}
                  />
                );
              })}
            </div>
          )}

          {!isNearBottom && messages.length > 0 ? (
            <div className="sticky bottom-2 mt-4 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  isNearBottomRef.current = true;
                  setIsNearBottom(true);
                  scrollToBottom("smooth");
                }}
                className="min-h-[38px] rounded-full px-4 py-1.5 text-xs shadow-md"
              >
                En alta git ↓
              </Button>
            </div>
          ) : null}
        </div>

        {errorState ? (
          <div className="border-t border-[#e3b5b0] bg-[#fdf0ee] px-4 py-3">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p role="alert" className="text-sm font-semibold text-[#8a261f]">
                {errorState.message}
              </p>
              <Button
                type="button"
                variant="secondary"
                disabled={isStreaming}
                onClick={handleRetry}
                className="min-h-[38px] shrink-0 px-3.5 py-1.5 text-xs"
              >
                Tekrar Dene
              </Button>
            </div>
          </div>
        ) : null}

        <ChatComposerWithVoice
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
          onStop={handleStopStreaming}
          isStreaming={isStreaming}
          customLeadingAction={composerLeadingSlot}
          onVoiceTranscriptReady={handleVoiceTranscriptReady}
        />
      </section>

      {activeSessionId ? (
        <ChatReportModal
          sessionId={activeSessionId}
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
        />
      ) : null}
    </div>
  );
}
