export type SidebarIconName =
  | "home"
  | "assistant"
  | "medications"
  | "health"
  | "doctors"
  | "notifications"
  | "reports"
  | "services"
  | "delivery"
  | "settings"
  | "help";

export function SidebarNavIcon({
  name,
  active = false,
}: {
  readonly name: SidebarIconName;
  readonly active?: boolean;
}) {
  const cls = "h-[19px] w-[19px] shrink-0";

  switch (name) {
    case "home":
      return active ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" />
          <path d="M12 5.432 4.5 12.932V19.5A1.5 1.5 0 0 0 6 21h4.5v-5.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75V21H18a1.5 1.5 0 0 0 1.5-1.5v-6.568L12 5.432Z" />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 9.5V20h14V9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "assistant":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "medications":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m8.5 8.5 7 7" strokeLinecap="round" />
        </svg>
      );
    case "health":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.566Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 12h2.2l1.3-2.8 2 5.4 1.3-2.6h2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "doctors":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <circle cx="9.5" cy="7.5" r="3.5" />
          <path d="M3 20a6.5 6.5 0 0 1 13 0" strokeLinecap="round" />
          <circle cx="18.5" cy="14.5" r="2.2" />
          <path d="M18.5 16.7V19" strokeLinecap="round" />
        </svg>
      );
    case "notifications":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "reports":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "services":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "delivery":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" strokeLinejoin="round" />
          <circle cx="7.5" cy="17.5" r="2" />
          <circle cx="17.5" cy="17.5" r="2" />
        </svg>
      );
    case "settings":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "help":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.3 2.1-2.3 3.4" strokeLinecap="round" />
          <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function WarmSunIcon({
  className = "h-10 w-10",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" className={className}>
      <circle cx="22" cy="22" r="10.5" fill="#F2BE63" fillOpacity="0.32" />
      <circle cx="22" cy="22" r="7.5" fill="#E6A945" />
      <g stroke="#E6A945" strokeWidth="2.4" strokeLinecap="round">
        <path d="M22 4.5v3.8M22 35.7v3.8M4.5 22h3.8M35.7 22h3.8M9.6 9.6l2.7 2.7M31.7 31.7l2.7 2.7M34.4 9.6l-2.7 2.7M12.3 31.7l-2.7 2.7" />
      </g>
    </svg>
  );
}

export function SageHeartMiniIcon({
  className = "h-5 w-5",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#638258" className={className}>
      <path d="M12 20.5s-7.5-4.7-7.5-10.2C4.5 7 7.1 4.5 10 4.5c1.7 0 3 .9 2 2.4-1-1.5.3-2.4 2-2.4 2.9 0 5.5 2.5 5.5 5.8 0 5.5-7.5 10.2-7.5 10.2Z" />
      <path d="M12 20.5C12 20.5 4.5 15.8 4.5 10.3C4.5 7 7 4.5 9.8 4.5C11.3 4.5 12 5.4 12 6.6C12 5.4 12.7 4.5 14.2 4.5C17 4.5 19.5 7 19.5 10.3C19.5 15.8 12 20.5 12 20.5Z" />
    </svg>
  );
}

export function EmergencyPhoneIcon({
  className = "h-9 w-9",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
      <path
        d="M9.6 6.8c.9-.9 2.3-.9 3.2 0l3.1 3.1c.8.8.9 2.1.2 3l-1.9 2.4c-.3.4-.3 1 0 1.4 1.4 2.1 3.3 4 5.4 5.4.4.3 1 .3 1.4 0l2.4-1.9c.9-.7 2.2-.6 3 .2l3.1 3.1c.9.9.9 2.3 0 3.2l-1.7 1.7c-1.4 1.4-3.5 2-5.4 1.4-5.4-1.6-10.3-5.2-13.9-9.9-1.9-2.5-3.2-5.4-3.8-8.4-.4-1.8.2-3.7 1.5-5l1.4-1.7Z"
        fill="#BD3E30"
      />
    </svg>
  );
}

export function CalendarCardIcon({
  className = "h-7 w-7",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" className={className}>
      <rect x="4" y="6.5" width="24" height="21" rx="4.5" stroke="#42693D" strokeWidth="2.6" />
      <path d="M4 13h24" stroke="#42693D" strokeWidth="2.6" />
      <path d="M10.5 3.5v5M21.5 3.5v5" stroke="#42693D" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="9" y="16.5" width="3.5" height="3.5" rx="0.8" fill="#42693D" />
      <rect x="14.3" y="16.5" width="3.5" height="3.5" rx="0.8" fill="#42693D" />
      <rect x="19.5" y="16.5" width="3.5" height="3.5" rx="0.8" fill="#42693D" />
      <rect x="9" y="21.5" width="3.5" height="3.5" rx="0.8" fill="#42693D" />
      <rect x="14.3" y="21.5" width="3.5" height="3.5" rx="0.8" fill="#42693D" />
    </svg>
  );
}

export function TiltedPillCardIcon({
  className = "h-8 w-8",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" className={className}>
      <g transform="rotate(-45 18 18)">
        <rect x="5" y="11" width="26" height="14" rx="7" fill="#FFFDF9" stroke="#BA3A2E" strokeWidth="2.4" />
        <path d="M18 11H12C8.13 11 5 14.13 5 18C5 21.87 8.13 25 12 25H18V11Z" fill="#C44134" />
        <path d="M18 11V25" stroke="#BA3A2E" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

export function DoubleLeafHeaderIcon({
  className = "h-6 w-6",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M14 23C14 14 18 7 25 5C24 14 19 20 14 23Z" fill="#5F8254" />
      <path d="M14 23C13 15 9 9 3 7C4 15 8 20 14 23Z" fill="#82A475" />
    </svg>
  );
}

export function QuickActionIcon({
  kind,
}: {
  readonly kind:
    | "assistant"
    | "voice"
    | "medications"
    | "measurements"
    | "doctor"
    | "notifications"
    | "reports"
    | "pharmacies";
}) {
  switch (kind) {
    case "assistant":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <path
            d="M20 6C11.7 6 5 11.8 5 19c0 3.2 1.3 6.2 3.6 8.5L7 33.5l6.4-2.1c2 .7 4.2 1.1 6.6 1.1 8.3 0 15-5.8 15-13S28.3 6 20 6Z"
            fill="#50744A"
          />
          <circle cx="14.2" cy="19" r="1.9" fill="#F8F5EE" />
          <circle cx="20" cy="19" r="1.9" fill="#F8F5EE" />
          <circle cx="25.8" cy="19" r="1.9" fill="#F8F5EE" />
        </svg>
      );
    case "voice":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <rect x="14.5" y="6" width="11" height="17" rx="5.5" fill="#356CA3" />
          <path
            d="M10.5 19.5a9.5 9.5 0 0 0 19 0M20 29v5M14.5 34h11"
            stroke="#356CA3"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "medications":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <g transform="rotate(-40 20 20)">
            <rect x="7" y="13" width="26" height="14" rx="7" fill="#E39757" stroke="#B96528" strokeWidth="2.2" />
            <path d="M20 13H14C10.1 13 7 16.1 7 20s3.1 7 7 7h6V13Z" fill="#C76D2C" />
            <path d="M12 17h4" stroke="#FCEADB" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      );
    case "measurements":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <path
            d="M20 33.5S6.5 25.1 6.5 15.2C6.5 10.2 10.4 6.5 15 6.5c2.7 0 4.6 1.5 5 3.6.4-2.1 2.3-3.6 5-3.6 4.6 0 8.5 3.7 8.5 8.7 0 9.9-13.5 18.3-13.5 18.3Z"
            fill="#4F7E49"
          />
          <path
            d="M10.5 19.5h4.2l2.2-5 3.2 9.2 2.4-4.2h7"
            stroke="#F7F4EC"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "doctor":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <circle cx="20" cy="13.5" r="5.5" fill="#3B699E" />
          <path
            d="M9.5 33c0-5.8 4.7-10 10.5-10s10.5 4.2 10.5 10"
            fill="#3B699E"
          />
          <path
            d="M16 24.5v3.5a4 4 0 0 0 8 0v-3.5"
            stroke="#F0F5FA"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="29.5" r="2.2" fill="#F0F5FA" />
        </svg>
      );
    case "notifications":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <path
            d="M20 7.5a9 9 0 0 0-9 9v6.2l-2.3 2.8A1 1 0 0 0 9.5 27h21a1 1 0 0 0 .8-1.5L29 22.7v-6.2a9 9 0 0 0-9-9Z"
            fill="#C96A2A"
          />
          <path d="M16.5 29a3.5 3.5 0 0 0 7 0" fill="#B55B20" />
          <circle cx="20" cy="6.5" r="2" fill="#C96A2A" />
        </svg>
      );
    case "reports":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <path
            d="M11 6.5h12l6 6v21a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2v-25a2 2 0 0 1 2-2Z"
            fill="#477A5C"
          />
          <path d="M23 6.5v6h6" fill="#77A389" />
          <path
            d="M14 18h10M14 23h10M14 28h6.5"
            stroke="#F4F8F5"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pharmacies":
      return (
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" className="h-11 w-11">
          <path d="M7.5 14 10.5 8h19l3 6H7.5Z" fill="#467244" />
          <path
            d="M7.5 14c0 2.1 1.6 3.5 3.5 3.5s3.5-1.4 3.5-3.5c0 2.1 1.6 3.5 3.5 3.5h4c1.9 0 3.5-1.4 3.5-3.5 0 2.1 1.6 3.5 3.5 3.5s3.5-1.4 3.5-3.5"
            fill="#5F8D5C"
          />
          <rect x="9.5" y="17" width="21" height="15.5" rx="2" fill="#467244" />
          <path
            d="M20 20.5v8.5M15.7 24.8h8.6"
            stroke="#F5F8F3"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function HealthChartMiniIcon({
  className = "h-6 w-6",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M4 22h20" stroke="#4D7548" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="6" y="15" width="3.5" height="5" rx="1" fill="#779E70" />
      <rect x="12" y="12" width="3.5" height="8" rx="1" fill="#5D8757" />
      <rect x="18" y="9" width="3.5" height="11" rx="1" fill="#466F41" />
      <path d="M6.5 11.5 13 7.5l4 2 5-4.5" stroke="#466F41" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GreenPinIcon({
  className = "h-5 w-5",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 21s6.5-5.3 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.7 12 21 12 21Z"
        fill="#4A7345"
      />
      <circle cx="12" cy="10.2" r="2.4" fill="#FDFBF6" />
    </svg>
  );
}

export function RedBellIcon({
  className = "h-5 w-5",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 4a5.8 5.8 0 0 0-5.8 5.8v4L4.7 15.7a.7.7 0 0 0 .5 1.1h13.6a.7.7 0 0 0 .5-1.1l-1.5-1.9v-4A5.8 5.8 0 0 0 12 4Z"
        fill="#C0483C"
      />
      <path d="M9.8 18a2.2 2.2 0 0 0 4.4 0" fill="#A6362B" />
    </svg>
  );
}

export function GreenShieldCheckIcon({
  className = "h-7 w-7",
}: {
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 3.5 6 7.5v7.8c0 6.5 4.2 12.1 10 13.7 5.8-1.6 10-7.2 10-13.7V7.5l-10-4Z"
        fill="#486741"
      />
      <path
        d="M12.2 16.2c1.8 1.8 3.2 2.5 5.4 0.3 1.4-1.4 2.2-3 2.6-4.5-1.8.4-3.6 1.2-5 2.6-1 1-2 1.1-3 1.6Z"
        fill="#F7F1E3"
      />
    </svg>
  );
}
