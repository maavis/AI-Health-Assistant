import { cn } from "@/lib/cn";
import { appConfig } from "@/lib/config";

interface BrandLogoMarkProps {
  readonly size?: "sm" | "md" | "lg";
  readonly className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
};

/**
 * Şifayı Kaptım özgün kalp + sağlık sembolü logosu (adaçayı yeşili, sıcak krem ve pudra).
 */
export function BrandLogoMark({
  size = "md",
  className,
}: BrandLogoMarkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0 drop-shadow-2xs", SIZE_CLASSES[size], className)}
    >
      <rect width="64" height="64" rx="18" fill="#687C60" />
      <circle cx="48" cy="16" r="11" fill="#A3B49A" fillOpacity="0.38" />
      <path
        d="M32 50C32 50 14 39.2 14 26.5C14 20.4 18.8 16 24.4 16C27.8 16 30.6 17.8 32 20.5C33.4 17.8 36.2 16 39.6 16C45.2 16 50 20.4 50 26.5C50 39.2 32 50 32 50Z"
        fill="#F7F3EA"
      />
      <path
        d="M32 25.5V39.5M25 32.5H39"
        stroke="#687C60"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="47" cy="17" r="3.6" fill="#E8CFC7" />
    </svg>
  );
}

interface BrandLockupProps {
  readonly size?: "sm" | "md" | "lg";
  readonly showSlogan?: boolean;
  readonly className?: string;
}

export function BrandLockup({
  size = "md",
  showSlogan = true,
  className,
}: BrandLockupProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <BrandLogoMark size={size} />
      <div className="flex min-w-0 flex-col">
        <span
          className={cn(
            "font-heading truncate font-semibold tracking-tight text-[#2e2b25]",
            size === "lg"
              ? "text-2xl sm:text-3xl"
              : size === "sm"
                ? "text-base"
                : "text-lg sm:text-xl",
          )}
        >
          Şifayı <em className="italic text-[#4f6148]">Kaptım</em>
        </span>
        {showSlogan ? (
          <span className="truncate text-xs font-medium text-[#5c5549]">
            {appConfig.slogan}
          </span>
        ) : null}
      </div>
    </div>
  );
}
