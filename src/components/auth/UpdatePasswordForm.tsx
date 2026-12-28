"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import {
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function UpdatePasswordForm() {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Parola güncellenemedi">
          {state.message}
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="Parola güncellendi">
          <p>{state.message}</p>
          <div className="mt-3">
            <Link
              href="/profile"
              className="font-semibold text-teal-800 underline underline-offset-4 dark:text-teal-200"
            >
              Sağlık profiline git
            </Link>
          </div>
        </Alert>
      ) : null}

      <FormField
        id="new-password"
        label="Yeni parola"
        required
        hint="En az 8 karakter, 1 büyük harf, 1 küçük harf ve 1 rakam içermelidir."
        error={state.fieldErrors?.password}
      >
        <Input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Yeni parolanızı girin"
          hasError={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password
              ? "new-password-error"
              : "new-password-hint"
          }
        />
      </FormField>

      <FormField
        id="confirm-new-password"
        label="Yeni parola (tekrar)"
        required
        error={state.fieldErrors?.confirmPassword}
      >
        <Input
          id="confirm-new-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Yeni parolanızı tekrar girin"
          hasError={Boolean(state.fieldErrors?.confirmPassword)}
          aria-describedby={
            state.fieldErrors?.confirmPassword
              ? "confirm-new-password-error"
              : undefined
          }
        />
      </FormField>

      <Button
        type="submit"
        isLoading={isPending}
        loadingText="Parola güncelleniyor..."
        className="w-full"
      >
        Parolayı Güncelle
      </Button>
    </form>
  );
}
