import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Container } from "@/components/layout/Container";
import { Alert } from "@/components/ui/Alert";
import { BrandLockup } from "@/components/ui/BrandLogo";
import { Card } from "@/components/ui/Card";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Hesap Oluştur",
  description:
    "Şifayı Kaptım için güvenli ve KVKK uyumlu kullanıcı hesabı oluşturun.",
};

export default function RegisterPage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-3 text-center">
          <BrandLockup size="md" showSlogan className="justify-center" />
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25] sm:text-3xl">
            Hesap Oluşturun
          </h1>
          <p className="text-base text-[#5c5549]">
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

        <p className="text-center text-base text-[#5c5549]">
          Zaten hesabınız var mı?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#4f6148] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
          >
            Giriş yapın
          </Link>
        </p>
      </Container>
    </div>
  );
}
