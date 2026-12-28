"use client";

import { useEffect, useState } from "react";
import { ReportForm } from "@/components/reports/ReportForm";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { HealthReportDraft } from "@/types/report";

interface ChatReportModalProps {
  readonly sessionId: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function ChatReportModal({
  sessionId,
  isOpen,
  onClose,
}: ChatReportModalProps) {
  const [draft, setDraft] = useState<HealthReportDraft | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const controller = new AbortController();

    const fetchDraft = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      setDraft(null);

      try {
        const response = await fetch("/api/reports/draft", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ conversationId: sessionId }),
          signal: controller.signal,
        });

        const payload = (await response.json()) as {
          draft?: HealthReportDraft;
          error?: { message?: string };
        };

        if (!response.ok || !payload.draft) {
          setErrorMessage(
            payload.error?.message ??
              "Rapor taslağı oluşturulamadı. Lütfen tekrar deneyin.",
          );
          return;
        }

        setDraft(payload.draft);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          "Rapor taslağı hazırlanırken bağlantı hatası oluştu. Lütfen tekrar deneyin.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchDraft();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      controller.abort();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, sessionId]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#2e2b25]/55 backdrop-blur-xs"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#dcd2c0] bg-[#fffdf9] shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#e5dccb] px-5 py-4">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="chat-report-modal-title"
                className="font-heading text-lg font-semibold text-[#2e2b25]"
              >
                Doktor Görüşmesi Raporu Oluştur
              </h2>
              {draft ? (
                <Badge variant="active">
                  {draft.generatedBy === "ai"
                    ? "Yapay Zekâ Taslağı · Onay Bekliyor"
                    : "Otomatik Özet · Onay Bekliyor"}
                </Badge>
              ) : null}
            </div>
            <p className="text-sm text-[#5c5549]">
              Taslağı kaydetmeden önce tüm alanları serbestçe düzenleyebilir
              veya iptal edebilirsiniz.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Rapor penceresini kapat"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-sm font-medium text-[#403d35] hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <div
              aria-busy="true"
              className="space-y-4 py-8 text-center text-base text-[#5c5549]"
            >
              <div className="mx-auto h-6 w-48 animate-pulse rounded-lg bg-[#e5dccb]" />
              <div className="h-24 animate-pulse rounded-xl bg-[#e5dccb]" />
              <p>Görüşmenizden şikâyet raporu taslağı hazırlanıyor...</p>
            </div>
          ) : errorMessage ? (
            <div className="space-y-4">
              <Alert variant="error" title="Taslak hazırlanamadı">
                {errorMessage}
              </Alert>
              <div className="flex justify-end">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Kapat
                </Button>
              </div>
            </div>
          ) : draft ? (
            <ReportForm
              mode="create"
              initialValues={{
                title: draft.title,
                summary: draft.summary,
                symptoms: draft.symptoms.join(", "),
                symptomDuration: draft.symptomDuration,
                severity: draft.severity,
                medicalHistory: draft.medicalHistory,
                medications: draft.medications.join(", "),
                additionalNotes: draft.additionalNotes,
                conversationId: draft.conversationId ?? sessionId,
                userConfirmed: false,
              }}
              onCancel={onClose}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
