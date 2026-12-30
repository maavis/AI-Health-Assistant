import type { Metadata } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import { RootChrome } from "@/components/layout/RootChrome";
import { appConfig } from "@/lib/config";
import { loadAppShellContext } from "@/lib/home/shellContext";
import "./globals.css";

const lora = Lora({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appConfig.url),
  title: {
    default: `${appConfig.name} — ${appConfig.slogan}`,
    template: `%s | ${appConfig.name}`,
  },
  description: appConfig.description,
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: appConfig.url,
    siteName: appConfig.name,
    title: `${appConfig.name} — ${appConfig.slogan}`,
    description: appConfig.description,
  },
  twitter: {
    card: "summary",
    title: `${appConfig.name} — ${appConfig.slogan}`,
    description: appConfig.description,
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const shellContext = await loadAppShellContext();

  return (
    <html lang="tr" className={`${lora.variable} ${sourceSans.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#f6f2e8] text-[#2d2a24] antialiased selection:bg-[#dce5d3] selection:text-[#293924]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#46613e] focus:px-4 focus:py-2.5 text-base font-semibold text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#385031]"
        >
          Ana içeriğe atla
        </a>
        <RootChrome shellContext={shellContext}>{children}</RootChrome>
      </body>
    </html>
  );
}
