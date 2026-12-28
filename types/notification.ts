// ==========================================
// NOTIFICATION TYPES
// ==========================================

export type NotificationType =
  | "order"
  | "payment"
  | "delivery"
  | "offer"
  | "stock"
  | "wishlist"
  | "account"
  | "system";

export type NotificationPriority =
  | "low"
  | "normal"
  | "high";

// ==========================================
// NOTIFICATION
// ==========================================

export interface Notification {
  id: string;

  userId?: string;

  type: NotificationType;

  title: string;
  message: string;

  image?: string;
  href?: string;

  priority: NotificationPriority;

  isRead: boolean;

  createdAt: string;
  readAt?: string;

  metadata?: Record<
    string,
    string | number | boolean
  >;
}

// ==========================================
// CREATE NOTIFICATION PAYLOAD
// ==========================================

export interface CreateNotificationPayload {
  userId?: string;

  type: NotificationType;

  title: string;
  message: string;

  image?: string;
  href?: string;

  priority?: NotificationPriority;

  metadata?: Record<
    string,
    string | number | boolean
  >;
}

// ==========================================
// NOTIFICATION FILTER
// ==========================================

export type NotificationFilter =
  | "all"
  | "read"
  | "unread";

// ==========================================
// NOTIFICATION PREFERENCES
// ==========================================

export interface NotificationPreferences {
  orderUpdates: boolean;

  paymentUpdates: boolean;

  deliveryUpdates: boolean;

  promotionalOffers: boolean;

  stockAlerts: boolean;

  wishlistUpdates: boolean;

  accountUpdates: boolean;
}

// ==========================================
// NOTIFICATION STATE
// ==========================================

export interface NotificationState {
  notifications: Notification[];

  totalNotifications: number;

  unreadCount: number;

  filter: NotificationFilter;

  selectedType: NotificationType | null;

  preferences: NotificationPreferences;

  isNotificationOpen: boolean;

  loading: boolean;

  error: string | null;
}