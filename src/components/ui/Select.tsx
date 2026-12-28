import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly hasError?: boolean;
}

export function Select({
  hasError = false,
  className,
  children,
  ...props
}: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={cn(
        "block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950 dark:text-slate-50",
        hasError
          ? "border-rose-500 focus-visible:outline-rose-600 dark:border-rose-500"
          : "border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
