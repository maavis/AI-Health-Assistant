import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertVariant = "info" | "success" | "warning" | "error";

interface AlertProps {
  readonly children: ReactNode;
  readonly variant?: AlertVariant;
  readonly title?: string;
  readonly className?: string;
}

const ALERT_STYLES: Record<AlertVariant, { box: string; badge: string }> = {
  info: {
    box: "border-[#e2dacb] bg-[#f8f5ee] text-[#3d3930]",
    badge: "Bilgi",
  },
  success: {
    box: "border-[#cfe0c6] bg-[#eef3e8] text-[#293d24]",
    badge: "Başarılı",
  },
  warning: {
    box: "border-[#e7d3ad] bg-[#faf2df] text-[#5e4016]",
    badge: "Uyarı",
  },
  error: {
    box: "border-[#e8bdb7] bg-[#fdf1ef] text-[#84241d]",
    badge: "Hata",
  },
};

export function Alert({
  children,
  variant = "info",
  title,
  className,
}: AlertProps) {
  const style = ALERT_STYLES[variant];
  const isAssertive = variant === "error" || variant === "warning";

  return (
    <div
      role={isAssertive ? "alert" : "status"}
      aria-live={isAssertive ? "assertive" : "polite"}
      className={cn(
        "rounded-[18px] border px-5 py-4 text-[15px] leading-relaxed",
        style.box,
        className,
      )}
    >
      <div className="font-semibold">{title ?? style.badge}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
