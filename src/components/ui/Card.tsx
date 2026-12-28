import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-[#e4dbcd] bg-[#ffffff] p-6 shadow-sm transition-colors",
        className,
      )}
    >
      {children}
    </div>
  );
}
