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
      className="h-5 w-5 shrink-0 text-rose-700 dark:text-rose-300"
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
      className="space-y-3 rounded-2xl border-2 border-rose-500/90 bg-rose-50 p-4 text-rose-950 shadow-xs dark:border-rose-700 dark:bg-rose-950/70 dark:text-rose-50"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-900/80">
          <WarningIcon />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold tracking-tight text-rose-900 sm:text-base dark:text-rose-100">
              Acil Tıbbi Değerlendirme Uyarısı — Türkiye 112
            </h2>
            <Badge className="border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-900 dark:text-rose-100">
              Yapay Zekâdan Bağımsız Kontrol
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-rose-900 sm:text-sm dark:text-rose-100/95">
            Acil tıbbi değerlendirme gerektirebilecek belirtiler bildirdiniz.
            Lütfen vakit kaybetmeden{" "}
            <strong className="font-bold">112 Acil Çağrı Merkezi</strong>
            &apos;ni arayın veya en yakın hastanenin acil servisine başvurun.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {definitions.map((def) => (
              <Badge
                key={def.code}
                className="border-rose-400/80 bg-white/90 text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100"
              >
                {def.label}
              </Badge>
            ))}
            {sourceLabel ? (
              <span className="text-[11px] font-medium text-rose-800/90 dark:text-rose-200/90">
                ({sourceLabel})
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <ul className="list-disc space-y-1 pl-6 text-xs leading-relaxed text-rose-900 dark:text-rose-100/90">
        {primary.guidanceSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <a
          href="tel:112"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:text-sm dark:bg-rose-600 dark:hover:bg-rose-500"
        >
          112 Acil Çağrı Merkezi&apos;ni Ara
        </a>

        {nearbyFacilitiesHref ? (
          <Link
            href={nearbyFacilitiesHref}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-rose-400 bg-white px-4 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:text-sm dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100 dark:hover:bg-rose-900"
          >
            En Yakın Acil Servisleri Gör
          </Link>
        ) : (
          <span className="inline-flex min-h-[44px] items-center rounded-xl border border-rose-300/80 bg-white/75 px-3.5 py-2 text-xs font-medium text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
            En yakın acil servise başvurun (Harita araması Faz 8&apos;de
            eklenecek)
          </span>
        )}

        {onDismiss ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onDismiss}
            className="min-h-[44px] text-xs text-rose-900 hover:bg-rose-100 dark:text-rose-100 dark:hover:bg-rose-900/60"
          >
            Acil durum yok, belirtimi detaylandıracağım
          </Button>
        ) : null}
      </div>

      <p className="border-t border-rose-200/90 pt-2 text-[11px] leading-relaxed text-rose-900/90 dark:border-rose-900 dark:text-rose-200/90">
        Bu uyarı tıbbi teşhis veya tedavi önerisi değildir; yalnızca önceden
        tanımlı 8 acil belirti kategorisine göre anlık güvenlik yönlendirmesi
        sunar.
      </p>
    </div>
  );
}
