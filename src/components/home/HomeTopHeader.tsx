"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TopRightLeafSprig } from "@/components/home/HomeBotanicalArt";
import {
  SageHeartMiniIcon,
  WarmSunIcon,
} from "@/components/home/HomeIcons";
import { TextSizeControls } from "@/components/layout/TextSizeControls";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { signOutAction } from "@/lib/auth/actions";
import type { NotificationRow } from "@/types/database";

interface HomeTopHeaderProps {
  readonly isAuthenticated: boolean;
  readonly displayName: string | null;
  readonly email: string | null;
  readonly greetingPrefix: string;
  readonly unreadNotificationCount: number;
  readonly recentNotifications: readonly NotificationRow[];
  readonly onOpenMobileMenu: () => void;
}

function getInitials(name: string | null, email: string | null): string {
  const source = name?.trim() || email?.split("@")[0] || "";
  if (!source) return "";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toLocaleUpperCase("tr-TR");
  }
  return source.slice(0, 2).toLocaleUpperCase("tr-TR");
}

export function HomeTopHeader({
  isAuthenticated,
  displayName,
  email,
  greetingPrefix,
  unreadNotificationCount,
  recentNotifications,
  onOpenMobileMenu,
}: HomeTopHeaderProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileMenuOpen]);

  const initials = getInitials(displayName, email);

  return (
    <header className="relative border-b border-[#e8e0d1] bg-[#f8f4eb]/95 px-4 py-3.5 sm:px-6 lg:px-7 print:hidden">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile Drawer Trigger + Sun + Greeting */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Gezinme menüsünü aç"
            className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-[#dfd6c5] bg-[#fdfbf6] text-[#3a352c] transition-colors hover:bg-[#efe8da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] lg:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>

          <WarmSunIcon className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />

          <div className="min-w-0">
            <p className="text-[13px] leading-tight font-medium text-[#5c564b]">
              {greetingPrefix}
            </p>
            <p className="font-heading mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[17px] leading-snug text-[#2d2a24] sm:text-[21px]">
              {displayName ? (
                <>
                  <span>Sağlıklı günler dileriz,</span>
                  <span className="font-semibold text-[#3f5937]">
                    {displayName}
                  </span>
                </>
              ) : !isAuthenticated ? (
                <>
                  <span>Sağlıklı günler dileriz,</span>
                  <span className="font-semibold text-[#3f5937]">
                    Hoş Geldiniz
                  </span>
                </>
              ) : (
                <span>Sağlıklı günler dileriz</span>
              )}
              <SageHeartMiniIcon className="inline-block h-[18px] w-[18px] shrink-0" />
            </p>
          </div>
        </div>

        {/* Right: A/A+/A++ + Divider + Notification Bell + Profile Avatar */}
        <div className="flex items-center gap-2.5 sm:gap-3 lg:pr-6">
          <TextSizeControls variant="pill" />

          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-[#dfd6c5] sm:inline-block"
          />

          <NotificationBell
            variant="minimal"
            isAuthenticated={isAuthenticated}
            initialUnreadCount={unreadNotificationCount}
            initialNotifications={recentNotifications}
          />

          {/* Profile Avatar + Account Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              aria-label={
                isAuthenticated
                  ? `Hesap menüsü: ${displayName ?? email ?? "Kullanıcı"}`
                  : "Hesap ve giriş menüsü"
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-[#ece4d5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#dfd6c5] bg-gradient-to-br from-[#e2eadb] to-[#cfdcc5] text-sm font-bold text-[#354c2e] shadow-2xs">
                {isAuthenticated && initials ? (
                  initials
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    className="h-5 w-5 text-[#3c5334]"
                  >
                    <circle cx="12" cy="8.5" r="3.5" />
                    <path d="M5 19.5a7 7 0 0 1 14 0" strokeLinecap="round" />
                  </svg>
                )}
              </span>

              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 text-[#4c473e]"
              >
                <path
                  d="m6 8 4 4 4-4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {profileMenuOpen ? (
              <div
                role="menu"
                aria-label="Kullanıcı hesap seçenekleri"
                className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-[#dcd2c0] bg-[#fdfbf6] p-2 shadow-lg"
              >
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-[#ebe3d4] px-3 py-2">
                      <p className="truncate text-sm font-bold text-[#2d2a24]">
                        {displayName || "Kayıtlı Kullanıcı"}
                      </p>
                      {email ? (
                        <p className="truncate text-xs text-[#5e584d]">
                          {email}
                        </p>
                      ) : null}
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-sm font-medium text-[#2d2a24] hover:bg-[#f2ece0]"
                      >
                        Profilim ve Ayarlar
                      </Link>
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-sm font-medium text-[#2d2a24] hover:bg-[#f2ece0]"
                      >
                        Sağlık Raporlarım
                      </Link>
                      <Link
                        href="/notifications"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-sm font-medium text-[#2d2a24] hover:bg-[#f2ece0]"
                      >
                        Bildirim Merkezi
                      </Link>
                    </div>
                    <div className="mt-1 border-t border-[#ebe3d4] pt-1">
                      <form action={signOutAction}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="flex min-h-[38px] w-full items-center rounded-xl px-3 py-1.5 text-left text-sm font-semibold text-[#a82f25] hover:bg-[#fae9e2]"
                        >
                          Güvenli Çıkış Yap
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="space-y-1 p-1">
                    <p className="px-2 py-1 text-xs leading-relaxed text-[#5c564b]">
                      İlaç takibi, ölçümler ve kişisel bildirimler için giriş
                      yapın.
                    </p>
                    <Link
                      href="/login"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex min-h-[38px] items-center justify-center rounded-xl bg-[#4b6742] px-3 py-2 text-sm font-semibold text-white hover:bg-[#3d5635]"
                    >
                      Giriş Yap
                    </Link>
                    <Link
                      href="/register"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex min-h-[38px] items-center justify-center rounded-xl border border-[#dcd2c0] bg-[#f8f4eb] px-3 py-2 text-sm font-semibold text-[#2d2a24] hover:bg-[#ede5d6]"
                    >
                      Hesap Oluştur
                    </Link>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Decorative top-right leaf sprig matching reference */}
      <TopRightLeafSprig className="pointer-events-none absolute top-1 right-0 hidden h-16 w-11 opacity-85 lg:block" />
    </header>
  );
}
