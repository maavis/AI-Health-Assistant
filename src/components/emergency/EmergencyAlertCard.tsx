"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  getEmergencyCategoryByCode,
  type EmergencyCategoryCode,
  type EmergencyCategoryDefinition,
} from "@/lib/emergency/categories";

interface EmergencyAlertCardProps {
  readonly matchedCategories: readonly EmergencyCategoryCode[];
  readonly sourceLabel?: string;
  readonly onDismiss?: () => void;
  /** Optional Phase 8 link to nearby emergency facilities map. */
  readonly nearbyFacilitiesHref?: string;
}

function WarningIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0 text-[#9c2b23]"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function EmergencyAlertCard({
  matchedCategories,
  sourceLabel,
  onDismiss,
  nearbyFacilitiesHref,
}: EmergencyAlertCardProps) {
  const definitions = matchedCategories
    .map((code) => getEmergencyCategoryByCode(code))
    .filter((item): item is EmergencyCategoryDefinition => item !== undefined);

  const primary = definitions[0];
  if (!primary) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="space-y-3 rounded-3xl border-2 border-[#d47b74] bg-[#fdf0ee] p-5 text-[#611a15] shadow-xs"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fae0dc]">
          <WarningIcon />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base font-bold tracking-tight text-[#7c221b] sm:text-lg">
              Acil Tıbbi Değerlendirme Uyarısı — Türkiye 112
            </h2>
            <Badge className="border-[#dfb4ae] bg-[#fae0dc] text-[#7c221b]">
              Yapay Zekâdan Bağımsız Kontrol
            </Badge>
          </div>

          <p className="text-sm leading-relaxed text-[#611a15] sm:text-base">
            Acil tıbbi değerlendirme gerektirebilecek belirtiler bildirdiniz.
            Lütfen vakit kaybetmeden{" "}
            <strong className="font-bold">112 Acil Çağrı Merkezi</strong>
            &apos;ni arayın veya en yakın hastanenin acil servisine başvurun.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {definitions.map((def) => (
              <Badge
                key={def.code}
                className="border-[#d99b96] bg-white text-[#7c221b]"
              >
                {def.label}
              </Badge>
            ))}
            {sourceLabel ? (
              <span className="text-xs font-medium text-[#7c221b]">
                ({sourceLabel})
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <ul className="list-disc space-y-1 pl-6 text-sm leading-relaxed text-[#611a15]">
        {primary.guidanceSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <a
          href="tel:112"
          className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#a62b23] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#8c231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a62b23] sm:text-base"
        >
          112 Acil Çağrı Merkezi&apos;ni Ara
        </a>

        {nearbyFacilitiesHref ? (
          <Link
            href={nearbyFacilitiesHref}
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d99b96] bg-white px-4 py-2.5 text-sm font-semibold text-[#7c221b] transition-colors hover:bg-[#fae2de] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a62b23]"
          >
            En Yakın Acil Servisleri Gör
          </Link>
        ) : (
          <span className="inline-flex min-h-[44px] items-center rounded-2xl border border-[#dfb4ae] bg-white/80 px-3.5 py-2 text-xs font-medium text-[#7c221b]">
            En yakın acil servise başvurun
          </span>
        )}

        {onDismiss ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onDismiss}
            className="min-h-[44px] text-sm text-[#7c221b] hover:bg-[#fae2de]"
          >
            Acil durum yok, belirtimi detaylandıracağım
          </Button>
        ) : null}
      </div>

      <p className="border-t border-[#ebd0cc] pt-2 text-xs leading-relaxed text-[#7c221b]">
        Bu uyarı tıbbi teşhis veya tedavi önerisi değildir; yalnızca önceden
        tanımlı 8 acil belirti kategorisine göre anlık güvenlik yönlendirmesi
        sunar.
      </p>
    </div>
  );
}
