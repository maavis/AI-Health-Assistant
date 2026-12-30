import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

interface StateCardProps {
  readonly title: string;
  readonly description: string;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: StateCardProps) {
  return (
    <Card
      className={cn(
        "flex flex-col items-center justify-center space-y-3 border-dashed border-[#dfd6c5] bg-[#f8f5ee] py-10 text-center",
        className,
      )}
    >
      <h2 className="font-heading text-xl font-semibold text-[#2d2a24]">
        {title}
      </h2>
      <p className="max-w-lg text-[15px] leading-relaxed text-[#5c564b]">
        {description}
      </p>
      {action ? (
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          {action}
        </div>
      ) : null}
    </Card>
  );
}

export function LoadingState({
  label = "İçerik yükleniyor...",
  className,
}: {
  readonly label?: string;
  readonly className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn(
        "flex min-h-[180px] animate-pulse items-center justify-center rounded-[22px] border border-[#e6dfd0] bg-[#f8f5ee] p-6 text-sm font-medium text-[#5c564b]",
        className,
      )}
    >
      {label}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  action,
  className,
}: StateCardProps) {
  return (
    <Card
      tone="peach"
      className={cn("space-y-3 border-[#e8bdb7] bg-[#fdf1ef]", className)}
    >
      <h2 className="font-heading text-xl font-semibold text-[#84241d]">
        {title}
      </h2>
      <p className="text-[15px] leading-relaxed text-[#5c2520]">
        {description}
      </p>
      {action ? <div className="flex flex-wrap gap-2.5 pt-1">{action}</div> : null}
    </Card>
  );
}
