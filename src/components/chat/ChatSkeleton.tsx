import { Container } from "@/components/layout/Container";

export function ChatSkeleton() {
  return (
    <div className="py-4 sm:py-6" aria-busy="true" aria-live="polite">
      <Container className="max-w-6xl">
        <div className="flex h-[calc(100dvh-8.5rem)] min-h-[540px] gap-4">
          <div className="hidden w-72 shrink-0 flex-col gap-3 rounded-3xl border border-[#dcd2c0] bg-[#fffdf9] p-4 lg:flex">
            <div className="h-5 w-32 animate-pulse rounded-lg bg-[#e5dccb]" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-[#e5dccb]" />
            <div className="space-y-2 pt-2">
              <div className="h-12 animate-pulse rounded-xl bg-[#e5dccb]" />
              <div className="h-12 animate-pulse rounded-xl bg-[#e5dccb]" />
              <div className="h-12 animate-pulse rounded-xl bg-[#e5dccb]" />
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-3xl border border-[#dcd2c0] bg-[#fffdf9] p-4">
            <div className="space-y-3">
              <div className="h-6 w-52 animate-pulse rounded-lg bg-[#e5dccb]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-[#e5dccb]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="h-24 animate-pulse rounded-2xl bg-[#e5dccb]" />
              <div className="h-24 animate-pulse rounded-2xl bg-[#e5dccb]" />
            </div>
            <div className="h-14 w-full animate-pulse rounded-xl bg-[#e5dccb]" />
          </div>
        </div>
      </Container>
    </div>
  );
}
