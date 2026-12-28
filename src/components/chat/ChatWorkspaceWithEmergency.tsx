"use client";

import { useCallback, useState } from "react";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";
import { EmergencyAlertCard } from "@/components/emergency/EmergencyAlertCard";
import {
  EMERGENCY_CATEGORY_CODES,
  type EmergencyCategoryCode,
} from "@/lib/emergency/categories";
import type { ChatMessageItem, ChatSessionSummary } from "@/types/chat";

interface ChatWorkspaceWithEmergencyProps {
  readonly initialSessions: readonly ChatSessionSummary[];
  readonly initialActiveSessionId: string | null;
  readonly initialMessages: readonly ChatMessageItem[];
  readonly sessionNotFound?: boolean;
}

interface ActiveEmergencyBanner {
  readonly categories: readonly EmergencyCategoryCode[];
  readonly sourceLabel: string;
}

function isEmergencyCategoryCode(value: string): value is EmergencyCategoryCode {
  return (EMERGENCY_CATEGORY_CODES as readonly string[]).includes(value);
}

function extractInitialEmergency(
  messages: readonly ChatMessageItem[],
): ActiveEmergencyBanner | null {
  const latestWithEmergency = [...messages]
    .reverse()
    .find(
      (msg) =>
        typeof msg.emergencyCategory === "string" &&
        isEmergencyCategoryCode(msg.emergencyCategory),
    );

  if (
    !latestWithEmergency?.emergencyCategory ||
    !isEmergencyCategoryCode(latestWithEmergency.emergencyCategory)
  ) {
    return null;
  }

  return {
    categories: [latestWithEmergency.emergencyCategory],
    sourceLabel: "Önceki oturum kaydı",
  };
}

/**
 * Connects the AI-independent 8-category EmergencyAlertCard into
 * `ChatWorkspace`'s `emergencyBannerSlot` for both written and voice inputs.
 */
export function ChatWorkspaceWithEmergency({
  initialSessions,
  initialActiveSessionId,
  initialMessages,
  sessionNotFound = false,
}: ChatWorkspaceWithEmergencyProps) {
  const [activeEmergency, setActiveEmergency] =
    useState<ActiveEmergencyBanner | null>(() =>
      extractInitialEmergency(initialMessages),
    );

  const handleEmergencyDetected = useCallback(
    (categories: readonly EmergencyCategoryCode[], sourceLabel: string) => {
      if (categories.length === 0) {
        return;
      }
      setActiveEmergency({ categories, sourceLabel });
    },
    [],
  );

  const handleResetEmergency = useCallback(() => {
    setActiveEmergency(null);
  }, []);

  const emergencyBanner = activeEmergency ? (
    <EmergencyAlertCard
      matchedCategories={activeEmergency.categories}
      sourceLabel={activeEmergency.sourceLabel}
      nearbyFacilitiesHref="/facilities?category=emergency"
      onDismiss={handleResetEmergency}
    />
  ) : null;

  return (
    <ChatWorkspace
      initialSessions={initialSessions}
      initialActiveSessionId={initialActiveSessionId}
      initialMessages={initialMessages}
      sessionNotFound={sessionNotFound}
      emergencyBannerSlot={emergencyBanner}
      onEmergencyDetected={handleEmergencyDetected}
      onResetEmergency={handleResetEmergency}
    />
  );
}
