"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Provider } from "react-redux";

import {
  Loader2,
  AlertCircle,
  Crown,
  RefreshCw,
} from "lucide-react";

import { makeStore } from "@/store";

import {
  initializePersistence,
  subscribeToPersistence,
  clearPersistedAuth,
  savePersistedState,
} from "@/store/persistence";

import {
  hydrateAuth,
} from "@/store/slices/authSlice";

import {
  restoreSession,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  isLocalMode,
} from "@/config/dataSource";

import WishlistNotificationSync from "@/components/wishlist/WishlistNotificationSync";
import OfferNotificationSync from "@/components/notifications/OfferNotificationSync";

// ==========================================
// TYPES
// ==========================================

interface StoreProviderProps {
  children: ReactNode;
}

// ==========================================
// BRAND LOGO
// ==========================================

function BrandLogo() {
  return (
    <div className="flex flex-col items-center">

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#800020] shadow-sm">

        <Crown
          size={25}
          strokeWidth={1.7}
          className="text-[#D4AF37]"
        />

      </div>

      <h1 className="mt-3 text-xl font-bold tracking-tight text-[#800020]">
        Ruby Watch
      </h1>

      <p className="mt-0.5 text-[9px] font-semibold tracking-[0.22em] text-[#9C762A]">
        PREMIUM LIFESTYLE
      </p>

    </div>
  );
}

// ==========================================
// LOADING SCREEN
// ==========================================

function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-[#F5F1EC] px-4 py-8"
    >

      <div className="flex w-full max-w-[300px] flex-col items-center text-center">

        <BrandLogo />

        <div className="mt-7 flex items-center justify-center">

          <Loader2
            size={25}
            strokeWidth={2}
            className="animate-spin text-[#800020]"
          />

        </div>

        <p className="mt-3 text-xs font-medium text-[#6B625C]">
          Preparing your shopping experience...
        </p>

        <div className="mt-5 h-1 w-24 overflow-hidden rounded-full bg-[#E4D9CA]">

          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#800020]" />

        </div>

      </div>

    </div>
  );
}

// ==========================================
// ERROR SCREEN TYPES
// ==========================================

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

// ==========================================
// ERROR SCREEN
// ==========================================

function ErrorScreen({
  message,
  onRetry,
}: ErrorScreenProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F5F1EC] px-4 py-8">

      <div
        role="alert"
        className="w-full max-w-[340px] rounded-2xl border border-[#E4D9CA] bg-white p-5 text-center shadow-sm sm:p-6"
      >

        <BrandLogo />

        <div className="mx-auto mt-6 flex h-11 w-11 items-center justify-center rounded-full bg-red-50">

          <AlertCircle
            size={23}
            className="text-red-600"
          />

        </div>

        <h2 className="mt-3 text-base font-semibold text-[#333333]">
          Unable to Initialize Session
        </h2>

        <p className="mt-2 break-words text-xs leading-relaxed text-gray-500">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020]"
        >

          <RefreshCw size={15} />

          Try Again

        </button>

      </div>

    </div>
  );
}

// ==========================================
// MAIN STORE PROVIDER
// ==========================================

export default function StoreProvider({
  children,
}: StoreProviderProps) {
  const [store] = useState(() => makeStore());

  const [ready, setReady] = useState(false);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  // ========================================
  // INITIALIZE AUTHENTICATION & PERSISTENCE
  // ========================================

  useEffect(() => {
    let active = true;

    let unsubscribe:
      | (() => void)
      | undefined;

    async function initialize() {
      setReady(false);
      setError("");

      try {
        // ==================================
        // RESTORE VERIFIED SESSION
        // ==================================

        const user = await restoreSession();

        if (!active) return;

        // ==================================
        // INITIALIZE REDUX PERSISTENCE
        // ==================================

        initializePersistence(store);

        const cachedAuth =
          store.getState().auth;

        // ==================================
        // REMEMBER ME CONFIGURATION
        // ==================================

        const rememberMe = Boolean(
          user &&
            (
              isLocalMode ||
              (
                cachedAuth.user?.id === user.id &&
                cachedAuth.rememberMe
              )
            )
        );

        // ==================================
        // SUBSCRIBE TO PERSISTENCE
        // ==================================

        unsubscribe =
          subscribeToPersistence(store);

        // ==================================
        // HYDRATE VERIFIED AUTH STATE
        // ==================================

        store.dispatch(
          hydrateAuth({
            user,
            rememberMe,
          })
        );

        // ==================================
        // SAVE OR CLEAR AUTH SESSION
        // ==================================

        if (!user) {
          clearPersistedAuth();
        } else {
          savePersistedState(store);
        }

        // ==================================
        // APPLICATION READY
        // ==================================

        if (active) {
          setReady(true);
        }

      } catch (err) {
        unsubscribe?.();

        if (active) {
          setError(
            getAuthErrorMessage(err)
          );
        }
      }
    }

    void initialize();

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      active = false;

      unsubscribe?.();
    };

  }, [store, retry]);

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <ErrorScreen
        message={error}
        onRetry={() =>
          setRetry((value) => value + 1)
        }
      />
    );
  }

  // ========================================
  // LOADING STATE
  // ========================================

  if (!ready) {
    return <LoadingScreen />;
  }

  // ========================================
  // REDUX PROVIDER
  // ========================================

  return (
  <Provider store={store}>

    {/* Wishlist Notifications */}

    <WishlistNotificationSync />

    {/* Promotional Offer Notifications */}

    <OfferNotificationSync />

    {/* Application Content */}

    {children}

  </Provider>
);
}