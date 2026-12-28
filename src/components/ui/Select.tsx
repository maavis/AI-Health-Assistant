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
        "block min-h-[48px] w-full rounded-2xl border bg-[#fffdf9] px-4 py-3 text-base text-[#2c2621] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d6b58] disabled:cursor-not-allowed disabled:opacity-60",
        hasError
          ? "border-[#c4453c] focus-visible:outline-[#a62b23]"
          : "border-[#d8cdbc] hover:border-[#bcae9a]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
