"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  HeroBottomLeftLeaves,
  SifayiHeartLogo,
  TopRightLeafSprig,
} from "@/components/home/HomeBotanicalArt";
import { HomeDisclaimerBar } from "@/components/home/HomeDisclaimerBar";
import { TextSizeControls } from "@/components/layout/TextSizeControls";
import { appConfig } from "@/lib/config";

interface AuthShellProps {
  readonly children: ReactNode;
}

/**
 * Unified warm cream & sage shell for authentication pages (/login, /register,
 * /reset-password, /reset-password/update) derived directly from the Home design.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#f6f2e8] text-[#2d2a24]">
      {/* Subtle top header matching Home header styling */}
      <header className="relative z-10 border-b border-[#e8e0d1] bg-[#faf6ee]/95 px-4 py-3 sm:px-6 print:hidden">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            <SifayiHeartLogo className="h-10 w-10 transition-transform group-hover:scale-[1.03]" />
            <div className="flex flex-col leading-tight">
              <span className="font-heading text-xl font-bold tracking-tight italic text-[#364f2f]">
                Şifayı Kaptım
              </span>
              <span className="font-heading text-xs italic text-[#4d5f46]">
                {appConfig.slogan}
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <TextSizeControls variant="pill" />
            <a
              href="tel:112"
              className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#ecd1c4] bg-[#fae9df] px-3.5 py-1.5 text-xs font-bold text-[#a82f25] transition-colors hover:bg-[#f5dcd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a82f25]"
            >
              Acil: 112
            </a>
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-4 py-1.5 text-xs font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
            >
              ← Ana Sayfa
            </Link>
          </div>
        </div>
        <TopRightLeafSprig className="pointer-events-none absolute top-1 right-0 hidden h-14 w-10 opacity-80 lg:block" />
      </header>

      {/* Subtle ambient botanical corner art */}
      <HeroBottomLeftLeaves className="pointer-events-none fixed -bottom-4 -left-4 hidden h-44 w-52 opacity-40 lg:block print:hidden" />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 outline-none sm:px-6 sm:py-12"
      >
        <div className="w-full max-w-md">{children}</div>
      </main>

      <div className="relative z-10 mx-auto w-full max-w-[1040px] px-4 pb-6 sm:px-6 print:hidden">
        <HomeDisclaimerBar />
      </div>
    </div>
  );
}
