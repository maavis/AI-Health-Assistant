import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { StatusVariant } from "@/types";

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: StatusVariant;
  readonly className?: string;
}

const VARIANT_STYLES: Record<StatusVariant, string> = {
  active: "border-[#cfe0c6] bg-[#eef3e8] text-[#354c2e]",
  planned: "border-[#ecd3c8] bg-[#faeae2] text-[#7a3e31]",
  neutral: "border-[#e2dacb] bg-[#f5f0e5] text-[#464137]",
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
