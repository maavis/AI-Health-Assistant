"use client";

import { useActionState, useState, useTransition } from "react";
import {
  CircularProgressGauge,
  MonthlyAdherenceGrid,
  WeeklyAdherenceBarChart,
} from "@/components/health/HealthCharts";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { MedicationGlyph } from "@/components/ui/BotanicalIllustrations";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import {
  saveMedicationRemindersAction,
  type MeasurementActionResult,
} from "@/lib/health/measurementsActions";
import {
  createMedicationAction,
  deleteMedicationAction,
  setMedicationActiveAction,
  toggleMedicationLogAction,
  type MedicationActionResult,
} from "@/lib/medications/actions";
import type { MedicationAdherenceStats } from "@/lib/medications/service";
import type {
  MedicationIconType,
  MedicationLogRow,
  MedicationReminderRow,
  MedicationRow,
  MedicationTimeSlot,
} from "@/types/database";

interface MedicationsHubProps {
  readonly todayIso: string;
  readonly schemaReady: boolean;
  readonly activeMedications: readonly MedicationRow[];
  readonly pastMedications: readonly MedicationRow[];
  readonly todayLogs: readonly MedicationLogRow[];
  readonly recentLogs: readonly MedicationLogRow[];
  readonly adherence: MedicationAdherenceStats;
  readonly reminderSettings: MedicationReminderRow | null;
}

const SLOT_META: readonly {
  readonly id: MedicationTimeSlot;
  readonly label: string;
  readonly timeHint: string;
  readonly surfaceClass: string;
}[] = [
  {
    id: "morning",
    label: "Sabah",
    timeHint: "06:00 – 11:00",
    surfaceClass: "border-[#e6d7be] bg-[#fdf8ee]",
  },
  {
    id: "noon",
    label: "Öğle",
    timeHint: "11:00 – 16:00",
    surfaceClass: "border-[#cfe0c6] bg-[#eef3e8]",
  },
  {
    id: "evening",
    label: "Akşam",
    timeHint: "16:00 – 21:00",
    surfaceClass: "border-[#ebd2ca] bg-[#f9ece8]",
  },
  {
    id: "night",
    label: "Gece",
    timeHint: "21:00 – 00:00",
    surfaceClass: "border-[#d8d3e3] bg-[#f4f2f8]",
  },
];

const ICON_OPTIONS: readonly {
  readonly value: MedicationIconType;
  readonly label: string;
  readonly symbol: string;
}[] = [
  { value: "tablet", label: "Tablet / Hap", symbol: "Tablet" },
  { value: "capsule", label: "Kapsül", symbol: "Kapsül" },
  { value: "syrup", label: "Şurup / Çözelti", symbol: "Şurup" },
  { value: "drops", label: "Damla", symbol: "Damla" },
  { value: "inhaler", label: "İnhaler / Sprey", symbol: "Sprey" },
  { value: "injection", label: "Enjeksiyon / İnsülin", symbol: "İğne" },
  { value: "ointment", label: "Krem / Merhem", symbol: "Krem" },
  { value: "other", label: "Diğer", symbol: "İlaç" },
];

const INITIAL_ACTION_STATE: MedicationActionResult = { status: "idle" };
const INITIAL_REMINDER_STATE: MeasurementActionResult = { status: "idle" };

function getIconLabel(iconType: MedicationIconType): string {
  return (
    ICON_OPTIONS.find((item) => item.value === iconType)?.label ?? "İlaç"
  );
}

function formatDateTr(isoDate: string | null): string {
  if (!isoDate) {
    return "Belirtilmedi";
  }
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${isoDate}T00:00:00`));
  } catch {
    return isoDate;
  }
}

function getSlotLabel(slot: MedicationTimeSlot): string {
  return SLOT_META.find((item) => item.id === slot)?.label ?? slot;
}

export function MedicationsHub({
  todayIso,
  schemaReady,
  activeMedications,
  pastMedications,
  todayLogs,
  recentLogs,
  adherence,
  reminderSettings,
}: MedicationsHubProps) {
  const [activeTab, setActiveTab] = useState<
    "schedule" | "stats" | "list" | "prescriptions" | "reminders" | "instructions"
  >("schedule");
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notificationNote, setNotificationNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly variant: "success" | "error";
    readonly message: string;
  } | null>(null);
  const [isPendingTransition, startTransition] = useTransition();

  const [createState, createFormAction, isCreating] = useActionState(
    createMedicationAction,
    INITIAL_ACTION_STATE,
  );
  const [reminderState, reminderFormAction, isSavingReminders] = useActionState(
    saveMedicationRemindersAction,
    INITIAL_REMINDER_STATE,
  );

  const handleRequestBrowserNotification = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationNote(
        "Bu tarayıcı masaüstü bildirimlerini desteklemiyor; ekran içi görsel hatırlatmalar çalışmaya devam eder.",
      );
      return;
    }
    try {
      const permission = await window.Notification.requestPermission();
      setNotificationNote(
        permission === "granted"
          ? "Tarayıcı bildirim izni verildi. Hatırlatma ayarlarınızı kaydedebilirsiniz."
          : "Bildirim izni verilmedi. Ekran içi büyük hatırlatma kartları aktif kalacaktır.",
      );
    } catch {
      setNotificationNote("Bildirim izni şu anda alınamadı.");
    }
  };

  // Build quick lookup for today's logs: `${medicationId}:${slot}` -> status
  const todayStatusMap = new Map<string, "taken" | "skipped">();
  for (const log of todayLogs) {
    todayStatusMap.set(`${log.medication_id}:${log.time_slot}`, log.status);
  }

  // Build medication name lookup for recent logs
  const medNameById = new Map<string, string>();
  for (const med of [...activeMedications, ...pastMedications]) {
    medNameById.set(med.id, med.name);
  }

  // Daily progress calculation
  const totalScheduledToday = activeMedications.reduce(
    (sum, med) => sum + med.schedule_slots.length,
    0,
  );
  const totalTakenToday = activeMedications.reduce((sum, med) => {
    const takenCount = med.schedule_slots.filter(
      (slot) => todayStatusMap.get(`${med.id}:${slot}`) === "taken",
    ).length;
    return sum + takenCount;
  }, 0);

  const handleToggleTaken = (
    medicationId: string,
    slot: MedicationTimeSlot,
    nextStatus: "taken" | "skipped",
  ) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleMedicationLogAction({
        medicationId,
        logDate: todayIso,
        timeSlot: slot,
        status: nextStatus,
      });
      if (result.status === "error" && result.message) {
        setFeedback({ variant: "error", message: result.message });
      } else {
        setFeedback({
          variant: "success",
          message:
            nextStatus === "taken"
              ? "İlaç alındı olarak işaretlendi."
              : "İlaç alınmadı olarak güncellendi.",
        });
      }
    });
  };

  const handleMoveToHistory = (medicationId: string, makeActive: boolean) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await setMedicationActiveAction(medicationId, makeActive);
      if (result.message) {
        setFeedback({
          variant: result.status === "success" ? "success" : "error",
          message: result.message,
        });
      }
    });
  };

  const handleConfirmDelete = (medicationId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteMedicationAction(medicationId);
      setConfirmDeleteId(null);
      if (result.message) {
        setFeedback({
          variant: result.status === "success" ? "success" : "error",
          message: result.message,
        });
      }
    });
  };

  // Group past & active medications that have prescription metadata
  const prescriptionRecords = [...activeMedications, ...pastMedications].filter(
    (med) =>
      med.prescribing_doctor.trim().length > 0 ||
      med.prescription_date !== null ||
      !med.is_active,
  );

  return (
    <div className="space-y-6">
      <Alert variant="warning" title="Önemli İlaç Güvenliği Bilgilendirmesi">
        İlaç dozları, kullanım sıklığı ve tedavi talimatları yapay zekâ
        tarafından <strong>asla oluşturulmaz veya değiştirilmez</strong>. Bu
        ekrana yalnızca hekiminizin yazdığı reçete ve talimatları kaydedin; doz
        değişikliği için mutlaka doktorunuza veya eczacınıza danışın.
      </Alert>

      {!schemaReady ? (
        <Alert variant="info" title="Veritabanı tablosu kurulumu bekliyor">
          İlaç takibi tabloları (<code>medications</code>,{" "}
          <code>medication_logs</code>) Supabase projenizde henüz
          oluşturulmamış görünüyor. Hazırlanan{" "}
          <code>202612280001_medications_and_consultations.sql</code> migration
          dosyasını Supabase SQL Editor üzerinden çalıştırdıktan sonra
          ilaçlarınızı kaydedip günlük takip yapabilirsiniz.
        </Alert>
      ) : null}

      {feedback ? (
        <Alert
          variant={feedback.variant}
          title={feedback.variant === "success" ? "Güncellendi" : "İşlem tamamlanamadı"}
        >
          {feedback.message}
        </Alert>
      ) : null}

      {createState.status === "success" && createState.message ? (
        <Alert variant="success" title="İlaç eklendi">
          {createState.message}
        </Alert>
      ) : null}

      {createState.status === "error" && createState.message ? (
        <Alert variant="error" title="İlaç eklenemedi">
          {createState.message}
        </Alert>
      ) : null}

      {/* Summary & Primary Action Bar */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-[#cfe0c6] bg-[#eef3e8]">
          <p className="text-sm font-semibold text-[#315847]">
            Bugünkü İlaç Takibi
          </p>
          <p className="font-heading mt-1 text-3xl font-bold text-[#223f33]">
            {totalTakenToday} / {totalScheduledToday}
          </p>
          <p className="mt-1 text-sm text-[#4a6256]">
            {totalScheduledToday === 0
              ? "Henüz bugüne planlanmış ilaç yok"
              : totalTakenToday === totalScheduledToday
                ? "Bugünkü tüm ilaçlarınız alındı"
                : "Alındı olarak işaretlenen öğünler"}
          </p>
        </Card>

        <Card className="border-[#e5d9c7] bg-[#f7f2e8]">
          <p className="text-sm font-semibold text-[#5b4d3e]">
            Aktif İlaç Sayısı
          </p>
          <p className="font-heading mt-1 text-3xl font-bold text-[#2d2a24]">
            {activeMedications.length}
          </p>
          <p className="mt-1 text-sm text-[#5c5249]">
            Geçmiş / tamamlanan kayıt: {pastMedications.length}
          </p>
        </Card>

        <Card className="flex flex-col justify-between border-[#e9d2ca] bg-[#faf0ec]">
          <div>
            <p className="text-sm font-semibold text-[#7a3f34]">
              Yeni İlaç veya Reçete Ekle
            </p>
            <p className="mt-1 text-sm text-[#66463f]">
              Doktorunuzun verdiği ilacı saatleriyle birlikte kaydedin.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setIsAddFormOpen((prev) => !prev)}
            className="mt-4 w-full"
          >
            {isAddFormOpen ? "Ekleme Formunu Kapat" : "+ Yeni İlaç Ekle"}
          </Button>
        </Card>
      </div>

      {/* Add Medication Form */}
      {isAddFormOpen ? (
        <Card className="border-2 border-[#bfd7ca] bg-[#fffdf9]">
          <div className="mb-5 space-y-1">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              Doktor Reçeteli İlaç Ekle
            </h2>
            <p className="text-base text-[#5c5249]">
              Lütfen kutu üzerindeki veya doktorunuzun belirttiği bilgileri
              eksiksiz girin.
            </p>
          </div>

          <form action={createFormAction} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="med-name"
                label="İlaç Adı"
                required
                error={createState.fieldErrors?.name}
              >
                <Input
                  id="med-name"
                  name="name"
                  required
                  maxLength={120}
                  placeholder="Örn. Tansiyon veya Vitamin İlacı"
                  hasError={Boolean(createState.fieldErrors?.name)}
                />
              </FormField>

              <FormField
                id="med-icon"
                label="İlaç Türü / Simgesi"
                error={createState.fieldErrors?.iconType}
              >
                <Select id="med-icon" name="iconType" defaultValue="tablet">
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="med-dosage"
                label="Doktorun Belirlediği Doz"
                required
                hint="Örn. 1 tablet (500 mg) veya 1 ölçek"
                error={createState.fieldErrors?.dosage}
              >
                <Input
                  id="med-dosage"
                  name="dosage"
                  required
                  maxLength={120}
                  placeholder="Örn. 1 tablet"
                  hasError={Boolean(createState.fieldErrors?.dosage)}
                />
              </FormField>

              <FormField
                id="med-purpose"
                label="Kullanım Amacı"
                hint="Örn. Kan basıncı kontrolü, mide koruyucu"
                error={createState.fieldErrors?.purpose}
              >
                <Input
                  id="med-purpose"
                  name="purpose"
                  maxLength={240}
                  placeholder="Doktorunuzun belirttiği amaç"
                />
              </FormField>
            </div>

            <fieldset className="space-y-3 rounded-2xl border border-[#e4dbcd] bg-[#faf7f2] p-4">
              <legend className="px-1 text-base font-semibold text-[#2d2a24]">
                İlaç Saatlerim (En az bir dönem seçin) *
              </legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SLOT_META.map((slot) => (
                  <label
                    key={slot.id}
                    className="flex min-h-[54px] cursor-pointer items-center gap-3 rounded-xl border border-[#dfd5c5] bg-white px-3.5 py-2.5 text-base font-medium text-[#2d2a24] hover:bg-[#eef3e8]"
                  >
                    <input
                      type="checkbox"
                      name="scheduleSlots"
                      value={slot.id}
                      className="h-5 w-5 rounded border-[#9b8f80] accent-[#46613e]"
                    />
                    <div>
                      <span className="block font-semibold">{slot.label}</span>
                      <span className="block text-xs text-[#6b6056]">
                        {slot.timeHint}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
              {createState.fieldErrors?.scheduleSlots ? (
                <p role="alert" className="text-sm font-medium text-[#a62b23]">
                  {createState.fieldErrors.scheduleSlots}
                </p>
              ) : null}
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                id="med-times"
                label="Hatırlatma Saatleri"
                hint="Virgülle ayırın (Örn. 08:30, 20:30)"
                error={createState.fieldErrors?.scheduleTimes}
              >
                <Input
                  id="med-times"
                  name="scheduleTimes"
                  placeholder="08:30, 20:30"
                />
              </FormField>

              <FormField
                id="med-start"
                label="Başlama Tarihi"
                error={createState.fieldErrors?.startDate}
              >
                <Input id="med-start" name="startDate" type="date" />
              </FormField>

              <FormField
                id="med-end"
                label="Bitiş Tarihi (Varsa)"
                error={createState.fieldErrors?.endDate}
              >
                <Input id="med-end" name="endDate" type="date" />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="med-doctor"
                label="Reçeteyi Yazan Doktor / Klinik (İsteğe bağlı)"
                error={createState.fieldErrors?.prescribingDoctor}
              >
                <Input
                  id="med-doctor"
                  name="prescribingDoctor"
                  maxLength={120}
                  placeholder="Örn. Aile Hekimliği Polikliniği"
                />
              </FormField>

              <FormField
                id="med-rx-date"
                label="Reçete Tarihi (İsteğe bağlı)"
                error={createState.fieldErrors?.prescriptionDate}
              >
                <Input id="med-rx-date" name="prescriptionDate" type="date" />
              </FormField>
            </div>

            <FormField
              id="med-instructions"
              label="Kullanım Şekli ve Doktor Talimatları"
              hint="Örn. Sabah kahvaltıdan 30 dakika önce bir bardak su ile"
              error={createState.fieldErrors?.usageInstructions}
            >
              <Textarea
                id="med-instructions"
                name="usageInstructions"
                maxLength={1000}
                placeholder="Doktorunuzun veya eczacınızın belirttiği kullanım şeklini yazın..."
              />
            </FormField>

            <div className="rounded-2xl border border-[#cfe0c6] bg-[#eef3e8] p-4">
              <label className="flex cursor-pointer items-start gap-3 text-base leading-relaxed text-[#244437]">
                <input
                  type="checkbox"
                  name="doctorConfirmed"
                  required
                  className="mt-1 h-5 w-5 shrink-0 rounded accent-[#46613e]"
                />
                <span>
                  Girdiğim ilaç dozu ve kullanım talimatlarının{" "}
                  <strong>doktorum veya reçetem tarafından belirlendiğini</strong>{" "}
                  ve bu alanın yalnızca kişisel takip amaçlı olduğunu
                  onaylıyorum.
                </span>
              </label>
              {createState.fieldErrors?.doctorConfirmed ? (
                <p
                  role="alert"
                  className="mt-2 text-sm font-medium text-[#a62b23]"
                >
                  {createState.fieldErrors.doctorConfirmed}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                isLoading={isCreating}
                loadingText="Kaydediliyor..."
              >
                İlacı Kaydet
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsAddFormOpen(false)}
              >
                Vazgeç
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="İlaç yönetim bölümleri"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            { id: "schedule", label: "İlaç Saatlerim" },
            { id: "stats", label: `İlerleme (%${adherence.dailyPercent})` },
            { id: "list", label: `İlaçlarım (${activeMedications.length})` },
            {
              id: "prescriptions",
              label: `Geçmiş Reçetelerim (${prescriptionRecords.length})`,
            },
            { id: "reminders", label: "Hatırlatma Ayarları" },
            { id: "instructions", label: "Kullanım Bilgileri" },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex min-h-[48px] items-center rounded-2xl border px-4 py-2.5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
                selected
                  ? "border-[#687c60] bg-[#46613e] text-white shadow-xs"
                  : "border-[#dcd2c0] bg-[#fffdf9] text-[#403d35] hover:bg-[#ede5d8]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB: HAFTALIK & AYLIK İLERLEME */}
      {activeTab === "stats" ? (
        <section aria-label="Günlük, haftalık ve aylık ilaç kullanım çizelgesi" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="flex flex-col items-center justify-center space-y-3 border-[#c9d6c2] bg-[#edf2ea] lg:col-span-4">
            <Badge variant="active">Günlük Başarı</Badge>
            <CircularProgressGauge
              percent={adherence.dailyPercent}
              valueLabel={`${adherence.dailyTaken}/${adherence.dailyScheduled}`}
              subtitle="Bugün alınan öğünler"
              ariaLabel={`Bugünkü ilaç kullanımı yüzde ${adherence.dailyPercent}`}
            />
          </Card>

          <Card className="space-y-3 border-[#dcd2c0] bg-[#fffdf9] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Haftalık İlaç Kullanım Çizelgesi
              </h2>
              <Badge variant="active">
                7 Günlük Ortalama: %{adherence.weeklyPercent}
              </Badge>
            </div>
            <WeeklyAdherenceBarChart points={adherence.weeklyPoints} />
          </Card>

          <Card className="space-y-4 border-[#dcd2c0] bg-[#ede5d8] lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                  Aylık İlaç Takip Çizelgesi (Son 30 Gün)
                </h2>
                <p className="text-sm text-[#645e53]">
                  Her kutu son 30 gündeki ilgili ayın gününü ve o günkü tamamlama
                  oranını gösterir.
                </p>
              </div>
              <Badge variant="neutral">
                30 Günlük Ortalama: %{adherence.monthlyPercent}
              </Badge>
            </div>
            <MonthlyAdherenceGrid points={adherence.monthlyPoints} />
          </Card>
        </section>
      ) : null}

      {/* TAB: HATIRLATMA VE ERİŞİLEBİLİR BİLDİRİM AYARLARI */}
      {activeTab === "reminders" ? (
        <Card className="space-y-5 bg-[#fffdf9]">
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
              İlaç Hatırlatma ve Erişilebilir Bildirim Ayarları
            </h2>
            <p className="text-base text-[#645e53]">
              Sabah, öğle, akşam ve gece dönemleriniz için tercih ettiğiniz
              hatırlatma saatlerini belirleyin.
            </p>
          </div>

          {reminderState.status === "success" && reminderState.message ? (
            <Alert variant="success" title="Ayarlar kaydedildi">
              {reminderState.message}
            </Alert>
          ) : null}

          {reminderState.status === "error" && reminderState.message ? (
            <Alert variant="error" title="Ayarlar kaydedilemedi">
              {reminderState.message}
            </Alert>
          ) : null}

          {notificationNote ? (
            <Alert variant="info" title="Tarayıcı Bildirim Durumu">
              {notificationNote}
            </Alert>
          ) : null}

          <form action={reminderFormAction} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField id="rem-morning" label="Sabah Hatırlatma Saati">
                <Input
                  id="rem-morning"
                  name="morningTime"
                  type="time"
                  defaultValue={reminderSettings?.morning_time ?? "08:30"}
                />
              </FormField>
              <FormField id="rem-noon" label="Öğle Hatırlatma Saati">
                <Input
                  id="rem-noon"
                  name="noonTime"
                  type="time"
                  defaultValue={reminderSettings?.noon_time ?? "13:00"}
                />
              </FormField>
              <FormField id="rem-evening" label="Akşam Hatırlatma Saati">
                <Input
                  id="rem-evening"
                  name="eveningTime"
                  type="time"
                  defaultValue={reminderSettings?.evening_time ?? "19:30"}
                />
              </FormField>
              <FormField id="rem-night" label="Gece Hatırlatma Saati">
                <Input
                  id="rem-night"
                  name="nightTime"
                  type="time"
                  defaultValue={reminderSettings?.night_time ?? "22:30"}
                />
              </FormField>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#dcd2c0] bg-[#f7f3ea] p-4">
              <label className="flex cursor-pointer items-center gap-3 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="browserNotificationsEnabled"
                  defaultChecked={
                    reminderSettings?.browser_notifications_enabled ?? false
                  }
                  className="h-5 w-5 rounded accent-[#687c60]"
                />
                <span>Tarayıcı hatırlatma bildirimlerini etkinleştir</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="soundEnabled"
                  defaultChecked={reminderSettings?.sound_enabled ?? true}
                  className="h-5 w-5 rounded accent-[#687c60]"
                />
                <span>Hatırlatma sırasında sesli uyarı tercih et</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-base text-[#2e2b25]">
                <input
                  type="checkbox"
                  name="highContrastAlerts"
                  defaultChecked={
                    reminderSettings?.high_contrast_alerts ?? true
                  }
                  className="h-5 w-5 rounded accent-[#687c60]"
                />
                <span>Yüksek kontrastlı büyük hatırlatma kartları göster</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                isLoading={isSavingReminders}
                loadingText="Kaydediliyor..."
              >
                Hatırlatma Ayarlarını Kaydet
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleRequestBrowserNotification}
              >
                Tarayıcı Bildirim İznini Kontrol Et
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* TAB 1: İLAÇ SAATLERİM */}
      {activeTab === "schedule" ? (
        <section aria-label="Günlük ilaç saatleri" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
                Günlük İlaç Takip Çizelgesi
              </h2>
              <p className="text-base text-[#5c5249]">
                Tarih: {formatDateTr(todayIso)} — İlacınızı aldığınızda büyük
                yeşil düğmeye dokunun.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {SLOT_META.map((slot) => {
              const slotMeds = activeMedications.filter((med) =>
                med.schedule_slots.includes(slot.id),
              );

              return (
                <Card key={slot.id} className={cn("space-y-4", slot.surfaceClass)}>
                  <div className="flex items-center justify-between gap-2 border-b border-[#e4dbcd]/80 pb-3">
                    <div>
                      <h3 className="font-heading text-xl font-semibold text-[#2d2a24]">
                        {slot.label}
                      </h3>
                      <p className="text-sm text-[#5c5249]">{slot.timeHint}</p>
                    </div>
                    <Badge variant="neutral">{slotMeds.length} ilaç</Badge>
                  </div>

                  {slotMeds.length === 0 ? (
                    <p className="py-3 text-base text-[#6b6056]">
                      Bu dönem için planlanmış ilaç bulunmuyor.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {slotMeds.map((med) => {
                        const status = todayStatusMap.get(
                          `${med.id}:${slot.id}`,
                        );
                        const isTaken = status === "taken";

                        return (
                          <li
                            key={`${med.id}-${slot.id}`}
                            className="flex flex-col gap-3 rounded-2xl border border-[#e4dbcd] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-lg font-bold text-[#2d2a24]">
                                  {med.name}
                                </span>
                                <Badge variant={isTaken ? "active" : "neutral"}>
                                  {isTaken ? "Alındı" : "Bekliyor"}
                                </Badge>
                              </div>
                              <p className="text-base text-[#464137]">
                                Doz: <strong>{med.dosage}</strong>
                                {med.schedule_times.length > 0
                                  ? ` · Saat: ${med.schedule_times.join(", ")}`
                                  : ""}
                              </p>
                              {med.usage_instructions ? (
                                <p className="text-sm text-[#6b6056]">
                                  {med.usage_instructions}
                                </p>
                              ) : null}
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-2">
                              <Button
                                type="button"
                                variant={isTaken ? "secondary" : "primary"}
                                disabled={isPendingTransition}
                                onClick={() =>
                                  handleToggleTaken(
                                    med.id,
                                    slot.id,
                                    isTaken ? "skipped" : "taken",
                                  )
                                }
                              >
                                {isTaken ? "Alınmadı Yap" : "✓ Alındı İşaretle"}
                              </Button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* TAB 2: İLAÇLARIM */}
      {activeTab === "list" ? (
        <section aria-label="Aktif ilaç listesi" className="space-y-4">
          <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
            Düzenli Kullandığım İlaçlar
          </h2>

          {activeMedications.length === 0 ? (
            <Card className="space-y-4 bg-[#faf7f2] text-center">
              <p className="text-lg font-semibold text-[#2d2a24]">
                Henüz kayıtlı ilacınız bulunmuyor
              </p>
              <p className="mx-auto max-w-xl text-base text-[#5c5249]">
                Doktorunuzun reçete ettiği ilaçları ekleyerek sabah, öğle,
                akşam ve gece saatlerinizi kolayca takip edebilirsiniz.
              </p>
              <div className="pt-1">
                <Button type="button" onClick={() => setIsAddFormOpen(true)}>
                  + İlk İlacımı Ekle
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeMedications.map((med) => (
                <Card key={med.id} className="flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <MedicationGlyph iconType={med.icon_type} />
                        <div>
                          <Badge variant="active">
                            {getIconLabel(med.icon_type)}
                          </Badge>
                          <h3 className="font-heading mt-1.5 text-xl font-semibold text-[#2e2b25]">
                            {med.name}
                          </h3>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {med.schedule_slots.map((slot) => (
                          <Badge key={slot} variant="neutral">
                            {getSlotLabel(slot)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <dl className="space-y-1.5 text-base text-[#464137]">
                      <div>
                        <dt className="inline font-semibold text-[#2d2a24]">
                          Doktor Dozu:{" "}
                        </dt>
                        <dd className="inline">{med.dosage}</dd>
                      </div>
                      {med.purpose ? (
                        <div>
                          <dt className="inline font-semibold text-[#2d2a24]">
                            Kullanım Amacı:{" "}
                          </dt>
                          <dd className="inline">{med.purpose}</dd>
                        </div>
                      ) : null}
                      {med.schedule_times.length > 0 ? (
                        <div>
                          <dt className="inline font-semibold text-[#2d2a24]">
                            Saatler:{" "}
                          </dt>
                          <dd className="inline">
                            {med.schedule_times.join(", ")}
                          </dd>
                        </div>
                      ) : null}
                      <div>
                        <dt className="inline font-semibold text-[#2d2a24]">
                          Başlama / Bitiş:{" "}
                        </dt>
                        <dd className="inline">
                          {formatDateTr(med.start_date)} –{" "}
                          {med.end_date ? formatDateTr(med.end_date) : "Devam ediyor"}
                        </dd>
                      </div>
                      {med.usage_instructions ? (
                        <div className="rounded-xl bg-[#f7f2e8] p-3 text-sm text-[#464137]">
                          <strong className="text-[#2d2a24]">
                            Kullanım Şekli:{" "}
                          </strong>
                          {med.usage_instructions}
                        </div>
                      ) : null}
                    </dl>
                  </div>

                  <div className="space-y-3 border-t border-[#efe7da] pt-4">
                    {confirmDeleteId === med.id ? (
                      <div
                        role="alert"
                        className="space-y-3 rounded-2xl border border-[#e3b5b0] bg-[#fdf0ee] p-4"
                      >
                        <p className="text-sm font-semibold text-[#8a261f]">
                          &ldquo;{med.name}&rdquo; ilacını kalıcı olarak silmek
                          istediğinizden emin misiniz?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="danger"
                            disabled={isPendingTransition}
                            onClick={() => handleConfirmDelete(med.id)}
                          >
                            Evet, Kalıcı Sil
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            İptal
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isPendingTransition}
                          onClick={() => handleMoveToHistory(med.id, false)}
                        >
                          Geçmiş Reçetelere Taşı
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={isPendingTransition}
                          onClick={() => setConfirmDeleteId(med.id)}
                          className="text-[#9c2b23] hover:bg-[#fdf0ee]"
                        >
                          Sil
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* TAB 3: GEÇMİŞ REÇETELERİM */}
      {activeTab === "prescriptions" ? (
        <section aria-label="Geçmiş reçeteler ve kullanım kayıtları" className="space-y-6">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              Geçmiş Reçetelerim ve İlaç Kayıtlarım
            </h2>
            <p className="text-base text-[#5c5249]">
              Yalnızca sizin kaydettiğiniz reçete tarihleri, doktor bilgileri ve
              geçmiş ilaç kullanım kayıtları listelenir; otomatik veya tahmini
              reçete kaydı oluşturulmaz.
            </p>
          </div>

          {prescriptionRecords.length === 0 ? (
            <Card className="bg-[#faf7f2] text-base text-[#5c5249]">
              Henüz reçete tarihi veya tamamlanmış ilaç kaydınız bulunmuyor.
              İlaç eklerken reçete tarihi ve doktor bilgisini girerek veya
              tamamlanan ilaçlarınızı arşivleyerek burada saklayabilirsiniz.
            </Card>
          ) : (
            <div className="space-y-3">
              {prescriptionRecords.map((med) => (
                <Card
                  key={med.id}
                  className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#2d2a24]">
                        {med.name}
                      </h3>
                      <Badge variant={med.is_active ? "active" : "neutral"}>
                        {med.is_active ? "Aktif Reçete" : "Tamamlandı / Geçmiş"}
                      </Badge>
                    </div>
                    <p className="text-base text-[#464137]">
                      Doz: <strong>{med.dosage}</strong>
                      {med.prescribing_doctor
                        ? ` · Doktor: ${med.prescribing_doctor}`
                        : ""}
                    </p>
                    <p className="text-sm text-[#6b6056]">
                      Reçete Tarihi: {formatDateTr(med.prescription_date)} ·
                      Kullanım: {formatDateTr(med.start_date)} –{" "}
                      {med.end_date ? formatDateTr(med.end_date) : "Devam ediyor"}
                    </p>
                  </div>

                  {!med.is_active ? (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isPendingTransition}
                      onClick={() => handleMoveToHistory(med.id, true)}
                    >
                      Tekrar Aktif Yap
                    </Button>
                  ) : null}
                </Card>
              ))}
            </div>
          )}

          <Card className="space-y-3">
            <h3 className="font-heading text-xl font-semibold text-[#2d2a24]">
              Son İlaç Kullanım Kayıtları
            </h3>
            {recentLogs.length === 0 ? (
              <p className="text-base text-[#5c5249]">
                Henüz günlük alındı/alınmadı kaydı bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-[#efe7da]">
                {recentLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-base"
                  >
                    <div>
                      <span className="font-semibold text-[#2d2a24]">
                        {medNameById.get(log.medication_id) ?? "Kayıtlı İlaç"}
                      </span>{" "}
                      <span className="text-[#5c5249]">
                        · {formatDateTr(log.log_date)} ({getSlotLabel(log.time_slot)})
                      </span>
                    </div>
                    <Badge
                      variant={log.status === "taken" ? "active" : "planned"}
                    >
                      {log.status === "taken" ? "Alındı" : "Alınmadı"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      ) : null}

      {/* TAB 4: İLAÇ KULLANIM BİLGİLERİ */}
      {activeTab === "instructions" ? (
        <section aria-label="İlaç kullanım talimatları" className="space-y-4">
          <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
            Doktorun Belirttiği Kullanım Bilgileri
          </h2>

          {activeMedications.length === 0 ? (
            <Card className="bg-[#faf7f2] text-base text-[#5c5249]">
              Kayıtlı ilaçlarınız burada doktorunuzun belirttiği kullanım
              talimatlarıyla birlikte sade bir özet olarak gösterilir.
            </Card>
          ) : (
            <div className="space-y-4">
              {activeMedications.map((med) => (
                <Card key={med.id} className="space-y-2 bg-[#fffdf9]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-xl font-semibold text-[#2d2a24]">
                      {med.name}
                    </h3>
                    <Badge variant="active">{med.dosage}</Badge>
                  </div>
                  <p className="text-base leading-relaxed text-[#3f3730]">
                    {med.usage_instructions ||
                      "Bu ilaç için ek kullanım talimatı girilmemiş. Lütfen reçetenizdeki doktor talimatına uyun."}
                  </p>
                  {med.purpose ? (
                    <p className="text-sm text-[#5c5249]">
                      <strong>Kullanım amacı:</strong> {med.purpose}
                    </p>
                  ) : null}
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
