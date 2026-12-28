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
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5cda8] bg-[#fdf6ea] px-4 py-3 text-sm leading-relaxed text-[#5c3e17]",
        className,
      )}
    >
      <div className="space-y-0.5">
        <p>
          <span className="font-bold">Bilgilendirme:</span> Bu asistan tıbbi
          teşhis veya tedavi yerine geçmez. Kesin değerlendirme için lütfen bir
          hekime başvurun.
        </p>
        <p className="text-xs text-[#6e4c21]">
          {EMERGENCY_NON_GUARANTEE_NOTICE_TR}
        </p>
      </div>
      <a
        href="tel:112"
        className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-[#e3b5b0] bg-[#fdf0ee] px-4 py-2 text-sm font-bold text-[#9c2b23] transition-colors hover:bg-[#fae2de] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23]"
      >
        Acil Durum: 112
      </a>
    </div>
  );
}
