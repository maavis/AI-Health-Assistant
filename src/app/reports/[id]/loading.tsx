import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export default function ReportDetailLoading() {
  return (
    <div className="py-8 sm:py-12" aria-busy="true" aria-live="polite">
      <Container className="max-w-4xl space-y-6">
        <div className="flex justify-between gap-3">
          <div className="h-10 w-44 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
        <Card className="space-y-5 p-8">
          <div className="h-8 w-80 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </Card>
      </Container>
    </div>
  );
}
