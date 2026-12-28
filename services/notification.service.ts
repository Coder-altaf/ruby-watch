import type {
  Notification,
  NotificationFilter,
  NotificationType,
} from "@/types/notification";

export function getCustomerNotifications(
  notifications: readonly Notification[],
  userId: string
): Notification[] {
  if (!userId.trim()) return [];

  return notifications
    .filter((notification) => notification.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function filterNotifications(
  notifications: readonly Notification[],
  filter: NotificationFilter = "all",
  type: NotificationType | null = null
): Notification[] {
  return notifications.filter((notification) => {
    if (filter === "read" && !notification.isRead) {
      return false;
    }

    if (filter === "unread" && notification.isRead) {
      return false;
    }

    if (type && notification.type !== type) {
      return false;
    }

    return true;
  });
}

export function getUnreadCount(
  notifications: readonly Notification[]
): number {
  return notifications.filter(
    (notification) => !notification.isRead
  ).length;
}

export function formatNotificationDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getSafeNotificationHref(
  href?: string
): string | null {
  if (!href || !href.startsWith("/")) return null;

  if (href.startsWith("//") || /[\\\s]/.test(href)) {
    return null;
  }

  return href;
}

export const notificationService = {
  getCustomerNotifications,
  filterNotifications,
  getUnreadCount,
  formatNotificationDate,
  getSafeNotificationHref,
};

export default notificationService;