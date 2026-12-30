import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { SifayiHeartLogo } from "@/components/home/HomeBotanicalArt";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { logSupabaseConfigDiagnostic } from "@/lib/supabase/diagnostics";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Hesap Oluştur",
  description:
    "Şifayı Kaptım için güvenli ve KVKK uyumlu kullanıcı hesabı oluşturun.",
};

export default function RegisterPage() {
  const supabaseReady = isSupabaseConfigured();
  if (!supabaseReady) {
    logSupabaseConfigDiagnostic("register_page");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center space-y-2.5 text-center">
        <SifayiHeartLogo className="h-14 w-14" />
        <Badge variant="active">KVKK Uyumlu & Kişiye Özel</Badge>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2d2a24]">
          Yeni Hesap <em className="italic text-[#364f2f]">Oluşturun</em>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#5c564b]">
          Sağlık profiliniz yalnızca sizin oturumunuza özel (RLS korumalı)
          olarak saklanır.
        </p>
      </div>

      {!supabaseReady ? (
        <Alert variant="warning" title="Yapılandırma gerekli">
          Kayıt işlemini test etmek için <code>.env.local</code> dosyasına
          Supabase proje bilgilerinizi ekleyin.
        </Alert>
      ) : null}

      <Card className="rounded-[24px] p-6 shadow-[0_6px_24px_rgba(62,56,44,0.06)] sm:p-7">
        <RegisterForm />
      </Card>

      <p className="text-center text-[15px] text-[#5c564b]">
        Zaten hesabınız var mı?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#364f2f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          Giriş yapın
        </Link>
      </p>
    </div>
  );
}
