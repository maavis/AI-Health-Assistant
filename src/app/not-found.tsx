import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Sayfa Bulunamadı",
  description: "Aradığınız sayfa bulunamadı.",
};

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-8">
      <Card className="space-y-5 p-6 sm:p-8">
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-wider text-[#364f2f] uppercase">
            404 — Sayfa Bulunamadı
          </p>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-[#2d2a24] sm:text-3xl">
            Aradığınız sayfa bulunamadı
          </h1>
          <p className="text-[15px] leading-relaxed text-[#464137]">
            Bağlantı değişmiş veya kaldırılmış olabilir. Aşağıdaki güvenli
            bağlantılardan devam edebilirsiniz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            Ana Sayfaya Dön
          </Link>
          <Link
            href="/services"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-5 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            Sağlık Hizmetleri
          </Link>
        </div>

        <div
          role="note"
          aria-label="Acil durum yönlendirmesi"
          className="rounded-[18px] border border-[#e8bdb7] bg-[#fdf1ef] p-4 text-sm leading-relaxed text-[#7c221b]"
        >
          Acil tıbbi yardım gerekiyorsa lütfen vakit kaybetmeden{" "}
          <a
            href="tel:112"
            className="font-bold text-[#a82f25] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a82f25]"
          >
            112 Acil Çağrı Merkezi&apos;ni arayın
          </a>{" "}
          veya en yakın acil servise başvurun.
        </div>
      </Card>
    </div>
  );
}
