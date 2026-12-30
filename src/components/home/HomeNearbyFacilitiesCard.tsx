"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GreenPinIcon } from "@/components/home/HomeIcons";
import { useGeolocation } from "@/hooks/useGeolocation";
import { formatDistanceTr } from "@/lib/facilities/distance";
import type {
  FacilityItem,
  NearbyFacilitiesResponse,
} from "@/types/facilities";

interface SavedPreferredFacility {
  readonly name: string;
  readonly address: string | null;
  readonly href: string;
  readonly subtitle: string;
}

const PREFERRED_ASM_STORAGE_KEY = "ai_health_preferred_asm_v1";

function readSavedFacility(): SavedPreferredFacility | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(PREFERRED_ASM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      name?: unknown;
      address?: unknown;
    };
    if (typeof parsed.name === "string" && parsed.name.trim().length > 0) {
      return {
        name: parsed.name.trim(),
        address:
          typeof parsed.address === "string" && parsed.address.trim().length > 0
            ? parsed.address.trim()
            : null,
        href: "/services?tab=family_health",
        subtitle: "Kayıtlı aile sağlığı merkeziniz",
      };
    }
  } catch {
    // Ignore storage read errors safely.
  }
  return null;
}

export function HomeNearbyFacilitiesCard() {
  const { isSupported, status: geoStatus, errorMessage, requestLocation } =
    useGeolocation();

  const [savedFacility, setSavedFacility] =
    useState<SavedPreferredFacility | null>(null);
  const [nearestFacility, setNearestFacility] = useState<FacilityItem | null>(
    null,
  );
  const [isSearching, setIsSearching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const stored = readSavedFacility();
    if (stored) {
      const frame = window.requestAnimationFrame(() => setSavedFacility(stored));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleFindNearest = () => {
    setFetchError(null);
    requestLocation((coords) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsSearching(true);

      void (async () => {
        try {
          const response = await fetch("/api/facilities/nearby", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              lat: coords.lat,
              lng: coords.lng,
              radius: 5000,
              category: "all",
            }),
            signal: controller.signal,
          });

          const data = (await response.json()) as
            | NearbyFacilitiesResponse
            | { error?: { message?: string } };

          if (!response.ok || !("facilities" in data)) {
            setFetchError(
              "error" in data && data.error?.message
                ? data.error.message
                : "Yakındaki kuruluşlar alınamadı.",
            );
            return;
          }

          if (data.facilities.length > 0) {
            setNearestFacility(data.facilities[0]!);
          } else {
            setFetchError("5 km çevrede kayıtlı sağlık kuruluşu bulunamadı.");
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          setFetchError("Harita servisine şu anda ulaşılamadı.");
        } finally {
          if (abortRef.current === controller) {
            abortRef.current = null;
            setIsSearching(false);
          }
        }
      })();
    });
  };

  const isBusy = geoStatus === "requesting" || isSearching;
  const activeError = fetchError ?? errorMessage;

  return (
    <section
      aria-labelledby="home-nearby-heading"
      className="flex flex-col justify-between rounded-[22px] border border-[#e6dfd0] bg-[#fdfbf6] p-5 shadow-[0_2px_10px_rgba(62,56,44,0.035)]"
    >
      {/* Header */}
      <div className="flex items-start gap-2">
        <GreenPinIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="min-w-0">
          <h2
            id="home-nearby-heading"
            className="font-heading text-[18px] leading-snug font-semibold text-[#2d2a24]"
          >
            Yakındaki Sağlık Hizmetleri
          </h2>
          <p className="text-[12.5px] text-[#5e584d]">
            Size en yakın sağlık kuruluşları
          </p>
        </div>
      </div>

      {/* Stylized warm map canvas preview with real interactive facility lookup */}
      <div className="relative mt-3.5 h-[132px] overflow-hidden rounded-[16px] border border-[#e2dacb] bg-[#ebe8dc]">
        {/* Soft vector map streets & parks backdrop (purely decorative texture, zero fake place labels) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 140"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <rect width="320" height="140" fill="#ECE9DE" />
          {/* Park patches */}
          <path d="M0 0h92l-18 52H0V0Z" fill="#DCE6D3" />
          <path d="M210 74h110v66H196l14-66Z" fill="#DFEAD6" />
          <path d="M126 0h78l-14 40h-72L126 0Z" fill="#E3EBD9" />
          {/* Soft river curve */}
          <path
            d="M275 -10C250 38 258 88 232 150"
            stroke="#C9DDE4"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          {/* Secondary streets */}
          <g stroke="#FAF8F2" strokeWidth="3.5" fill="none" strokeLinecap="round">
            <path d="M-10 38 L330 20" />
            <path d="M-10 92 L330 62" />
            <path d="M46 -5 L74 148" />
            <path d="M158 -5 L136 148" />
            <path d="M218 -5 L242 148" />
            <path d="M62 66 L216 98" />
          </g>
          {/* Major warm road */}
          <path
            d="M-10 124 C78 106, 156 54, 330 46"
            stroke="#F4D3A1"
            strokeWidth="5.5"
            fill="none"
          />
          <path
            d="M-10 124 C78 106, 156 54, 330 46"
            stroke="#FFFDF9"
            strokeWidth="1.5"
            fill="none"
            strokeOpacity="0.65"
          />
        </svg>

        {/* Center-bottom red map marker matching reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2"
        >
          <span className="block h-3 w-7 rounded-full bg-[#2d2a24]/15 blur-[2px]" />
          <svg
            viewBox="0 0 32 40"
            fill="none"
            className="-mt-9 h-9 w-7 drop-shadow-sm"
          >
            <path
              d="M16 38S4 26.8 4 15.8C4 9.3 9.4 4 16 4s12 5.3 12 11.8C28 26.8 16 38 16 38Z"
              fill="#C94538"
            />
            <circle cx="16" cy="15.5" r="4.6" fill="#FDFBF6" />
          </svg>
        </div>

        {/* Floating white facility pill overlay */}
        <div className="absolute inset-x-3 top-3">
          {nearestFacility ? (
            <Link
              href="/facilities"
              className="flex items-center justify-between gap-2 rounded-xl border border-[#e3dbcc] bg-[#fffdf9]/95 px-3 py-2 shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#2d2a24]">
                  {nearestFacility.name}
                </p>
                <p className="truncate text-[11.5px] font-medium text-[#555046]">
                  {formatDistanceTr(nearestFacility.distanceMeters)} ·{" "}
                  {nearestFacility.typeLabel}
                </p>
              </div>
              <span aria-hidden="true" className="text-sm font-bold text-[#4a453b]">
                ›
              </span>
            </Link>
          ) : savedFacility ? (
            <Link
              href={savedFacility.href}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#e3dbcc] bg-[#fffdf9]/95 px-3 py-2 shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#2d2a24]">
                  {savedFacility.name}
                </p>
                <p className="truncate text-[11.5px] font-medium text-[#555046]">
                  {savedFacility.subtitle}
                </p>
              </div>
              <span aria-hidden="true" className="text-sm font-bold text-[#4a453b]">
                ›
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleFindNearest}
              disabled={!isSupported || isBusy}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#e3dbcc] bg-[#fffdf9]/95 px-3 py-2 text-left shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] disabled:opacity-75"
            >
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold text-[#2d2a24]">
                  {isBusy
                    ? "En yakın kuruluş aranıyor..."
                    : "Yakındaki kuruluşu bul"}
                </p>
                <p className="truncate text-[11.5px] text-[#555046]">
                  {activeError
                    ? activeError
                    : "Konum izniyle canlı OpenStreetMap"}
                </p>
              </div>
              <span aria-hidden="true" className="text-sm font-bold text-[#4a453b]">
                ›
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom full-width action button */}
      <Link
        href="/facilities"
        className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#f8f5ee] px-4 py-2 text-xs font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
      >
        <span>Haritada Görüntüle</span>
        <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
