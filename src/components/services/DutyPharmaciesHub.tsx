"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { PharmacyCrossIllustration } from "@/components/ui/BotanicalIllustrations";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { useGeolocation } from "@/hooks/useGeolocation";
import {
  findDistrictById,
  TURKEY_PROVINCES,
} from "@/lib/facilities/turkeyLocations";

export function DutyPharmaciesHub() {
  const defaultProvince = TURKEY_PROVINCES[0]!;
  const defaultDistrict = defaultProvince.districts[0]!;

  const [provinceCode, setProvinceCode] = useState(defaultProvince.code);
  const [districtId, setDistrictId] = useState(defaultDistrict.id);
  const [lastCheckedIso, setLastCheckedIso] = useState<string | null>(null);
  const [checkedLocationLabel, setCheckedLocationLabel] = useState<
    string | null
  >(null);

  const {
    isSupported: isGeoSupported,
    status: geoStatus,
    errorMessage: geoError,
    requestLocation,
    dismissError,
  } = useGeolocation();

  const currentProvince =
    TURKEY_PROVINCES.find((p) => p.code === provinceCode) ?? defaultProvince;

  const handleProvinceChange = (nextCode: string) => {
    setProvinceCode(nextCode);
    const nextProv = TURKEY_PROVINCES.find((p) => p.code === nextCode);
    if (nextProv?.districts[0]) {
      setDistrictId(nextProv.districts[0].id);
    }
  };

  const handleManualCheck = () => {
    const resolved = findDistrictById(provinceCode, districtId);
    const label = resolved
      ? `${resolved.district.name}, ${resolved.province.name}`
      : currentProvince.name;
    setCheckedLocationLabel(label);
    setLastCheckedIso(new Date().toISOString());
  };

  const handleLocationCheck = () => {
    requestLocation(() => {
      setCheckedLocationLabel("Cihaz konumunuz (geçici, kaydedilmez)");
      setLastCheckedIso(new Date().toISOString());
    });
  };

  const formattedCheckedTime = lastCheckedIso
    ? new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(lastCheckedIso))
    : null;

  return (
    <div className="space-y-6">
      <Card className="space-y-5 border-[#dcd2c0] bg-[#fffdf9]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="planned">Doğrulanmış Kaynak İlkesi</Badge>
              <Badge variant="neutral">Konumunuz Saklanmaz</Badge>
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
              İl / İlçe Seçin veya Konumunuzla Sorgulayın
            </h2>
            <p className="text-base text-[#5c5549]">
              Bulunduğunuz ili ve ilçeyi seçerek nöbetçi eczane veri kaynağının
              durumunu kontrol edin veya resmî TİTCK / e-Devlet sorgusuna
              doğrudan ulaşın.
            </p>
          </div>
          <PharmacyCrossIllustration className="h-16 w-16 shrink-0" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <Button
              type="button"
              onClick={handleLocationCheck}
              isLoading={geoStatus === "requesting"}
              loadingText="Konum izni bekleniyor..."
              disabled={!isGeoSupported}
              className="w-full"
            >
              {isGeoSupported
                ? "Konumumla Kontrol Et"
                : "Tarayıcı Konum Desteği Yok"}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8 lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="duty-province">İl</Label>
              <Select
                id="duty-province"
                value={provinceCode}
                onChange={(e) => handleProvinceChange(e.target.value)}
              >
                {TURKEY_PROVINCES.map((prov) => (
                  <option key={prov.code} value={prov.code}>
                    {prov.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="duty-district">İlçe</Label>
              <Select
                id="duty-district"
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
              >
                {currentProvince.districts.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name}
                  </option>
                ))}
              </Select>
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={handleManualCheck}
              className="w-full"
            >
              Bölgeyi Kontrol Et
            </Button>
          </div>
        </div>

        {geoError ? (
          <Alert variant="warning" title="Konum izni bilgisi">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{geoError}</span>
              <Button
                type="button"
                variant="ghost"
                onClick={dismissError}
                className="min-h-[38px] px-3 py-1 text-sm"
              >
                Kapat
              </Button>
            </div>
          </Alert>
        ) : null}
      </Card>

      {/* Transparent Verified Source Result Box */}
      <Card className="space-y-4 border-2 border-[#dfc2b8] bg-[#f6ebe7]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <Badge variant="planned">Canlı Nöbetçi API Henüz Bağlı Değil</Badge>
            <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
              {checkedLocationLabel
                ? `${checkedLocationLabel} — Nöbetçi Eczane Kaynağı Durumu`
                : "Güvenilir Nöbetçi Eczane Veri Kaynağı Bilgilendirmesi"}
            </h2>
          </div>
          {formattedCheckedTime ? (
            <span className="rounded-xl bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#5c5549]">
              Son Kontrol: {formattedCheckedTime}
            </span>
          ) : null}
        </div>

        <p className="text-base leading-relaxed text-[#403d35]">
          Hasta güvenliği gereği, gerçek zamanlı ve doğrulanmış bir İl Eczacı
          Odası / TİTCK nöbetçi eczane veri kaynağı bağlı olmadığı sürece{" "}
          <strong>
            tahmini eczane listesi veya doğrulanmamış nöbet başlangıç/bitiş
            saatleri gösterilmez
          </strong>
          . Doğrulanmış kaynak bağlandığında her nöbetçi eczane için eczane adı,
          açık adres, telefon, harita konumu, mesafe, yol tarifi ve nöbet
          başlangıç–bitiş saatleri burada otomatik listelenecektir.
        </p>

        <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-[#e3c8be] bg-[#fffdf9] p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-bold text-[#2e2b25]">Veri Kaynağı</dt>
            <dd className="mt-0.5 text-[#5c5549]">
              Resmî TİTCK / İl Eczacı Odası (Entegrasyon Bekliyor)
            </dd>
          </div>
          <div>
            <dt className="font-bold text-[#2e2b25]">Son Güncelleme</dt>
            <dd className="mt-0.5 text-[#5c5549]">
              {formattedCheckedTime ?? "Henüz canlı akış bağlı değil"}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-[#2e2b25]">Doğrulama İlkesi</dt>
            <dd className="mt-0.5 text-[#5c5549]">
              Sıfır tahmini veri · Yalnızca resmî nöbet listesi
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://www.turkiye.gov.tr/saglik-titck-nobetci-eczane-sorgulama"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
          >
            Resmî e-Devlet Nöbetçi Eczane Sorgula
          </a>
          <Link
            href="/services?tab=pharmacy"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#403d35] hover:bg-[#ede5d8]"
          >
            Yakınımdaki Tüm Eczaneler (Canlı Harita)
          </Link>
          <a
            href="tel:112"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#dfb4ae] bg-white px-5 py-3 text-base font-bold text-[#9c2b23] hover:bg-[#fdf0ee]"
          >
            Acil Durum: 112
          </a>
        </div>
      </Card>
    </div>
  );
}
