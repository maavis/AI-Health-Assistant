"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  SidebarBottomLeaves,
  SifayiHeartLogo,
} from "@/components/home/HomeBotanicalArt";
import {
  EmergencyPhoneIcon,
  SidebarNavIcon,
  type SidebarIconName,
} from "@/components/home/HomeIcons";
import { cn } from "@/lib/cn";
import { appConfig } from "@/lib/config";

interface HomeSidebarProps {
  readonly unreadNotificationCount: number;
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
}

interface NavLinkItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: SidebarIconName;
  readonly matchPrefixes?: readonly string[];
  readonly isHelp?: boolean;
}

const SIDEBAR_ITEMS: readonly NavLinkItem[] = [
  { id: "home", label: "Ana Sayfa", href: "/", icon: "home" },
  {
    id: "assistant",
    label: "Yapay Zekâ Asistanı",
    href: "/chat",
    icon: "assistant",
    matchPrefixes: ["/chat"],
  },
  {
    id: "medications",
    label: "İlaç Takibi",
    href: "/medications",
    icon: "medications",
    matchPrefixes: ["/medications"],
  },
  {
    id: "health",
    label: "Sağlık Durumum",
    href: "/health-status",
    icon: "health",
    matchPrefixes: ["/health-status"],
  },
  {
    id: "doctors",
    label: "Doktor Görüşmeleri",
    href: "/consultations",
    icon: "doctors",
    matchPrefixes: ["/consultations"],
  },
  {
    id: "notifications",
    label: "Bildirimler",
    href: "/notifications",
    icon: "notifications",
    matchPrefixes: ["/notifications"],
  },
  {
    id: "reports",
    label: "Sağlık Raporları",
    href: "/dashboard",
    icon: "reports",
    matchPrefixes: ["/dashboard", "/reports"],
  },
  {
    id: "services",
    label: "Sağlık Hizmetleri",
    href: "/services",
    icon: "services",
    matchPrefixes: ["/services", "/facilities", "/duty-pharmacies"],
  },
  {
    id: "delivery",
    label: "İlaç Teslimatı",
    href: "/delivery",
    icon: "delivery",
    matchPrefixes: ["/delivery"],
  },
  {
    id: "settings",
    label: "Ayarlar",
    href: "/profile",
    icon: "settings",
    matchPrefixes: ["/profile"],
  },
  { id: "help", label: "Yardım", href: "#yardim", icon: "help", isHelp: true },
];

function isNavItemActive(item: NavLinkItem, pathname: string): boolean {
  if (item.id === "home") {
    return pathname === "/";
  }
  if (!item.matchPrefixes) {
    return pathname === item.href;
  }
  return item.matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function HomeSidebar({
  unreadNotificationCount,
  mobileOpen,
  onCloseMobile,
}: HomeSidebarProps) {
  const pathname = usePathname() || "/";
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen && !helpOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else onCloseMobile();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, helpOpen, onCloseMobile]);

  const sidebarContent = (
    <div className="relative flex h-full flex-col justify-between overflow-y-auto bg-[#faf6ee] px-4 pt-6 pb-5">
      {/* Top: Brand + Navigation */}
      <div className="relative z-10">
        {/* Centered Brand Lockup matching reference */}
        <Link
          href="/"
          onClick={onCloseMobile}
          className="group flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4c6844]"
        >
          <SifayiHeartLogo className="h-[52px] w-[52px] transition-transform group-hover:scale-[1.03]" />
          <span className="font-heading mt-2 block text-[27px] leading-[1.05] font-bold tracking-tight italic text-[#3a5233]">
            Şifayı
            <br />
            Kaptım
          </span>
          <span className="font-heading mt-1.5 block text-[12.5px] italic text-[#4d5f46]">
            {appConfig.slogan}
          </span>
        </Link>

        {/* Navigation Links */}
        <nav aria-label="Ana menü" className="mt-6 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const isNotifications = item.id === "notifications";
            const isActive = isNavItemActive(item, pathname);

            if (item.isHelp) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onCloseMobile();
                    setHelpOpen(true);
                  }}
                  className="flex min-h-[40px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[14px] font-medium text-[#37332b] transition-colors hover:bg-[#efe9dc] hover:text-[#23201b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
                >
                  <SidebarNavIcon name={item.icon} />
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[40px] items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]",
                  isActive
                    ? "bg-gradient-to-r from-[#d8e3cf] to-[#e4ebd9] font-semibold text-[#293924] shadow-[inset_0_0_0_1px_rgba(92,124,82,0.16)]"
                    : "font-medium text-[#37332b] hover:bg-[#efe9dc] hover:text-[#23201b]",
                )}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-[#4b6a42]"
                  />
                ) : null}

                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      isActive ? "text-[#3f5e37]" : "text-[#4c473e]",
                    )}
                  >
                    <SidebarNavIcon name={item.icon} active={isActive} />
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>

                {isNotifications && unreadNotificationCount > 0 ? (
                  <span
                    aria-label={`${unreadNotificationCount} okunmamış bildirim`}
                    className="inline-flex min-h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#c0392b] px-1.5 text-[11px] font-bold text-white"
                  >
                    {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Decorative botanical leaves + 112 Emergency Card */}
      <div className="relative mt-8 pt-6">
        <SidebarBottomLeaves className="pointer-events-none absolute -right-4 -bottom-5 -left-4 h-52 w-[calc(100%+2rem)] opacity-95" />

        <a
          href="tel:112"
          aria-label="Acil Durum 112 Arayın"
          className="relative z-10 flex items-center gap-3.5 rounded-[18px] border border-[#ecd1c4] bg-[#fae9df]/95 px-4 py-3.5 shadow-[0_2px_8px_rgba(166,49,39,0.06)] transition-colors hover:bg-[#f7dfd2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a82f25]"
        >
          <EmergencyPhoneIcon className="h-9 w-9 shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="text-[12px] font-semibold text-[#a82f25]">
              Acil Durum
            </span>
            <span className="text-[28px] leading-none font-bold tracking-tight text-[#a82f25]">
              112
            </span>
            <span className="mt-0.5 text-[12.5px] font-medium text-[#4a322c]">
              Arayın
            </span>
          </div>
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed Desktop Sidebar */}
      <aside
        aria-label="Sol gezinme menüsü"
        className="sticky top-0 hidden h-screen w-[238px] shrink-0 border-r border-[#e7dfd0] lg:flex lg:flex-col xl:w-[248px] print:hidden"
      >
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gezinme menüsü"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#2d2a24]/40 backdrop-blur-[1px]"
          />
          <div className="relative z-10 flex h-full w-[268px] max-w-[85vw] flex-col border-r border-[#e7dfd0] bg-[#faf6ee] shadow-2xl">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Menüyü kapat"
              className="absolute top-3 right-3 z-20 inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#fdfbf6] text-sm font-semibold text-[#3a352c] hover:bg-[#efe8da]"
            >
              ✕
            </button>
            {sidebarContent}
          </div>
        </div>
      ) : null}

      {/* Accessible Quick Help Modal */}
      {helpOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-help-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d2a24]/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setHelpOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-[#dfd6c5] bg-[#fdfbf6] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="home-help-modal-title"
                className="font-heading text-xl font-semibold text-[#2d2a24]"
              >
                Yardım ve Hızlı Rehber
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Yardım penceresini kapat"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[#dfd6c5] text-[#454036] hover:bg-[#efe8da]"
              >
                ✕
              </button>
            </div>

            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#454036]">
              <li>
                <strong>Yazı Boyutu:</strong> Sağ üstteki{" "}
                <strong>A / A+ / A++</strong> butonlarıyla tüm sayfa yazılarını
                anında büyütebilirsiniz.
              </li>
              <li>
                <strong>Yapay Zekâ Asistanı:</strong> Şikâyetlerinizi yazarak
                veya sesli olarak anlatabilir, doktor görüşmeniz için düzenli
                rapor oluşturabilirsiniz.
              </li>
              <li>
                <strong>Acil Durum:</strong> Göğüs ağrısı, nefes darlığı veya
                ani bayılma gibi acil belirtilerde doğrudan{" "}
                <strong className="text-[#a82f25]">112</strong>&apos;yi arayın.
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[#ebe3d4] pt-4">
              <Link
                href="/chat"
                onClick={() => setHelpOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#4b6742] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3d5635]"
              >
                Asistana Sor
              </Link>
              <Link
                href="/facilities?category=emergency"
                onClick={() => setHelpOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f7f3ea] px-4 py-2 text-xs font-semibold text-[#2d2a24] hover:bg-[#ede5d6]"
              >
                Acil Servisler
              </Link>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#dfd6c5] px-4 py-2 text-xs font-semibold text-[#454036] hover:bg-[#efe8da]"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
