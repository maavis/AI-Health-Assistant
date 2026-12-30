"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { signUpAction, type AuthActionState } from "@/lib/auth/actions";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Kayıt tamamlanamadı">
          {state.message}
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="Kayıt alındı">
          {state.message}
        </Alert>
      ) : null}

      <FormField
        id="register-full-name"
        label="Ad Soyad"
        required
        error={state.fieldErrors?.fullName}
      >
        <Input
          id="register-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          placeholder="Adınız ve soyadınız"
          defaultValue={state.values?.fullName ?? ""}
          hasError={Boolean(state.fieldErrors?.fullName)}
          aria-describedby={
            state.fieldErrors?.fullName ? "register-full-name-error" : undefined
          }
        />
      </FormField>

      <FormField
        id="register-email"
        label="E-posta adresi"
        required
        error={state.fieldErrors?.email}
      >
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="ornek@eposta.com"
          defaultValue={state.values?.email ?? ""}
          hasError={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "register-email-error" : undefined
          }
        />
      </FormField>

      <FormField
        id="register-password"
        label="Parola"
        required
        hint="En az 8 karakter, 1 büyük harf, 1 küçük harf ve 1 rakam içermelidir."
        error={state.fieldErrors?.password}
      >
        <PasswordInput
          id="register-password"
          name="password"
          autoComplete="new-password"
          required
          placeholder="Güçlü bir parola belirleyin"
          hasError={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password
              ? "register-password-error"
              : "register-password-hint"
          }
        />
      </FormField>

      <FormField
        id="register-confirm-password"
        label="Parola (tekrar)"
        required
        error={state.fieldErrors?.confirmPassword}
      >
        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          placeholder="Parolanızı tekrar girin"
          hasError={Boolean(state.fieldErrors?.confirmPassword)}
          aria-describedby={
            state.fieldErrors?.confirmPassword
              ? "register-confirm-password-error"
              : undefined
          }
        />
      </FormField>

      <div className="space-y-1.5 rounded-2xl border border-[#e6dfd0] bg-[#f8f5ee] p-4">
        <label
          htmlFor="register-kvkk"
          className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#464137]"
        >
          <input
            id="register-kvkk"
            name="kvkkConsent"
            type="checkbox"
            required
            aria-invalid={Boolean(state.fieldErrors?.kvkkConsent) || undefined}
            aria-describedby={
              state.fieldErrors?.kvkkConsent ? "register-kvkk-error" : undefined
            }
            className="mt-1 h-4 w-4 shrink-0 rounded border-[#bfb49f] accent-[#46613e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          />
          <span>
            Sağlık profili verilerimin yalnızca kendi hesabıma özel (RLS korumalı)
            olarak işleneceğini ve uygulamanın tıbbi teşhis/tedavi yerine
            geçmediğini okudum, onaylıyorum.
          </span>
        </label>
        {state.fieldErrors?.kvkkConsent ? (
          <p
            id="register-kvkk-error"
            role="alert"
            className="text-sm font-semibold text-[#a82f25]"
          >
            {state.fieldErrors.kvkkConsent}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        isLoading={isPending}
        loadingText="Hesap oluşturuluyor..."
        className="w-full"
      >
        Hesap Oluştur
      </Button>
    </form>
  );
}
