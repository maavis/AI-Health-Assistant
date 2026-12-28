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
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Beklenmeyen bir sorun oluştu
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Ana Sayfaya Dön
            </Link>
          </div>

          <div
            role="note"
            aria-label="Acil durum yönlendirmesi"
            className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs leading-relaxed text-rose-950 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100"
          >
            <p className="font-semibold">
              Acil bir sağlık sorununuz varsa bu ekranı beklemeyin:
            </p>
            <p className="mt-1">
              Lütfen doğrudan{" "}
              <a
                href="tel:112"
                className="font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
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
