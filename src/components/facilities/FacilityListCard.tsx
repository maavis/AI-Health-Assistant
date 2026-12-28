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
        "space-y-3 rounded-2xl border bg-white p-4 transition-colors",
        isSelected
          ? "border-[#3d6b58] ring-2 ring-[#3d6b58]/20"
          : "border-[#e4dbcd] hover:border-[#c9bda9]",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-base font-bold text-[#2c2621]">
            {facility.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {facility.hasVerifiedEmergency ? (
              <Badge className="border-[#e3b5b0] bg-[#fdf0ee] text-[#8a261f]">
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

        <span className="shrink-0 rounded-xl bg-[#f5efe5] px-3 py-1 text-sm font-semibold tabular-nums text-[#3f3730]">
          ~{formatDistanceTr(facility.distanceMeters)}
        </span>
      </div>

      <dl className="space-y-1 text-sm leading-relaxed text-[#5c5249]">
        {facility.address ? (
          <div>
            <dt className="inline font-semibold text-[#2c2621]">Adres: </dt>
            <dd className="inline">{facility.address}</dd>
          </div>
        ) : null}

        {facility.phone ? (
          <div>
            <dt className="inline font-semibold text-[#2c2621]">Telefon: </dt>
            <dd className="inline">
              <a
                href={`tel:${facility.phone.replace(/[^\d+]/g, "")}`}
                className="font-semibold text-[#3d6b58] underline-offset-4 hover:underline"
              >
                {facility.phone}
              </a>
            </dd>
          </div>
        ) : null}

        {facility.openingHours ? (
          <div>
            <dt className="inline font-semibold text-[#2c2621]">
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
          className="min-h-[44px] px-4 py-2 text-sm"
        >
          Haritada Göster
        </Button>

        <a
          href={facility.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[#3d6b58] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2f5747] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d6b58]"
        >
          Yol Tarifi Al
        </a>

        {onSavePreferred ? (
          <Button
            type="button"
            variant={isPreferred ? "secondary" : "ghost"}
            onClick={() => onSavePreferred(facility)}
            className="min-h-[44px] px-3.5 py-2 text-sm text-[#2d5444]"
          >
            {isPreferred ? "✓ Seçili Merkezim" : preferredActionLabel}
          </Button>
        ) : null}
      </div>
    </article>
  );
}
