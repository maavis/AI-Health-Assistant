"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import {
  requestPasswordResetAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Talep gönderilemedi">
          {state.message}
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="Bağlantı gönderildi">
          {state.message}
        </Alert>
      ) : null}

      <FormField
        id="reset-email"
        label="E-posta adresi"
        required
        hint="Hesabınıza kayıtlı e-posta adresinizi girin."
        error={state.fieldErrors?.email}
      >
        <Input
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="ornek@eposta.com"
          defaultValue={state.values?.email ?? ""}
          hasError={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "reset-email-error" : "reset-email-hint"
          }
        />
      </FormField>

      <Button
        type="submit"
        isLoading={isPending}
        loadingText="Bağlantı gönderiliyor..."
        className="w-full"
      >
        Sıfırlama Bağlantısı Gönder
      </Button>
    </form>
  );
}
