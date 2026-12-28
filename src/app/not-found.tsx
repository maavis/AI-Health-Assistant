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
            <p className="text-xs font-bold tracking-wider text-[#4f6148] uppercase">
              404 — Sayfa Bulunamadı
            </p>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25] sm:text-3xl">
              Aradığınız sayfa bulunamadı
            </h1>
            <p className="text-base leading-relaxed text-[#403d35]">
              Bağlantı değişmiş veya kaldırılmış olabilir. Aşağıdaki güvenli
              bağlantılardan devam edebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#52644b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Ana Sayfaya Dön
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-2.5 text-base font-semibold text-[#403d35] transition-colors hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Sağlık Hizmetleri
            </Link>
          </div>

          <div
            role="note"
            aria-label="Acil durum yönlendirmesi"
            className="rounded-2xl border border-[#dfb4ae] bg-[#fdf0ee] p-4 text-sm leading-relaxed text-[#7c221b]"
          >
            Acil tıbbi yardım gerekiyorsa lütfen vakit kaybetmeden{" "}
            <a
              href="tel:112"
              className="font-bold text-[#9c2b23] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23]"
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
