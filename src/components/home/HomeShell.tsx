"use client";

import { useState, type ReactNode } from "react";
import { HomeDisclaimerBar } from "@/components/home/HomeDisclaimerBar";
import { HomeSidebar } from "@/components/home/HomeSidebar";
import { HomeTopHeader } from "@/components/home/HomeTopHeader";
import type { NotificationRow } from "@/types/database";

interface HomeShellProps {
  readonly isAuthenticated: boolean;
  readonly displayName: string | null;
  readonly email: string | null;
  readonly greetingPrefix: string;
  readonly unreadNotificationCount: number;
  readonly recentNotifications: readonly NotificationRow[];
  readonly showBottomDisclaimer?: boolean;
  readonly children: ReactNode;
}

export function HomeShell({
  isAuthenticated,
  displayName,
  email,
  greetingPrefix,
  unreadNotificationCount,
  recentNotifications,
  showBottomDisclaimer = false,
  children,
}: HomeShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-[#f6f2e8] text-[#2d2a24]">
      <HomeSidebar
        unreadNotificationCount={unreadNotificationCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <HomeTopHeader
          isAuthenticated={isAuthenticated}
          displayName={displayName}
          email={email}
          greetingPrefix={greetingPrefix}
          unreadNotificationCount={unreadNotificationCount}
          recentNotifications={recentNotifications}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-5 outline-none sm:px-6 lg:px-7 lg:py-6 print:p-0"
        >
          <div className="mx-auto max-w-[1220px] space-y-5 print:max-w-none">
            {children}
            {showBottomDisclaimer ? (
              <div className="pt-2">
                <HomeDisclaimerBar />
              </div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
