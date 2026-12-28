import { NotificationBell } from "@/components/notifications/NotificationBell";
import { loadHeaderNotificationSummary } from "@/lib/notifications/service";

export async function HeaderNotificationBell() {
  const summary = await loadHeaderNotificationSummary();
  return (
    <NotificationBell
      isAuthenticated={summary.isAuthenticated}
      initialUnreadCount={summary.unreadCount}
      initialNotifications={summary.recentNotifications}
    />
  );
}
