"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatDistanceTr } from "@/lib/facilities/distance";
import type {
  FacilityItem,
  GeoCoordinates,
  ResolvedFacilityType,
} from "@/types/facilities";

interface FacilitiesMapCanvasProps {
  readonly center: GeoCoordinates;
  readonly facilities: readonly FacilityItem[];
  readonly selectedFacilityId: string | null;
  readonly onSelectFacility: (facilityId: string) => void;
}

const MARKER_COLORS: Record<
  ResolvedFacilityType,
  { readonly stroke: string; readonly fill: string }
> = {
  emergency: { stroke: "#9f1239", fill: "#e11d48" },
  hospital: { stroke: "#1e40af", fill: "#2563eb" },
  family_health: { stroke: "#065f46", fill: "#059669" },
  pharmacy: { stroke: "#92400e", fill: "#d97706" },
};

/**
 * Builds a DOM popup element using textContent exclusively (zero HTML injection / XSS).
 */
function buildSafePopupElement(facility: FacilityItem): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.style.minWidth = "170px";
  wrapper.style.fontFamily = "system-ui, sans-serif";

  const title = document.createElement("div");
  title.textContent = facility.name;
  title.style.fontWeight = "700";
  title.style.fontSize = "13px";
  title.style.marginBottom = "4px";
  wrapper.appendChild(title);

  const meta = document.createElement("div");
  meta.textContent = `${facility.typeLabel} · ${formatDistanceTr(facility.distanceMeters)}`;
  meta.style.fontSize = "12px";
  meta.style.marginBottom = "4px";
  wrapper.appendChild(meta);

  if (facility.address) {
    const addr = document.createElement("div");
    addr.textContent = facility.address;
    addr.style.fontSize = "11px";
    addr.style.opacity = "0.85";
    wrapper.appendChild(addr);
  }

  return wrapper;
}

/**
 * Dynamically loaded Leaflet + OpenStreetMap canvas (`ssr: false`).
 * Uses vector circle markers (no external marker PNG dependencies) and
 * preserves OSM Tile Usage Policy attribution.
 */
export function FacilitiesMapCanvas({
  center,
  facilities,
  selectedFacilityId,
  onSelectFacility,
}: FacilitiesMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const initialCenterRef = useRef<GeoCoordinates>(center);
  const [tileError, setTileError] = useState(false);

  // Initialize Leaflet map once on mount and clean up completely on unmount
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) {
      return;
    }

    const initialCenter = initialCenterRef.current;
    const markersMap = markersByIdRef.current;

    const map = L.map(el, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: 14,
      scrollWheelZoom: true,
    });

    const tileLayer = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> katkıda bulunanları',
      },
    );

    tileLayer.on("tileerror", () => {
      setTileError(true);
    });
    tileLayer.on("load", () => {
      setTileError(false);
    });

    tileLayer.addTo(map);
    const layerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      markersMap.clear();
      layerGroup.clearLayers();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Update center & facility markers when search results change
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) {
      return;
    }

    layerGroup.clearLayers();
    markersByIdRef.current.clear();

    const bounds = L.latLngBounds([[center.lat, center.lng]]);

    // Search center marker
    const centerMarker = L.circleMarker([center.lat, center.lng], {
      radius: 9,
      color: "#0f766e",
      fillColor: "#14b8a6",
      fillOpacity: 0.9,
      weight: 3,
    });
    const centerPopup = document.createElement("div");
    centerPopup.textContent = "Arama Merkezi";
    centerPopup.style.fontWeight = "600";
    centerPopup.style.fontSize = "12px";
    centerMarker.bindPopup(centerPopup);
    centerMarker.addTo(layerGroup);

    for (const facility of facilities) {
      const palette = MARKER_COLORS[facility.type];
      const isSelected = facility.id === selectedFacilityId;

      const marker = L.circleMarker([facility.lat, facility.lng], {
        radius: isSelected ? 11 : 8,
        color: palette.stroke,
        fillColor: palette.fill,
        fillOpacity: isSelected ? 1 : 0.85,
        weight: isSelected ? 3 : 2,
      });

      marker.bindPopup(buildSafePopupElement(facility));
      marker.on("click", () => {
        onSelectFacility(facility.id);
      });
      marker.addTo(layerGroup);
      markersByIdRef.current.set(facility.id, marker);
      bounds.extend([facility.lat, facility.lng]);
    }

    if (facilities.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    } else {
      map.setView([center.lat, center.lng], 13);
    }
  }, [center, facilities, onSelectFacility, selectedFacilityId]);

  // Focus & open popup when a facility is selected from the list
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedFacilityId) {
      return;
    }

    const marker = markersByIdRef.current.get(selectedFacilityId);
    if (marker) {
      map.panTo(marker.getLatLng(), { animate: true });
      marker.openPopup();
    }
  }, [selectedFacilityId]);

  return (
    <div className="relative h-full w-full">
      {tileError ? (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-x-3 top-3 z-[450] rounded-xl border border-amber-300 bg-amber-50/95 px-3 py-2 text-xs font-medium text-amber-950 shadow-sm dark:border-amber-800 dark:bg-amber-950/95 dark:text-amber-100"
        >
          Harita katmanı geçici olarak yüklenemedi; sağlık kuruluşları listesi
          eksiksiz çalışmaya devam etmektedir.
        </div>
      ) : null}

      <div
        ref={containerRef}
        aria-label="Yakındaki sağlık kuruluşları etkileşimli haritası"
        className="h-full w-full rounded-2xl"
      />
    </div>
  );
}
