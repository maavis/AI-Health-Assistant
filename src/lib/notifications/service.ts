import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  NotificationPreferenceRow,
  NotificationRow,
} from "@/types/database";

export interface NotificationPreferencesView {
  readonly inAppEnabled: boolean;
  readonly browserPushEnabled: boolean;
  readonly reminder10mEnabled: boolean;
  readonly reminder5mEnabled: boolean;
  readonly newMessageEnabled: boolean;
  readonly appointmentChangeEnabled: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferencesView = {
  inAppEnabled: true,
  browserPushEnabled: false,
  reminder10mEnabled: true,
  reminder5mEnabled: true,
  newMessageEnabled: true,
  appointmentChangeEnabled: true,
};

export interface NotificationsOverview {
  readonly isAuthenticated: boolean;
  readonly schemaReady: boolean;
  readonly notifications: readonly NotificationRow[];
  readonly unreadCount: number;
  readonly preferences: NotificationPreferencesView;
}

export interface HeaderNotificationSummary {
  readonly isAuthenticated: boolean;
  readonly unreadCount: number;
  readonly recentNotifications: readonly NotificationRow[];
}

function mapPreferencesRow(
  row: NotificationPreferenceRow | null,
): NotificationPreferencesView {
  if (!row) {
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }
  return {
    inAppEnabled: row.in_app_enabled,
    browserPushEnabled: row.browser_push_enabled,
    reminder10mEnabled: row.reminder_10m_enabled,
    reminder5mEnabled: row.reminder_5m_enabled,
    newMessageEnabled: row.new_message_enabled,
    appointmentChangeEnabled: row.appointment_change_enabled,
  };
}

export async function loadNotificationsOverview(): Promise<NotificationsOverview> {
  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      notifications: [],
      unreadCount: 0,
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isAuthenticated: false,
      schemaReady: true,
      notifications: [],
      unreadCount: 0,
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
    };
  }

  const [listRes, prefsRes] = await Promise.all([
    supabase
      .from("notifications")
      .select(
        "id, user_id, type, title, body, action_url, related_consultation_id, is_read, read_at, created_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("notification_preferences")
      .select(
        "id, user_id, in_app_enabled, browser_push_enabled, reminder_10m_enabled, reminder_5m_enabled, new_message_enabled, appointment_change_enabled, created_at, updated_at",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (isMissingTableError(listRes.error) || isMissingTableError(prefsRes.error)) {
    return {
      isAuthenticated: true,
      schemaReady: false,
      notifications: [],
      unreadCount: 0,
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
    };
  }

  if (listRes.error) {
    logSafeSecurityEvent("notifications_list_load_failed", {
      code: listRes.error.code ?? "db_error",
    });
  }
  if (prefsRes.error) {
    logSafeSecurityEvent("notification_preferences_load_failed", {
      code: prefsRes.error.code ?? "db_error",
    });
  }

  const notifications = listRes.data ?? [];
  const unreadCount = notifications.filter((item) => !item.is_read).length;

  return {
    isAuthenticated: true,
    schemaReady: true,
    notifications,
    unreadCount,
    preferences: mapPreferencesRow(prefsRes.data ?? null),
  };
}

export async function loadHeaderNotificationSummary(): Promise<HeaderNotificationSummary> {
  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      unreadCount: 0,
      recentNotifications: [],
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isAuthenticated: false,
      unreadCount: 0,
      recentNotifications: [],
    };
  }

  const [recentRes, unreadRes] = await Promise.all([
    supabase
      .from("notifications")
      .select(
        "id, user_id, type, title, body, action_url, related_consultation_id, is_read, read_at, created_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
  ]);

  if (isMissingTableError(recentRes.error) || isMissingTableError(unreadRes.error)) {
    return {
      isAuthenticated: true,
      unreadCount: 0,
      recentNotifications: [],
    };
  }

  if (recentRes.error || unreadRes.error) {
    logSafeSecurityEvent("header_notifications_load_failed", {
      code: recentRes.error?.code ?? unreadRes.error?.code ?? "db_error",
    });
  }

  return {
    isAuthenticated: true,
    unreadCount: unreadRes.count ?? 0,
    recentNotifications: recentRes.data ?? [],
  };
}
