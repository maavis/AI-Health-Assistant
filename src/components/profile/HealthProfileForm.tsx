"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  upsertHealthProfileAction,
  type HealthProfileActionState,
  type HealthProfileFormValues,
} from "@/lib/health/actions";
import {
  AGE_RANGES,
  BIOLOGICAL_SEX_OPTIONS,
  BLOOD_TYPES,
  type BiologicalSex,
  type BloodType,
} from "@/types/database";

interface HealthProfileFormProps {
  readonly initialValues: HealthProfileFormValues;
}

const SEX_LABELS: Record<BiologicalSex, string> = {
  female: "Kadın",
  male: "Erkek",
  other: "Diğer",
  prefer_not_to_say: "Belirtmek istemiyorum",
};

const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  "A+": "A Rh+",
  "A-": "A Rh-",
  "B+": "B Rh+",
  "B-": "B Rh-",
  "AB+": "AB Rh+",
  "AB-": "AB Rh-",
  "0+": "0 Rh+",
  "0-": "0 Rh-",
  unknown: "Bilmiyorum",
};

export function HealthProfileForm({ initialValues }: HealthProfileFormProps) {
  const initialState: HealthProfileActionState = {
    status: "idle",
    values: initialValues,
  };

  const [state, formAction, isPending] = useActionState(
    upsertHealthProfileAction,
    initialState,
  );

  const values = state.values ?? initialValues;

  return (
    <form action={formAction} noValidate className="space-y-8">
      {state.status === "error" && state.message ? (
        <Alert variant="error" title="Kaydedilemedi">
          {state.message}
        </Alert>
      ) : null}

      {state.status === "success" && state.message ? (
        <Alert variant="success" title="Profil güncellendi">
          {state.message}
        </Alert>
      ) : null}

      <section aria-labelledby="section-basic-info" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="section-basic-info"
            className="text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            Temel Bilgiler
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            İlerleyen fazlarda asistan yanıtları ve doktor raporları bu özet
            bilgilerle daha anlamlı hâle getirilecektir.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="profile-full-name"
            label="Ad Soyad"
            required
            error={state.fieldErrors?.fullName}
            className="sm:col-span-2"
          >
            <Input
              id="profile-full-name"
              name="fullName"
              type="text"
              required
              maxLength={120}
              defaultValue={values.fullName}
              hasError={Boolean(state.fieldErrors?.fullName)}
              aria-describedby={
                state.fieldErrors?.fullName
                  ? "profile-full-name-error"
                  : undefined
              }
            />
          </FormField>

          <FormField
            id="profile-age-range"
            label="Yaş aralığı"
            error={state.fieldErrors?.ageRange}
          >
            <Select
              id="profile-age-range"
              name="ageRange"
              defaultValue={values.ageRange}
              hasError={Boolean(state.fieldErrors?.ageRange)}
            >
              <option value="">Seçiniz (isteğe bağlı)</option>
              {AGE_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            id="profile-biological-sex"
            label="Biyolojik cinsiyet"
            error={state.fieldErrors?.biologicalSex}
          >
            <Select
              id="profile-biological-sex"
              name="biologicalSex"
              defaultValue={values.biologicalSex}
              hasError={Boolean(state.fieldErrors?.biologicalSex)}
            >
              <option value="">Seçiniz (isteğe bağlı)</option>
              {BIOLOGICAL_SEX_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {SEX_LABELS[option]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            id="profile-blood-type"
            label="Kan grubu"
            error={state.fieldErrors?.bloodType}
          >
            <Select
              id="profile-blood-type"
              name="bloodType"
              defaultValue={values.bloodType}
              hasError={Boolean(state.fieldErrors?.bloodType)}
            >
              <option value="">Seçiniz (isteğe bağlı)</option>
              {BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {BLOOD_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </section>

      <section aria-labelledby="section-medical-lists" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="section-medical-lists"
            className="text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            Alerjiler, Kronik Durumlar ve Düzenli İlaçlar
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Birden fazla öğeyi virgülle ayırarak yazabilirsiniz (her alan için en
            fazla 30 madde).
          </p>
        </div>

        <FormField
          id="profile-allergies"
          label="Bilinen alerjiler"
          hint="Örnek: Penisilin, polen, fıstık"
          error={state.fieldErrors?.allergies}
        >
          <Input
            id="profile-allergies"
            name="allergies"
            type="text"
            defaultValue={values.allergies}
            placeholder="Bilinen alerjiniz yoksa boş bırakabilirsiniz"
            hasError={Boolean(state.fieldErrors?.allergies)}
            aria-describedby={
              state.fieldErrors?.allergies
                ? "profile-allergies-error"
                : "profile-allergies-hint"
            }
          />
        </FormField>

        <FormField
          id="profile-chronic-conditions"
          label="Kronik rahatsızlıklar"
          hint="Örnek: Hipertansiyon, astım, diyabet"
          error={state.fieldErrors?.chronicConditions}
        >
          <Input
            id="profile-chronic-conditions"
            name="chronicConditions"
            type="text"
            defaultValue={values.chronicConditions}
            placeholder="Kronik bir durumunuz yoksa boş bırakabilirsiniz"
            hasError={Boolean(state.fieldErrors?.chronicConditions)}
            aria-describedby={
              state.fieldErrors?.chronicConditions
                ? "profile-chronic-conditions-error"
                : "profile-chronic-conditions-hint"
            }
          />
        </FormField>

        <FormField
          id="profile-medications"
          label="Düzenli kullanılan ilaçlar"
          hint="Örnek: Levotiroksin, D vitamini"
          error={state.fieldErrors?.medications}
        >
          <Input
            id="profile-medications"
            name="medications"
            type="text"
            defaultValue={values.medications}
            placeholder="Düzenli ilaç kullanmıyorsanız boş bırakabilirsiniz"
            hasError={Boolean(state.fieldErrors?.medications)}
            aria-describedby={
              state.fieldErrors?.medications
                ? "profile-medications-error"
                : "profile-medications-hint"
            }
          />
        </FormField>

        <FormField
          id="profile-emergency-note"
          label="Hekim / acil durum ön notu"
          hint="En fazla 500 karakter. Gereksiz kimlik (T.C. kimlik no vb.) bilgisi yazmayın."
          error={state.fieldErrors?.emergencyNote}
        >
          <Textarea
            id="profile-emergency-note"
            name="emergencyNote"
            maxLength={500}
            defaultValue={values.emergencyNote}
            placeholder="Örn. Geçirilmiş ameliyat veya önemli sağlık notları..."
            hasError={Boolean(state.fieldErrors?.emergencyNote)}
            aria-describedby={
              state.fieldErrors?.emergencyNote
                ? "profile-emergency-note-error"
                : "profile-emergency-note-hint"
            }
          />
        </FormField>
      </section>

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <label
          htmlFor="profile-kvkk"
          className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
        >
          <input
            id="profile-kvkk"
            name="kvkkConsent"
            type="checkbox"
            defaultChecked={values.kvkkConsent}
            required
            aria-invalid={Boolean(state.fieldErrors?.kvkkConsent) || undefined}
            aria-describedby={
              state.fieldErrors?.kvkkConsent ? "profile-kvkk-error" : undefined
            }
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          />
          <span>
            Sağlık profili verilerimin KVKK ve gizlilik ilkeleri doğrultusunda
            yalnızca kendi oturumumla erişilebilir (Row Level Security korumalı)
            biçimde saklanmasını onaylıyorum.
          </span>
        </label>
        {state.fieldErrors?.kvkkConsent ? (
          <p
            id="profile-kvkk-error"
            role="alert"
            className="text-xs font-medium text-rose-700 dark:text-rose-400"
          >
            {state.fieldErrors.kvkkConsent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          type="submit"
          isLoading={isPending}
          loadingText="Kaydediliyor..."
        >
          Sağlık Profilini Kaydet
        </Button>
      </div>
    </form>
  );
}
