"use client";

import { useEffect } from "react";

import {
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectUser,
  selectIsAuthInitialized,
  selectIsAuthenticated,
} from "@/store/slices/authSlice";

import {
  addNotification,
  selectNotificationPreferences,
} from "@/store/slices/notificationSlice";

import { isLocalMode } from "@/config/dataSource";

import { getCouponStatus } from "@/types/coupon";

import {
  getActiveOffers,
  subscribeOffers,
  canSendOfferNotification,
  getOfferEventKey,
  createOfferNotification,
  getOfferNotificationHistory,
  markOfferNotificationSent,
} from "@/services/offer.service";

// ==========================================
// CONFIGURATION
// ==========================================

const SYNC_INTERVAL = 60_000;

const SYNC_DELAY = 300;

// ==========================================
// OFFER NOTIFICATION SYNC
// ==========================================

export default function OfferNotificationSync() {
  const store = useAppStore();

  const user = useAppSelector(selectUser);

  const initialized = useAppSelector(
    selectIsAuthInitialized
  );

  const authenticated = useAppSelector(
    selectIsAuthenticated
  );

  const preferences = useAppSelector(
    selectNotificationPreferences
  );

  const userId = user?.id;

  const promotionalOffersEnabled =
    preferences.promotionalOffers;

  // ========================================
  // SYNCHRONIZE PROMOTIONAL OFFERS
  // ========================================

  useEffect(() => {
    if (
      !isLocalMode ||
      !initialized ||
      !authenticated ||
      !userId ||
      !promotionalOffersEnabled
    ) {
      return;
    }

    let active = true;

    let running = false;

    let pending = false;

    let timer:
      | ReturnType<typeof setTimeout>
      | undefined;

    const deliveredEvents = new Set<string>();

    // ======================================
    // VERIFY CURRENT CUSTOMER
    // ======================================

    function isCurrentSession(): boolean {
      const state = store.getState();

      return Boolean(
        active &&
          state.auth.isAuthenticated &&
          state.auth.user?.isActive &&
          state.auth.user.id === userId &&
          state.notification.preferences.promotionalOffers
      );
    }

    // ======================================
    // MAIN SYNC FUNCTION
    // ======================================

    async function syncOffers() {
      if (!isCurrentSession()) return;

      if (running) {
        pending = true;
        return;
      }

      running = true;

      try {
        const activeOffers =
          await getActiveOffers();

        if (!isCurrentSession() || !userId) {
          return;
        }

        const history =
          getOfferNotificationHistory(userId);

        const existingEvents = new Set(
          history.eventKeys
        );

        // ==================================
        // PROCESS EACH ACTIVE OFFER
        // ==================================

        for (const offer of activeOffers) {
          if (!isCurrentSession()) break;

          if (!canSendOfferNotification(offer)) {
            continue;
          }

          // Recheck validity before dispatch.

          if (
            getCouponStatus(offer) !== "active"
          ) {
            continue;
          }

          const eventKey =
            getOfferEventKey(offer);

          // =================================
          // PREVENT DUPLICATE NOTIFICATIONS
          // =================================

          if (
            existingEvents.has(eventKey) ||
            deliveredEvents.has(eventKey)
          ) {
            continue;
          }

          const alreadyExists = store
            .getState()
            .notification.notifications.some(
              (notification) =>
                notification.userId === userId &&
                notification.metadata?.eventKey ===
                  eventKey
            );

          if (alreadyExists) {
            markOfferNotificationSent(
              userId,
              eventKey
            );

            existingEvents.add(eventKey);

            continue;
          }

          // =================================
          // GENERATE NOTIFICATION
          // =================================

          store.dispatch(
            addNotification(
              createOfferNotification(
                offer,
                userId
              )
            )
          );

          // =================================
          // VERIFY NOTIFICATION WAS CREATED
          // =================================

          const created = store
            .getState()
            .notification.notifications.some(
              (notification) =>
                notification.userId === userId &&
                notification.metadata?.eventKey ===
                  eventKey
            );

          if (created) {
            deliveredEvents.add(eventKey);

            existingEvents.add(eventKey);

            markOfferNotificationSent(
              userId,
              eventKey
            );
          }
        }
      } catch (error) {
        console.error(
          "Unable to synchronize promotional offers:",
          error
        );
      } finally {
        running = false;

        if (
          pending &&
          isCurrentSession()
        ) {
          pending = false;

          scheduleSync();
        }
      }
    }

    // ======================================
    // DEBOUNCED SYNC
    // ======================================

    function scheduleSync() {
      if (!active) return;

      if (timer !== undefined) {
        clearTimeout(timer);
      }

      timer = setTimeout(() => {
        timer = undefined;

        void syncOffers();
      }, SYNC_DELAY);
    }

    // ======================================
    // LISTEN FOR DATABASE CHANGES
    // ======================================

    const unsubscribe =
      subscribeOffers(scheduleSync);

    // ======================================
    // CHECK SCHEDULED OFFERS
    // ======================================

    const interval = window.setInterval(
      () => {
        if (!document.hidden) {
          scheduleSync();
        }
      },
      SYNC_INTERVAL
    );

    // ======================================
    // WINDOW FOCUS
    // ======================================

    function handleFocus() {
      scheduleSync();
    }

    // ======================================
    // TAB VISIBILITY
    // ======================================

    function handleVisibilityChange() {
      if (!document.hidden) {
        scheduleSync();
      }
    }

    window.addEventListener(
      "focus",
      handleFocus
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // ======================================
    // INITIAL SYNC
    // ======================================

    scheduleSync();

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      active = false;

      pending = false;

      unsubscribe();

      if (timer !== undefined) {
        clearTimeout(timer);
      }

      window.clearInterval(interval);

      window.removeEventListener(
        "focus",
        handleFocus
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [
    store,
    initialized,
    authenticated,
    userId,
    promotionalOffersEnabled,
  ]);

  return null;
}