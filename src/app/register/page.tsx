import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Container } from "@/components/layout/Container";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Hesap Oluştur",
  description:
    "AI Health Assistant için güvenli ve KVKK uyumlu kullanıcı hesabı oluşturun.",
};

export default function RegisterPage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Hesap Oluşturun
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sağlık profiliniz yalnızca sizin oturumunuza özel (RLS) olarak
            saklanır.
          </p>
        </div>

        {!supabaseReady ? (
          <Alert variant="warning" title="Yapılandırma gerekli">
            Kayıt işlemini test etmek için <code>.env.local</code> dosyasına
            Supabase proje bilgilerinizi ekleyin.
          </Alert>
        ) : null}

        <Card>
          <RegisterForm />
        </Card>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Zaten hesabınız var mı?{" "}
          <Link
            href="/login"
            className="font-semibold text-teal-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-300"
          >
            Giriş yapın
          </Link>
        </p>
      </Container>
    </div>
  );
}
