import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { SifayiHeartLogo } from "@/components/home/HomeBotanicalArt";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { logSupabaseConfigDiagnostic } from "@/lib/supabase/diagnostics";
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
  const supabaseReady = isSupabaseConfigured();
  if (!supabaseReady) {
    logSupabaseConfigDiagnostic("login_page");
  }
  const reasonMessage =
    params.reason && !(params.reason === "config_missing" && supabaseReady)
      ? REASON_MESSAGES[params.reason]
      : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center space-y-2.5 text-center">
        <SifayiHeartLogo className="h-14 w-14" />
        <Badge variant="active">Güvenli & RLS Korumalı Oturum</Badge>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2d2a24]">
          Hesabınıza <em className="italic text-[#364f2f]">Giriş Yapın</em>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#5c564b]">
          Sağlık profilinize, ilaç takibinize ve kişisel ölçümlerinize güvenle
          erişin.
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

      <Card className="rounded-[24px] p-6 shadow-[0_6px_24px_rgba(62,56,44,0.06)] sm:p-7">
        <LoginForm nextPath={nextPath} />
      </Card>

      <p className="text-center text-[15px] text-[#5c564b]">
        Henüz hesabınız yok mu?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#364f2f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          Hesap oluşturun
        </Link>
      </p>
    </div>
  );
}
