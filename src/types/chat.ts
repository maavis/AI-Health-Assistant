import type { EmergencyCategoryCode } from "@/lib/emergency/categories";
import type { ChatMessageRole } from "@/types/database";

export interface ChatSessionSummary {
  readonly id: string;
  readonly title: string;
  readonly hasEmergencyFlag: boolean;
  readonly updatedAt: string;
}

export interface ChatMessageItem {
  readonly id: string;
  readonly sessionId: string;
  readonly role: ChatMessageRole;
  readonly content: string;
  readonly emergencyCategory: string | null;
  readonly createdAt: string;
}

export type ChatSafetyEventType = "refusal" | "urgent";

export type ChatStreamEvent =
  | {
      readonly type: "meta";
      readonly sessionId: string;
      readonly title: string;
      readonly disclaimer: string;
    }
  | {
      readonly type: "safety";
      readonly safetyType: ChatSafetyEventType;
      readonly reasonCode: string;
      readonly emergencyCategory: EmergencyCategoryCode | null;
      readonly matchedCategories?: readonly EmergencyCategoryCode[];
      readonly message: string;
    }
  | {
      readonly type: "delta";
      readonly text: string;
    }
  | {
      readonly type: "done";
      readonly sessionId: string;
      readonly messageId: string | null;
    }
  | {
      readonly type: "error";
      readonly code: string;
      readonly message: string;
    };
