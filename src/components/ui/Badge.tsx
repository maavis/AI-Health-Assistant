import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { StatusVariant } from "@/types";

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: StatusVariant;
  readonly className?: string;
}

const VARIANT_STYLES: Record<StatusVariant, string> = {
  active: "border-[#b5c4ae] bg-[#edf2ea] text-[#3a4d34]",
  planned: "border-[#dfc2b8] bg-[#f6ebe7] text-[#72443a]",
  neutral: "border-[#dcd2c0] bg-[#ede5d8] text-[#403d35]",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-tight",
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
