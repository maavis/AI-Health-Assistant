import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { NotificationRow } from "@/types/database";

export interface AppShellContextData {
  readonly isAuthenticated: boolean;
  readonly displayName: string | null;
  readonly email: string | null;
  readonly greetingPrefix: string;
  readonly unreadNotificationCount: number;
  readonly recentNotifications: readonly NotificationRow[];
}

function getIstanbulGreetingPrefix(now: Date): string {
  try {
    const hourStr = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Istanbul",
      hour: "2-digit",
      hour12: false,
    }).format(now);
    const hour = Number.parseInt(hourStr, 10);
    if (!Number.isNaN(hour)) {
      if (hour >= 5 && hour < 12) return "Günaydın!";
      if (hour >= 12 && hour < 18) return "İyi günler!";
      if (hour >= 18 && hour < 23) return "İyi akşamlar!";
      return "İyi geceler!";
    }
  } catch {
    // Fallback gracefully
  }
  return "Günaydın!";
}

export function getGuestShellContext(): AppShellContextData {
  return {
    isAuthenticated: false,
    displayName: null,
    email: null,
    greetingPrefix: getIstanbulGreetingPrefix(new Date()),
    unreadNotificationCount: 0,
    recentNotifications: [],
  };
}

export async function loadAppShellContext(): Promise<AppShellContextData> {
  const greetingPrefix = getIstanbulGreetingPrefix(new Date());

  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      displayName: null,
      email: null,
      greetingPrefix,
      unreadNotificationCount: 0,
      recentNotifications: [],
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        isAuthenticated: false,
        displayName: null,
        email: null,
        greetingPrefix,
        unreadNotificationCount: 0,
        recentNotifications: [],
      };
    }

    const [profileRes, recentNotifsRes, unreadRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle(),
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

    const displayName =
      profileRes.data?.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "") ||
      null;

    const recentNotifications =
      recentNotifsRes.error || isMissingTableError(recentNotifsRes.error)
        ? []
        : (recentNotifsRes.data ?? []);

    const unreadNotificationCount =
      unreadRes.error || isMissingTableError(unreadRes.error)
        ? 0
        : (unreadRes.count ?? 0);

    return {
      isAuthenticated: true,
      displayName,
      email: user.email ?? null,
      greetingPrefix,
      unreadNotificationCount,
      recentNotifications,
    };
  } catch {
    return {
      isAuthenticated: false,
      displayName: null,
      email: null,
      greetingPrefix,
      unreadNotificationCount: 0,
      recentNotifications: [],
    };
  }
}
