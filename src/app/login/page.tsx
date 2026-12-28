import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { Container } from "@/components/layout/Container";
import { Alert } from "@/components/ui/Alert";
import { BrandLockup } from "@/components/ui/BrandLogo";
import { Card } from "@/components/ui/Card";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Giriş Yap",
  description: "Şifayı Kaptım hesabınıza güvenli giriş yapın.",
};

interface LoginPageProps {
  readonly searchParams: Promise<{
    readonly next?: string;
    readonly reason?: string;
  }>;
}

const REASON_MESSAGES: Record<string, string> = {
  session_required:
    "Bu sayfayı görüntülemek için hesabınıza giriş yapmanız gerekmektedir.",
  auth_callback_error:
    "Doğrulama bağlantısı geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın veya yeni bağlantı isteyin.",
  config_missing:
    "Supabase ortam değişkenleri (.env.local) henüz tanımlanmamış. Yerel kurulum sonrası giriş yapabilirsiniz.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next, "/profile");
  const reasonMessage = params.reason ? REASON_MESSAGES[params.reason] : undefined;
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-3 text-center">
          <BrandLockup size="md" showSlogan className="justify-center" />
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#2e2b25] sm:text-3xl">
            Hesabınıza Giriş Yapın
          </h1>
          <p className="text-base text-[#5c5549]">
            Sağlık profilinize ve size özel kayıtlara güvenle erişin.
          </p>
        </div>

        {!supabaseReady ? (
          <Alert variant="warning" title="Yapılandırma gerekli">
            Supabase bağlantısı için <code>.env.local</code> dosyasına{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> ve{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> değerlerini ekleyin.
          </Alert>
        ) : null}

        {reasonMessage ? (
          <Alert variant="info" title="Bilgilendirme">
            {reasonMessage}
          </Alert>
        ) : null}

        <Card>
          <LoginForm nextPath={nextPath} />
        </Card>

        <p className="text-center text-base text-[#5c5549]">
          Henüz hesabınız yok mu?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#4f6148] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
          >
            Hesap oluşturun
          </Link>
        </p>
      </Container>
    </div>
  );
}
