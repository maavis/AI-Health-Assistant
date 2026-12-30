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
  readonly isPreferred?: boolean;
  readonly onSavePreferred?: (facility: FacilityItem) => void;
  readonly preferredActionLabel?: string;
}

export function FacilityListCard({
  facility,
  isSelected,
  onSelect,
  isPreferred = false,
  onSavePreferred,
  preferredActionLabel = "Aile Sağlığı Merkezim Olarak Seç",
}: FacilityListCardProps) {
  return (
    <article
      className={cn(
        "space-y-3 rounded-[20px] border bg-[#fdfbf6] p-4 transition-colors",
        isSelected
          ? "border-[#46613e] ring-2 ring-[#46613e]/20"
          : "border-[#e6dfd0] hover:border-[#cfc4b0]",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-base font-bold text-[#2d2a24]">
            {facility.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {facility.hasVerifiedEmergency ? (
              <Badge className="border-[#e8bdb7] bg-[#fdf1ef] text-[#84241d]">
                Acil Servis (Doğrulandı)
              </Badge>
            ) : (
              <Badge
                variant={facility.type === "hospital" ? "active" : "neutral"}
              >
                {facility.typeLabel}
              </Badge>
            )}
            {isPreferred ? (
              <Badge variant="active">Seçili Merkezim</Badge>
            ) : null}
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-[#e6dfd0] bg-[#f8f5ee] px-3 py-1 text-sm font-semibold tabular-nums text-[#3d3930]">
          ~{formatDistanceTr(facility.distanceMeters)}
        </span>
      </div>

      <dl className="space-y-1 text-sm leading-relaxed text-[#5c564b]">
        {facility.address ? (
          <div>
            <dt className="inline font-semibold text-[#2d2a24]">Adres: </dt>
            <dd className="inline">{facility.address}</dd>
          </div>
        ) : null}

        {facility.phone ? (
          <div>
            <dt className="inline font-semibold text-[#2d2a24]">Telefon: </dt>
            <dd className="inline">
              <a
                href={`tel:${facility.phone.replace(/[^\d+]/g, "")}`}
                className="font-semibold text-[#364f2f] underline-offset-4 hover:underline"
              >
                {facility.phone}
              </a>
            </dd>
          </div>
        ) : null}

        {facility.openingHours ? (
          <div>
            <dt className="inline font-semibold text-[#2d2a24]">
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
          className="min-h-[42px] px-4 py-2 text-sm"
        >
          Haritada Göster
        </Button>

        <a
          href={facility.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#46613e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          Yol Tarifi Al
        </a>

        {onSavePreferred ? (
          <Button
            type="button"
            variant={isPreferred ? "secondary" : "ghost"}
            onClick={() => onSavePreferred(facility)}
            className="min-h-[42px] px-3.5 py-2 text-sm text-[#364f2f]"
          >
            {isPreferred ? "✓ Seçili Merkezim" : preferredActionLabel}
          </Button>
        ) : null}
      </div>
    </article>
  );
}
