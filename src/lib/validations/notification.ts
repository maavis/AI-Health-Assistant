import { z } from "zod";
import { NOTIFICATION_TYPES, type NotificationType } from "@/types/database";

export const notificationIdSchema = z.string().uuid("Geçersiz bildirim kimliği.");

export const notificationPreferencesSchema = z.object({
  inAppEnabled: z.boolean().default(true),
  browserPushEnabled: z.boolean().default(false),
  reminder10mEnabled: z.boolean().default(true),
  reminder5mEnabled: z.boolean().default(true),
  newMessageEnabled: z.boolean().default(true),
  appointmentChangeEnabled: z.boolean().default(true),
});

export const createNotificationSchema = z.object({
  type: z.enum(NOTIFICATION_TYPES),
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(2).max(400),
  actionUrl: z
    .string()
    .trim()
    .refine(
      (val) => val.startsWith("/") && !val.startsWith("//"),
      "Geçersiz bildirim yönlendirme bağlantısı.",
    )
    .nullable()
    .optional(),
  relatedConsultationId: z.string().uuid().nullable().optional(),
});

/**
 * PHI-free standard Turkish notification templates for real consultation lifecycle events.
 * Never embeds sensitive symptom text, diagnoses, or medications inside notifications.
 */
export const CONSULTATION_NOTIFICATION_TEMPLATES: Readonly<
  Record<
    Exclude<NotificationType, "in_app">,
    { readonly title: string; readonly body: string }
  >
> = {
  consultation_accepted: {
    title: "Görüşme talebiniz kabul edildi",
    body: "Doktorunuz görüşme talebinizi kabul etti.",
  },
  reminder_10m: {
    title: "Görüşmeye 10 dakika kaldı",
    body: "Doktorunuzla görüşmenize 10 dakika kaldı. Kamera ve mikrofonunuzu hazırlayabilirsiniz.",
  },
  reminder_5m: {
    title: "Görüşmeye 5 dakika kaldı",
    body: "Doktorunuzla görüşmenize 5 dakika kaldı. Bekleme odasına geçebilirsiniz.",
  },
  call_started: {
    title: "Görüşme başladı",
    body: "Doktorunuz görüşmeyi başlattı. Şimdi katılabilirsiniz.",
  },
  doctor_reply: {
    title: "Doktorunuzdan yanıt var",
    body: "Doktorunuz görüşme talebinize yanıt verdi.",
  },
  new_message: {
    title: "Yeni mesajınız var",
    body: "Şifayı Kaptım görüşme alanınızda yeni bir mesaj bulunuyor.",
  },
  appointment_change: {
    title: "Randevu durumu güncellendi",
    body: "Doktor görüşmenizin durumu veya zamanlaması güncellendi.",
  },
};

export type NotificationPreferencesInput = z.infer<
  typeof notificationPreferencesSchema
>;
