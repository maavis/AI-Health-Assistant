"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  deleteHealthProfileAction,
  type DeleteHealthProfileState,
} from "@/lib/health/actions";

const INITIAL_STATE: DeleteHealthProfileState = { status: "idle" };

export function DeleteHealthProfileCard() {
  const [state, formAction, isPending] = useActionState(
    deleteHealthProfileAction,
    INITIAL_STATE,
  );

  return (
    <Card className="border-rose-200/90 dark:border-rose-900/70">
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-rose-800 dark:text-rose-300">
            Sağlık Profili Verilerini Sil
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Bu işlem alerji, kronik rahatsızlık, düzenli ilaç ve acil not
            kayıtlarınızı veritabanından kalıcı olarak kaldırır. Kullanıcı
            hesabınız açık kalmaya devam eder.
          </p>
        </div>

        {state.status === "error" && state.message ? (
          <Alert variant="error" title="Silme işlemi gerçekleştirilemedi">
            {state.message}
          </Alert>
        ) : null}

        {state.status === "success" && state.message ? (
          <Alert variant="success" title="Veriler silindi">
            {state.message}
          </Alert>
        ) : null}

        <form action={formAction} className="space-y-4">
          <label
            htmlFor="confirm-delete-health-profile"
            className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
          >
            <input
              id="confirm-delete-health-profile"
              name="confirmDelete"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-rose-400 text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            />
            <span>
              Sağlık profili verilerimin geri alınamayacak şekilde kalıcı olarak
              silineceğini anlıyor ve onaylıyorum.
            </span>
          </label>

          <Button
            type="submit"
            variant="danger"
            isLoading={isPending}
            loadingText="Siliniyor..."
          >
            Sağlık Profilini Kalıcı Olarak Sil
          </Button>
        </form>
      </div>
    </Card>
  );
}
