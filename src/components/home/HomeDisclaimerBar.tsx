"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DisclaimerCornerLeaves } from "@/components/home/HomeBotanicalArt";
import { GreenShieldCheckIcon } from "@/components/home/HomeIcons";

export function HomeDisclaimerBar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <aside
        aria-label="Tıbbi sorumluluk uyarısı"
        className="relative overflow-hidden rounded-[18px] border border-[#e7dac1] bg-gradient-to-r from-[#f7eedc] via-[#f5ebd6] to-[#f2e7cf] px-4 py-3.5 shadow-[0_1px_4px_rgba(62,56,44,0.03)] sm:px-5 print:hidden"
      >
        <div className="relative z-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 sm:items-center">
            <GreenShieldCheckIcon className="mt-0.5 h-7 w-7 shrink-0 sm:mt-0" />
            <div className="min-w-0">
              <p className="text-[14px] leading-snug font-bold text-[#2d2a24]">
                Unutmayın!
              </p>
              <p className="text-[13px] leading-snug text-[#464137]">
                Bu platform tanı veya tedavi amacı taşımaz. Sağlık sorunlarınız
                için mutlaka bir doktora başvurun.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#dfd2b9] bg-[#fdfaf3] px-4 py-1.5 text-xs font-semibold text-[#2d2a24] shadow-2xs transition-colors hover:bg-[#f2e8d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] sm:mr-10 sm:self-center"
          >
            <span>Daha Fazla Bilgi</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <DisclaimerCornerLeaves className="pointer-events-none absolute -right-1 -bottom-2 h-16 w-20 opacity-90" />
      </aside>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="disclaimer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d2a24]/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#dfd6c5] bg-[#fdfbf6] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GreenShieldCheckIcon className="h-7 w-7 shrink-0" />
                <h2
                  id="disclaimer-modal-title"
                  className="font-heading text-xl font-semibold text-[#2d2a24]"
                >
                  Tıbbi Sorumluluk ve Güvenlik Bilgilendirmesi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Pencereyi kapat"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[#dfd6c5] text-[#454036] hover:bg-[#efe8da]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#454036]">
              <p>
                <strong>Şifayı Kaptım</strong> kişisel sağlık takibi, ilaç
                düzeni ve doktor görüşmesine hazırlık amaçlı genel bilgilendirme
                sunar; kesinlikle <strong>tıbbi teşhis koymaz</strong>, ilaç
                veya doz önermez ve hekim muayenesinin yerini almaz.
              </p>
              <p>
                Göğüs ağrısı, nefes darlığı, ani bilinç kaybı, felç belirtileri,
                şiddetli alerjik reaksiyon veya yoğun kanama gibi acil
                belirtilerde zaman kaybetmeden{" "}
                <strong className="text-[#a62d24]">112 Acil Çağrı Merkezi</strong>
                &apos;ni arayın.
              </p>
              <p>
                Kişisel sağlık verileriniz PostgreSQL Row Level Security (RLS)
                kurallarıyla yalnızca kendi hesabınıza izole edilir ve üçüncü
                taraflarla paylaşılmaz.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#ebe3d4] pt-4">
              <a
                href="tel:112"
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#b8372c] px-4 py-2 text-xs font-bold text-white hover:bg-[#9b2c23]"
              >
                Acil: 112&apos;yi Ara
              </a>
              <Link
                href="/facilities?category=emergency"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#dcd2c0] bg-[#f7f3ea] px-4 py-2 text-xs font-semibold text-[#2d2a24] hover:bg-[#ede5d6]"
              >
                Acil Servisleri Gör
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#4b6742] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3d5635]"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
