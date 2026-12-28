import { Container } from "@/components/layout/Container";
import { appConfig } from "@/lib/config";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 bg-white py-6 print:hidden dark:border-slate-800/80 dark:bg-slate-950">
      <Container className="flex flex-col items-center justify-between gap-2 text-center text-xs text-slate-500 sm:flex-row sm:text-left dark:text-slate-400">
        <p>
          &copy; {currentYear} {appConfig.name}. Tüm hakları saklıdır.
        </p>
        <p>Next.js App Router · TypeScript Strict Mode · Tailwind CSS</p>
      </Container>
    </footer>
  );
}

