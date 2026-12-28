"use server";

import { revalidatePath } from "next/cache";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import {
  isMissingTableError,
  isRlsOrPermissionError,
} from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  notificationIdSchema,
  notificationPreferencesSchema,
} from "@/lib/validations/notification";

export interface NotificationActionResult {
  readonly status: "idle" | "success" | "error";
  readonly message?: string;
}

export async function markNotificationReadAction(
  notificationId: string,
): Promise<NotificationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const parsedId = notificationIdSchema.safeParse(notificationId);
  if (!parsedId.success) {
    return { status: "error", message: "Geçersiz bildirim kimliği." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce oturum açın." };
  }

  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    logSafeSecurityEvent("notification_mark_read_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "Bildirim güncellenemedi." };
  }

  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "Bildirim bulunamadı veya bu işlem için yetkiniz yok.",
    };
  }

  revalidatePath("/notifications");
  revalidatePath("/");
  return { status: "success", message: "Bildirim okundu olarak işaretlendi." };
}

export async function markAllNotificationsReadAction(): Promise<NotificationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce oturum açın." };
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    logSafeSecurityEvent("notification_mark_all_read_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "Bildirimler güncellenemedi." };
  }

  revalidatePath("/notifications");
  revalidatePath("/");
  return {
    status: "success",
    message: "Tüm bildirimler okundu olarak işaretlendi.",
  };
}

export async function deleteReadNotificationsAction(): Promise<NotificationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Lütfen önce oturum açın." };
  }

  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("user_id", user.id)
    .eq("is_read", true);

  if (error) {
    logSafeSecurityEvent("notification_delete_read_failed", {
      code: error.code ?? "db_error",
    });
    return { status: "error", message: "Okunmuş bildirimler temizlenemedi." };
  }

  revalidatePath("/notifications");
  revalidatePath("/");
  return {
    status: "success",
    message: "Okunmuş bildirimler temizlendi.",
  };
}

export async function saveNotificationPreferencesAction(
  _prevState: NotificationActionResult,
  formData: FormData,
): Promise<NotificationActionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Veritabanı yapılandırılmamış." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Bildirim ayarlarını kaydetmek için oturum açın.",
    };
  }

  const parsed = notificationPreferencesSchema.safeParse({
    inAppEnabled: formData.get("inAppEnabled") === "on",
    browserPushEnabled: formData.get("browserPushEnabled") === "on",
    reminder10mEnabled: formData.get("reminder10mEnabled") === "on",
    reminder5mEnabled: formData.get("reminder5mEnabled") === "on",
    newMessageEnabled: formData.get("newMessageEnabled") === "on",
    appointmentChangeEnabled: formData.get("appointmentChangeEnabled") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Bildirim tercihleri doğrulanamadı.",
    };
  }

  const { error } = await supabase.from("notification_preferences").upsert(
    {
      user_id: user.id,
      in_app_enabled: parsed.data.inAppEnabled,
      browser_push_enabled: parsed.data.browserPushEnabled,
      reminder_10m_enabled: parsed.data.reminder10mEnabled,
      reminder_5m_enabled: parsed.data.reminder5mEnabled,
      new_message_enabled: parsed.data.newMessageEnabled,
      appointment_change_enabled: parsed.data.appointmentChangeEnabled,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    logSafeSecurityEvent("notification_preferences_save_failed", {
      code: error.code ?? "db_error",
    });
    return {
      status: "error",
      message: isMissingTableError(error)
        ? "Bildirim tercihleri tablosu (notification_preferences) henüz erişilebilir değil."
        : isRlsOrPermissionError(error)
          ? "Bildirim tercihlerini kaydetme yetkiniz doğrulanamadı."
          : "Bildirim tercihleri kaydedilemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/notifications");
  return {
    status: "success",
    message: "Bildirim tercihleriniz güvenle kaydedildi.",
  };
}
