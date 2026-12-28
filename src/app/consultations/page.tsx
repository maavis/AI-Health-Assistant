import type { Metadata } from "next";
import Link from "next/link";
import { ConsultationsHub } from "@/components/consultations/ConsultationsHub";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { loadConsultationsOverview } from "@/lib/consultations/service";

export const metadata: Metadata = {
  title: "Online Doktor Görüşmesi",
  description:
    "Şifayı Kaptım üzerinden rutin sağlık kontrolleriniz için sesli, görüntülü veya yazılı görüşme talebi hazırlayın ve bekleme odasına geçin.",
};

export default async function ConsultationsPage() {
  const overview = await loadConsultationsOverview();

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <section className="space-y-3 rounded-3xl border border-[#d6cbb7] bg-[#f5e4de] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="planned">Sesli, Görüntülü & Yazılı Görüşme</Badge>
            <Badge variant="neutral">Rutin Kontroller İçin</Badge>
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2e2b25] sm:text-4xl">
            Online Doktor <em className="italic text-[#4f6148]">Görüşmesi</em>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#403d35] sm:text-lg">
            Acil olmayan rutin kontrolleriniz, ilaç sorularınız veya tahlil
            değerlendirmeleriniz için görüntülü, sesli ya da yazılı görüşme
            talebi oluşturabilir; görüşme öncesinde kameranızı ve
            mikrofonunuzu güvenle hazırlayabilirsiniz.
          </p>
        </section>

        {overview.isAuthenticated ? (
          <ConsultationsHub
            schemaReady={overview.schemaReady}
            requests={overview.requests}
            attachableReports={overview.attachableReports}
          />
        ) : (
          <Card className="space-y-5 bg-[#fffdf9] p-6 sm:p-8">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Görüşme talebi oluşturmak için giriş yapın
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[#403d35]">
                Görüşme notlarınız ve eklediğiniz sağlık raporları yalnızca
                sizin hesabınızda güvenle saklanır. Dilerseniz giriş yapmadan
                önce kamera ve mikrofon hazırlık ekranını da deneyebilirsiniz.
                Acil durumlarda lütfen doğrudan{" "}
                <a
                  href="tel:112"
                  className="font-bold text-[#9c2b23] underline underline-offset-2"
                >
                  112 Acil Çağrı Merkezi&apos;ni arayın
                </a>
                .
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login?next=/consultations"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white hover:bg-[#53664c]"
              >
                Giriş Yap
              </Link>
              <Link
                href="/consultations/preview"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#b7c7ae] bg-[#edf2ea] px-6 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#e0eadb]"
              >
                Kamera ve Mikrofon Hazırlığını Dene
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d6cbb7] bg-[#fffdf9] px-6 py-3 text-base font-semibold text-[#2e2b25] hover:bg-[#ede5d8]"
              >
                Yeni Hesap Oluştur
              </Link>
            </div>
          </Card>
        )}
      </Container>
    </div>
  );
}
