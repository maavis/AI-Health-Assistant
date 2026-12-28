import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/layout/Container";
import { appConfig } from "@/lib/config";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md print:hidden dark:border-slate-800/80 dark:bg-slate-950/85">
      <Container className="flex h-16 items-center justify-between gap-2 sm:gap-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-teal-50 shadow-xs"
          >
            +
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-slate-50">
              {appConfig.name}
            </span>
            <span className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              Güvenli Sağlık Asistanı
            </span>
          </div>
        </Link>

        <nav
          aria-label="Ana gezinme"
          className="flex shrink-0 items-center gap-0.5 sm:gap-1.5"
        >
          <Badge variant="active" className="hidden lg:inline-flex">
            Faz 9 · Rapor & Panel
          </Badge>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center rounded-xl px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-3 sm:text-sm dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Panel
          </Link>
          <Link
            href="/chat"
            className="inline-flex min-h-[44px] items-center rounded-xl px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-3 sm:text-sm dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Sohbet
          </Link>
          <Link
            href="/facilities"
            className="hidden min-h-[44px] items-center rounded-xl px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:inline-flex sm:px-3 sm:text-sm dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Kuruluşlar
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-[44px] items-center rounded-xl px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-3 sm:text-sm dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Profil
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-700 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-3.5 sm:text-sm dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Giriş
          </Link>
        </nav>
      </Container>
    </header>
  );
}
