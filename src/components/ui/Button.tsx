import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant;
  readonly isLoading?: boolean;
  readonly loadingText?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#46613e] text-white shadow-[0_2px_8px_rgba(54,79,47,0.18)] hover:bg-[#385031] active:bg-[#2d4127]",
  secondary:
    "border border-[#dfd6c5] bg-[#f8f5ee] text-[#2d2a24] hover:bg-[#eee7d8] active:bg-[#e5dcc9]",
  danger:
    "bg-[#b8372c] text-white shadow-[0_2px_8px_rgba(168,47,37,0.18)] hover:bg-[#9c2b23] active:bg-[#82221b]",
  ghost:
    "bg-transparent text-[#3d3a33] hover:bg-[#efe9dc] active:bg-[#e5dccb]",
};

export function Button({
  children,
  variant = "primary",
  isLoading = false,
  loadingText,
  disabled,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] disabled:cursor-not-allowed disabled:opacity-60",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {isLoading ? (loadingText ?? "İşleniyor...") : children}
    </button>
  );
}
