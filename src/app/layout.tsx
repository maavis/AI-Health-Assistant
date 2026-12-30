import type { Metadata } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RootChrome } from "@/components/layout/RootChrome";
import { appConfig } from "@/lib/config";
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

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="tr" className={`${lora.variable} ${sourceSans.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#f7f3ea] text-[#403d35] antialiased selection:bg-[#d6e0d0] selection:text-[#2e2b25]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#3d6b58] focus:px-4 py-2.5 text-base font-semibold text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#2f5747]"
        >
          Ana içeriğe atla
        </a>
        <RootChrome header={<Header />} footer={<Footer />}>
          {children}
        </RootChrome>
      </body>
    </html>
  );
}
