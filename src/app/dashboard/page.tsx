import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardServer } from "@/components/dashboard/DashboardServer";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const metadata: Metadata = {
  title: "Kullanıcı Paneli",
  description:
    "Sağlık raporlarınızı, görüşme geçmişinizi ve profil özetinizi yönetin.",
};

interface DashboardPageProps {
  readonly searchParams: Promise<{
    readonly q?: string;
    readonly dateRange?: string;
    readonly page?: string;
  }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardServer searchParams={params} />
    </Suspense>
  );
}
