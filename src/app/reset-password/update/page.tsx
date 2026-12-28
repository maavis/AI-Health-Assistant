import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Yeni Parola Belirle",
  description: "AI Health Assistant hesabınız için yeni parola belirleyin.",
};

export default function UpdatePasswordPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Yeni Parola Belirleyin
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Hesabınızın güvenliği için güçlü bir parola oluşturun.
          </p>
        </div>

        <Card>
          <UpdatePasswordForm />
        </Card>
      </Container>
    </div>
  );
}
