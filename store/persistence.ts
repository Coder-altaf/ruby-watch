import type {
  AppStore,
  RootState,
} from "./index";

import {
  isLocalMode,
} from "@/config/dataSource";

import {
  orderService,
} from "@/services/order.service";

import {
  hydrateAuth,
} from "./slices/authSlice";

import {
  hydrateCart,
} from "./slices/cartSlice";

import {
  hydrateWishlist,
} from "./slices/wishlistSlice";

import {
  hydrateAddresses,
} from "./slices/addressSlice";

import {
  clearOrders,
  fetchOrders,
  fetchAllOrders,
} from "./slices/orderSlice";

import {
  hydrateRecentSearches,
} from "./slices/searchSlice";

import {
  hydrateRecentlyViewed,
} from "./slices/recentlyViewedSlice";

import {
  hydrateNotifications,
} from "./slices/notificationSlice";

import {
  resetCheckout,
} from "./slices/checkoutSlice";

// ==========================================
// RUBY WATCH — REDUX PERSISTENCE
// ==========================================

// ==========================================
// STORAGE CONFIGURATION
// ==========================================

const STORAGE_PREFIX =
  "ruby-watch";

const STORAGE_VERSION = 1;

const AUTH_STORAGE_KEY =
  `${STORAGE_PREFIX}:auth`;

const GUEST_ID = "guest";

// ==========================================
// STORAGE TYPES
// ==========================================

type StorageType =
  | "local"
  | "session";

interface StorageEnvelope<T> {
  version: number;

  savedAt: string;

  data: T;
}

interface PersistedAuth {
  user:
    RootState["auth"]["user"];

  rememberMe: boolean;
}

// ==========================================
// PERSISTED USER DATA
// ==========================================

// Orders are intentionally excluded.
// The order service owns all persisted orders.

interface PersistedUserData {
  cart:
    RootState["cart"]["items"];

  wishlist:
    RootState["wishlist"]["items"];

  addresses:
    RootState["address"]["addresses"];

  selectedAddressId:
    RootState["address"]["selectedAddressId"];

  recentSearches:
    RootState["search"]["recentSearches"];

  recentlyViewed:
    RootState["recentlyViewed"]["items"];

  notifications:
    RootState["notification"]["notifications"];

  notificationPreferences:
    RootState["notification"]["preferences"];
}

// ==========================================
// CHECKOUT ORDER REFERENCE
// ==========================================

interface PersistedCheckoutReference {
  orderId: string;
}

// ==========================================
// CHECK BROWSER ENVIRONMENT
// ==========================================

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// ==========================================
// GET STORAGE
// ==========================================

function getStorage(
  type: StorageType = "local"
): Storage | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    return type === "local"

      ? window.localStorage

      : window.sessionStorage;
  } catch {
    return null;
  }
}

// ==========================================
// GENERATE USER SCOPE
// ==========================================

function getUserScope(
  userId: string | null
): string {
  return userId

    ? `user:${encodeURIComponent(userId)}`

    : GUEST_ID;
}

// ==========================================
// GET USER STORAGE KEY
// ==========================================

function getUserStorageKey(
  userId: string | null
): string {
  return (
    `${STORAGE_PREFIX}:data:` +
    getUserScope(userId)
  );
}

// ==========================================
// GET CHECKOUT REFERENCE KEY
// ==========================================

function getCheckoutReferenceKey(
  userId: string | null
): string {
  return (
    `${STORAGE_PREFIX}:checkout-confirmation:` +
    getUserScope(userId)
  );
}

// ==========================================
// READ STORAGE DATA
// ==========================================

function readStorage<T>(
  key: string,

  type: StorageType = "local"
): T | null {
  const storage =
    getStorage(type);

  if (!storage) {
    return null;
  }

  try {
    const rawData =
      storage.getItem(key);

    if (!rawData) {
      return null;
    }

    const parsed =
      JSON.parse(
        rawData
      ) as StorageEnvelope<T>;

    // Validate stored envelope.

    if (
      !parsed ||

      typeof parsed !== "object" ||

      parsed.version !==
        STORAGE_VERSION ||

      parsed.data === undefined
    ) {
      storage.removeItem(key);

      return null;
    }

    return parsed.data;
  } catch {
    // Remove invalid stored data.

    try {
      storage.removeItem(key);
    } catch {
      // Storage may be unavailable.
    }

    return null;
  }
}

// ==========================================
// WRITE STORAGE DATA
// ==========================================

function writeStorage<T>(
  key: string,

  data: T,

  type: StorageType = "local"
): boolean {
  const storage =
    getStorage(type);

  if (!storage) {
    return false;
  }

  try {
    const payload: StorageEnvelope<T> = {
      version:
        STORAGE_VERSION,

      savedAt:
        new Date().toISOString(),

      data,
    };

    const serialized =
      JSON.stringify(
        payload
      );

    storage.setItem(
      key,

      serialized
    );

    return true;
  } catch {
    return false;
  }
}

// ==========================================
// REMOVE STORAGE DATA
// ==========================================

function removeStorage(
  key: string,

  type: StorageType = "local"
): void {
  try {
    getStorage(type)
      ?.removeItem(key);
  } catch {
    // Storage may be unavailable.
  }
}

// ==========================================
// GET CURRENT USER ID
// ==========================================

function getCurrentUserId(
  state: RootState
): string | null {
  if (
    !state.auth.isAuthenticated ||

    !state.auth.user
  ) {
    return null;
  }

  return state.auth.user.id;
}

// ==========================================
// SAFE ARRAY HELPER
// ==========================================

function safeArray<T>(
  value: unknown
): T[] {
  return Array.isArray(value)

    ? value as T[]

    : [];
}

// ==========================================
// VALIDATE PERSISTED AUTH DATA
// ==========================================

function isValidAuth(
  value: PersistedAuth | null
): value is PersistedAuth {
  if (
    !value ||

    !value.user
  ) {
    return false;
  }

  const user =
    value.user;

  return (
    typeof user.id === "string" &&

    user.id.trim().length > 0 &&

    typeof user.email === "string" &&

    typeof user.firstName === "string" &&

    typeof user.lastName === "string" &&

    user.isActive === true &&

    (
      user.role === "customer" ||

      user.role === "admin"
    ) &&

    typeof value.rememberMe ===
      "boolean"
  );
}

// ==========================================
// GET PERSISTED AUTHENTICATION PROFILE
// ==========================================

function getPersistedAuth():
  PersistedAuth | null {
  // Session authentication profile
  // takes priority.

  const sessionAuth =
    readStorage<PersistedAuth>(
      AUTH_STORAGE_KEY,

      "session"
    );

  if (
    isValidAuth(sessionAuth)
  ) {
    return sessionAuth;
  }

  // Check remembered authentication.

  const localAuth =
    readStorage<PersistedAuth>(
      AUTH_STORAGE_KEY,

      "local"
    );

  if (
    isValidAuth(localAuth)
  ) {
    return localAuth;
  }

  return null;
}

// ==========================================
// PERSIST AUTHENTICATION PROFILE
// ==========================================

function persistAuth(
  state: RootState
): void {
  const {
    user,

    isAuthenticated,

    rememberMe,
  } = state.auth;

  // Remove saved authentication
  // when the customer logs out.

  if (
    !isAuthenticated ||

    !user
  ) {
    removeStorage(
      AUTH_STORAGE_KEY,

      "local"
    );

    removeStorage(
      AUTH_STORAGE_KEY,

      "session"
    );

    return;
  }

  // Store selected profile fields only.
  // Never store passwords or auth tokens.

  const safeUser = {
    id: user.id,

    firstName:
      user.firstName,

    lastName:
      user.lastName,

    email:
      user.email,

    phone:
      user.phone,

    avatar:
      user.avatar,

    role:
      user.role,

    isActive:
      user.isActive,

    isEmailVerified:
      user.isEmailVerified,

    createdAt:
      user.createdAt,

    updatedAt:
      user.updatedAt,
  };

  const authData: PersistedAuth = {
    user: safeUser,

    rememberMe,
  };

  // ========================================
  // REMEMBER ME ENABLED
  // ========================================

  if (isLocalMode || rememberMe) {
    const saved =
      writeStorage(
        AUTH_STORAGE_KEY,

        authData,

        "local"
      );

    if (saved) {
      removeStorage(
        AUTH_STORAGE_KEY,

        "session"
      );
    }

    return;
  }

  // ========================================
  // SESSION AUTHENTICATION
  // ========================================

  writeStorage(
    AUTH_STORAGE_KEY,

    authData,

    "session"
  );

  removeStorage(
    AUTH_STORAGE_KEY,

    "local"
  );
}

// ==========================================
// GET PERSISTABLE SHOPPING DATA
// ==========================================

function getPersistableData(
  state: RootState
): PersistedUserData {
  return {
    // Cart

    cart:
      state.cart.items,

    // Wishlist

    wishlist:
      state.wishlist.items,

    // Addresses

    addresses:
      state.address.addresses,

    selectedAddressId:
      state.address.selectedAddressId,

    // Search history

    recentSearches:
      state.search.recentSearches,

    // Recently viewed products

    recentlyViewed:
      state.recentlyViewed.items,

    // Notifications

    notifications:
      state.notification.notifications,

    notificationPreferences:
      state.notification.preferences,
  };
}

// ==========================================
// SAVE USER DATA
// ==========================================

function persistUserData(
  state: RootState,

  userId: string | null
): boolean {
  const key =
    getUserStorageKey(
      userId
    );

  const data =
    getPersistableData(
      state
    );

  return writeStorage(
    key,

    data
  );
}

// ==========================================
// SAVE CONFIRMED CHECKOUT REFERENCE
// ==========================================

function persistCheckoutReference(
  state: RootState,

  userId: string | null
): void {
  const orderId =
    state.checkout.orderId;

  if (
    typeof orderId !== "string" ||

    !orderId.trim()
  ) {
    return;
  }

  const reference: PersistedCheckoutReference = {
    orderId,
  };

  // Only an order reference is saved.
  // No payment or shipping information.

  writeStorage(
    getCheckoutReferenceKey(
      userId
    ),

    reference,

    "session"
  );
}

// ==========================================
// GET CONFIRMED CHECKOUT REFERENCE
// ==========================================

export function getPersistedCheckoutOrderId(
  userId: string | null
): string | null {
  const reference =
    readStorage<PersistedCheckoutReference>(
      getCheckoutReferenceKey(
        userId
      ),

      "session"
    );

  if (
    !reference ||

    typeof reference.orderId !==
      "string" ||

    !reference.orderId.trim()
  ) {
    return null;
  }

  return reference.orderId;
}

// ==========================================
// CLEAR CHECKOUT REFERENCE
// ==========================================

export function clearPersistedCheckoutReference(
  userId: string | null
): void {
  removeStorage(
    getCheckoutReferenceKey(
      userId
    ),

    "session"
  );
}

// ==========================================
// HYDRATE SHOPPING DATA
// ==========================================

function hydrateUserData(
  store: AppStore,

  data: PersistedUserData | null
): void {
  // ========================================
  // RESTORE CART
  // ========================================

  store.dispatch(
    hydrateCart(
      safeArray<
        PersistedUserData["cart"][number]
      >(data?.cart)
    )
  );

  // ========================================
  // RESTORE WISHLIST
  // ========================================

  store.dispatch(
    hydrateWishlist(
      safeArray<
        PersistedUserData["wishlist"][number]
      >(data?.wishlist)
    )
  );

  // ========================================
  // RESTORE SAVED ADDRESSES
  // ========================================

  store.dispatch(
    hydrateAddresses({
      addresses:
        safeArray<
          PersistedUserData["addresses"][number]
        >(data?.addresses),

      selectedAddressId:
        typeof data?.selectedAddressId ===
          "string"

          ? data.selectedAddressId

          : null,
    })
  );

  // ========================================
  // RESTORE SEARCH HISTORY
  // ========================================

  store.dispatch(
    hydrateRecentSearches(
      safeArray<
        PersistedUserData["recentSearches"][number]
      >(data?.recentSearches)
    )
  );

  // ========================================
  // RESTORE RECENTLY VIEWED
  // ========================================

  store.dispatch(
    hydrateRecentlyViewed(
      safeArray<
        PersistedUserData["recentlyViewed"][number]
      >(data?.recentlyViewed)
    )
  );

  // ========================================
  // RESTORE NOTIFICATIONS
  // ========================================

  store.dispatch(
    hydrateNotifications({
      notifications:
        safeArray<
          PersistedUserData["notifications"][number]
        >(data?.notifications),

      ...(data?.notificationPreferences
        ? {
            preferences:
              data.notificationPreferences,
          }
        : {}),
    })
  );
}

// ==========================================
// SYNCHRONIZE DATABASE ORDERS
// ==========================================

function synchronizeOrders(
  store: AppStore,

  userId: string | null
): void {
  // The local order service is currently
  // available only in LocalStorage mode.

  if (
    !isBrowser() ||

    !isLocalMode
  ) {
    return;
  }

  // Do not load guest orders globally.
  // A guest should only access their own
  // confirmed order reference.

  if (!userId) {
    return;
  }

  const state =
    store.getState();

  // Ignore outdated account requests.

  if (
    getCurrentUserId(state) !==
      userId
  ) {
    return;
  }

  // Preserve an explicitly opened
  // local admin order management scope.

  if (
    state.auth.user?.role ===
      "admin" &&

    state.order.listScope ===
      "all"
  ) {
    void store.dispatch(
      fetchAllOrders()
    );

    return;
  }

  // Load customer-specific orders.

  void store.dispatch(
    fetchOrders(userId)
  );
}

// ==========================================
// RESTORE USER DATA
// ==========================================

function restoreUserData(
  store: AppStore,

  userId: string | null
): void {
  const key =
    getUserStorageKey(
      userId
    );

  const data =
    readStorage<PersistedUserData>(
      key
    );

  // ========================================
  // CLEAR PREVIOUS CUSTOMER ORDER CACHE
  // ========================================

  // This also invalidates tracked
  // requests from the previous account.

  store.dispatch(
    clearOrders()
  );

  // ========================================
  // RESTORE USER SHOPPING DATA
  // ========================================

  try {
    hydrateUserData(
      store,

      data
    );
  } catch {
    // Remove incompatible or
    // corrupted user data.

    removeStorage(key);

    hydrateUserData(
      store,

      null
    );
  }

  // ========================================
  // RESET CHECKOUT STATE
  // ========================================

  // Checkout quotes, payment selections
  // and pending checkout operations
  // must be revalidated.

  store.dispatch(
    resetCheckout()
  );

  // ========================================
  // RESTORE DATABASE ORDERS
  // ========================================

  synchronizeOrders(
    store,

    userId
  );
}

// ==========================================
// INITIALIZE PERSISTENCE
// ==========================================

export function initializePersistence(
  store: AppStore
): void {
  if (!isBrowser()) {
    return;
  }

  // ========================================
  // RESTORE AUTH PROFILE
  // ========================================

  const auth =
    getPersistedAuth();

  store.dispatch(
    hydrateAuth({
      user:
        auth?.user ?? null,

      rememberMe:
        auth?.rememberMe ??
        false,
    })
  );

  // ========================================
  // GET ACTIVE CUSTOMER
  // ========================================

  const userId =
    getCurrentUserId(
      store.getState()
    );

  // ========================================
  // RESTORE CUSTOMER DATA
  // ========================================

  restoreUserData(
    store,

    userId
  );
}

// ==========================================
// CHECK AUTHENTICATION CHANGES
// ==========================================

function hasAuthChanged(
  previous: RootState,

  current: RootState
): boolean {
  return (
    previous.auth.user !==
      current.auth.user ||

    previous.auth.isAuthenticated !==
      current.auth.isAuthenticated ||

    previous.auth.rememberMe !==
      current.auth.rememberMe
  );
}

// ==========================================
// CHECK PERSISTED SHOPPING DATA CHANGES
// ==========================================

function hasPersistedDataChanged(
  previous: RootState,

  current: RootState
): boolean {
  return (
    previous.cart.items !==
      current.cart.items ||

    previous.wishlist.items !==
      current.wishlist.items ||

    previous.address.addresses !==
      current.address.addresses ||

    previous.address.selectedAddressId !==
      current.address.selectedAddressId ||

    previous.search.recentSearches !==
      current.search.recentSearches ||

    previous.recentlyViewed.items !==
      current.recentlyViewed.items ||

    previous.notification.notifications !==
      current.notification.notifications ||

    previous.notification.preferences !==
      current.notification.preferences
  );
}

// ==========================================
// CHECK CONFIRMED ORDER REFERENCE CHANGES
// ==========================================

function hasCheckoutReferenceChanged(
  previous: RootState,

  current: RootState
): boolean {
  return (
    previous.checkout.orderId !==
      current.checkout.orderId &&

    current.checkout.orderId !==
      null
  );
}

// ==========================================
// SUBSCRIBE TO PERSISTENCE
// ==========================================

export function subscribeToPersistence(
  store: AppStore
): () => void {
  if (!isBrowser()) {
    return () => {};
  }

  let previousState =
    store.getState();

  let activeUserId =
    getCurrentUserId(
      previousState
    );

  let isRestoring = false;

  let disposed = false;

  let refreshTimer:
    number | null = null;

  // ========================================
  // CLEAR SCHEDULED ORDER REFRESH
  // ========================================

  function clearOrderRefresh(): void {
    if (
      refreshTimer !== null
    ) {
      window.clearTimeout(
        refreshTimer
      );

      refreshTimer = null;
    }
  }

  // ========================================
  // SCHEDULE ORDER DATABASE REFRESH
  // ========================================

  function scheduleOrderRefresh(): void {
    if (
      disposed ||

      !isLocalMode ||

      !activeUserId
    ) {
      return;
    }

    clearOrderRefresh();

    const requestedUserId =
      activeUserId;

    // Multiple database change events
    // are grouped into one refresh.

    refreshTimer =
      window.setTimeout(
        () => {
          refreshTimer =
            null;

          if (
            disposed ||

            getCurrentUserId(
              store.getState()
            ) !== requestedUserId
          ) {
            return;
          }

          synchronizeOrders(
            store,

            requestedUserId
          );
        },

        0
      );
  }

  // ========================================
  // SUBSCRIBE TO ORDER DATABASE CHANGES
  // ========================================

  const unsubscribeOrders =
    orderService.subscribe(
      scheduleOrderRefresh
    );

  // ========================================
  // SUBSCRIBE TO REDUX STATE CHANGES
  // ========================================

  const unsubscribeStore =
    store.subscribe(
      () => {
        if (
          disposed ||

          isRestoring
        ) {
          return;
        }

        const currentState =
          store.getState();

        const currentUserId =
          getCurrentUserId(
            currentState
          );

        // ==================================
        // HANDLE LOGIN / LOGOUT
        // ACCOUNT SWITCH
        // ==================================

        if (
          currentUserId !==
          activeUserId
        ) {
          isRestoring = true;

          clearOrderRefresh();

          try {
            // Save previous account data.

            persistUserData(
              previousState,

              activeUserId
            );

            // Save previous checkout
            // confirmation reference.

            persistCheckoutReference(
              previousState,

              activeUserId
            );

            // Switch the customer scope.

            activeUserId =
              currentUserId;

            // Restore the new customer.

            restoreUserData(
              store,

              currentUserId
            );

            // Save current auth profile.

            persistAuth(
              store.getState()
            );
          } finally {
            previousState =
              store.getState();

            isRestoring = false;
          }

          return;
        }

        // ==================================
        // SAVE AUTH STATE CHANGES
        // ==================================

        if (
          hasAuthChanged(
            previousState,

            currentState
          )
        ) {
          persistAuth(
            currentState
          );
        }

        // ==================================
        // SAVE SHOPPING STATE CHANGES
        // ==================================

        if (
          hasPersistedDataChanged(
            previousState,

            currentState
          )
        ) {
          persistUserData(
            currentState,

            activeUserId
          );
        }

        // ==================================
        // SAVE CONFIRMED CHECKOUT ID
        // ==================================

        if (
          hasCheckoutReferenceChanged(
            previousState,

            currentState
          )
        ) {
          persistCheckoutReference(
            currentState,

            activeUserId
          );
        }

        // ==================================
        // UPDATE PREVIOUS SNAPSHOT
        // ==================================

        previousState =
          currentState;
      }
    );

  // ========================================
  // CLEANUP ALL SUBSCRIPTIONS
  // ========================================

  return () => {
    disposed = true;

    clearOrderRefresh();

    unsubscribeStore();

    unsubscribeOrders();
  };
}

// ==========================================
// MANUALLY SAVE PERSISTED STATE
// ==========================================

export function savePersistedState(
  store: AppStore
): void {
  if (!isBrowser()) {
    return;
  }

  const state =
    store.getState();

  const userId =
    getCurrentUserId(
      state
    );

  // Save authentication.

  persistAuth(state);

  // Save shopping data.

  persistUserData(
    state,

    userId
  );

  // Save checkout confirmation.

  persistCheckoutReference(
    state,

    userId
  );
}

// ==========================================
// CLEAR PERSISTED AUTHENTICATION
// ==========================================

export function clearPersistedAuth(): void {
  removeStorage(
    AUTH_STORAGE_KEY,

    "local"
  );

  removeStorage(
    AUTH_STORAGE_KEY,

    "session"
  );
}

// ==========================================
// CLEAR PERSISTED CUSTOMER DATA
// ==========================================

export function clearPersistedUserData(
  userId: string | null
): void {
  // Clear user shopping cache.

  removeStorage(
    getUserStorageKey(
      userId
    ),

    "local"
  );

  // Clear checkout reference.

  clearPersistedCheckoutReference(
    userId
  );

  // Persisted orders and inventory
  // must remain in the database.
}

// ==========================================
// CLEAR APPLICATION PERSISTENCE
// ==========================================

export function clearAllPersistedData(): void {
  if (!isBrowser()) {
    return;
  }

  const storages = [
    getStorage("local"),

    getStorage("session"),
  ];

  for (const storage of storages) {
    if (!storage) {
      continue;
    }

    try {
      const keys: string[] = [];

      // Identify application cache keys.

      for (
        let index = 0;

        index < storage.length;

        index++
      ) {
        const key =
          storage.key(index);

        if (
          key?.startsWith(
            `${STORAGE_PREFIX}:`
          )
        ) {
          keys.push(key);
        }
      }

      // Clear application cache only.
      // The ruby_ database remains intact.

      for (const key of keys) {
        storage.removeItem(key);
      }
    } catch {
      // Storage may be unavailable.
    }
  }
}

// ==========================================
// SAVE VERIFIED CHECKOUT ORDER REFERENCE
// ==========================================

export function savePersistedCheckoutOrderId(
  userId: string | null,

  orderId: string
): boolean {
  if (
    !isBrowser() ||

    typeof orderId !== "string" ||

    !orderId.trim()
  ) {
    return false;
  }

  const reference: PersistedCheckoutReference = {
    orderId,
  };

  return writeStorage(
    getCheckoutReferenceKey(
      userId
    ),

    reference,

    "session"
  );
}
