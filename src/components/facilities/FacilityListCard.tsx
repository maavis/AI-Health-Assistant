"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { formatDistanceTr } from "@/lib/facilities/distance";
import type { FacilityItem } from "@/types/facilities";

interface FacilityListCardProps {
  readonly facility: FacilityItem;
  readonly isSelected: boolean;
  readonly onSelect: (facilityId: string) => void;
}

export function FacilityListCard({
  facility,
  isSelected,
  onSelect,
}: FacilityListCardProps) {
  return (
    <article
      className={cn(
        "space-y-3 rounded-2xl border bg-white p-4 transition-colors dark:bg-slate-900/90",
        isSelected
          ? "border-teal-500 ring-2 ring-teal-500/20 dark:border-teal-500"
          : "border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-50">
            {facility.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {facility.hasVerifiedEmergency ? (
              <Badge className="border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-100">
                Acil Servis (Doğrulandı)
              </Badge>
            ) : (
              <Badge
                variant={facility.type === "hospital" ? "active" : "neutral"}
              >
                {facility.typeLabel}
              </Badge>
            )}
          </div>
        </div>

        <span className="shrink-0 rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-800 dark:bg-slate-800 dark:text-slate-100">
          ~{formatDistanceTr(facility.distanceMeters)}
        </span>
      </div>

      <dl className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        {facility.address ? (
          <div>
            <dt className="inline font-medium text-slate-700 dark:text-slate-300">
              Adres:{" "}
            </dt>
            <dd className="inline">{facility.address}</dd>
          </div>
        ) : null}

        {facility.phone ? (
          <div>
            <dt className="inline font-medium text-slate-700 dark:text-slate-300">
              Telefon:{" "}
            </dt>
            <dd className="inline">
              <a
                href={`tel:${facility.phone.replace(/[^\d+]/g, "")}`}
                className="font-medium text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
              >
                {facility.phone}
              </a>
            </dd>
          </div>
        ) : null}

        {facility.openingHours ? (
          <div>
            <dt className="inline font-medium text-slate-700 dark:text-slate-300">
              Çalışma saatleri:{" "}
            </dt>
            <dd className="inline">{facility.openingHours}</dd>
          </div>
        ) : null}
      </dl>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={() => onSelect(facility.id)}
          className="min-h-[44px] px-3.5 py-2 text-xs"
        >
          Haritada Göster
        </Button>

        <a
          href={facility.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          Yol Tarifi (OSM)
        </a>
      </div>
    </article>
  );
}
