"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ErrorPageProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log only non-PHI digest metadata for diagnostics; never log raw user/health data.
    if (error.digest) {
      console.warn(
        JSON.stringify({
          event: "client_route_error_boundary",
          digest: error.digest,
        }),
      );
    }
  }, [error.digest]);

  return (
    <div className="mx-auto max-w-xl py-8">
      <Card className="space-y-5 p-6 sm:p-8">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-[#2d2a24]">
            Beklenmeyen bir sorun oluştu
          </h1>
          <p className="text-[15px] leading-relaxed text-[#464137]">
            İsteğiniz şu anda tamamlanamadı. Sayfayı yeniden deneyebilir veya
            ana sayfaya dönebilirsiniz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={reset}>
            Tekrar Dene
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-5 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>

        <div
          role="note"
          aria-label="Acil durum yönlendirmesi"
          className="rounded-[18px] border border-[#e8bdb7] bg-[#fdf1ef] p-4 text-sm leading-relaxed text-[#7c221b]"
        >
          <p className="font-semibold">
            Acil bir sağlık sorununuz varsa bu ekranı beklemeyin:
          </p>
          <p className="mt-1">
            Lütfen doğrudan{" "}
            <a
              href="tel:112"
              className="font-bold text-[#a82f25] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a82f25]"
            >
              112 Acil Çağrı Merkezi&apos;ni arayın
            </a>{" "}
            veya en yakın acil servise başvurun.
          </p>
        </div>
      </Card>
    </div>
  );
}
