import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageHeaderTone = "sage" | "cream" | "peach";

interface PageHeaderProps {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly badges?: ReactNode;
  readonly actions?: ReactNode;
  readonly aside?: ReactNode;
  readonly tone?: PageHeaderTone;
  readonly className?: string;
}

const HEADER_TONE_CLASSES: Record<PageHeaderTone, string> = {
  sage: "border-[#d8e1cd] bg-gradient-to-r from-[#eef2e6] via-[#f5f2e6] to-[#e5edd9]",
  cream:
    "border-[#e6dfd0] bg-gradient-to-r from-[#fdfbf6] via-[#f8f4ea] to-[#f2ece0]",
  peach:
    "border-[#ecd3c8] bg-gradient-to-r from-[#fcede5] via-[#f9efe6] to-[#f5e7dc]",
};

/**
 * Shared top banner for all inner application pages, derived directly from the
 * Home hero banner's typography, warm cream/sage palette, and rounded geometry.
 */
export function PageHeader({
  title,
  description,
  badges,
  actions,
  aside,
  tone = "sage",
  className,
}: PageHeaderProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[22px] border p-5 shadow-[0_2px_10px_rgba(62,56,44,0.035)] sm:p-7",
        HEADER_TONE_CLASSES[tone],
        className,
      )}
    >
      <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2.5">
          {badges ? (
            <div className="flex flex-wrap items-center gap-2">{badges}</div>
          ) : null}
          <h1 className="font-heading text-2xl leading-tight font-semibold tracking-tight text-[#2d2a24] sm:text-3xl lg:text-[2rem]">
            {title}
          </h1>
          {description ? (
            <p className="max-w-3xl text-[15px] leading-relaxed text-[#464137] sm:text-base">
              {description}
            </p>
          ) : null}
          {actions ? (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {actions}
            </div>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </section>
  );
}

interface SectionHeaderProps {
  readonly id?: string;
  readonly title: ReactNode;
  readonly description?: string;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function SectionHeader({
  id,
  title,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-3",
        className,
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <h2
          id={id}
          className="font-heading text-xl leading-snug font-semibold text-[#2d2a24] sm:text-2xl"
        >
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-[#5c564b]">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
