import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { SifayiHeartLogo } from "@/components/home/HomeBotanicalArt";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Parola Sıfırlama",
  description: "Şifayı Kaptım hesabınız için parola sıfırlama talebi.",
};

export default function ResetPasswordPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center space-y-2.5 text-center">
        <SifayiHeartLogo className="h-14 w-14" />
        <Badge variant="neutral">Hesap Güvenliği</Badge>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2d2a24]">
          Parola <em className="italic text-[#364f2f]">Sıfırlama</em>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#5c564b]">
          E-posta adresinize güvenli bir parola yenileme bağlantısı gönderelim.
        </p>
      </div>

      <Card className="rounded-[24px] p-6 shadow-[0_6px_24px_rgba(62,56,44,0.06)] sm:p-7">
        <ResetPasswordForm />
      </Card>

      <p className="text-center text-[15px] text-[#5c564b]">
        Parolanızı hatırladınız mı?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#364f2f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          Giriş ekranına dönün
        </Link>
      </p>
    </div>
  );
}
