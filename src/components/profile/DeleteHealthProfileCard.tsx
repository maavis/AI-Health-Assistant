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
    <Card className="border-[#e3b5b0] bg-[#fdf5f4]">
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold text-[#8a261f]">
            Sağlık Profili Verilerini Sil
          </h2>
          <p className="text-base leading-relaxed text-[#403d35]">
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
            className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#403d35]"
          >
            <input
              id="confirm-delete-health-profile"
              name="confirmDelete"
              type="checkbox"
              required
              className="mt-1 h-4 w-4 shrink-0 rounded border-[#c98882] accent-[#a62b23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a62b23]"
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
