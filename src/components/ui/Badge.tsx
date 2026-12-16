import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { StatusVariant } from "@/types";

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: StatusVariant;
  readonly className?: string;
}

const VARIANT_STYLES: Record<StatusVariant, string> = {
  active:
    "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-200",
  planned:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200",
  neutral:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight",
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

