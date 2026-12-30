import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardTone = "default" | "sage" | "peach" | "sand";

interface CardProps {
  readonly children: ReactNode;
  readonly tone?: CardTone;
  readonly className?: string;
}

const TONE_CLASSES: Record<CardTone, string> = {
  default:
    "border-[#e6dfd0] bg-[#fdfbf6] shadow-[0_2px_10px_rgba(62,56,44,0.035)]",
  sage: "border-[#d8e1cd] bg-[#eef3e8] shadow-[0_2px_10px_rgba(62,76,52,0.04)]",
  peach:
    "border-[#ecd3c8] bg-[#faeae2] shadow-[0_2px_8px_rgba(166,49,39,0.035)]",
  sand: "border-[#e7dac1] bg-[#f7eedc] shadow-[0_1px_4px_rgba(62,56,44,0.03)]",
};

export function Card({ children, tone = "default", className }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[22px] border p-5 transition-colors sm:p-6",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
