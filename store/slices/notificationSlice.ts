import {
  createSlice,
  createSelector,
  nanoid,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  Notification,
  NotificationState,
  NotificationType,
  NotificationFilter,
  NotificationPreferences,
  CreateNotificationPayload,
} from "@/types/notification";

// ==========================================
// CONFIGURATION
// ==========================================

const MAX_NOTIFICATIONS = 100;

// ==========================================
// DEFAULT PREFERENCES
// ==========================================

const defaultPreferences: NotificationPreferences = {
  orderUpdates: true,

  paymentUpdates: true,

  deliveryUpdates: true,

  promotionalOffers: true,

  stockAlerts: true,

  wishlistUpdates: true,

  accountUpdates: true,
};

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: NotificationState = {
  notifications: [],

  totalNotifications: 0,

  unreadCount: 0,

  filter: "all",

  selectedType: null,

  preferences: defaultPreferences,

  isNotificationOpen: false,

  loading: false,

  error: null,
};

// ==========================================
// UPDATE NOTIFICATION COUNTS
// ==========================================

function updateNotificationCounts(
  state: NotificationState
): void {
  state.totalNotifications =
    state.notifications.length;

  state.unreadCount =
    state.notifications.filter(
      (notification) => !notification.isRead
    ).length;
}

// ==========================================
// CHECK NOTIFICATION PREFERENCE
// ==========================================

function isNotificationAllowed(
  type: NotificationType,
  preferences: NotificationPreferences
): boolean {
  switch (type) {
    case "order":
      return preferences.orderUpdates;

    case "payment":
      return preferences.paymentUpdates;

    case "delivery":
      return preferences.deliveryUpdates;

    case "offer":
      return preferences.promotionalOffers;

    case "stock":
      return preferences.stockAlerts;

    case "wishlist":
      return preferences.wishlistUpdates;

    case "account":
      return preferences.accountUpdates;

    case "system":
      return true;

    default:
      return true;
  }
}

// ==========================================
// NORMALIZE NOTIFICATIONS
// ==========================================

function normalizeNotifications(
  notifications: Notification[]
): Notification[] {
  const uniqueNotifications =
    new Map<string, Notification>();

  const sortedNotifications = [
    ...notifications,
  ].sort(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt)
  );

  for (const notification of sortedNotifications) {
    if (
      !uniqueNotifications.has(notification.id)
    ) {
      uniqueNotifications.set(
        notification.id,
        notification
      );
    }
  }

  return Array.from(
    uniqueNotifications.values()
  ).slice(0, MAX_NOTIFICATIONS);
}

// ==========================================
// NOTIFICATION SLICE
// ==========================================

const notificationSlice = createSlice({
  name: "notification",

  initialState,

  reducers: {
    // ======================================
    // ADD NOTIFICATION
    // ======================================

    addNotification: {
      reducer: (
        state,
        action: PayloadAction<Notification>
      ) => {
        state.error = null;

        const notification = action.payload;

        if (
          !notification.title.trim() ||
          !notification.message.trim()
        ) {
          state.error =
            "Notification title and message are required.";

          return;
        }

        if (
          !isNotificationAllowed(
            notification.type,
            state.preferences
          )
        ) {
          return;
        }

        const exists =
          state.notifications.some(
            (item) =>
              item.id === notification.id
          );

        if (exists) return;

        state.notifications.unshift(
          notification
        );

        state.notifications =
          state.notifications.slice(
            0,
            MAX_NOTIFICATIONS
          );

        updateNotificationCounts(state);
      },

      prepare: (
        payload: CreateNotificationPayload
      ) => ({
        payload: {
          ...payload,

          id: nanoid(),

          title: payload.title.trim(),

          message: payload.message.trim(),

          priority:
            payload.priority ?? "normal",

          isRead: false,

          createdAt:
            new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // SET ALL NOTIFICATIONS
    // ======================================

    setNotifications: (
      state,
      action: PayloadAction<Notification[]>
    ) => {
      state.notifications =
        normalizeNotifications(
          action.payload
        );

      state.loading = false;

      state.error = null;

      updateNotificationCounts(state);
    },

    // ======================================
    // MARK NOTIFICATION AS READ
    // ======================================

    markAsRead: {
      reducer: (
        state,
        action: PayloadAction<{
          id: string;
          readAt: string;
        }>
      ) => {
        const notification =
          state.notifications.find(
            (item) =>
              item.id === action.payload.id
          );

        if (!notification) return;

        if (notification.isRead) return;

        notification.isRead = true;

        notification.readAt =
          action.payload.readAt;

        updateNotificationCounts(state);
      },

      prepare: (id: string) => ({
        payload: {
          id,

          readAt: new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // MARK AS UNREAD
    // ======================================

    markAsUnread: (
      state,
      action: PayloadAction<string>
    ) => {
      const notification =
        state.notifications.find(
          (item) =>
            item.id === action.payload
        );

      if (!notification) return;

      notification.isRead = false;

      delete notification.readAt;

      updateNotificationCounts(state);
    },

    // ======================================
    // MARK ALL AS READ
    // ======================================

    markAllAsRead: {
      reducer: (
        state,
        action: PayloadAction<string>
      ) => {
        state.notifications.forEach(
          (notification) => {
            if (!notification.isRead) {
              notification.isRead = true;

              notification.readAt =
                action.payload;
            }
          }
        );

        updateNotificationCounts(state);
      },

      prepare: () => ({
        payload: new Date().toISOString(),
      }),
    },

    // ======================================
    // DELETE NOTIFICATION
    // ======================================

    deleteNotification: (
      state,
      action: PayloadAction<string>
    ) => {
      state.notifications =
        state.notifications.filter(
          (notification) =>
            notification.id !== action.payload
        );

      updateNotificationCounts(state);
    },

    // ======================================
    // DELETE READ NOTIFICATIONS
    // ======================================

    deleteReadNotifications: (state) => {
      state.notifications =
        state.notifications.filter(
          (notification) =>
            !notification.isRead
        );

      updateNotificationCounts(state);
    },

    // ======================================
    // CLEAR ALL NOTIFICATIONS
    // ======================================

    clearNotifications: (state) => {
      state.notifications = [];

      state.error = null;

      updateNotificationCounts(state);
    },

    // ======================================
    // SET NOTIFICATION FILTER
    // ======================================

    setNotificationFilter: (
      state,
      action: PayloadAction<NotificationFilter>
    ) => {
      state.filter = action.payload;
    },

    // ======================================
    // SET NOTIFICATION TYPE
    // ======================================

    setNotificationType: (
      state,
      action: PayloadAction<
        NotificationType | null
      >
    ) => {
      state.selectedType = action.payload;
    },

    // ======================================
    // RESET FILTERS
    // ======================================

    resetNotificationFilters: (state) => {
      state.filter = "all";

      state.selectedType = null;
    },

    // ======================================
    // UPDATE PREFERENCES
    // ======================================

    updateNotificationPreferences: (
      state,
      action: PayloadAction<
        Partial<NotificationPreferences>
      >
    ) => {
      state.preferences = {
        ...state.preferences,
        ...action.payload,
      };
    },

    // ======================================
    // RESET PREFERENCES
    // ======================================

    resetNotificationPreferences: (
      state
    ) => {
      state.preferences = {
        ...defaultPreferences,
      };
    },

    // ======================================
    // OPEN NOTIFICATION PANEL
    // ======================================

    openNotifications: (state) => {
      state.isNotificationOpen = true;
    },

    // ======================================
    // CLOSE NOTIFICATION PANEL
    // ======================================

    closeNotifications: (state) => {
      state.isNotificationOpen = false;
    },

    // ======================================
    // TOGGLE NOTIFICATION PANEL
    // ======================================

    toggleNotifications: (state) => {
      state.isNotificationOpen =
        !state.isNotificationOpen;
    },

    // ======================================
    // RESTORE SAVED NOTIFICATIONS
    // ======================================

    hydrateNotifications: (
      state,
      action: PayloadAction<{
        notifications: Notification[];

        preferences?: Partial<
          NotificationPreferences
        >;
      }>
    ) => {
      state.notifications =
        normalizeNotifications(
          action.payload.notifications
        );

      state.preferences = {
        ...defaultPreferences,

        ...action.payload.preferences,
      };

      state.loading = false;

      state.error = null;

      updateNotificationCounts(state);
    },

    // ======================================
    // LOADING MANAGEMENT
    // ======================================

    setNotificationLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setNotificationError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearNotificationError: (state) => {
      state.error = null;
    },

    // ======================================
    // RESET NOTIFICATION STATE
    // ======================================

    resetNotificationState: () => ({
      ...initialState,

      notifications: [],

      preferences: {
        ...defaultPreferences,
      },
    }),
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  addNotification,
  setNotifications,

  markAsRead,
  markAsUnread,
  markAllAsRead,

  deleteNotification,
  deleteReadNotifications,
  clearNotifications,

  setNotificationFilter,
  setNotificationType,
  resetNotificationFilters,

  updateNotificationPreferences,
  resetNotificationPreferences,

  openNotifications,
  closeNotifications,
  toggleNotifications,

  hydrateNotifications,

  setNotificationLoading,
  setNotificationError,
  clearNotificationError,

  resetNotificationState,
} = notificationSlice.actions;

// ==========================================
// BASIC SELECTORS
// ==========================================

export const selectNotificationState = (
  state: {
    notification: NotificationState;
  }
) => state.notification;

export const selectNotifications = (
  state: {
    notification: NotificationState;
  }
) => state.notification.notifications;

export const selectNotificationCount = (
  state: {
    notification: NotificationState;
  }
) => state.notification.totalNotifications;

export const selectUnreadCount = (
  state: {
    notification: NotificationState;
  }
) => state.notification.unreadCount;

export const selectNotificationFilter = (
  state: {
    notification: NotificationState;
  }
) => state.notification.filter;

export const selectNotificationType = (
  state: {
    notification: NotificationState;
  }
) => state.notification.selectedType;

export const selectNotificationPreferences = (
  state: {
    notification: NotificationState;
  }
) => state.notification.preferences;

export const selectIsNotificationOpen = (
  state: {
    notification: NotificationState;
  }
) => state.notification.isNotificationOpen;

export const selectNotificationLoading = (
  state: {
    notification: NotificationState;
  }
) => state.notification.loading;

export const selectNotificationError = (
  state: {
    notification: NotificationState;
  }
) => state.notification.error;

// ==========================================
// UNREAD NOTIFICATIONS
// ==========================================

export const selectUnreadNotifications =
  createSelector(
    [selectNotifications],

    (notifications) =>
      notifications.filter(
        (notification) =>
          !notification.isRead
      )
  );

// ==========================================
// READ NOTIFICATIONS
// ==========================================

export const selectReadNotifications =
  createSelector(
    [selectNotifications],

    (notifications) =>
      notifications.filter(
        (notification) =>
          notification.isRead
      )
  );

// ==========================================
// FILTERED NOTIFICATIONS
// ==========================================

export const selectFilteredNotifications =
  createSelector(
    [
      selectNotifications,

      selectNotificationFilter,

      selectNotificationType,
    ],

    (notifications, filter, type) => {
      let result = [...notifications];

      if (filter === "read") {
        result = result.filter(
          (notification) =>
            notification.isRead
        );
      }

      if (filter === "unread") {
        result = result.filter(
          (notification) =>
            !notification.isRead
        );
      }

      if (type) {
        result = result.filter(
          (notification) =>
            notification.type === type
        );
      }

      return result.sort(
        (a, b) =>
          b.createdAt.localeCompare(
            a.createdAt
          )
      );
    }
  );

// ==========================================
// SELECT NOTIFICATION BY ID
// ==========================================

export const selectNotificationById = (
  state: {
    notification: NotificationState;
  },

  id: string
): Notification | null =>
  state.notification.notifications.find(
    (notification) =>
      notification.id === id
  ) ?? null;

// ==========================================
// HIGH PRIORITY NOTIFICATIONS
// ==========================================

export const selectHighPriorityNotifications =
  createSelector(
    [selectNotifications],

    (notifications) =>
      notifications.filter(
        (notification) =>
          notification.priority === "high" &&
          !notification.isRead
      )
  );

// ==========================================
// HAS UNREAD NOTIFICATIONS
// ==========================================

export const selectHasUnreadNotifications = (
  state: {
    notification: NotificationState;
  }
): boolean =>
  state.notification.unreadCount > 0;

// ==========================================
// EXPORT REDUCER
// ==========================================

export default notificationSlice.reducer;