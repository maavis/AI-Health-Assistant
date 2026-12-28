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
    box: "border-[#dcd2c3] bg-[#f5efe5] text-[#3a332c]",
    badge: "Bilgi",
  },
  success: {
    box: "border-[#b7d3c4] bg-[#e8f1ec] text-[#214536]",
    badge: "Başarılı",
  },
  warning: {
    box: "border-[#e5c8a6] bg-[#fdf5ea] text-[#6d4517]",
    badge: "Uyarı",
  },
  error: {
    box: "border-[#e3b5b0] bg-[#fdf0ee] text-[#8a261f]",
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
        "rounded-2xl border px-5 py-4 text-base leading-relaxed",
        style.box,
        className,
      )}
    >
      <div className="font-semibold">{title ?? style.badge}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
