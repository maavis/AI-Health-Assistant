"use client";

interface GlobalErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 p-6 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-50">
        <main className="w-full max-w-lg space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Uygulama geçici olarak yanıt veremedi
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Teknik bir kesinti yaşandı. Lütfen birkaç saniye sonra tekrar
              deneyin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Tekrar Dene
            </button>
            <a
              href="tel:112"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Acil Durum: 112&apos;yi Ara
            </a>
          </div>

          <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
            AI Health Assistant tıbbi teşhis veya tedavi yerine geçmez. Acil
            durumlarda lütfen vakit kaybetmeden 112 Acil Çağrı Merkezi&apos;ne
            veya en yakın acil servise başvurun.
          </p>
        </main>
      </body>
    </html>
  );
}
