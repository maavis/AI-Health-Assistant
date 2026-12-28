import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Parola Sıfırlama",
  description: "AI Health Assistant hesabınız için parola sıfırlama talebi.",
};

export default function ResetPasswordPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Parola Sıfırlama
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            E-posta adresinize güvenli bir sıfırlama bağlantısı gönderelim.
          </p>
        </div>

        <Card>
          <ResetPasswordForm />
        </Card>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Parolanızı hatırladınız mı?{" "}
          <Link
            href="/login"
            className="font-semibold text-teal-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-300"
          >
            Giriş ekranına dönün
          </Link>
        </p>
      </Container>
    </div>
  );
}
