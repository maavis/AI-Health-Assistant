import { cn } from "@/lib/cn";

/**
 * Şifayı Kaptım sidebar mark — sage-green heart enclosing a soft cream heart
 * contour and a medical plus symbol, matching the reference brand mark.
 */
export function SifayiHeartLogo({
  className = "h-12 w-12",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0", className)}
    >
      <path
        d="M32 56C32 56 8 42.2 8 24.4C8 15.8 14.7 9.5 22.8 9.5C27.4 9.5 30.8 11.9 32 15.4C33.2 11.9 36.6 9.5 41.2 9.5C49.3 9.5 56 15.8 56 24.4C56 42.2 32 56 32 56Z"
        fill="#537249"
      />
      <path
        d="M32 45.2C32 45.2 17.5 36.4 17.5 25.6C17.5 20.5 21.4 16.8 26.2 16.8C29 16.8 31.1 18.2 32 20.5C32.9 18.2 35 16.8 37.8 16.8C42.6 16.8 46.5 20.5 46.5 25.6C46.5 36.4 32 45.2 32 45.2Z"
        fill="#F7F3EA"
      />
      <path
        d="M32 23.2V35.8M25.7 29.5H38.3"
        stroke="#4B6942"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Large organic heart + medical cross with sprouting olive leaves for the
 * left side of the Hero welcome banner.
 */
export function HeroHeartCrossEmblem({
  className = "h-36 w-36",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={cn("shrink-0", className)}
    >
      {/* Sprouting right-side sage leaves */}
      <path
        d="M126 62C136 44 152 33 166 31C163 46 153 60 135 68"
        fill="#7E9C6F"
      />
      <path
        d="M132 95C147 83 162 79 172 82C165 96 151 107 132 108"
        fill="#6D8D5F"
      />
      <path
        d="M122 126C136 121 151 122 162 128C152 138 136 142 120 138"
        fill="#89A57A"
      />
      {/* Main soft heart outline */}
      <path
        d="M84 146C84 146 24 111 24 66C24 44.5 40.5 29 60.2 29C71.8 29 80.3 35.4 84 44.6C87.7 35.4 96.2 29 107.8 29C127.5 29 144 44.5 144 66C144 111 84 146 84 146Z"
        fill="#EDF2E5"
        fillOpacity="0.65"
        stroke="#708E62"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bold medical plus in center */}
      <path
        d="M84 62V104M63 83H105"
        stroke="#5D7D50"
        strokeWidth="11"
        strokeLinecap="round"
      />
      {/* Subtle bottom-left olive stem curling around heart */}
      <path
        d="M84 146C96 135 110 116 128 84"
        stroke="#5D7B4F"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Painterly bottom-left hero corner foliage matching the dark olive leaves in
 * the reference hero banner.
 */
export function HeroBottomLeftLeaves({
  className = "h-36 w-44",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 160"
      fill="none"
      className={className}
    >
      <path
        d="M-8 164C10 128 32 95 62 66"
        stroke="#4D6C43"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M8 148C-2 114 5 76 26 48C42 75 40 116 18 148Z"
        fill="#69875B"
        fillOpacity="0.88"
      />
      <path
        d="M16 154C24 118 46 88 80 74C75 110 56 139 22 156Z"
        fill="#57764B"
        fillOpacity="0.92"
      />
      <path
        d="M36 164C54 134 86 116 124 118C108 146 78 162 40 166Z"
        fill="#759467"
        fillOpacity="0.85"
      />
      <path
        d="M6 164C16 142 36 128 62 126C52 148 34 162 8 166Z"
        fill="#4A6840"
        fillOpacity="0.8"
      />
    </svg>
  );
}

/**
 * Soft sage botanical leaves at the bottom of the left sidebar behind the 112
 * emergency card.
 */
export function SidebarBottomLeaves({
  className = "h-56 w-full",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 220"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      {/* Upper-right peeking branch above 112 card */}
      <path
        d="M210 120C218 82 232 48 250 18"
        stroke="#7D966E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <path
        d="M215 96C198 78 196 52 208 32C222 50 226 76 218 96Z"
        fill="#8FA87F"
        fillOpacity="0.48"
      />
      <path
        d="M225 78C236 62 248 52 260 48C258 66 246 80 226 84Z"
        fill="#7F9B6F"
        fillOpacity="0.52"
      />
      <path
        d="M206 116C188 106 178 90 176 72C194 78 206 94 210 114Z"
        fill="#9EB58E"
        fillOpacity="0.44"
      />

      {/* Bottom corner organic olive leaves beneath 112 card */}
      <path
        d="M8 220C22 198 42 184 68 178C60 200 40 214 10 220Z"
        fill="#9CB28E"
        fillOpacity="0.42"
      />
      <path
        d="M114 220C124 192 142 174 170 166C166 192 148 212 120 220Z"
        fill="#93AA84"
        fillOpacity="0.46"
      />
      <path
        d="M156 220C170 188 194 170 226 164C218 192 194 212 162 220Z"
        fill="#829B72"
        fillOpacity="0.48"
      />
      <path
        d="M196 220C210 198 228 184 252 178C246 200 228 214 200 220Z"
        fill="#738E64"
        fillOpacity="0.42"
      />
      <path
        d="M148 220C160 198 178 182 200 170"
        stroke="#728D63"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.42"
      />
    </svg>
  );
}

/**
 * Delicate sage leaf sprig tucked into the top-right edge of the greeting bar.
 */
export function TopRightLeafSprig({
  className = "h-14 w-10",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 64"
      fill="none"
      className={className}
    >
      <path
        d="M28 60C28 42 32 24 42 8"
        stroke="#7D966F"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M29 44C17 38 12 28 14 18C25 22 30 32 30 44Z"
        fill="#93AC85"
        fillOpacity="0.62"
      />
      <path
        d="M32 34C40 28 45 20 46 11C37 15 32 23 31 34Z"
        fill="#819C72"
        fillOpacity="0.58"
      />
      <path
        d="M27 54C16 52 9 46 6 38C16 39 24 45 28 54Z"
        fill="#A4BA96"
        fillOpacity="0.55"
      />
    </svg>
  );
}

/**
 * Soft sage leaf sprig tucked into the right side of the bottom disclaimer bar.
 */
export function DisclaimerCornerLeaves({
  className = "h-16 w-20",
}: {
  readonly className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 92 72"
      fill="none"
      className={className}
    >
      <path
        d="M38 72C48 48 64 28 84 10"
        stroke="#7B966C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <path
        d="M46 54C38 38 40 20 50 8C60 20 60 38 48 54Z"
        fill="#90AA81"
        fillOpacity="0.6"
      />
      <path
        d="M54 44C66 36 78 32 90 34C82 48 70 56 54 54Z"
        fill="#7E9A6E"
        fillOpacity="0.62"
      />
      <path
        d="M42 64C28 58 20 48 16 36C30 40 40 50 44 64Z"
        fill="#A4BB96"
        fillOpacity="0.52"
      />
    </svg>
  );
}
