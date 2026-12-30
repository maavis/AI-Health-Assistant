import type { Metadata } from "next";
import Link from "next/link";
import { ConsultationsHub } from "@/components/consultations/ConsultationsHub";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadConsultationsOverview } from "@/lib/consultations/service";

export const metadata: Metadata = {
  title: "Online Doktor Görüşmesi",
  description:
    "Şifayı Kaptım üzerinden rutin sağlık kontrolleriniz için sesli, görüntülü veya yazılı görüşme talebi hazırlayın ve bekleme odasına geçin.",
};

export default async function ConsultationsPage() {
  const overview = await loadConsultationsOverview();

  return (
    <div className="space-y-5">
      <PageHeader
        tone="cream"
        badges={
          <>
            <Badge variant="planned">Sesli, Görüntülü & Yazılı Görüşme</Badge>
            <Badge variant="neutral">Rutin Kontroller İçin</Badge>
          </>
        }
        title={
          <>
            Online Doktor <em className="italic text-[#364f2f]">Görüşmesi</em>
          </>
        }
        description="Acil olmayan rutin kontrolleriniz, ilaç sorularınız veya tahlil değerlendirmeleriniz için görüntülü, sesli ya da yazılı görüşme talebi oluşturabilir; görüşme öncesinde kameranızı ve mikrofonunuzu güvenle hazırlayabilirsiniz."
      />

      {overview.isAuthenticated ? (
        <ConsultationsHub
          schemaReady={overview.schemaReady}
          requests={overview.requests}
          attachableReports={overview.attachableReports}
        />
      ) : (
        <Card className="space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold text-[#2d2a24]">
              Görüşme talebi oluşturmak için giriş yapın
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#464137]">
              Görüşme notlarınız ve eklediğiniz sağlık raporları yalnızca sizin
              hesabınızda güvenle saklanır. Dilerseniz giriş yapmadan önce
              kamera ve mikrofon hazırlık ekranını da deneyebilirsiniz. Acil
              durumlarda lütfen doğrudan{" "}
              <a
                href="tel:112"
                className="font-bold text-[#a82f25] underline underline-offset-2"
              >
                112 Acil Çağrı Merkezi&apos;ni arayın
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login?next=/consultations"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#46613e] px-6 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_8px_rgba(54,79,47,0.18)] transition-colors hover:bg-[#385031]"
            >
              Giriş Yap
            </Link>
            <Link
              href="/consultations/preview"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#cfe0c6] bg-[#eef3e8] px-6 py-2.5 text-[15px] font-semibold text-[#293924] transition-colors hover:bg-[#e1ebd8]"
            >
              Kamera ve Mikrofon Hazırlığını Dene
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#dfd6c5] bg-[#f8f5ee] px-6 py-2.5 text-[15px] font-semibold text-[#2d2a24] transition-colors hover:bg-[#eee7d8]"
            >
              Yeni Hesap Oluştur
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
