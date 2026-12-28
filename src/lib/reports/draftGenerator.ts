import { z } from "zod";
import { createOpenAIServerClient } from "@/lib/ai/client";
import { redactDirectIdentifiers } from "@/lib/ai/context";
import { isOpenAIConfigured } from "@/lib/ai/env";
import { sanitizeAssistantText } from "@/lib/ai/guardrails";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import {
  REPORT_SEVERITIES,
  type ChatMessageRole,
  type HealthProfileRow,
  type ReportSeverity,
} from "@/types/database";
import type { HealthReportDraft } from "@/types/report";

export interface ReportSourceMessage {
  readonly role: ChatMessageRole;
  readonly content: string;
}

export type ReportSourceHealthProfile = Pick<
  HealthProfileRow,
  "allergies" | "chronic_conditions" | "medications" | "emergency_note"
>;

const aiDraftResponseSchema = z.object({
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(5).max(2000),
  symptoms: z.array(z.string().trim().min(1).max(80)).max(30),
  symptomDuration: z.string().trim().max(200),
  severity: z.enum(REPORT_SEVERITIES),
  medicalHistory: z.string().trim().max(1500),
  medications: z.array(z.string().trim().min(1).max(80)).max(30),
  additionalNotes: z.string().trim().max(1500),
});

const REPORT_DRAFT_TIMEOUT_MS = 20_000;

function formatProfileHistory(
  healthProfile: ReportSourceHealthProfile | null,
): string {
  if (!healthProfile) {
    return "";
  }

  const parts: string[] = [];

  if (healthProfile.chronic_conditions.length > 0) {
    parts.push(
      `Kronik durumlar: ${healthProfile.chronic_conditions.join(", ")}`,
    );
  }

  if (healthProfile.allergies.length > 0) {
    parts.push(`Bilinen alerjiler: ${healthProfile.allergies.join(", ")}`);
  }

  const cleanNote = redactDirectIdentifiers(healthProfile.emergency_note);
  if (cleanNote.length > 0) {
    parts.push(`Profil notu: ${cleanNote.slice(0, 300)}`);
  }

  return parts.join(" | ").slice(0, 1500);
}

function extractDurationFromUserText(combinedUserText: string): string {
  const lowered = combinedUserText.toLocaleLowerCase("tr-TR");
  const match =
    /(?:^|(?<=[\s.,;!?]))(?:(?:\d+|bir|iki|üç|dört|beş|altı|yedi|on|birkaç|yaklaşık\s+\d+)\s+(?:saat|gün|hafta|ay|yıl)[\p{L}]*(?:\s+(?:beri|süredir|önce|boyunca))?|(?:dün\s+(?:akşam|sabah|gece)?(?:dan\s+beri)?|bugün\s+(?:sabah|öğle|akşam)?(?:dan\s+beri)?|son\s+(?:birkaç\s+)?(?:gündür|haftadır|saattir)))/u.exec(
      lowered,
    );

  return match ? match[0].trim().slice(0, 200) : "";
}

function extractSeverityFromUserText(combinedUserText: string): ReportSeverity {
  const lower = combinedUserText.toLocaleLowerCase("tr-TR");
  if (
    /(?:^|(?<=[\s.,;!?]))(?:çok\s+şiddetli|şiddetli|dayanılmaz|aşırı\s+ağrı)/u.test(
      lower,
    )
  ) {
    return "severe";
  }
  if (
    /(?:^|(?<=[\s.,;!?]))(?:orta\s+şiddet|orta\s+düzey|zaman\s+zaman\s+artıyor)/u.test(
      lower,
    )
  ) {
    return "moderate";
  }
  if (/(?:^|(?<=[\s.,;!?]))(?:hafif|az\s+ağrı|hafifçe)/u.test(lower)) {
    return "mild";
  }
  return "unspecified";
}

function buildDeterministicDraft(
  sessionId: string,
  sessionTitle: string,
  messages: readonly ReportSourceMessage[],
  healthProfile: ReportSourceHealthProfile | null,
): HealthReportDraft {
  // Strictly summarize ONLY user statements; never copy full assistant chat transcript
  const userMessages = messages
    .filter((m) => m.role === "user")
    .map((m) => redactDirectIdentifiers(m.content.trim()))
    .filter((text) => text.length > 0);

  const combinedUserText = userMessages.join(" ");
  const conciseSummary =
    userMessages.length > 0
      ? userMessages
          .slice(0, 4)
          .join(" ")
          .replace(/\s+/g, " ")
          .slice(0, 800)
      : "Görüşmede belirtilen şikâyet özeti kullanıcı tarafından düzenlenecektir.";

  const cleanTitle =
    sessionTitle.trim().length >= 2
      ? `Şikâyet Raporu: ${sessionTitle.trim()}`.slice(0, 140)
      : "Hekim Görüşmesi Şikâyet Raporu";

  return {
    title: cleanTitle,
    summary: conciseSummary,
    symptoms: [],
    symptomDuration: extractDurationFromUserText(combinedUserText),
    severity: extractSeverityFromUserText(combinedUserText),
    medicalHistory: formatProfileHistory(healthProfile),
    medications: healthProfile?.medications.slice(0, 30) ?? [],
    additionalNotes: "",
    conversationId: sessionId,
    generatedBy: "deterministic",
  };
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fencedMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fencedMatch?.[1]?.trim() ?? trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

/**
 * Generates an editable, non-diagnostic doctor-visit report draft from a user's
 * conversation and health profile. Never fabricates unstated information and
 * never saves to the database without explicit user review and approval.
 */
export async function generateHealthReportDraft(params: {
  readonly sessionId: string;
  readonly sessionTitle: string;
  readonly messages: readonly ReportSourceMessage[];
  readonly healthProfile: ReportSourceHealthProfile | null;
  readonly signal?: AbortSignal;
}): Promise<HealthReportDraft> {
  const fallbackDraft = buildDeterministicDraft(
    params.sessionId,
    params.sessionTitle,
    params.messages,
    params.healthProfile,
  );

  const userMessages = params.messages.filter((m) => m.role === "user");
  if (userMessages.length === 0 || !isOpenAIConfigured()) {
    return fallbackDraft;
  }

  const instructions = [
    "Sen hekim görüşmesine hazırlık amacıyla yalnızca kullanıcının kendi beyanlarını düzenleyen Türkçe bir sağlık raporu taslak yardımcısısın.",
    "KESİN KURALLAR:",
    "1. Kullanıcının açıkça söylemediği hiçbir belirti, süre, şiddet, hastalık veya ilacı ASLA uydurma. Eksik alanları boş string (\"\"), boş dizi ([]) veya severity için \"unspecified\" bırak.",
    "2. Kesinlikle tıbbi teşhis, olasılık tanısı, tedavi planı veya ilaç önerisi yazma.",
    "3. Sohbet geçmişini kelime kelime kopyalama; kullanıcının şikâyetlerini hekimin hızlıca okuyabileceği net ve tarafsız bir özet hâline getir.",
    "4. Yalnızca şu JSON şemasına tam uyan geçerli bir JSON nesnesi döndür (ek metin yazma):",
    '{"title":"string","summary":"string","symptoms":["string"],"symptomDuration":"string","severity":"mild|moderate|severe|unspecified","medicalHistory":"string","medications":["string"],"additionalNotes":"string"}',
  ].join("\n");

  const sanitizedUserStatements = userMessages
    .slice(-12)
    .map((m, idx) => `${idx + 1}. ${redactDirectIdentifiers(m.content).slice(0, 600)}`)
    .join("\n");

  const profileSummary = formatProfileHistory(params.healthProfile);
  const profileMeds = params.healthProfile?.medications.join(", ") ?? "";

  const inputText = [
    `Oturum başlığı: ${params.sessionTitle}`,
    "Kullanıcının görüşmede paylaştığı ifadeler:",
    sanitizedUserStatements,
    profileSummary ? `Kullanıcının profilindeki sağlık geçmişi: ${profileSummary}` : "",
    profileMeds ? `Kullanıcının profilindeki düzenli ilaçlar: ${profileMeds}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REPORT_DRAFT_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  params.signal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const { client, model } = createOpenAIServerClient();
    const response = await client.responses.create(
      {
        model,
        instructions,
        input: [{ role: "user", content: inputText }],
        store: false,
        max_output_tokens: 700,
      },
      { signal: controller.signal },
    );

    const parsedJson = extractJsonObject(response.output_text ?? "");
    const validated = aiDraftResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      logSafeSecurityEvent("report_draft_ai_schema_fallback");
      return fallbackDraft;
    }

    const d = validated.data;
    return {
      title: sanitizeAssistantText(d.title).trim() || fallbackDraft.title,
      summary: sanitizeAssistantText(d.summary).trim() || fallbackDraft.summary,
      symptoms: d.symptoms
        .map((item) => sanitizeAssistantText(item).trim())
        .filter((item) => item.length > 0),
      symptomDuration: sanitizeAssistantText(d.symptomDuration).trim(),
      severity: d.severity,
      medicalHistory: sanitizeAssistantText(d.medicalHistory).trim(),
      medications: d.medications
        .map((item) => sanitizeAssistantText(item).trim())
        .filter((item) => item.length > 0),
      additionalNotes: sanitizeAssistantText(d.additionalNotes).trim(),
      conversationId: params.sessionId,
      generatedBy: "ai",
    };
  } catch {
    logSafeSecurityEvent("report_draft_ai_failed_fallback");
    return fallbackDraft;
  } finally {
    clearTimeout(timer);
    params.signal?.removeEventListener("abort", onExternalAbort);
  }
}
