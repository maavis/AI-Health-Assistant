import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly hasError?: boolean;
}

export function Textarea({
  hasError = false,
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      aria-invalid={hasError || undefined}
      className={cn(
        "block min-h-[104px] w-full rounded-2xl border bg-[#fffdf9] px-4 py-3 text-base text-[#2c2621] placeholder:text-[#867b70] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d6b58] disabled:cursor-not-allowed disabled:opacity-60",
        hasError
          ? "border-[#c4453c] focus-visible:outline-[#a62b23]"
          : "border-[#d8cdbc] hover:border-[#bcae9a]",
        className,
      )}
      {...props}
    />
  );
}
