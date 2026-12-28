import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export default function ProfileLoading() {
  return (
    <div className="py-10 sm:py-14" aria-busy="true" aria-live="polite">
      <Container className="max-w-3xl space-y-8">
        <div className="space-y-3">
          <div className="h-6 w-36 animate-pulse rounded-full bg-[#e5dccb]" />
          <div className="h-9 w-72 animate-pulse rounded-xl bg-[#e5dccb]" />
          <div className="h-4 w-56 animate-pulse rounded-lg bg-[#e5dccb]" />
        </div>

        <Card className="space-y-5">
          <div className="h-5 w-40 animate-pulse rounded-lg bg-[#e5dccb]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-11 animate-pulse rounded-xl bg-[#e5dccb] sm:col-span-2" />
            <div className="h-11 animate-pulse rounded-xl bg-[#e5dccb]" />
            <div className="h-11 animate-pulse rounded-xl bg-[#e5dccb]" />
          </div>
          <div className="h-24 animate-pulse rounded-xl bg-[#e5dccb]" />
        </Card>
      </Container>
    </div>
  );
}
