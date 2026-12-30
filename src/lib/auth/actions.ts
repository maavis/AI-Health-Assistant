"use server";

import { redirect } from "next/navigation";
import { appConfig } from "@/lib/config";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { logSupabaseConfigDiagnostic } from "@/lib/supabase/diagnostics";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  resetPasswordRequestSchema,
  updatePasswordSchema,
} from "@/lib/validations/auth";

export interface AuthActionState {
  readonly status: "idle" | "error" | "success";
  readonly message?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly values?: Readonly<Record<string, string>>;
}

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function toFieldErrors(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawEmail = getStringField(formData, "email");
  const rawPassword = getStringField(formData, "password");
  const rawNext = getStringField(formData, "next");
  const nextPath = sanitizeNextPath(rawNext, "/profile");

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Supabase ortam değişkenleri henüz yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.",
      values: { email: rawEmail },
    };
  }

  const rateLimit = await checkRateLimit("auth_login", 10, FIFTEEN_MINUTES_MS);
  if (!rateLimit.allowed) {
    logSafeSecurityEvent("auth_login_rate_limited");
    return {
      status: "error",
      message: `Çok fazla giriş denemesi yaptınız. Lütfen yaklaşık ${Math.ceil(rateLimit.retryAfterSeconds / 60)} dakika sonra tekrar deneyin.`,
      values: { email: rawEmail },
    };
  }

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen form alanlarını kontrol edin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: { email: rawEmail },
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    logSafeSecurityEvent("auth_login_failed", {
      code: error.code ?? "invalid_credentials",
    });
    return {
      status: "error",
      message: "E-posta adresi veya parola hatalı.",
      values: { email: rawEmail },
    };
  }

  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawFullName = getStringField(formData, "fullName");
  const rawEmail = getStringField(formData, "email");
  const rawPassword = getStringField(formData, "password");
  const rawConfirmPassword = getStringField(formData, "confirmPassword");
  const kvkkConsent = formData.get("kvkkConsent") === "on";

  if (!isSupabaseConfigured()) {
    logSupabaseConfigDiagnostic("sign_up_action");
    return {
      status: "error",
      message:
        "Supabase ortam değişkenleri henüz yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.",
      values: { fullName: rawFullName, email: rawEmail },
    };
  }

  const rateLimit = await checkRateLimit(
    "auth_register",
    5,
    FIFTEEN_MINUTES_MS,
  );
  if (!rateLimit.allowed) {
    logSafeSecurityEvent("auth_register_rate_limited");
    return {
      status: "error",
      message: `Çok fazla kayıt denemesi yaptınız. Lütfen yaklaşık ${Math.ceil(rateLimit.retryAfterSeconds / 60)} dakika sonra tekrar deneyin.`,
      values: { fullName: rawFullName, email: rawEmail },
    };
  }

  const parsed = registerSchema.safeParse({
    fullName: rawFullName,
    email: rawEmail,
    password: rawPassword,
    confirmPassword: rawConfirmPassword,
    kvkkConsent,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen formdaki eksiklikleri düzeltin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: { fullName: rawFullName, email: rawEmail },
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${appConfig.url}/auth/callback?next=/profile`,
      data: {
        full_name: parsed.data.fullName,
        kvkk_consent: true,
      },
    },
  });

  if (error) {
    logSafeSecurityEvent("auth_register_failed", {
      code: error.code ?? "signup_error",
    });
    return {
      status: "error",
      message:
        "Kayıt işlemi şu anda tamamlanamadı. Bilgilerinizi kontrol ederek tekrar deneyin.",
      values: { fullName: rawFullName, email: rawEmail },
    };
  }

  if (data.session) {
    redirect("/profile");
  }

  return {
    status: "success",
    message:
      "Kayıt talebiniz alındı. E-posta doğrulama bağlantısını onayladıktan sonra hesabınıza giriş yapabilirsiniz.",
  };
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawEmail = getStringField(formData, "email");

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Supabase ortam değişkenleri henüz yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.",
      values: { email: rawEmail },
    };
  }

  const rateLimit = await checkRateLimit(
    "auth_reset_request",
    5,
    FIFTEEN_MINUTES_MS,
  );
  if (!rateLimit.allowed) {
    logSafeSecurityEvent("auth_reset_rate_limited");
    return {
      status: "error",
      message: `Çok fazla şifre sıfırlama talebi gönderdiniz. Lütfen yaklaşık ${Math.ceil(rateLimit.retryAfterSeconds / 60)} dakika sonra tekrar deneyin.`,
      values: { email: rawEmail },
    };
  }

  const parsed = resetPasswordRequestSchema.safeParse({ email: rawEmail });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen geçerli bir e-posta adresi girin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
      values: { email: rawEmail },
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${appConfig.url}/auth/callback?next=/reset-password/update`,
    },
  );

  if (error) {
    logSafeSecurityEvent("auth_reset_request_failed", {
      code: error.code ?? "reset_error",
    });
  }

  // Always return a generic response to prevent account enumeration.
  return {
    status: "success",
    message:
      "Eğer bu e-posta adresiyle kayıtlı bir hesap bulunuyorsa şifre sıfırlama bağlantısı gönderildi. Lütfen gelen kutunuzu kontrol edin.",
  };
}

export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawPassword = getStringField(formData, "password");
  const rawConfirmPassword = getStringField(formData, "confirmPassword");

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Supabase ortam değişkenleri henüz yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.",
    };
  }

  const parsed = updatePasswordSchema.safeParse({
    password: rawPassword,
    confirmPassword: rawConfirmPassword,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen parola gereksinimlerini kontrol edin.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message:
        "Parola güncelleme oturumu doğrulanamadı. Lütfen şifre sıfırlama bağlantısını yeniden isteyin.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    logSafeSecurityEvent("auth_password_update_failed", {
      code: error.code ?? "update_error",
    });
    return {
      status: "error",
      message:
        "Parolanız güncellenemedi. Farklı ve güçlü bir parola ile tekrar deneyin.",
    };
  }

  return {
    status: "success",
    message:
      "Parolanız başarıyla güncellendi. Sağlık profilinize devam edebilirsiniz.",
  };
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
