"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface RootChromeProps {
  readonly header: ReactNode;
  readonly footer: ReactNode;
  readonly children: ReactNode;
}

/**
 * Renders the standard site Header and Footer on sub-pages, while letting the
 * home dashboard ("/") render its dedicated reference sidebar + greeting shell
 * without duplicate headers or footers.
 */
export function RootChrome({ header, footer, children }: RootChromeProps) {
  const pathname = usePathname();
  const isHomeDashboard = pathname === "/";

  if (isHomeDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      {footer}
    </>
  );
}
