import type { MedicationIconType } from "@/types/database";

export function BotanicalSprigIllustration({
  className = "h-28 w-28",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      fill="none"
      className={className}
    >
      <circle cx="80" cy="80" r="72" fill="#EDE5D8" fillOpacity="0.85" />
      <circle cx="96" cy="64" r="42" fill="#E8CFC7" fillOpacity="0.45" />
      <path
        d="M52 126C62 94 78 66 112 38"
        stroke="#687C60"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M72 95C54 90 46 74 52 56C70 60 78 75 72 95Z"
        fill="#A3B49A"
        stroke="#687C60"
        strokeWidth="2"
      />
      <path
        d="M84 74C102 74 116 62 118 44C100 44 86 56 84 74Z"
        fill="#A3B49A"
        fillOpacity="0.8"
        stroke="#687C60"
        strokeWidth="2"
      />
      <path
        d="M66 108C85 112 103 103 111 86C91 84 74 92 66 108Z"
        fill="#E8CFC7"
        stroke="#8C6358"
        strokeWidth="1.8"
      />
      <circle cx="116" cy="112" r="14" fill="#FFFDF9" stroke="#687C60" strokeWidth="2" />
      <path
        d="M116 105V119M109 112H123"
        stroke="#687C60"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeartVitalsIllustration({
  className = "h-16 w-16",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" className={className}>
      <rect x="4" y="4" width="72" height="72" rx="22" fill="#F6EBE7" />
      <path
        d="M40 58S20 45.8 20 31.5C20 24.8 25.2 20 31.3 20C35 20 38.2 22 40 24.9C41.8 22 45 20 48.7 20C54.8 20 60 24.8 60 31.5C60 45.8 40 58 40 58Z"
        fill="#E8CFC7"
        stroke="#8C5247"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M24 37H33L36.5 30L42 43L45.5 35H56"
        stroke="#4F6148"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PharmacyCrossIllustration({
  className = "h-16 w-16",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" className={className}>
      <rect x="4" y="4" width="72" height="72" rx="22" fill="#EDF2EA" />
      <rect
        x="18"
        y="18"
        width="44"
        height="44"
        rx="12"
        fill="#FFFDF9"
        stroke="#687C60"
        strokeWidth="2.2"
      />
      <path
        d="M40 28V52M28 40H52"
        stroke="#9C2B23"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MedicationGlyph({
  iconType,
  className = "h-11 w-11",
}: {
  readonly iconType: MedicationIconType;
  readonly className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl border border-[#d9cfc0] bg-[#f7f3ea] text-[#4f6148] ${className}`}
    >
      {iconType === "capsule" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <rect
            x="4"
            y="9"
            width="20"
            height="10"
            rx="5"
            transform="rotate(-25 14 14)"
            fill="#E8CFC7"
            stroke="#4F6148"
            strokeWidth="1.8"
          />
          <path d="M12.5 9.5L15.5 18.5" stroke="#4F6148" strokeWidth="1.8" />
        </svg>
      ) : iconType === "syrup" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <path
            d="M11 4H17V8L20 11V22C20 23.1 19.1 24 18 24H10C8.9 24 8 23.1 8 22V11L11 8V4Z"
            fill="#E8CFC7"
            stroke="#4F6148"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M11 16H17M14 13V19" stroke="#4F6148" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : iconType === "drops" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <path
            d="M14 4C14 4 7 12.2 7 17C7 20.9 10.1 24 14 24C17.9 24 21 20.9 21 17C21 12.2 14 4 14 4Z"
            fill="#A3B49A"
            fillOpacity="0.45"
            stroke="#4F6148"
            strokeWidth="1.8"
          />
        </svg>
      ) : iconType === "inhaler" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <path
            d="M10 6H17V16L22 18V23H11C9.3 23 8 21.7 8 20V8C8 6.9 8.9 6 10 6Z"
            fill="#A3B49A"
            fillOpacity="0.45"
            stroke="#4F6148"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      ) : iconType === "injection" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <path
            d="M17 5L23 11M19 9L9 19L5 23M11 11L17 17"
            stroke="#4F6148"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      ) : iconType === "ointment" ? (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <rect
            x="6"
            y="10"
            width="16"
            height="12"
            rx="3"
            fill="#E8CFC7"
            stroke="#4F6148"
            strokeWidth="1.8"
          />
          <path d="M9 10V7H19V10" stroke="#4F6148" strokeWidth="1.8" />
        </svg>
      ) : (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6">
          <circle
            cx="14"
            cy="14"
            r="9"
            fill="#A3B49A"
            fillOpacity="0.45"
            stroke="#4F6148"
            strokeWidth="1.8"
          />
          <path d="M8 14H20" stroke="#4F6148" strokeWidth="1.8" />
        </svg>
      )}
    </span>
  );
}
