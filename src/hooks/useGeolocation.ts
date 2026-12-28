"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { GeoCoordinates } from "@/types/facilities";

export type GeolocationStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "error"
  | "unsupported";

export interface UseGeolocationResult {
  readonly isSupported: boolean;
  readonly status: GeolocationStatus;
  readonly coords: GeoCoordinates | null;
  readonly errorMessage: string | null;
  readonly requestLocation: (onSuccess?: (coords: GeoCoordinates) => void) => void;
  readonly clearLocation: () => void;
  readonly dismissError: () => void;
}

function subscribeSupport(): () => void {
  return () => {};
}

function getClientSupportSnapshot(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

function getServerSupportSnapshot(): boolean {
  return false;
}

/**
 * Explicit-consent browser Geolocation hook.
 * - Never requests location automatically on mount.
 * - Never persists coordinates to storage or logs them.
 */
export function useGeolocation(): UseGeolocationResult {
  const isSupported = useSyncExternalStore(
    subscribeSupport,
    getClientSupportSnapshot,
    getServerSupportSnapshot,
  );

  const [status, setStatus] = useState<GeolocationStatus>("idle");
  const [coords, setCoords] = useState<GeoCoordinates | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requestLocation = useCallback(
    (onSuccess?: (coords: GeoCoordinates) => void) => {
      if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
        setStatus("unsupported");
        setErrorMessage(
          "Tarayıcınız konum servisini desteklemiyor. Aşağıdan manuel olarak il ve ilçe seçerek arama yapabilirsiniz.",
        );
        return;
      }

      if (typeof window !== "undefined" && !window.isSecureContext) {
        setStatus("error");
        setErrorMessage(
          "Konum izni için güvenli bağlantı (HTTPS veya localhost) gereklidir. Manuel il/ilçe seçimini kullanabilirsiniz.",
        );
        return;
      }

      setStatus("requesting");
      setErrorMessage(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const resolved: GeoCoordinates = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCoords(resolved);
          setStatus("granted");
          setErrorMessage(null);
          onSuccess?.(resolved);
        },
        (error) => {
          setCoords(null);
          if (error.code === error.PERMISSION_DENIED) {
            setStatus("denied");
            setErrorMessage(
              "Konum izni verilmedi. Endişelenmeyin — aşağıdan il ve ilçe seçerek yakındaki sağlık kuruluşlarını arayabilirsiniz.",
            );
            return;
          }

          if (error.code === error.TIMEOUT) {
            setStatus("error");
            setErrorMessage(
              "Konum bilgisi zaman aşımına uğradı. Tekrar deneyebilir veya manuel il/ilçe seçimini kullanabilirsiniz.",
            );
            return;
          }

          setStatus("error");
          setErrorMessage(
            "Konum bilgisi şu anda alınamadı. Aşağıdan manuel il ve ilçe seçerek devam edebilirsiniz.",
          );
        },
        {
          enableHighAccuracy: false,
          timeout: 10_000,
          maximumAge: 60_000,
        },
      );
    },
    [],
  );

  const clearLocation = useCallback(() => {
    setCoords(null);
    setStatus("idle");
    setErrorMessage(null);
  }, []);

  const dismissError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const effectiveStatus: GeolocationStatus =
    !isSupported && status === "idle" ? "unsupported" : status;

  return {
    isSupported,
    status: effectiveStatus,
    coords,
    errorMessage,
    requestLocation,
    clearLocation,
    dismissError,
  };
}
