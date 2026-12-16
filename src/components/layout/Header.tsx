import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/layout/Container";
import { appConfig } from "@/lib/config";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-teal-50 shadow-xs"
          >
            +
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-slate-50">
              {appConfig.name}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Temel Altyapı
            </span>
          </div>
        </div>

        <Badge variant="active">Faz 2 · Temel Altyapı</Badge>
      </Container>
    </header>
  );
}

