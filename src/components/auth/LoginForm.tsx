"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { signInAction, type AuthActionState } from "@/lib/auth/actions";

interface LoginFormProps {
  readonly nextPath: string;
}

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="next" value={nextPath} />

      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Giriş yapılamadı">
          {state.message}
        </Alert>
      ) : null}

      <FormField
        id="login-email"
        label="E-posta adresi"
        required
        error={state.fieldErrors?.email}
      >
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="ornek@eposta.com"
          defaultValue={state.values?.email ?? ""}
          hasError={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "login-email-error" : undefined
          }
        />
      </FormField>

      <FormField
        id="login-password"
        label="Parola"
        required
        error={state.fieldErrors?.password}
      >
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          hasError={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "login-password-error" : undefined
          }
        />
      </FormField>

      <div className="flex items-center justify-end">
        <Link
          href="/reset-password"
          className="text-sm font-semibold text-[#364f2f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          Parolamı unuttum
        </Link>
      </div>

      <Button
        type="submit"
        isLoading={isPending}
        loadingText="Giriş yapılıyor..."
        className="w-full"
      >
        Giriş Yap
      </Button>
    </form>
  );
}
