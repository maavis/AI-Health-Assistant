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
    box: "border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
    badge: "Bilgi",
  },
  success: {
    box: "border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-100",
    badge: "Başarılı",
  },
  warning: {
    box: "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100",
    badge: "Uyarı",
  },
  error: {
    box: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100",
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
        "rounded-xl border px-4 py-3 text-sm leading-relaxed",
        style.box,
        className,
      )}
    >
      <div className="font-semibold">
        {title ?? style.badge}
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
