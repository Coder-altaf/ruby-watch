"use client";

import { useEffect } from "react";

import {
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectUser,
  selectIsAuthInitialized,
} from "@/store/slices/authSlice";

import {
  updateWishlistProduct,
} from "@/store/slices/wishlistSlice";

import {
  getAllProducts,
  subscribeProducts,
} from "@/services/product.service";

import {
  hasWishlistProductChanged,
} from "@/services/wishlist.service";

// ==========================================
// WISHLIST NOTIFICATION SYNCHRONIZATION
// ==========================================

export default function WishlistNotificationSync() {
  const store = useAppStore();

  const user = useAppSelector(selectUser);

  const initialized = useAppSelector(
    selectIsAuthInitialized,
  );

  const userId =
    user?.isActive
      ? user.id
      : null;

  useEffect(() => {
    if (!initialized || !userId) {
      return;
    }

    let active = true;

    let running = false;

    let pending = false;

    let timeoutId:
      ReturnType<typeof setTimeout> | undefined;

    // ======================================
    // VALIDATE CUSTOMER SESSION
    // ======================================

    function isCurrentSession(): boolean {
      const auth = store.getState().auth;

      return (
        active &&
        auth.isAuthenticated &&
        Boolean(auth.user?.isActive) &&
        auth.user?.id === userId
      );
    }

    // ======================================
    // GET WISHLIST SIGNATURE
    // ======================================

    function getWishlistSignature(): string {
      return JSON.stringify(
        store
          .getState()
          .wishlist.items.map(
            (item) => item.productId,
          )
          .sort(),
      );
    }

    let wishlistSignature =
      getWishlistSignature();

    // ======================================
    // SYNCHRONIZE PRODUCTS
    // ======================================

    async function synchronizeProducts() {
      if (!isCurrentSession()) return;

      if (running) {
        pending = true;
        return;
      }

      if (
        store.getState().wishlist.items.length === 0
      ) {
        return;
      }

      running = true;

      try {
        // Fetch latest catalog data.

        const products =
          await getAllProducts();

        if (!isCurrentSession()) return;

        const productMap = new Map(
          products.map(
            (product) => [
              product.id,
              product,
            ],
          ),
        );

        const wishlistItems =
          store.getState().wishlist.items;

        // ==================================
        // UPDATE SAVED WISHLIST SNAPSHOTS
        // ==================================

        for (const item of wishlistItems) {
          if (!isCurrentSession()) return;

          const currentItem =
            store
              .getState()
              .wishlist.items.find(
                (record) =>
                  record.productId === item.productId,
              );

          if (!currentItem) continue;

          const latestProduct =
            productMap.get(item.productId);

          // Missing records are not assumed
          // to be out of stock.

          if (!latestProduct) {
            continue;
          }

          const changed =
            hasWishlistProductChanged(
              currentItem.product,

              latestProduct,
            );

          if (!changed) {
            continue;
          }

          // Listener automatically compares
          // previous and current product data.

          store.dispatch(
            updateWishlistProduct(
              latestProduct,
            ),
          );
        }
      } catch (error) {
        // Failed catalog requests should not
        // generate incorrect stock alerts.

        if (active) {
          console.warn(
            "Wishlist synchronization failed:",
            error,
          );
        }
      } finally {
        running = false;

        if (active && pending) {
          pending = false;

          scheduleSynchronization();
        }
      }
    }

    // ======================================
    // DEBOUNCE REPEATED DATABASE CHANGES
    // ======================================

    function scheduleSynchronization() {
      if (!isCurrentSession()) return;

      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        void synchronizeProducts();
      }, 300);
    }

    // ======================================
    // PRODUCT DATABASE SUBSCRIPTION
    // ======================================

    const unsubscribeProducts =
      subscribeProducts(
        scheduleSynchronization,
      );

    // ======================================
    // WISHLIST CHANGES SUBSCRIPTION
    // ======================================

    const unsubscribeStore =
      store.subscribe(() => {
        const nextSignature =
          getWishlistSignature();

        if (
          nextSignature === wishlistSignature
        ) {
          return;
        }

        wishlistSignature =
          nextSignature;

        scheduleSynchronization();
      });

    // ======================================
    // REFRESH WHEN BROWSER REGAINS FOCUS
    // ======================================

    function handleFocus() {
      scheduleSynchronization();
    }

    function handleVisibilityChange() {
      if (
        document.visibilityState === "visible"
      ) {
        scheduleSynchronization();
      }
    }

    window.addEventListener(
      "focus",
      handleFocus,
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    // ======================================
    // INITIAL SYNCHRONIZATION
    // ======================================

    scheduleSynchronization();

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      active = false;

      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }

      unsubscribeProducts();

      unsubscribeStore();

      window.removeEventListener(
        "focus",
        handleFocus,
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [
    store,
    initialized,
    userId,
  ]);

  return null;
}