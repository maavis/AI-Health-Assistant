"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

interface DemoStage {
  readonly id: number;
  readonly title: string;
  readonly subtitle: string;
  readonly detail: string;
  readonly markerX: number;
  readonly markerY: number;
  readonly progressPercent: number;
}

const DEMO_STAGES: readonly DemoStage[] = [
  {
    id: 0,
    title: "Hazırlık Aşaması (DEMO)",
    subtitle: "Örnek eczane paket kontrol aşaması",
    detail:
      "Bu adım yalnızca arayüz simülasyonudur; gerçek eczane veya reçete işlemi yapılmamaktadır.",
    markerX: 70,
    markerY: 165,
    progressPercent: 18,
  },
  {
    id: 1,
    title: "Kurye Görevlendirildi (DEMO)",
    subtitle: "Örnek yetkili taşıyıcı atama gösterimi",
    detail:
      "Hukuki ve operasyonel onay alınmadan gerçek kurye görevlendirmesi başlatılmaz.",
    markerX: 195,
    markerY: 118,
    progressPercent: 46,
  },
  {
    id: 2,
    title: "Kurye Yolda (DEMO)",
    subtitle: "Örnek şematik rota hareketi",
    detail:
      "Haritadaki nokta tamamen şematik bir simülasyondur; gerçek kullanıcı veya kurye GPS konumu kullanılmaz.",
    markerX: 345,
    markerY: 92,
    progressPercent: 78,
  },
  {
    id: 3,
    title: "Teslimat Tamamlandı (DEMO)",
    subtitle: "Örnek teslimat tamamlama görünümü",
    detail:
      "Simülasyon akışı tamamlandı. Gerçek teslimat özelliği mevzuata uygun resmî entegrasyon sonrası etkinleştirilebilir.",
    markerX: 490,
    markerY: 64,
    progressPercent: 100,
  },
];

export function DeliveryDemoTracker() {
  const [stageIndex, setStageIndex] = useState(0);
  const currentStage = DEMO_STAGES[stageIndex] ?? DEMO_STAGES[0]!;

  return (
    <div className="space-y-6">
      {/* Mandatory Turkish Legal Compliance Notice */}
      <Alert
        variant="warning"
        title="Hukuki Sınır ve DEMO Bilgilendirmesi (Türkiye Mevzuatı)"
      >
        <p className="leading-relaxed">
          Türkiye&apos;de ilaç satışı, reçete toplama, eczaneye reçete
          yönlendirme ve kurye ile ilaç dağıtımı yürürlükteki eczacılık ve
          sağlık mevzuatına (6197 sayılı Kanun ve TİTCK düzenlemeleri) tabidir.
          Bu ekranda{" "}
          <strong>
            gerçek ilaç siparişi, reçete gönderimi, kurye görevlendirme veya
            ilaç dağıtımı yapılmamaktadır
          </strong>
          . Aşağıdaki ekran yalnızca gelecekte hukuki ve operasyonel onay
          alınması hâlinde etkinleştirilmek üzere hazırlanmış{" "}
          <strong>örnek bir DEMO arayüz simülasyonudur</strong>.
        </p>
      </Alert>

      {/* Demo Header & Interactive Stepper Controls */}
      <Card className="space-y-6 border-2 border-[#dfc2b8] bg-[#fffdf9]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#ebe3d4] pb-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="planned">DEMO SİMÜLASYON</Badge>
              <Badge variant="neutral">Gerçek Sipariş Başlatmaz</Badge>
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
              Örnek Teslimat Takip Akışı
            </h2>
            <p className="text-base text-[#645e53]">
              Aşağıdaki aşamalara tıklayarak arayüzün nasıl çalışacağını
              inceleyebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={stageIndex === 0}
              onClick={() => setStageIndex((prev) => Math.max(0, prev - 1))}
            >
              Önceki Aşama
            </Button>
            <Button
              type="button"
              disabled={stageIndex >= DEMO_STAGES.length - 1}
              onClick={() =>
                setStageIndex((prev) =>
                  Math.min(DEMO_STAGES.length - 1, prev + 1),
                )
              }
            >
              Sonraki Demo Aşaması
            </Button>
            {stageIndex === DEMO_STAGES.length - 1 ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStageIndex(0)}
              >
                Başa Al
              </Button>
            ) : null}
          </div>
        </div>

        {/* 4 Visual Progress Stages */}
        <ol
          aria-label="Demo teslimat aşamaları"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {DEMO_STAGES.map((stage, index) => {
            const isCurrent = index === stageIndex;
            const isCompleted = index < stageIndex;

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  onClick={() => setStageIndex(index)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "flex h-full w-full flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
                    isCurrent
                      ? "border-[#687c60] bg-[#edf2ea] shadow-xs"
                      : isCompleted
                        ? "border-[#b5c4ae] bg-[#f5f8f2]"
                        : "border-[#e2d8c7] bg-[#f7f3ea] hover:bg-[#ede5d8]",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                        isCurrent || isCompleted
                          ? "bg-[#687c60] text-white"
                          : "bg-[#dcd2c0] text-[#403d35]",
                      )}
                    >
                      {isCompleted ? "✓" : index + 1}
                    </span>
                    <span className="text-xs font-bold uppercase text-[#645e53]">
                      {isCurrent
                        ? "Aktif Demo"
                        : isCompleted
                          ? "Geçildi"
                          : "Sırada"}
                    </span>
                  </div>
                  <p className="font-heading text-base font-semibold text-[#2e2b25]">
                    {stage.title}
                  </p>
                  <p className="text-sm text-[#5c5549]">{stage.subtitle}</p>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Schematic Simulation Route Map (Zero Real GPS Coordinates) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-3xl border border-[#dcd2c0] bg-[#f7f3ea] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-lg font-semibold text-[#2e2b25]">
                Örnek Şematik Rota Görünümü (Simülasyon)
              </h3>
              <Badge variant="planned">Gerçek Konum Değildir</Badge>
            </div>

            <svg
              role="img"
              aria-label={`Demo şematik rota haritası — aktif aşama: ${currentStage.title}`}
              viewBox="0 0 560 220"
              className="h-auto w-full rounded-2xl border border-[#dfd5c5] bg-[#fdfbf7]"
            >
              {/* Soft stylized street blocks */}
              <rect x="24" y="24" width="110" height="58" rx="12" fill="#EDE5D8" />
              <rect x="165" y="20" width="130" height="48" rx="12" fill="#F2ECE0" />
              <rect x="330" y="132" width="120" height="62" rx="12" fill="#EDE5D8" />
              <rect x="135" y="148" width="145" height="48" rx="12" fill="#F2ECE0" />
              <rect x="425" y="20" width="110" height="30" rx="10" fill="#EDF2EA" />

              {/* Stylized route path */}
              <path
                d="M 70 165 C 145 165, 150 120, 195 118 C 260 115, 290 95, 345 92 C 415 88, 440 66, 490 64"
                fill="none"
                stroke="#D6CCB9"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="10 8"
              />
              <path
                d="M 70 165 C 145 165, 150 120, 195 118 C 260 115, 290 95, 345 92 C 415 88, 440 66, 490 64"
                fill="none"
                stroke="#687C60"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="520"
                strokeDashoffset={Math.round(
                  520 - (currentStage.progressPercent / 100) * 520,
                )}
              />

              {/* Start: Example Pharmacy */}
              <circle cx="70" cy="165" r="14" fill="#FFFDF9" stroke="#687C60" strokeWidth="3" />
              <text x="70" y="198" textAnchor="middle" fontSize="11" fontWeight="600" fill="#403D35">
                Örnek Başlangıç
              </text>

              {/* End: Example Destination */}
              <circle cx="490" cy="64" r="14" fill="#E8CFC7" stroke="#8C5247" strokeWidth="3" />
              <text x="490" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="#403D35">
                Örnek Varış
              </text>

              {/* Active Demo Simulation Marker */}
              <circle
                cx={currentStage.markerX}
                cy={currentStage.markerY}
                r="16"
                fill="#687C60"
                fillOpacity="0.22"
              />
              <circle
                cx={currentStage.markerX}
                cy={currentStage.markerY}
                r="8"
                fill="#687C60"
                stroke="#FFFDF9"
                strokeWidth="2.5"
              />
            </svg>

            <p className="text-xs leading-relaxed text-[#645e53]">
              Not: Bu harita yalnızca görsel akış provasıdır. Gerçek eczane
              adresi, gerçek kurye hareketi veya GPS verisi içermez.
            </p>
          </div>

          {/* Active Stage Details + Legal/Technical Readiness Checklist */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#dcd2c0] bg-[#ede5d8] p-5 lg:col-span-5">
            <div className="space-y-2">
              <Badge variant="active">Seçili Demo Aşaması</Badge>
              <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                {currentStage.title}
              </h3>
              <p className="text-base leading-relaxed text-[#403d35]">
                {currentStage.detail}
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] p-4">
              <p className="text-sm font-bold text-[#2e2b25]">
                Canlı Entegrasyon Ön Koşulları (Şu An Devre Dışı)
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[#5c5549]">
                <li>Mevzuata uygun hukuki ve resmî kurum (TİTCK) onayı</li>
                <li>Yetkili eczane / dağıtım iş ortağı entegrasyonu</li>
                <li>Açık kullanıcı konum izni ve minimum veri saklama</li>
                <li>İmzalı ve şifreli gerçek zamanlı durum webhook akışı</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
