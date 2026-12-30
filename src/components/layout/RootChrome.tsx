"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HomeShell } from "@/components/home/HomeShell";
import { AuthShell } from "@/components/layout/AuthShell";
import type { AppShellContextData } from "@/lib/home/shellContext";

interface RootChromeProps {
  readonly shellContext: AppShellContextData;
  readonly children: ReactNode;
}

function isAuthRoute(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/reset-password" ||
    pathname.startsWith("/reset-password/")
  );
}

/**
 * Unifies the entire application under the Home reference design language:
 * - "/": renders its own dedicated HomeShell (unchanged reference dashboard).
 * - Auth routes (/login, /register, /reset-password*): renders warm cream AuthShell.
 * - All inner app routes: renders the exact same Sidebar + Top Header + Disclaimer HomeShell.
 */
export function RootChrome({ shellContext, children }: RootChromeProps) {
  const pathname = usePathname() || "/";

  if (pathname === "/") {
    return <>{children}</>;
  }

  if (isAuthRoute(pathname)) {
    return <AuthShell>{children}</AuthShell>;
  }

  return (
    <HomeShell
      isAuthenticated={shellContext.isAuthenticated}
      displayName={shellContext.displayName}
      email={shellContext.email}
      greetingPrefix={shellContext.greetingPrefix}
      unreadNotificationCount={shellContext.unreadNotificationCount}
      recentNotifications={shellContext.recentNotifications}
      showBottomDisclaimer
    >
      {children}
    </HomeShell>
  );
}
