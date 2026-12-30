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
        "block min-h-[104px] w-full rounded-2xl border bg-[#fffdf9] px-4 py-3 text-base text-[#2d2a24] placeholder:text-[#736c61] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] disabled:cursor-not-allowed disabled:opacity-60",
        hasError
          ? "border-[#c0392b] focus-visible:outline-[#a82f25]"
          : "border-[#dfd6c5] hover:border-[#bfb49f]",
        className,
      )}
      {...props}
    />
  );
}
