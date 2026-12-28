import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly hasError?: boolean;
}

export function Input({
  hasError = false,
  className,
  ...props
}: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={cn(
        "block min-h-[48px] w-full rounded-2xl border bg-[#fffdf9] px-4 py-3 text-base text-[#2c2621] placeholder:text-[#867b70] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d6b58] disabled:cursor-not-allowed disabled:opacity-60",
        hasError
          ? "border-[#c4453c] focus-visible:outline-[#a62b23]"
          : "border-[#d8cdbc] hover:border-[#bcae9a]",
        className,
      )}
      {...props}
    />
  );
}
