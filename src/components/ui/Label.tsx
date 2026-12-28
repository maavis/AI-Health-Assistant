import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  readonly children: ReactNode;
  readonly required?: boolean;
}

export function Label({
  children,
  required = false,
  className,
  ...props
}: LabelProps) {
  return (
    <label
      className={cn("block text-base font-semibold text-[#2c2621]", className)}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" className="ml-1 text-[#a62b23]">
          *
        </span>
      ) : null}
    </label>
  );
}
