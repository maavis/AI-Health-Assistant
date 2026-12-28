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
    "bg-[#687c60] text-white shadow-xs hover:bg-[#52644b] active:bg-[#42523c]",
  secondary:
    "border border-[#d5cab7] bg-[#fffdf9] text-[#403d35] hover:bg-[#ede5d8] active:bg-[#e3d9c8]",
  danger:
    "bg-[#a62b23] text-white shadow-xs hover:bg-[#8c231c] active:bg-[#731c16]",
  ghost: "bg-transparent text-[#403d35] hover:bg-[#ede5d8]",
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
        "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d6b58] disabled:cursor-not-allowed disabled:opacity-60",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {isLoading ? (loadingText ?? "İşleniyor...") : children}
    </button>
  );
}
