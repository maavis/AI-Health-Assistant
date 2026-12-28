"use client";

interface GlobalErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-[#f7f3ea] p-6 font-sans text-[#403d35] antialiased">
        <main className="w-full max-w-lg space-y-5 rounded-3xl border border-[#dcd2c0] bg-[#fffdf9] p-6 shadow-sm sm:p-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#2e2b25]">
              Uygulama geçici olarak yanıt veremedi
            </h1>
            <p className="text-base leading-relaxed text-[#403d35]">
              Teknik bir kesinti yaşandı. Lütfen birkaç saniye sonra tekrar
              deneyin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#52644b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
            >
              Tekrar Dene
            </button>
            <a
              href="tel:112"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#a62b23] px-5 py-2.5 text-base font-bold text-white hover:bg-[#8c231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c2b23]"
            >
              Acil Durum: 112&apos;yi Ara
            </a>
          </div>

          <p className="border-t border-[#e5dccb] pt-3 text-sm leading-relaxed text-[#5c5549]">
            Şifayı Kaptım tıbbi teşhis veya tedavi yerine geçmez. Acil
            durumlarda lütfen vakit kaybetmeden 112 Acil Çağrı Merkezi&apos;ne
            veya en yakın acil servise başvurun.
          </p>
        </main>
      </body>
    </html>
  );
}
