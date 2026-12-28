"use client";

import { useActionState, useState, useTransition } from "react";
import {
  BloodPressureLineChart,
  CircularProgressGauge,
  SingleMetricTrendChart,
  WeeklyAdherenceBarChart,
} from "@/components/health/HealthCharts";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import {
  createHealthMeasurementAction,
  deleteHealthMeasurementAction,
  type MeasurementActionResult,
} from "@/lib/health/measurementsActions";
import {
  buildMetricSummary,
  calculateTodayWaterTotalMl,
  filterMeasurementsByDays,
} from "@/lib/health/measurementsAnalytics";
import type { MedicationAdherenceStats } from "@/lib/medications/service";
import { HEALTH_METRIC_DEFINITIONS } from "@/lib/validations/measurement";
import {
  HEALTH_METRIC_TYPES,
  type HealthMeasurementRow,
  type HealthMetricType,
} from "@/types/database";

interface HealthStatusHubProps {
  readonly schemaReady: boolean;
  readonly todayIso: string;
  readonly measurements: readonly HealthMeasurementRow[];
  readonly medicationAdherence: MedicationAdherenceStats;
}

const INITIAL_ACTION_STATE: MeasurementActionResult = { status: "idle" };

const WATER_DAILY_GOAL_ML = 2000;

function formatDateTimeTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatMeasurementValue(row: HealthMeasurementRow): string {
  if (row.metric_type === "blood_pressure" && row.value_secondary !== null) {
    return `${Math.round(row.value_primary)} / ${Math.round(row.value_secondary)} ${row.unit}`;
  }
  return `${row.value_primary} ${row.unit}`;
}

export function HealthStatusHub({
  schemaReady,
  todayIso,
  measurements,
  medicationAdherence,
}: HealthStatusHubProps) {
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [selectedMetric, setSelectedMetric] =
    useState<HealthMetricType>("blood_pressure");
  const [formMetric, setFormMetric] =
    useState<HealthMetricType>("blood_pressure");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteFeedback, setDeleteFeedback] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const [createState, createFormAction, isCreating] = useActionState(
    createHealthMeasurementAction,
    INITIAL_ACTION_STATE,
  );

  const formDef = HEALTH_METRIC_DEFINITIONS[formMetric];

  const bpSeries = filterMeasurementsByDays(
    measurements,
    "blood_pressure",
    rangeDays,
  );
  const weightSeries = filterMeasurementsByDays(
    measurements,
    "weight",
    rangeDays,
  );
  const selectedSeries = filterMeasurementsByDays(
    measurements,
    selectedMetric,
    rangeDays,
  );

  const todayWaterMl = calculateTodayWaterTotalMl(measurements, todayIso);
  const waterPercent = Math.min(
    100,
    Math.round((todayWaterMl / WATER_DAILY_GOAL_ML) * 100),
  );

  const summaries = HEALTH_METRIC_TYPES.map((type) =>
    buildMetricSummary(measurements, type),
  );

  const latestWeight = summaries.find((s) => s.type === "weight")?.latest;
  const latestHeight = summaries.find((s) => s.type === "height")?.latest;
  const bmiReference =
    latestWeight && latestHeight && latestHeight.value_primary > 0
      ? (
          latestWeight.value_primary /
          Math.pow(latestHeight.value_primary / 100, 2)
        ).toFixed(1)
      : null;

  const handleConfirmDelete = (id: string) => {
    setDeleteFeedback(null);
    startDeleteTransition(async () => {
      const res = await deleteHealthMeasurementAction(id);
      setConfirmDeleteId(null);
      if (res.message) {
        setDeleteFeedback(res.message);
      }
    });
  };

  return (
    <div className="space-y-7">
      <Alert variant="info" title="Kişisel Ölçüm ve Güvenlik İlkesi">
        Bu paneldeki tüm grafikler{" "}
        <strong>yalnızca sizin girdiğiniz ölçümlerle</strong> oluşturulur.
        Grafikler ve karşılaştırmalar kişisel takip amaçlıdır;{" "}
        <strong>tıbbi teşhis veya tedavi önerisi değildir</strong>. Anormal
        ölçüm veya ani rahatsızlık durumunda doktorunuza başvurun; acil
        durumlarda <strong>112</strong>&apos;yi arayın.
      </Alert>

      {!schemaReady ? (
        <Alert variant="warning" title="Veritabanı tablosu kurulumu bekliyor">
          <code>health_measurements</code> tablosu Supabase projenizde henüz
          oluşturulmamış görünüyor.{" "}
          <code>202612280002_health_measurements_and_reminders.sql</code>{" "}
          dosyasını Supabase SQL Editor içinde çalıştırdıktan sonra ölçümlerinizi
          kaydedebilirsiniz.
        </Alert>
      ) : null}

      {createState.status === "success" && createState.message ? (
        <Alert variant="success" title="Ölçüm kaydedildi">
          {createState.message}
        </Alert>
      ) : null}

      {createState.status === "error" && createState.message ? (
        <Alert variant="error" title="Ölçüm kaydedilemedi">
          {createState.message}
        </Alert>
      ) : null}

      {deleteFeedback ? (
        <Alert variant="info" title="Kayıt güncellendi">
          {deleteFeedback}
        </Alert>
      ) : null}

      {/* Top 8-Metric Summary Strip */}
      <section aria-label="8 sağlık ölçümü özeti" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
              Ölçüm Özeti ve Önceki Kayıtla Karşılaştırma
            </h2>
            <p className="text-base text-[#645e53]">
              Detay grafiğini görmek için herhangi bir ölçüm kartına dokunun.
            </p>
          </div>

          <div
            role="group"
            aria-label="Grafik zaman aralığı"
            className="inline-flex rounded-2xl border border-[#dcd2c0] bg-[#ede5d8] p-1"
          >
            <button
              type="button"
              onClick={() => setRangeDays(7)}
              aria-pressed={rangeDays === 7}
              className={cn(
                "min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                rangeDays === 7
                  ? "bg-[#687c60] text-white"
                  : "text-[#403d35] hover:bg-[#e3d9c8]",
              )}
            >
              Haftalık (7 Gün)
            </button>
            <button
              type="button"
              onClick={() => setRangeDays(30)}
              aria-pressed={rangeDays === 30}
              className={cn(
                "min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                rangeDays === 30
                  ? "bg-[#687c60] text-white"
                  : "text-[#403d35] hover:bg-[#e3d9c8]",
              )}
            >
              Aylık (30 Gün)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaries.map((snap) => {
            const def = HEALTH_METRIC_DEFINITIONS[snap.type];
            const isSelected = selectedMetric === snap.type;

            return (
              <button
                key={snap.type}
                type="button"
                onClick={() => setSelectedMetric(snap.type)}
                className={cn(
                  "flex flex-col justify-between rounded-3xl border-2 p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
                  isSelected
                    ? "border-[#687c60] bg-[#edf2ea] shadow-sm"
                    : "border-[#e2d8c7] bg-[#fffdf9] hover:bg-[#f4eee3]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#4f6148]">
                    {def.label}
                  </span>
                  <Badge variant="neutral">{snap.countLast30Days} kayıt</Badge>
                </div>

                <p className="font-heading mt-3 text-2xl font-bold text-[#2e2b25]">
                  {snap.latest
                    ? formatMeasurementValue(snap.latest)
                    : "Kayıt yok"}
                </p>

                <div className="mt-2 space-y-0.5 text-xs text-[#645e53]">
                  {snap.latest ? (
                    <p>{formatDateTimeTr(snap.latest.measured_at)}</p>
                  ) : (
                    <p>İlk ölçümünüzü aşağıdan ekleyin</p>
                  )}
                  {snap.deltaPrimary !== null ? (
                    <p className="font-semibold text-[#403d35]">
                      Öncekiye göre:{" "}
                      {snap.deltaPrimary > 0
                        ? `+${snap.deltaPrimary}`
                        : snap.deltaPrimary}{" "}
                      {def.unit}
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {bmiReference ? (
          <p className="text-sm text-[#645e53]">
            Kayıtlı son boy ve kilo ölçümlerinize göre sayısal VKİ referansı:{" "}
            <strong className="text-[#2e2b25]">{bmiReference}</strong> (tıbbi
            değerlendirme için hekiminize danışın).
          </p>
        ) : null}
      </section>

      {/* Featured Visual Charts Grid */}
      <section aria-label="Öne çıkan sağlık grafikleri" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-4 border-[#d6dec9] bg-[#fffdf9] lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <Badge variant="active">Çizgi Grafik</Badge>
              <h2 className="font-heading mt-1.5 text-2xl font-semibold text-[#2e2b25]">
                Tansiyon Takibi ({rangeDays} Gün)
              </h2>
            </div>
          </div>
          <BloodPressureLineChart data={bpSeries} />
        </Card>

        <Card className="space-y-4 border-[#e5d5cd] bg-[#f9f3ef] lg:col-span-6">
          <div>
            <Badge variant="planned">Trend Grafiği</Badge>
            <h2 className="font-heading mt-1.5 text-2xl font-semibold text-[#2e2b25]">
              Kilo Değişimi ({rangeDays} Gün)
            </h2>
          </div>
          <SingleMetricTrendChart
            data={weightSeries}
            label="Kilo"
            unit="kg"
            strokeColor="#8F5D52"
            fillColor="#E8CFC7"
          />
        </Card>

        <Card className="flex flex-col items-center justify-center space-y-3 border-[#d2ddcd] bg-[#edf2ea] lg:col-span-4">
          <Badge variant="active">Günlük Su Tüketimi</Badge>
          <CircularProgressGauge
            percent={waterPercent}
            valueLabel={`${todayWaterMl} mL`}
            subtitle={`Günlük örnek hedef: ${WATER_DAILY_GOAL_ML} mL`}
            ariaLabel={`Günlük su tüketimi ${todayWaterMl} mililitre, yüzde ${waterPercent}`}
            accentColor="#687C60"
            trackColor="#D7E0D1"
          />
        </Card>

        <Card className="space-y-3 border-[#e2d8c7] bg-[#ede5d8] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="neutral">İlaç Başarısı</Badge>
            <span className="text-sm font-bold text-[#4f6148]">
              Haftalık %{medicationAdherence.weeklyPercent}
            </span>
          </div>
          <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
            Haftalık İlaç Kullanım Çizelgesi
          </h3>
          <WeeklyAdherenceBarChart points={medicationAdherence.weeklyPoints} />
        </Card>

        <Card className="space-y-4 border-[#e2d8c7] bg-[#fffdf9] lg:col-span-4">
          <div>
            <Badge variant="neutral">Seçili Ölçüm</Badge>
            <h3 className="font-heading mt-1 text-xl font-semibold text-[#2e2b25]">
              {HEALTH_METRIC_DEFINITIONS[selectedMetric].label} ({rangeDays} Gün)
            </h3>
          </div>
          {selectedMetric === "blood_pressure" ? (
            <BloodPressureLineChart data={selectedSeries} />
          ) : (
            <SingleMetricTrendChart
              data={selectedSeries}
              label={HEALTH_METRIC_DEFINITIONS[selectedMetric].label}
              unit={HEALTH_METRIC_DEFINITIONS[selectedMetric].unit}
            />
          )}
        </Card>
      </section>

      {/* Add New Measurement Form */}
      <Card className="space-y-5 border-2 border-[#c7d4bf] bg-[#fffdf9]">
        <div className="space-y-1">
          <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
            Yeni Sağlık Ölçümü Kaydet
          </h2>
          <p className="text-base text-[#645e53]">
            Ölçtüğünüz tansiyon, nabız, şeker, kilo, su veya yürüyüş verisini
            tarih ve saatiyle kaydedin.
          </p>
        </div>

        <form action={createFormAction} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField id="metric-type" label="Ölçüm Türü" required>
              <Select
                id="metric-type"
                name="metricType"
                value={formMetric}
                onChange={(e) =>
                  setFormMetric(e.target.value as HealthMetricType)
                }
              >
                {HEALTH_METRIC_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {HEALTH_METRIC_DEFINITIONS[type].label} (
                    {HEALTH_METRIC_DEFINITIONS[type].unit})
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              id="metric-primary"
              label={formDef.primaryLabel}
              required
              error={createState.fieldErrors?.valuePrimary}
            >
              <Input
                id="metric-primary"
                name="valuePrimary"
                type="number"
                inputMode="decimal"
                step={formDef.step}
                required
                placeholder={formDef.placeholder}
                hasError={Boolean(createState.fieldErrors?.valuePrimary)}
              />
            </FormField>

            {formDef.secondaryLabel ? (
              <FormField
                id="metric-secondary"
                label={formDef.secondaryLabel}
                required
                error={createState.fieldErrors?.valueSecondary}
              >
                <Input
                  id="metric-secondary"
                  name="valueSecondary"
                  type="number"
                  inputMode="decimal"
                  step="1"
                  required
                  placeholder={formDef.secondaryPlaceholder}
                  hasError={Boolean(createState.fieldErrors?.valueSecondary)}
                />
              </FormField>
            ) : (
              <input type="hidden" name="valueSecondary" value="" />
            )}

            <FormField
              id="metric-time"
              label="Tarih ve Saat (İsteğe bağlı)"
              hint="Boş bırakırsanız şu an kaydedilir."
              error={createState.fieldErrors?.measuredAt}
            >
              <Input id="metric-time" name="measuredAt" type="datetime-local" />
            </FormField>
          </div>

          <FormField
            id="metric-notes"
            label="Kısa Not (İsteğe bağlı)"
            hint="Örn. Açlık ölçümü, sabah yürüyüşü sonrası"
            error={createState.fieldErrors?.notes}
          >
            <Input
              id="metric-notes"
              name="notes"
              maxLength={300}
              placeholder="İsteğe bağlı açıklama..."
            />
          </FormField>

          <Button
            type="submit"
            isLoading={isCreating}
            loadingText="Ölçüm kaydediliyor..."
          >
            + Ölçümü Kaydet
          </Button>
        </form>
      </Card>

      {/* Historical Records List */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
            Son Ölçüm Geçmişim ({measurements.length})
          </h2>
        </div>

        {measurements.length === 0 ? (
          <p className="text-base text-[#645e53]">
            Henüz kaydedilmiş ölçümünüz bulunmuyor.
          </p>
        ) : (
          <ul className="divide-y divide-[#ebe3d4]">
            {measurements.slice(0, 20).map((row) => (
              <li
                key={row.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="active">
                      {HEALTH_METRIC_DEFINITIONS[row.metric_type].label}
                    </Badge>
                    <span className="text-lg font-bold text-[#2e2b25]">
                      {formatMeasurementValue(row)}
                    </span>
                  </div>
                  <p className="text-sm text-[#645e53]">
                    {formatDateTimeTr(row.measured_at)}
                    {row.notes ? ` · ${row.notes}` : ""}
                  </p>
                </div>

                <div>
                  {confirmDeleteId === row.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="danger"
                        disabled={isDeleting}
                        onClick={() => handleConfirmDelete(row.id)}
                        className="min-h-[44px] px-4 py-2 text-sm"
                      >
                        Evet, Sil
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[44px] px-4 py-2 text-sm"
                      >
                        Vazgeç
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(row.id)}
                      className="min-h-[44px] px-3 py-2 text-sm text-[#9c2b23] hover:bg-[#fdf0ee]"
                    >
                      Sil
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
