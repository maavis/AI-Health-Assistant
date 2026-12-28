"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { FacilityListCard } from "@/components/facilities/FacilityListCard";
import { MapErrorBoundary } from "@/components/facilities/MapErrorBoundary";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { useGeolocation } from "@/hooks/useGeolocation";
import { cn } from "@/lib/cn";
import {
  findDistrictById,
  TURKEY_PROVINCES,
} from "@/lib/facilities/turkeyLocations";
import { DEFAULT_SEARCH_RADIUS_M } from "@/lib/validations/facilities";
import type {
  FacilityCategory,
  FacilityItem,
  GeoCoordinates,
  NearbyFacilitiesResponse,
} from "@/types/facilities";

const FacilitiesMapCanvas = dynamic(
  () =>
    import("@/components/facilities/FacilitiesMapCanvas").then(
      (mod) => mod.FacilitiesMapCanvas,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-busy="true"
        className="flex h-full min-h-[360px] w-full animate-pulse items-center justify-center rounded-2xl border border-[#dcd2c0] bg-[#ede5d8] text-sm text-[#5c5549]"
      >
        Etkileşimli harita yükleniyor...
      </div>
    ),
  },
);

interface FacilitiesFinderProps {
  readonly initialCategory: FacilityCategory;
  readonly preferredFacilityId?: string | null;
  readonly onSavePreferredFacility?: (facility: FacilityItem) => void;
  readonly preferredActionLabel?: string;
}

const CATEGORY_TABS: readonly {
  readonly id: FacilityCategory;
  readonly label: string;
}[] = [
  { id: "all", label: "Tümü" },
  { id: "emergency", label: "Acil Servis (Doğrulandı)" },
  { id: "hospital", label: "Hastane" },
  { id: "family_health", label: "Aile Sağlığı Merkezi" },
  { id: "pharmacy", label: "Eczane" },
];

const RADIUS_OPTIONS: readonly { readonly value: number; readonly label: string }[] = [
  { value: 2000, label: "2 km" },
  { value: 5000, label: "5 km" },
  { value: 10000, label: "10 km" },
  { value: 15000, label: "15 km" },
  { value: 25000, label: "25 km" },
];

function formatFetchedTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function FacilitiesFinder({
  initialCategory,
  preferredFacilityId,
  onSavePreferredFacility,
  preferredActionLabel,
}: FacilitiesFinderProps) {
  const defaultProvince = TURKEY_PROVINCES[0]!;
  const defaultDistrict = defaultProvince.districts[0]!;

  const {
    isSupported: isGeoSupported,
    status: geoStatus,
    errorMessage: geoError,
    requestLocation,
    dismissError: dismissGeoError,
  } = useGeolocation();

  const [category, setCategory] = useState<FacilityCategory>(initialCategory);
  const [radiusMeters, setRadiusMeters] = useState<number>(
    DEFAULT_SEARCH_RADIUS_M,
  );
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<string>(
    defaultProvince.code,
  );
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(
    defaultDistrict.id,
  );

  const [activeSearchCenter, setActiveSearchCenter] =
    useState<GeoCoordinates | null>(null);
  const [activeLocationLabel, setActiveLocationLabel] = useState<string | null>(
    null,
  );
  const [searchResult, setSearchResult] =
    useState<NearbyFacilitiesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(
    null,
  );
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const currentProvince =
    TURKEY_PROVINCES.find((p) => p.code === selectedProvinceCode) ??
    defaultProvince;

  const runSearch = useCallback(
    async (
      center: GeoCoordinates,
      locationLabel: string,
      nextCategory: FacilityCategory,
      nextRadius: number,
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setActiveSearchCenter(center);
      setActiveLocationLabel(locationLabel);
      setIsLoading(true);
      setApiError(null);
      setSelectedFacilityId(null);

      try {
        // Send coordinates via POST JSON body so exact GPS coordinates are not written into URLs
        const response = await fetch("/api/facilities/nearby", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            lat: center.lat,
            lng: center.lng,
            radius: nextRadius,
            category: nextCategory,
          }),
          signal: controller.signal,
        });

        const data = (await response.json()) as
          | NearbyFacilitiesResponse
          | { error?: { message?: string } };

        if (!response.ok || !("facilities" in data)) {
          const message =
            "error" in data && data.error?.message
              ? data.error.message
              : "Sağlık kuruluşları alınamadı. Lütfen tekrar deneyin.";
          setApiError(message);
          return;
        }

        setSearchResult(data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setApiError(
          "Sağlık kuruluşları sorgulanırken ağ bağlantısı hatası oluştu. Lütfen tekrar deneyin.",
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [],
  );

  const handleUseBrowserLocation = () => {
    requestLocation((coords) => {
      void runSearch(coords, "Cihaz konumunuz (geçici)", category, radiusMeters);
    });
  };

  const handleManualSearch = () => {
    const resolved = findDistrictById(selectedProvinceCode, selectedDistrictId);
    if (!resolved) {
      return;
    }
    const label = `${resolved.district.name}, ${resolved.province.name}`;
    void runSearch(resolved.district.coords, label, category, radiusMeters);
  };

  const handleProvinceChange = (nextProvinceCode: string) => {
    setSelectedProvinceCode(nextProvinceCode);
    const nextProvince = TURKEY_PROVINCES.find(
      (p) => p.code === nextProvinceCode,
    );
    if (nextProvince?.districts[0]) {
      setSelectedDistrictId(nextProvince.districts[0].id);
    }
  };

  const handleCategoryChange = (nextCategory: FacilityCategory) => {
    setCategory(nextCategory);
    if (activeSearchCenter && activeLocationLabel) {
      void runSearch(
        activeSearchCenter,
        activeLocationLabel,
        nextCategory,
        radiusMeters,
      );
    }
  };

  const handleRadiusChange = (nextRadius: number) => {
    setRadiusMeters(nextRadius);
    if (activeSearchCenter && activeLocationLabel) {
      void runSearch(
        activeSearchCenter,
        activeLocationLabel,
        category,
        nextRadius,
      );
    }
  };

  const handleSelectFacility = useCallback((facilityId: string) => {
    setSelectedFacilityId(facilityId);
    setMobileView("map");
  }, []);

  const facilities = searchResult?.facilities ?? [];

  return (
    <div className="space-y-6">
      {initialCategory === "emergency" ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#d99b96] bg-[#fdf0ee] px-4 py-3 text-sm text-[#611a15]"
        >
          <p className="leading-relaxed">
            <strong className="font-bold">Acil Durum Önceliği:</strong> Hayati
            risk şüphesinde harita aramasıyla zaman kaybetmeden{" "}
            <strong className="font-bold">112 Acil Çağrı Merkezi</strong>
            &apos;ni arayın.
          </p>
          <a
            href="tel:112"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-[#a62b23] px-4 py-2 text-xs font-bold text-white hover:bg-[#8c231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a62b23]"
          >
            112&apos;yi Ara
          </a>
        </div>
      ) : null}

      <Card className="space-y-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
              Konum Seçimi ve Gizlilik
            </h2>
            <Badge variant="active">Konum Kaydedilmez</Badge>
          </div>
          <p className="text-sm leading-relaxed text-[#5c5549]">
            Konumunuz yalnızca yakındaki sağlık kuruluşlarını listelemek için
            kullanılır; veritabanında veya tarayıcıda saklanmaz ve sunucu
            loglarına yazılmaz. Konum izni vermek istemezseniz aşağıdan il ve
            ilçe seçerek arama yapabilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <Button
              type="button"
              onClick={handleUseBrowserLocation}
              isLoading={geoStatus === "requesting"}
              loadingText="Konum izni bekleniyor..."
              disabled={!isGeoSupported || isLoading}
              className="w-full"
            >
              {isGeoSupported
                ? "Konumumu Paylaş ve Ara"
                : "Tarayıcı Konum Desteği Yok"}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8 lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="manual-province">İl (Manuel Seçim)</Label>
              <Select
                id="manual-province"
                value={selectedProvinceCode}
                onChange={(e) => handleProvinceChange(e.target.value)}
              >
                {TURKEY_PROVINCES.map((province) => (
                  <option key={province.code} value={province.code}>
                    {province.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="manual-district">İlçe</Label>
              <Select
                id="manual-district"
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
              >
                {currentProvince.districts.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </Select>
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={handleManualSearch}
              isLoading={isLoading}
              loadingText="Aranıyor..."
              className="w-full"
            >
              İlçe Çevresinde Ara
            </Button>
          </div>
        </div>

        {geoError ? (
          <Alert variant="warning" title="Konum izni / erişim bilgisi">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>{geoError}</p>
              <Button
                type="button"
                variant="ghost"
                onClick={dismissGeoError}
                className="min-h-[36px] px-2.5 py-1 text-xs"
              >
                Kapat
              </Button>
            </div>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-[#e5dccb] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Sağlık kuruluşu kategorisi"
            className="flex flex-wrap gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const isSelected = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={cn(
                    "inline-flex min-h-[44px] items-center rounded-2xl border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]",
                    isSelected
                      ? tab.id === "emergency"
                        ? "border-[#a62b23] bg-[#a62b23] text-white"
                        : "border-[#687c60] bg-[#687c60] text-white"
                      : "border-[#d5cab7] bg-[#fffdf9] text-[#403d35] hover:bg-[#ede5d8]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Label htmlFor="search-radius" className="shrink-0 text-xs">
              Yarıçap:
            </Label>
            <Select
              id="search-radius"
              value={String(radiusMeters)}
              onChange={(e) => handleRadiusChange(Number(e.target.value))}
              className="w-28"
            >
              {RADIUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {apiError ? (
        <Alert variant="error" title="Kuruluşlar yüklenemedi">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>{apiError}</p>
            {activeSearchCenter && activeLocationLabel ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  void runSearch(
                    activeSearchCenter,
                    activeLocationLabel,
                    category,
                    radiusMeters,
                  )
                }
                className="min-h-[36px] px-3 py-1 text-xs"
              >
                Tekrar Dene
              </Button>
            ) : null}
          </div>
        </Alert>
      ) : null}

      {!activeSearchCenter ? (
        <Card className="py-10 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
              Yakındaki Sağlık Kuruluşlarını Arayın
            </h2>
            <p className="text-base leading-relaxed text-[#5c5549]">
              Başlamak için yukarıdan{" "}
              <strong className="font-semibold text-[#2e2b25]">
                Konumumu Paylaş ve Ara
              </strong>{" "}
              butonuna tıklayabilir veya manuel olarak il ve ilçe seçip{" "}
              <strong className="font-semibold text-[#2e2b25]">
                İlçe Çevresinde Ara
              </strong>{" "}
              seçeneğini kullanabilirsiniz.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="font-heading text-lg font-semibold text-[#2e2b25]">
                {activeLocationLabel} çevresindeki kuruluşlar
                {searchResult ? ` (${searchResult.totalCount})` : ""}
              </h2>
              {searchResult ? (
                <p className="text-xs text-[#645e53]">
                  Kaynak: {searchResult.source} ({searchResult.attribution}) ·
                  Güncellik: {formatFetchedTime(searchResult.fetchedAt)}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 lg:hidden">
              <Button
                type="button"
                variant={mobileView === "list" ? "primary" : "secondary"}
                onClick={() => setMobileView("list")}
                className="min-h-[44px] px-3.5 py-2 text-xs"
              >
                Liste ({facilities.length})
              </Button>
              <Button
                type="button"
                variant={mobileView === "map" ? "primary" : "secondary"}
                onClick={() => setMobileView("map")}
                className="min-h-[44px] px-3.5 py-2 text-xs"
              >
                Harita
              </Button>
            </div>
          </div>

          {searchResult ? (
            <p className="rounded-2xl border border-[#dcd2c0] bg-[#ede5d8] px-4 py-2.5 text-sm leading-relaxed text-[#403d35]">
              {searchResult.verificationNote}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div
              className={cn(
                "space-y-3 lg:col-span-5",
                mobileView === "map" ? "hidden lg:block" : "block",
              )}
            >
              {isLoading ? (
                <div aria-busy="true" className="space-y-3">
                  <div className="h-32 animate-pulse rounded-2xl bg-[#e5dccb]" />
                  <div className="h-32 animate-pulse rounded-2xl bg-[#e5dccb]" />
                  <div className="h-32 animate-pulse rounded-2xl bg-[#e5dccb]" />
                </div>
              ) : facilities.length === 0 ? (
                <Card className="space-y-3 text-center">
                  <h3 className="font-heading text-base font-semibold text-[#2e2b25]">
                    Bu filtre ve yarıçapta kayıt bulunamadı
                  </h3>
                  <p className="text-sm leading-relaxed text-[#5c5549]">
                    {category === "emergency"
                      ? "OpenStreetMap verisinde bu yarıçapta açıkça emergency=yes olarak etiketlenmiş acil servis kaydı bulunamadı. Doğrulanmamış hastaneler acil servis olarak işaretlenmez; tüm hastaneleri inceleyebilir veya yarıçapı büyütebilirsiniz."
                      : "Seçili yarıçapta bu kategoride sağlık kuruluşu kaydı bulunamadı. Arama yarıçapını genişletebilir veya tüm kategorileri seçebilirsiniz."}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {category === "emergency" ? (
                      <Button
                        type="button"
                        onClick={() => handleCategoryChange("hospital")}
                        className="min-h-[40px] px-3.5 text-xs"
                      >
                        Tüm Hastaneleri Göster
                      </Button>
                    ) : null}
                    {radiusMeters < 25000 ? (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          handleRadiusChange(Math.min(25000, radiusMeters * 2))
                        }
                        className="min-h-[40px] px-3.5 text-xs"
                      >
                        Yarıçapı Genişlet
                      </Button>
                    ) : null}
                  </div>
                </Card>
              ) : (
                <ul
                  aria-label="Yakındaki sağlık kuruluşları listesi"
                  className="max-h-[520px] space-y-3 overflow-y-auto pr-1"
                >
                  {facilities.map((facility) => (
                    <li key={facility.id}>
                      <FacilityListCard
                        facility={facility}
                        isSelected={facility.id === selectedFacilityId}
                        onSelect={handleSelectFacility}
                        isPreferred={facility.id === preferredFacilityId}
                        onSavePreferred={onSavePreferredFacility}
                        preferredActionLabel={preferredActionLabel}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className={cn(
                "h-[380px] overflow-hidden rounded-2xl border border-[#dcd2c0] bg-[#fffdf9] shadow-xs lg:col-span-7 lg:h-[520px]",
                mobileView === "list" ? "hidden lg:block" : "block",
              )}
            >
              <MapErrorBoundary>
                <FacilitiesMapCanvas
                  center={activeSearchCenter}
                  facilities={facilities}
                  selectedFacilityId={selectedFacilityId}
                  onSelectFacility={setSelectedFacilityId}
                />
              </MapErrorBoundary>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
