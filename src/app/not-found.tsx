import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Sayfa Bulunamadı",
  description: "Aradığınız sayfa bulunamadı.",
};

export default function NotFoundPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-xl space-y-6">
        <Card className="space-y-5 p-6 sm:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-300">
              404 — Sayfa Bulunamadı
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              Aradığınız sayfa bulunamadı
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Bağlantı değişmiş veya kaldırılmış olabilir. Aşağıdaki güvenli
              bağlantılardan devam edebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Ana Sayfaya Dön
            </Link>
            <Link
              href="/facilities"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Sağlık Kuruluşları
            </Link>
          </div>

          <div
            role="note"
            aria-label="Acil durum yönlendirmesi"
            className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs leading-relaxed text-rose-950 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100"
          >
            Acil tıbbi yardım gerekiyorsa lütfen vakit kaybetmeden{" "}
            <a
              href="tel:112"
              className="font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              112 Acil Çağrı Merkezi&apos;ni arayın
            </a>{" "}
            veya en yakın acil servise başvurun.
          </div>
        </Card>
      </Container>
    </div>
  );
}
