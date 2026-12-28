"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  createHealthReportAction,
  updateHealthReportAction,
  type ReportActionState,
  type ReportFormValues,
} from "@/lib/reports/actions";
import { REPORT_SEVERITIES } from "@/types/database";
import {
  REPORT_DISCLAIMER_TR,
  REPORT_SEVERITY_LABELS,
} from "@/types/report";

interface ReportFormProps {
  readonly mode: "create" | "edit";
  readonly reportId?: string;
  readonly initialValues: ReportFormValues;
  readonly onCancel?: () => void;
  readonly onSuccess?: (reportId: string) => void;
  readonly submitLabel?: string;
}

export function ReportForm({
  mode,
  reportId,
  initialValues,
  onCancel,
  onSuccess,
  submitLabel,
}: ReportFormProps) {
  const action =
    mode === "edit" ? updateHealthReportAction : createHealthReportAction;

  const initialState: ReportActionState = {
    status: "idle",
    values: initialValues,
  };

  const [state, formAction, isPending] = useActionState(action, initialState);
  const values = state.values ?? initialValues;

  useEffect(() => {
    if (state.status === "success" && state.reportId) {
      onSuccess?.(state.reportId);
    }
  }, [state.status, state.reportId, onSuccess]);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {mode === "edit" && reportId ? (
        <input type="hidden" name="reportId" value={reportId} />
      ) : null}
      <input
        type="hidden"
        name="conversationId"
        value={values.conversationId}
      />

      <Alert variant="info" title="Hekim Görüşmesi Hazırlık Belgesi">
        {REPORT_DISCLAIMER_TR} Yalnızca kendi beyanlarınızı doğrulayarak
        kaydedin; eksik alanları boş bırakabilirsiniz.
      </Alert>

      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Rapor kaydedilemedi">
          {state.message}
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="İşlem tamamlandı">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>{state.message}</p>
            {state.reportId ? (
              <Link
                href={`/reports/${state.reportId}`}
                className="font-semibold text-teal-800 underline underline-offset-4 dark:text-teal-200"
              >
                Raporu Görüntüle ve Yazdır →
              </Link>
            ) : null}
          </div>
        </Alert>
      ) : null}

      <FormField
        id="report-title"
        label="1. Rapor başlığı"
        required
        error={state.fieldErrors?.title}
      >
        <Input
          id="report-title"
          name="title"
          type="text"
          required
          maxLength={140}
          defaultValue={values.title}
          placeholder="Örn. Boğaz ağrısı ve halsizlik ön raporu"
          hasError={Boolean(state.fieldErrors?.title)}
          aria-describedby={
            state.fieldErrors?.title ? "report-title-error" : undefined
          }
        />
      </FormField>

      <FormField
        id="report-summary"
        label="2. Şikâyetin özeti"
        required
        hint="Görüşmede paylaştığınız temel şikâyetleri kısa ve tarafsız şekilde özetleyin."
        error={state.fieldErrors?.summary}
      >
        <Textarea
          id="report-summary"
          name="summary"
          required
          maxLength={2000}
          defaultValue={values.summary}
          placeholder="Hekiminize aktarmak istediğiniz şikâyet özeti..."
          hasError={Boolean(state.fieldErrors?.summary)}
          aria-describedby={
            state.fieldErrors?.summary
              ? "report-summary-error"
              : "report-summary-hint"
          }
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="report-symptoms"
          label="3. Belirtiler"
          hint="Virgülle ayırarak yazın (ör. Boğaz ağrısı, halsizlik, hafif öksürük)."
          error={state.fieldErrors?.symptoms}
          className="sm:col-span-2"
        >
          <Input
            id="report-symptoms"
            name="symptoms"
            type="text"
            defaultValue={values.symptoms}
            placeholder="Belirtilmediyse boş bırakabilirsiniz"
            hasError={Boolean(state.fieldErrors?.symptoms)}
            aria-describedby={
              state.fieldErrors?.symptoms
                ? "report-symptoms-error"
                : "report-symptoms-hint"
            }
          />
        </FormField>

        <FormField
          id="report-duration"
          label="4. Başlangıç zamanı ve süresi"
          hint="Örn. 2 gündür devam ediyor"
          error={state.fieldErrors?.symptomDuration}
        >
          <Input
            id="report-duration"
            name="symptomDuration"
            type="text"
            maxLength={200}
            defaultValue={values.symptomDuration}
            placeholder="Belirtilmediyse boş bırakabilirsiniz"
            hasError={Boolean(state.fieldErrors?.symptomDuration)}
            aria-describedby={
              state.fieldErrors?.symptomDuration
                ? "report-duration-error"
                : "report-duration-hint"
            }
          />
        </FormField>

        <FormField
          id="report-severity"
          label="5. İfade edilen şiddet"
          error={state.fieldErrors?.severity}
        >
          <Select
            id="report-severity"
            name="severity"
            defaultValue={values.severity}
            hasError={Boolean(state.fieldErrors?.severity)}
          >
            {REPORT_SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {REPORT_SEVERITY_LABELS[sev]}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField
        id="report-medical-history"
        label="6. Paylaşılan sağlık geçmişi"
        hint="Bilinen kronik durumlar, alerjiler veya ilgili geçmiş bilgiler (isteğe bağlı)."
        error={state.fieldErrors?.medicalHistory}
      >
        <Textarea
          id="report-medical-history"
          name="medicalHistory"
          maxLength={1500}
          defaultValue={values.medicalHistory}
          placeholder="Belirtilmediyse boş bırakabilirsiniz"
          hasError={Boolean(state.fieldErrors?.medicalHistory)}
          aria-describedby={
            state.fieldErrors?.medicalHistory
              ? "report-medical-history-error"
              : "report-medical-history-hint"
          }
        />
      </FormField>

      <FormField
        id="report-medications"
        label="7. Bildirilen ilaçlar"
        hint="Düzenli kullandığınız veya bildirdiğiniz ilaçları virgülle ayırarak yazın."
        error={state.fieldErrors?.medications}
      >
        <Input
          id="report-medications"
          name="medications"
          type="text"
          defaultValue={values.medications}
          placeholder="Bildirilen ilaç yoksa boş bırakabilirsiniz"
          hasError={Boolean(state.fieldErrors?.medications)}
          aria-describedby={
            state.fieldErrors?.medications
              ? "report-medications-error"
              : "report-medications-hint"
          }
        />
      </FormField>

      <FormField
        id="report-additional-notes"
        label="8. Ek açıklamalar / Hekime sorulacak notlar"
        hint="Hekim görüşmesinde hatırlamak istediğiniz ek sorular veya notlar (isteğe bağlı)."
        error={state.fieldErrors?.additionalNotes}
      >
        <Textarea
          id="report-additional-notes"
          name="additionalNotes"
          maxLength={1500}
          defaultValue={values.additionalNotes}
          placeholder="İsteğe bağlı ek notlar..."
          hasError={Boolean(state.fieldErrors?.additionalNotes)}
          aria-describedby={
            state.fieldErrors?.additionalNotes
              ? "report-additional-notes-error"
              : "report-additional-notes-hint"
          }
        />
      </FormField>

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <label
          htmlFor="report-user-confirmed"
          className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
        >
          <input
            id="report-user-confirmed"
            name="userConfirmed"
            type="checkbox"
            defaultChecked={values.userConfirmed}
            required
            aria-invalid={
              Boolean(state.fieldErrors?.userConfirmed) || undefined
            }
            aria-describedby={
              state.fieldErrors?.userConfirmed
                ? "report-user-confirmed-error"
                : undefined
            }
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          />
          <span>
            Rapor içeriğini gözden geçirdim; yalnızca kendi beyanlarımı
            yansıttığını ve bu belgenin tıbbi teşhis veya tedavi önerisi
            olmadığını onaylayarak kaydediyorum.
          </span>
        </label>
        {state.fieldErrors?.userConfirmed ? (
          <p
            id="report-user-confirmed-error"
            role="alert"
            className="text-xs font-medium text-rose-700 dark:text-rose-400"
          >
            {state.fieldErrors.userConfirmed}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={onCancel}
          >
            İptal Et
          </Button>
        ) : null}
        <Button
          type="submit"
          isLoading={isPending}
          loadingText={
            mode === "edit" ? "Güncelleniyor..." : "Rapor kaydediliyor..."
          }
        >
          {submitLabel ??
            (mode === "edit"
              ? "Değişiklikleri Kaydet"
              : "Onayla ve Raporu Kaydet")}
        </Button>
      </div>
    </form>
  );
}
