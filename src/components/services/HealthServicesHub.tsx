"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FacilitiesFinder } from "@/components/facilities/FacilitiesFinder";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import type { FacilityItem } from "@/types/facilities";

type ServicesSection = "pharmacy" | "family_health" | "doctors";

interface HealthServicesHubProps {
  readonly initialSection?: ServicesSection;
}

interface PreferredAsmRecord {
  readonly id: string;
  readonly name: string;
  readonly address: string | null;
  readonly phone: string | null;
  readonly directionsUrl: string;
}

const PREFERRED_ASM_STORAGE_KEY = "ai_health_preferred_asm_v1";

function readPreferredAsm(): PreferredAsmRecord | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(PREFERRED_ASM_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PreferredAsmRecord>;
    if (
      typeof parsed.id === "string" &&
      typeof parsed.name === "string" &&
      typeof parsed.directionsUrl === "string"
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        address: typeof parsed.address === "string" ? parsed.address : null,
        phone: typeof parsed.phone === "string" ? parsed.phone : null,
        directionsUrl: parsed.directionsUrl,
      };
    }
  } catch {
    // Ignore storage or JSON errors safely.
  }
  return null;
}

export function HealthServicesHub({
  initialSection = "pharmacy",
}: HealthServicesHubProps) {
  const [section, setSection] = useState<ServicesSection>(initialSection);
  const [preferredAsm, setPreferredAsm] = useState<PreferredAsmRecord | null>(
    null,
  );
  const [confirmClearAsm, setConfirmClearAsm] = useState(false);

  useEffect(() => {
    const saved = readPreferredAsm();
    if (saved) {
      const frame = window.requestAnimationFrame(() => setPreferredAsm(saved));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  const handleSavePreferredAsm = (facility: FacilityItem) => {
    const record: PreferredAsmRecord = {
      id: facility.id,
      name: facility.name,
      address: facility.address,
      phone: facility.phone,
      directionsUrl: facility.directionsUrl,
    };
    setPreferredAsm(record);
    setConfirmClearAsm(false);
    try {
      window.localStorage.setItem(
        PREFERRED_ASM_STORAGE_KEY,
        JSON.stringify(record),
      );
    } catch {
      // Ignore storage errors gracefully.
    }
  };

  const handleClearPreferredAsm = () => {
    setPreferredAsm(null);
    setConfirmClearAsm(false);
    try {
      window.localStorage.removeItem(PREFERRED_ASM_STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully.
    }
  };

  return (
    <div className="space-y-6">
      {/* Three Separated Service Tabs */}
      <div
        role="tablist"
        aria-label="Yakınımdaki sağlık hizmetleri bölümleri"
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
      >
        {(
          [
            {
              id: "pharmacy",
              title: "Yakınımdaki Eczaneler",
              subtitle: "Haritada eczaneler, yol tarifi ve nöbetçi bilgisi",
            },
            {
              id: "family_health",
              title: "Aile Sağlığı Merkezleri",
              subtitle: "Sağlık ocakları ve kendi merkezinizi seçme",
            },
            {
              id: "doctors",
              title: "Doktorlar ve Sağlık Hizmetleri",
              subtitle: "Aile hekimliği, MHRS 182 ve online görüşme talebi",
            },
          ] as const
        ).map((item) => {
          const isSelected = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSection(item.id)}
              className={cn(
                "flex min-h-[88px] flex-col items-start justify-center rounded-3xl border-2 px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]",
                isSelected
                  ? "border-[#46613e] bg-[#eef3e8] shadow-xs"
                  : "border-[#e4dbcd] bg-white hover:bg-[#faf7f2]",
              )}
            >
              <span className="font-heading text-lg font-semibold text-[#2d2a24]">
                {item.title}
              </span>
              <span className="mt-0.5 text-sm text-[#5c5249]">
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: YAKINIMDAKİ ECZANELER */}
      {section === "pharmacy" ? (
        <section aria-label="Yakınımdaki eczaneler" className="space-y-5">
          <Card className="space-y-3 border-[#e7cbbd] bg-[#f9ece8]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-xl font-semibold text-[#2d2a24]">
                  Nöbetçi Eczaneler Hakkında Şeffaf Bilgilendirme
                </h2>
                <Badge variant="planned">Resmî Doğrulama Gerekir</Badge>
              </div>
            </div>
            <p className="text-base leading-relaxed text-[#4f3833]">
              Nöbetçi eczane listeleri il ve ilçe bazında her gün eczacı
              odaları tarafından güncellenir. Güncel ve doğrulanmış bir nöbetçi
              eczane servisi henüz bu uygulamaya doğrudan bağlı olmadığı için{" "}
              <strong>tahmini nöbetçi eczane bilgisi gösterilmemektedir</strong>
              . Gece veya tatil günlerinde kesin nöbetçi eczane bilgisi için
              resmî e-Devlet sorgulamasını kullanabilirsiniz.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="https://www.turkiye.gov.tr/saglik-titck-nobetci-eczane-sorgulama"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#46613e] px-5 py-3 text-base font-semibold text-white hover:bg-[#385031]"
              >
                e-Devlet Nöbetçi Eczane Sorgula
              </a>
              <a
                href="tel:112"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d99b96] bg-white px-5 py-3 text-base font-bold text-[#9c2b23] hover:bg-[#fdf0ee]"
              >
                Acil Durum: 112
              </a>
            </div>
          </Card>

          <FacilitiesFinder key="pharmacy-finder" initialCategory="pharmacy" />
        </section>
      ) : null}

      {/* SECTION 2: YAKINIMDAKİ AİLE SAĞLIĞI MERKEZLERİ */}
      {section === "family_health" ? (
        <section
          aria-label="Yakınımdaki aile sağlığı merkezleri"
          className="space-y-5"
        >
          {preferredAsm ? (
            <Card className="space-y-3 border-2 border-[#cfe0c6] bg-[#eef3e8]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant="active">Seçili Aile Sağlığı Merkezim</Badge>
                  <h2 className="font-heading mt-2 text-2xl font-semibold text-[#223f33]">
                    {preferredAsm.name}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={preferredAsm.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#46613e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#385031]"
                  >
                    Yol Tarifi Al
                  </a>
                  {preferredAsm.phone ? (
                    <a
                      href={`tel:${preferredAsm.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-[#b7d3c4] bg-white px-4 py-2 text-sm font-semibold text-[#274d3d] hover:bg-[#e8f1ec]"
                    >
                      Ara: {preferredAsm.phone}
                    </a>
                  ) : null}
                </div>
              </div>
              {preferredAsm.address ? (
                <p className="text-base text-[#355346]">
                  <strong>Adres:</strong> {preferredAsm.address}
                </p>
              ) : null}

              <div className="border-t border-[#cde0d5] pt-3">
                {confirmClearAsm ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#8a261f]">
                      Seçili aile sağlığı merkezini kaldırmak istediğinize emin
                      misiniz?
                    </span>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={handleClearPreferredAsm}
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      Evet, Kaldır
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setConfirmClearAsm(false)}
                      className="min-h-[44px] px-4 py-2 text-sm"
                    >
                      Vazgeç
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setConfirmClearAsm(true)}
                    className="min-h-[44px] px-3 py-1.5 text-sm text-[#4a6256]"
                  >
                    Seçimi Kaldır
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <Alert variant="info" title="Kendi Aile Sağlığı Merkezinizi Seçin">
              Aşağıdan konumunuzla veya il/ilçe seçerek yakınınızdaki sağlık
              ocaklarını listeleyin; kendi aile sağlığı merkezinizin kartındaki{" "}
              <strong>&ldquo;Aile Sağlığı Merkezim Olarak Seç&rdquo;</strong>{" "}
              düğmesine basarak her zaman en üstte hazır tutabilirsiniz.
            </Alert>
          )}

          <FacilitiesFinder
            key="asm-finder"
            initialCategory="family_health"
            preferredFacilityId={preferredAsm?.id ?? null}
            onSavePreferredFacility={handleSavePreferredAsm}
            preferredActionLabel="Aile Sağlığı Merkezim Olarak Seç"
          />
        </section>
      ) : null}

      {/* SECTION 3: DOKTORLAR VE SAĞLIK HİZMETLERİ */}
      {section === "doctors" ? (
        <section
          aria-label="Doktorlar ve sağlık hizmetleri"
          className="space-y-5"
        >
          <Alert
            variant="info"
            title="Doğrulanmış Hekim ve Randevu Verisi İlkesi"
          >
            Kullanıcı güvenliği gereği bu ekranda{" "}
            <strong>gerçek olmayan veya tahmini doktor profilleri ve müsait saatler gösterilmez</strong>
            . Aile hekimi kadrosu ve gerçek randevu saatleri resmî sağlık
            kurumu / MHRS entegrasyonu bağlandığında canlı olarak
            listelenecektir.
          </Alert>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Card className="flex flex-col justify-between gap-4 bg-[#fffdf9]">
              <div className="space-y-2">
                <Badge variant="active">Resmî Randevu Kanalı</Badge>
                <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
                  Aile Hekimi ve Hastane Randevusu (MHRS 182)
                </h2>
                <p className="text-base leading-relaxed text-[#464137]">
                  Kayıtlı aile hekiminizin görev yaptığı sağlık merkezini,
                  doğrulanmış muayene saatlerini görüntülemek ve resmî randevu
                  almak için Sağlık Bakanlığı MHRS sistemini kullanabilirsiniz.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:182"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#46613e] px-5 py-3 text-base font-semibold text-white hover:bg-[#385031]"
                >
                  MHRS 182&apos;yi Ara
                </a>
                <a
                  href="https://www.mhrs.gov.tr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-5 py-3 text-base font-semibold text-[#2d2a24] hover:bg-[#eee7d8]"
                >
                  MHRS Web Sitesi
                </a>
              </div>
            </Card>

            <Card className="flex flex-col justify-between gap-4 bg-[#f9ece8]">
              <div className="space-y-2">
                <Badge variant="planned">Hazırlık & Talep Altyapısı</Badge>
                <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
                  Online Görüşme Talebi ve Şikâyet Hazırlığı
                </h2>
                <p className="text-base leading-relaxed text-[#464137]">
                  Rutin kontrol sorularınızı, sağlık raporunuzu ve tercih
                  ettiğiniz görüşme zamanını şimdiden hazırlayıp saklayın.
                  Doktor muayenesine giderken de yazdırılabilir sağlık
                  raporunuzu yanınızda götürebilirsiniz.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/consultations"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#46613e] px-5 py-3 text-base font-semibold text-white hover:bg-[#385031]"
                >
                  Görüşme Talebi Oluştur
                </Link>
                <Link
                  href="/reports/new"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-5 py-3 text-base font-semibold text-[#2d2a24] hover:bg-[#eee7d8]"
                >
                  Doktor İçin Rapor Hazırla
                </Link>
              </div>
            </Card>
          </div>
        </section>
      ) : null}
    </div>
  );
}
