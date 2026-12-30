"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { EmergencyAlertCard } from "@/components/emergency/EmergencyAlertCard";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import {
  cancelConsultationRequestAction,
  createConsultationRequestAction,
  type ConsultationActionResult,
} from "@/lib/consultations/actions";
import type { ReportAttachOption } from "@/lib/consultations/service";
import type { EmergencyCategoryCode } from "@/lib/emergency/categories";
import { detectEmergencySymptoms } from "@/lib/emergency/detectEmergency";
import type { ConsultationRequestRow, ConsultationType } from "@/types/database";

interface ConsultationsHubProps {
  readonly schemaReady: boolean;
  readonly requests: readonly ConsultationRequestRow[];
  readonly attachableReports: readonly ReportAttachOption[];
}

const INITIAL_STATE: ConsultationActionResult = { status: "idle" };

function formatDateTimeTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getConsultationTypeLabel(type: ConsultationType): string {
  switch (type) {
    case "video":
      return "Görüntülü Görüşme";
    case "audio":
      return "Sesli Görüşme";
    case "written":
      return "Yazılı Görüşme";
    default:
      return "Görüntülü / Sesli Görüşme";
  }
}

function getStatusLabel(status: ConsultationRequestRow["status"]): {
  readonly label: string;
  readonly variant: "active" | "planned" | "neutral";
} {
  switch (status) {
    case "live":
      return {
        label: "Doktor Görüşmeyi Başlattı — Katılabilirsiniz",
        variant: "active",
      };
    case "preparing":
      return {
        label: "Doktorunuz Görüşmeye Hazırlanıyor",
        variant: "planned",
      };
    case "accepted":
      return {
        label: "Doktor Talebi Kabul Etti",
        variant: "active",
      };
    case "completed":
      return { label: "Görüşme Tamamlandı", variant: "neutral" };
    case "pending_integration":
      return {
        label: "Talep Kaydedildi (Doktor Onayı Bekleniyor)",
        variant: "planned",
      };
    case "cancelled":
      return { label: "İptal Edildi", variant: "neutral" };
    default:
      return { label: "Taslak", variant: "neutral" };
  }
}

export function ConsultationsHub({
  schemaReady,
  requests,
  attachableReports,
}: ConsultationsHubProps) {
  const [selectedMode, setSelectedMode] = useState<ConsultationType>("video");
  const [draftSubject, setDraftSubject] = useState("");
  const [draftSummary, setDraftSummary] = useState("");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);
  const [isCancelling, startCancelTransition] = useTransition();

  const [state, formAction, isPending] = useActionState(
    createConsultationRequestAction,
    INITIAL_STATE,
  );

  // Instant AI-independent emergency check as the user prepares a non-urgent request
  const liveEmergency = detectEmergencySymptoms(
    `${draftSubject} ${draftSummary}`,
  );
  const emergencyCategories: readonly EmergencyCategoryCode[] =
    liveEmergency.isEmergency
      ? liveEmergency.matchedCategories
      : (state.emergencyCategories ?? []);

  const reportTitleById = new Map<string, string>();
  for (const report of attachableReports) {
    reportTitleById.set(report.id, report.title);
  }

  const handleConfirmCancel = (requestId: string) => {
    setCancelFeedback(null);
    startCancelTransition(async () => {
      const result = await cancelConsultationRequestAction(requestId);
      setConfirmCancelId(null);
      if (result.message) {
        setCancelFeedback(result.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Emergency 112 Priority Banner */}
      <div
        role="alert"
        className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-[#d99b96] bg-[#fdf0ee] p-5 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <p className="text-base font-bold text-[#8a261f]">
            Acil Sağlık Durumlarında Online Görüşme Beklemeyin
          </p>
          <p className="text-base leading-relaxed text-[#6b2620]">
            Göğüs ağrısı, nefes darlığı, bayılma, felç şüphesi veya şiddetli
            kanama gibi acil belirtilerde lütfen doğrudan{" "}
            <strong>112 Acil Çağrı Merkezi&apos;ni arayın</strong>.
          </p>
        </div>
        <a
          href="tel:112"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl bg-[#a62b23] px-5 py-3 text-base font-bold text-white transition-colors hover:bg-[#8c231c]"
        >
          112&apos;yi Ara
        </a>
      </div>

      {/* Honest Integration Transparency Notice + Pre-Call Device Test Link */}
      <Alert
        variant="info"
        title="Önemli Bilgilendirme: Tele-Tıp Görüşme ve Hazırlık Altyapısı"
      >
        <div className="space-y-3">
          <p>
            Bu bölümde sesli, görüntülü veya yazılı görüşme talebi
            oluşturabilir, bildirim tercihlerinizi yönetebilir ve bekleme
            odasında kamera/mikrofonunuzu test edebilirsiniz. Ancak şu anda{" "}
            <strong>
              gerçek bir hastane veya hekim tele-tıp ağına canlı bağlantı
              henüz etkinleştirilmemiştir
            </strong>
            . Doktorunuz onaylayıp görüşmeyi başlatmadıkça otomatik görüşme
            başlamaz. Resmî randevu için{" "}
            <a
              href="tel:182"
              className="font-bold text-[#4f6148] underline underline-offset-2"
            >
              MHRS 182
            </a>{" "}
            hattını kullanabilirsiniz.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/consultations/preview"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#46613e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#385031]"
            >
              Kamera ve Mikrofon Hazırlığını Test Et
            </Link>
            <Link
              href="/notifications"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#d6cbb7] bg-[#fffdf9] px-4 py-2 text-sm font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
            >
              Görüşme Bildirim Ayarları
            </Link>
          </div>
        </div>
      </Alert>

      {!schemaReady ? (
        <Alert variant="warning" title="Veritabanı tablosu kurulumu bekliyor">
          <code>consultation_requests</code> tablosu Supabase projenizde henüz
          oluşturulmamış görünüyor. Hazırlanan migration dosyalarını
          uyguladıktan sonra taleplerinizi kaydedebilirsiniz.
        </Alert>
      ) : null}

      {emergencyCategories.length > 0 ? (
        <EmergencyAlertCard
          matchedCategories={emergencyCategories}
          sourceLabel="Online görüşme öncesi acil kontrol"
          nearbyFacilitiesHref="/facilities?category=emergency"
        />
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="Görüşme talebi kaydedildi">
          <div className="space-y-3">
            <p>{state.message}</p>
            {state.createdId && selectedMode !== "written" ? (
              <Link
                href={`/consultations/${state.createdId}/room`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#46613e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#385031]"
              >
                Bekleme Odasına ve Cihaz Kontrolüne Git
              </Link>
            ) : null}
          </div>
        </Alert>
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Talep kaydedilemedi">
          {state.message}
        </Alert>
      ) : null}

      {cancelFeedback ? (
        <Alert variant="info" title="Talep durumu">
          {cancelFeedback}
        </Alert>
      ) : null}

      {/* Three Clear Consultation Method Selector Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => setSelectedMode("video")}
          aria-pressed={selectedMode === "video"}
          className={cn(
            "flex flex-col items-start gap-2 rounded-3xl border-2 p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
            selectedMode === "video"
              ? "border-[#46613e] bg-[#edf2ea] shadow-sm"
              : "border-[#dfd5c5] bg-[#fffdf9] hover:bg-[#f7f3ea]",
          )}
        >
          <Badge variant={selectedMode === "video" ? "active" : "neutral"}>
            Yöntem 1
          </Badge>
          <h2 className="font-heading text-xl font-semibold text-[#2e2b25]">
            Görüntülü Görüşme
          </h2>
          <p className="text-sm leading-relaxed text-[#403d35]">
            Kamera ve mikrofon açık izninizle doktorunuzla yüz yüze rutin
            kontrol görüşmesi talep edin.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedMode("audio")}
          aria-pressed={selectedMode === "audio"}
          className={cn(
            "flex flex-col items-start gap-2 rounded-3xl border-2 p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
            selectedMode === "audio"
              ? "border-[#46613e] bg-[#ede5d8] shadow-sm"
              : "border-[#dfd5c5] bg-[#fffdf9] hover:bg-[#f7f3ea]",
          )}
        >
          <Badge variant={selectedMode === "audio" ? "active" : "neutral"}>
            Yöntem 2
          </Badge>
          <h2 className="font-heading text-xl font-semibold text-[#2e2b25]">
            Sesli Görüşme
          </h2>
          <p className="text-sm leading-relaxed text-[#403d35]">
            Kamera açmadan yalnızca sesli olarak rutin sorularınız ve tahlil
            takibiniz için görüşme talep edin.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedMode("written")}
          aria-pressed={selectedMode === "written"}
          className={cn(
            "flex flex-col items-start gap-2 rounded-3xl border-2 p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
            selectedMode === "written"
              ? "border-[#46613e] bg-[#f5e4de] shadow-sm"
              : "border-[#dfd5c5] bg-[#fffdf9] hover:bg-[#f7f3ea]",
          )}
        >
          <Badge variant={selectedMode === "written" ? "planned" : "neutral"}>
            Yöntem 3
          </Badge>
          <h2 className="font-heading text-xl font-semibold text-[#2e2b25]">
            Yazılı Görüşme
          </h2>
          <p className="text-sm leading-relaxed text-[#403d35]">
            Şikâyetinizi sakin biçimde yazarak ve sağlık raporunuzu ekleyerek
            yazılı değerlendirme talebi hazırlayın.
          </p>
        </button>
      </div>

      {/* Request Creation Form */}
      <Card className="space-y-5 bg-[#fffdf9]">
        <div className="space-y-1">
          <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
            {getConsultationTypeLabel(selectedMode)} Talebi Hazırla
          </h2>
          <p className="text-base text-[#5c5549]">
            Tüm alanları kendi ifadelerinizle doldurun; dilerseniz daha önce
            oluşturduğunuz bir sağlık raporunu belge olarak ekleyin.
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="consultationType" value={selectedMode} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="consult-subject"
              label="Görüşme Konusu"
              required
              error={state.fieldErrors?.subject}
            >
              <Input
                id="consult-subject"
                name="subject"
                required
                maxLength={140}
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                placeholder="Örn. Rutin tansiyon takibi veya tahlil kontrolü"
                hasError={Boolean(state.fieldErrors?.subject)}
              />
            </FormField>

            <FormField
              id="consult-time"
              label={
                selectedMode === "written"
                  ? "Geri Dönüş İçin Uygun Zaman (İsteğe bağlı)"
                  : "Tercih Ettiğiniz Gün ve Saat Aralığı"
              }
              hint="Kesin randevu saati gerçek sağlık kurumu entegrasyonuyla onaylanacaktır."
              error={state.fieldErrors?.preferredTimeWindow}
            >
              <Input
                id="consult-time"
                name="preferredTimeWindow"
                maxLength={120}
                placeholder="Örn. Hafta içi sabah 09:30 – 12:00"
              />
            </FormField>
          </div>

          <FormField
            id="consult-summary"
            label="Doktora İletmek İstediğiniz Şikâyet veya Sorular"
            required
            error={state.fieldErrors?.complaintSummary}
          >
            <Textarea
              id="consult-summary"
              name="complaintSummary"
              required
              maxLength={2000}
              value={draftSummary}
              onChange={(e) => setDraftSummary(e.target.value)}
              placeholder="Rutin şikâyetlerinizi, ne zamandır sürdüğünü ve sormak istediklerinizi yazın..."
              hasError={Boolean(state.fieldErrors?.complaintSummary)}
            />
          </FormField>

          <FormField
            id="consult-report"
            label="Kayıtlı Sağlık Raporu Ekle (İsteğe bağlı)"
            hint="Doktor görüşmesine hazırlık için oluşturduğunuz raporu ekleyebilirsiniz."
          >
            <Select id="consult-report" name="attachedReportId" defaultValue="">
              <option value="">Rapor eklemeden devam et</option>
              {attachableReports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.title}
                </option>
              ))}
            </Select>
          </FormField>

          <div className="rounded-2xl border border-[#dfd5c5] bg-[#f7f3ea] p-4">
            <label className="flex cursor-pointer items-start gap-3 text-base leading-relaxed text-[#2e2b25]">
              <input
                type="checkbox"
                name="integrationAcknowledged"
                required
                className="mt-1 h-5 w-5 shrink-0 rounded accent-[#687c60]"
              />
              <span>
                Bu talebin şu anda{" "}
                <strong>canlı bir doktor randevusu olmadığını</strong>, doktor
                kurum entegrasyonu bağlanana kadar görüşme hazırlık kaydı
                olarak saklandığını ve acil durumlarda 112&apos;yi aramam
                gerektiğini anlıyorum.
              </span>
            </label>
            {state.fieldErrors?.integrationAcknowledged ? (
              <p
                role="alert"
                className="mt-2 text-sm font-medium text-[#a62b23]"
              >
                {state.fieldErrors.integrationAcknowledged}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              isLoading={isPending}
              loadingText="Talep kaydediliyor..."
              disabled={liveEmergency.isEmergency}
            >
              Görüşme Talebini Kaydet
            </Button>
            <Link
              href="/reports/new"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
            >
              Önce Sağlık Raporu Hazırla
            </Link>
          </div>
        </form>
      </Card>

      {/* Request History */}
      <section aria-label="Görüşme taleplerim" className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
          Görüşme Taleplerim ve Bekleme Odaları ({requests.length})
        </h2>

        {requests.length === 0 ? (
          <Card className="bg-[#f7f3ea] text-base text-[#5c5549]">
            Henüz oluşturulmuş bir online görüşme talebiniz bulunmuyor.
          </Card>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => {
              const badge = getStatusLabel(req.status);
              const reportTitle = req.attached_report_id
                ? reportTitleById.get(req.attached_report_id)
                : null;
              const isRealtime = req.consultation_type !== "written";

              return (
                <Card key={req.id} className="space-y-3 bg-[#fffdf9]">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="active">
                          {getConsultationTypeLabel(req.consultation_type)}
                        </Badge>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                        {req.subject}
                      </h3>
                    </div>
                    <span className="text-sm text-[#645e53]">
                      {formatDateTimeTr(req.created_at)}
                    </span>
                  </div>

                  <p className="text-base leading-relaxed text-[#403d35]">
                    {req.complaint_summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-[#5c5549]">
                    {req.assigned_doctor_name ? (
                      <span>
                        <strong>Doktor:</strong> {req.assigned_doctor_name}
                      </span>
                    ) : null}
                    {req.preferred_time_window ? (
                      <span>
                        <strong>Tercih edilen zaman:</strong>{" "}
                        {req.preferred_time_window}
                      </span>
                    ) : null}
                    {reportTitle && req.attached_report_id ? (
                      <Link
                        href={`/reports/${req.attached_report_id}`}
                        className="font-semibold text-[#4f6148] underline underline-offset-2"
                      >
                        Ekli Rapor: {reportTitle}
                      </Link>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5dccb] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {isRealtime &&
                      req.status !== "cancelled" &&
                      req.status !== "completed" ? (
                        <Link
                          href={`/consultations/${req.id}/room`}
                          className={cn(
                            "inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                            req.status === "live"
                              ? "bg-[#46613e] text-white hover:bg-[#385031]"
                              : "border border-[#b7c7ae] bg-[#edf2ea] text-[#2e2b25] hover:bg-[#e0eadb]",
                          )}
                        >
                          {req.status === "live"
                            ? "Görüşmeye Katıl"
                            : "Bekleme Odası & Cihaz Hazırlığı"}
                        </Link>
                      ) : null}
                    </div>

                    {req.status !== "cancelled" && req.status !== "completed" ? (
                      confirmCancelId === req.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#8a261f]">
                            Talebi iptal etmek istediğinize emin misiniz?
                          </span>
                          <Button
                            type="button"
                            variant="danger"
                            disabled={isCancelling}
                            onClick={() => handleConfirmCancel(req.id)}
                          >
                            Evet, İptal Et
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setConfirmCancelId(null)}
                          >
                            Vazgeç
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setConfirmCancelId(req.id)}
                          className="text-[#9c2b23] hover:bg-[#fdf0ee]"
                        >
                          Talebi İptal Et
                        </Button>
                      )
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
