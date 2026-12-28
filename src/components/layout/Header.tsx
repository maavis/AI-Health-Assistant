import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout/Container";
import { HeaderAuthButton } from "@/components/layout/HeaderAuthButton";
import { TextSizeControls } from "@/components/layout/TextSizeControls";
import { HeaderNotificationBell } from "@/components/notifications/HeaderNotificationBell";
import { BrandLockup } from "@/components/ui/BrandLogo";

const NAV_ITEMS: readonly {
  readonly href: string;
  readonly label: string;
  readonly icon:
    | "home"
    | "health"
    | "meds"
    | "delivery"
    | "services"
    | "consultations"
    | "ai"
    | "profile";
}[] = [
  { href: "/", label: "Ana Sayfa", icon: "home" },
  { href: "/health-status", label: "Sağlık Durumum", icon: "health" },
  { href: "/medications", label: "İlaçlarım", icon: "meds" },
  { href: "/delivery", label: "Teslimat Takibi", icon: "delivery" },
  { href: "/services", label: "Sağlık Hizmetleri", icon: "services" },
  { href: "/consultations", label: "Doktor Görüşmesi", icon: "consultations" },
  { href: "/chat", label: "AI Asistanım", icon: "ai" },
  { href: "/profile", label: "Profilim", icon: "profile" },
];

function NavIcon({
  icon,
}: {
  readonly icon:
    | "home"
    | "health"
    | "meds"
    | "delivery"
    | "services"
    | "consultations"
    | "ai"
    | "profile";
}) {
  switch (icon) {
    case "home":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 9.5V20h14V9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "health":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "meds":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <rect x="4" y="6" width="16" height="12" rx="6" />
          <path d="M12 6v12" />
        </svg>
      );
    case "delivery":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" strokeLinejoin="round" />
          <circle cx="7.5" cy="17.5" r="2" />
          <circle cx="17.5" cy="17.5" r="2" />
        </svg>
      );
    case "services":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 7v6M9 10h6" strokeLinecap="round" />
        </svg>
      );
    case "consultations":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <rect x="3" y="6" width="13" height="12" rx="2.5" />
          <path d="m16 10 5-2.5v9L16 14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "ai":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "profile":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" strokeLinecap="round" />
        </svg>
      );
  }
}

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-[#dcd2c0] bg-[#f7f3ea]/95 backdrop-blur-md print:hidden">
      <Container className="py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
          >
            <BrandLockup size="md" showSlogan />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <TextSizeControls />
            <Suspense
              fallback={
                <Link
                  href="/notifications"
                  aria-label="Bildirimler"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#d6cbb7] bg-[#fffdf9] text-[#403d35]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    className="h-5 w-5"
                  >
                    <path
                      d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              }
            >
              <HeaderNotificationBell />
            </Suspense>
            <a
              href="tel:112"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#dfb4ae] bg-[#fdf1ef] px-3.5 py-2 text-sm font-bold text-[#9c2b23] transition-colors hover:bg-[#fae2de] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23]"
            >
              Acil: 112
            </a>
            <Suspense
              fallback={
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#687c60] px-4 py-2 text-sm font-semibold text-white"
                >
                  Giriş Yap
                </Link>
              }
            >
              <HeaderAuthButton />
            </Suspense>
          </div>
        </div>

        <nav
          aria-label="Ana gezinme"
          className="mt-3 flex flex-wrap items-center gap-1 border-t border-[#e5dccb] pt-2.5"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#403d35] transition-colors hover:bg-[#ede5d8] hover:text-[#2e2b25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              <NavIcon icon={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
