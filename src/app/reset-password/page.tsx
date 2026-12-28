import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Parola Sıfırlama",
  description: "Şifayı Kaptım hesabınız için parola sıfırlama talebi.",
};

export default function ResetPasswordPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25] sm:text-3xl">
            Parola Sıfırlama
          </h1>
          <p className="text-base text-[#5c5549]">
            E-posta adresinize güvenli bir sıfırlama bağlantısı gönderelim.
          </p>
        </div>

        <Card>
          <ResetPasswordForm />
        </Card>

        <p className="text-center text-base text-[#5c5549]">
          Parolanızı hatırladınız mı?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#4f6148] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
          >
            Giriş ekranına dönün
          </Link>
        </p>
      </Container>
    </div>
  );
}
