import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { SifayiHeartLogo } from "@/components/home/HomeBotanicalArt";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Yeni Parola Belirle",
  description: "Şifayı Kaptım hesabınız için yeni parola belirleyin.",
};

export default function UpdatePasswordPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center space-y-2.5 text-center">
        <SifayiHeartLogo className="h-14 w-14" />
        <Badge variant="active">Güvenli Parola Yenileme</Badge>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#2d2a24]">
          Yeni Parola <em className="italic text-[#364f2f]">Belirleyin</em>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-[#5c564b]">
          Hesabınızın güvenliği için güçlü bir parola oluşturun.
        </p>
      </div>

      <Card className="rounded-[24px] p-6 shadow-[0_6px_24px_rgba(62,56,44,0.06)] sm:p-7">
        <UpdatePasswordForm />
      </Card>
    </div>
  );
}
