import { EMERGENCY_NON_GUARANTEE_NOTICE_TR } from "@/lib/emergency/categories";
import { cn } from "@/lib/cn";

interface MedicalDisclaimerBannerProps {
  readonly className?: string;
}

export function MedicalDisclaimerBanner({
  className,
}: MedicalDisclaimerBannerProps) {
  return (
    <div
      role="note"
      aria-label="Tıbbi sorumluluk reddi"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/90 bg-amber-50/90 px-4 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-100",
        className,
      )}
    >
      <div className="space-y-0.5">
        <p>
          <span className="font-semibold">Bilgilendirme:</span> Bu asistan
          tıbbi teşhis veya tedavi yerine geçmez. Kesin değerlendirme için
          lütfen bir hekime başvurun.
        </p>
        <p className="text-[11px] text-amber-900/90 dark:text-amber-200/90">
          {EMERGENCY_NON_GUARANTEE_NOTICE_TR}
        </p>
      </div>
      <a
        href="tel:112"
        className="inline-flex min-h-[36px] shrink-0 items-center rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200 dark:hover:bg-rose-900/70"
      >
        Acil Durum: 112
      </a>
    </div>
  );
}
