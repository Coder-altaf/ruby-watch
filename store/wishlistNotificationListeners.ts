import {
  createListenerMiddleware,
} from "@reduxjs/toolkit";

import {
  updateWishlistProduct,
} from "./slices/wishlistSlice";

import {
  addNotification,
} from "./slices/notificationSlice";

import {
  getWishlistProductNotifications,
} from "@/services/wishlist.service";

import type { AuthState } from "@/types/auth";

import type {
  WishlistState,
} from "@/types/wishlist";

import type {
  NotificationState,
} from "@/types/notification";

// ==========================================
// LISTENER STATE
// ==========================================

interface WishlistNotificationListenerState {
  auth: AuthState;

  wishlist: WishlistState;

  notification: NotificationState;
}

// ==========================================
// WISHLIST NOTIFICATION LISTENER
// ==========================================

export function createWishlistNotificationListeners() {
  const listenerMiddleware =
    createListenerMiddleware<WishlistNotificationListenerState>();

  listenerMiddleware.startListening({
    actionCreator: updateWishlistProduct,

    effect: (action, listenerApi) => {
      // ====================================
      // READ PREVIOUS AND CURRENT STATE
      // ====================================

      const previousState =
        listenerApi.getOriginalState();

      const state =
        listenerApi.getState();

      const user =
        state.auth.user;

      // ====================================
      // VALIDATE USER SESSION
      // ====================================

      if (
        !state.auth.isAuthenticated ||
        !user?.isActive ||
        previousState.auth.user?.id !== user.id
      ) {
        return;
      }

      const product = action.payload;

      // ====================================
      // PREVIOUS WISHLIST PRODUCT
      // ====================================

      const previousItem =
        previousState.wishlist.items.find(
          (item) =>
            item.productId === product.id,
        );

      // ====================================
      // CURRENT WISHLIST PRODUCT
      // ====================================

      const currentItem =
        state.wishlist.items.find(
          (item) =>
            item.productId === product.id,
        );

      if (
        !previousItem ||
        !currentItem
      ) {
        return;
      }

      // ====================================
      // GENERATE NOTIFICATIONS
      // ====================================

      const notifications =
        getWishlistProductNotifications(
          previousItem.product,

          currentItem.product,

          user.id,
        );

      // ====================================
      // DISPATCH NOTIFICATIONS
      // ====================================

      for (const notification of notifications) {
        const latestState =
          listenerApi.getState();

        // Ensure customer session is unchanged.

        if (
          !latestState.auth.user?.isActive ||
          latestState.auth.user.id !== user.id
        ) {
          return;
        }

        const eventKey =
          notification.metadata?.eventKey;

        const alreadyExists =
          Boolean(eventKey) &&
          latestState.notification.notifications.some(
            (item) =>
              item.userId === user.id &&
              item.metadata?.eventKey === eventKey,
          );

        if (alreadyExists) {
          continue;
        }

        listenerApi.dispatch(
          addNotification(notification),
        );
      }
    },
  });

  return listenerMiddleware;
}