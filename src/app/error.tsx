"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/layout/Container";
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
    <div className="py-12 sm:py-16">
      <Container className="max-w-xl space-y-6">
        <Card className="space-y-5 p-6 sm:p-8">
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25]">
              Beklenmeyen bir sorun oluştu
            </h1>
            <p className="text-base leading-relaxed text-[#403d35]">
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
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-2.5 text-base font-semibold text-[#403d35] transition-colors hover:bg-[#ede5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Ana Sayfaya Dön
            </Link>
          </div>

          <div
            role="note"
            aria-label="Acil durum yönlendirmesi"
            className="rounded-2xl border border-[#dfb4ae] bg-[#fdf0ee] p-4 text-sm leading-relaxed text-[#7c221b]"
          >
            <p className="font-semibold">
              Acil bir sağlık sorununuz varsa bu ekranı beklemeyin:
            </p>
            <p className="mt-1">
              Lütfen doğrudan{" "}
              <a
                href="tel:112"
                className="font-bold text-[#9c2b23] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23]"
              >
                112 Acil Çağrı Merkezi&apos;ni arayın
              </a>{" "}
              veya en yakın acil servise başvurun.
            </p>
          </div>
        </Card>
      </Container>
    </div>
  );
}
