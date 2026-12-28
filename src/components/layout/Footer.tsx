import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { BrandLockup } from "@/components/ui/BrandLogo";
import { appConfig } from "@/lib/config";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#dcd2c0] bg-[#ede5d8] py-8 print:hidden">
      <Container className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <BrandLockup size="sm" showSlogan />
            <p className="max-w-xl text-sm leading-relaxed text-[#403d35]">
              {appConfig.name} bilgilendirme ve kişisel sağlık takibi amaçlıdır;
              tıbbi teşhis veya doktor muayenesi yerine geçmez. Acil
              durumlarda lütfen{" "}
              <a
                href="tel:112"
                className="font-bold text-[#9c2b23] underline underline-offset-2"
              >
                112 Acil Çağrı Merkezi&apos;ni arayın
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#4f6148]">
            <Link href="/health-status" className="hover:underline">
              Sağlık Durumum
            </Link>
            <Link href="/medications" className="hover:underline">
              İlaçlarım
            </Link>
            <Link href="/consultations" className="hover:underline">
              Doktor Görüşmeleri
            </Link>
            <Link href="/notifications" className="hover:underline">
              Bildirimler
            </Link>
            <Link href="/duty-pharmacies" className="hover:underline">
              Nöbetçi Eczaneler
            </Link>
          </div>
        </div>

        <p className="border-t border-[#dcd2c0] pt-4 text-xs text-[#645e53]">
          &copy; {currentYear} {appConfig.name} · {appConfig.slogan} Kişisel
          sağlık verileriniz yalnızca kendi oturumunuzda (RLS korumalı)
          saklanır.
        </p>
      </Container>
    </footer>
  );
}
