import type { ReportSeverity } from "@/types/database";

export const REPORT_DATE_RANGES = ["all", "7d", "30d", "90d"] as const;

export type ReportDateRange = (typeof REPORT_DATE_RANGES)[number];

export interface HealthReportDraft {
  readonly title: string;
  readonly summary: string;
  readonly symptoms: readonly string[];
  readonly symptomDuration: string;
  readonly severity: ReportSeverity;
  readonly medicalHistory: string;
  readonly medications: readonly string[];
  readonly additionalNotes: string;
  readonly conversationId: string | null;
  readonly generatedBy: "ai" | "deterministic";
}

export interface HealthReportItem {
  readonly id: string;
  readonly conversationId: string | null;
  readonly title: string;
  readonly summary: string;
  readonly symptoms: readonly string[];
  readonly symptomDuration: string;
  readonly severity: ReportSeverity;
  readonly medicalHistory: string;
  readonly medications: readonly string[];
  readonly additionalNotes: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface HealthReportListItem {
  readonly id: string;
  readonly conversationId: string | null;
  readonly title: string;
  readonly summary: string;
  readonly symptomsCount: number;
  readonly severity: ReportSeverity;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export const REPORT_SEVERITY_LABELS: Record<ReportSeverity, string> = {
  mild: "Hafif",
  moderate: "Orta",
  severe: "Şiddetli",
  unspecified: "Belirtilmedi",
};

export const REPORT_DISCLAIMER_TR =
  "Bu belge tıbbi teşhis veya tedavi raporu değildir; hekim görüşmesine hazırlık amacıyla kullanıcının kendi beyanlarından derlenmiştir.";
