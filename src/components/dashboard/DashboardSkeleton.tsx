import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export function DashboardSkeleton() {
  return (
    <div className="py-8 sm:py-12" aria-busy="true" aria-live="polite">
      <Container className="max-w-6xl space-y-8">
        <div className="space-y-2">
          <div className="h-6 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-9 w-72 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="space-y-3">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </Card>
          <Card className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </Card>
          <Card className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </Card>
        </div>

        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </Container>
    </div>
  );
}
