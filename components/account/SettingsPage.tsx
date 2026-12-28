"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Settings,
  ShieldCheck,
  Bell,
  LockKeyhole,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Package,
  CreditCard,
  Truck,
  Gift,
  Heart,
  Boxes,
  UserRound,
  RotateCcw,
  Save,
  Mail,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectUser,
  selectIsAuthInitialized,
  logout,
} from "@/store/slices/authSlice";

import {
  selectNotificationPreferences,
  updateNotificationPreferences,
  resetNotificationPreferences,
} from "@/store/slices/notificationSlice";

import {
  logout as logoutRequest,
  getAuthErrorMessage,
} from "@/services/auth.service";

import type { NotificationPreferences } from "@/types/notification";

// ==========================================
// NOTIFICATION PREFERENCES
// ==========================================

const preferenceItems: {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    key: "orderUpdates",
    title: "Order Updates",
    description: "Order confirmation, cancellation and return updates.",
    icon: Package,
  },
  {
    key: "paymentUpdates",
    title: "Payment Updates",
    description: "Payment confirmation and refund information.",
    icon: CreditCard,
  },
  {
    key: "deliveryUpdates",
    title: "Delivery Updates",
    description: "Shipping, tracking and delivery notifications.",
    icon: Truck,
  },
  {
    key: "promotionalOffers",
    title: "Promotional Offers",
    description: "Exclusive discounts and special offers.",
    icon: Gift,
  },
  {
    key: "stockAlerts",
    title: "Stock Alerts",
    description: "Updates when products become available.",
    icon: Boxes,
  },
  {
    key: "wishlistUpdates",
    title: "Wishlist Updates",
    description: "Updates about your favourite products.",
    icon: Heart,
  },
  {
    key: "accountUpdates",
    title: "Account Updates",
    description: "Important updates related to your account.",
    icon: UserRound,
  },
];

// ==========================================
// SHARED STYLES
// ==========================================

const cardClass =
  "w-full min-w-0 rounded-xl border border-[#DED9D3] bg-white shadow-sm";

const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#DED9D3] px-3.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

// ==========================================
// SETTINGS PAGE
// ==========================================

export default function SettingsPage() {
  const user = useAppSelector(selectUser);

  const initialized = useAppSelector(
    selectIsAuthInitialized,
  );

  if (!initialized) {
    return (
      <div
        role="status"
        className="flex min-h-48 items-center justify-center"
      >
        <Loader2
          size={26}
          className="animate-spin text-[#800020]"
        />
      </div>
    );
  }

  if (!user?.isActive) {
    return (
      <div className={`${cardClass} p-5 text-center sm:p-7`}>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F1EC]">

          <ShieldCheck
            size={27}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-lg font-semibold">
          Sign In Required
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Please sign in to manage your account settings.
        </p>

        <Link
          href="/login"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#800020] px-5 py-2 text-sm font-semibold text-white hover:bg-[#590016]"
        >
          Sign In
        </Link>

      </div>
    );
  }

  return (
    <SettingsContent
      key={user.id}
      userId={user.id}
      email={user.email}
      isEmailVerified={user.isEmailVerified}
    />
  );
}

// ==========================================
// SETTINGS CONTENT
// ==========================================

interface SettingsContentProps {
  userId: string;
  email: string;
  isEmailVerified: boolean;
}

function SettingsContent({
  userId,
  email,
  isEmailVerified,
}: SettingsContentProps) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const router = useRouter();

  const submitting = useRef(false);

  const preferences = useAppSelector(
    selectNotificationPreferences,
  );

  const [form, setForm] =
    useState<NotificationPreferences>({
      ...preferences,
    });

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [showLogout, setShowLogout] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const hasChanges = preferenceItems.some(
    ({ key }) => form[key] !== preferences[key],
  );

  // ========================================
  // SESSION VALIDATION
  // ========================================

  function checkSession() {
    const currentUser = store.getState().auth.user;

    if (
      !currentUser?.isActive ||
      currentUser.id !== userId
    ) {
      setError(
        "Your session has changed. Please sign in again.",
      );

      setSuccess("");

      return false;
    }

    return true;
  }

  // ========================================
  // TOGGLE PREFERENCE
  // ========================================

  function handleToggle(
    key: keyof NotificationPreferences,
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

    setSuccess("");
    setError("");
  }

  // ========================================
  // SAVE PREFERENCES
  // ========================================

  function handleSave() {
    if (!checkSession()) return;

    dispatch(updateNotificationPreferences(form));

    setError("");

    setSuccess(
      "Notification preferences saved on this device.",
    );
  }

  // ========================================
  // CANCEL CHANGES
  // ========================================

  function handleReset() {
    setForm({ ...preferences });

    setSuccess("");
    setError("");
  }

  // ========================================
  // RESTORE DEFAULTS
  // ========================================

  function handleRestoreDefaults() {
    if (!checkSession()) return;

    dispatch(resetNotificationPreferences());

    setForm({
      ...store.getState().notification.preferences,
    });

    setError("");

    setSuccess(
      "Default notification preferences restored.",
    );
  }

  // ========================================
  // LOGOUT
  // ========================================

  async function handleLogout() {
    if (
      submitting.current ||
      !checkSession()
    ) {
      return;
    }

    submitting.current = true;

    setLoggingOut(true);
    setError("");
    setSuccess("");

    try {
      await logoutRequest();

      if (
        store.getState().auth.user?.id !== userId
      ) {
        return;
      }

      dispatch(logout());

      setShowLogout(false);

      router.replace("/");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      submitting.current = false;
      setLoggingOut(false);
    }
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="w-full min-w-0 space-y-3 text-[#171717] sm:space-y-4">

      {/* ==================================
          COMPACT HEADER
      ================================== */}

      <header className="rounded-xl bg-gradient-to-r from-[#590016] via-[#800020] to-[#A52A48] p-3.5 text-white sm:p-5">

        <Link
          href="/account"
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-white/80 transition hover:text-white"
        >
          <ArrowLeft size={14} />
          My Account
        </Link>

        <div className="flex items-center gap-2.5">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#D4AF37] sm:h-12 sm:w-12">

            <Settings className="h-5 w-5 sm:h-6 sm:w-6" />

          </div>

          <div className="min-w-0">

            <h1 className="font-serif text-xl font-semibold sm:text-2xl">
              Account Settings
            </h1>

            <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-sm">
              Manage security and notification preferences.
            </p>

          </div>

        </div>

      </header>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700 sm:text-sm"
        >

          <CheckCircle2
            size={17}
            className="shrink-0"
          />

          <p className="min-w-0 flex-1 break-words">
            {success}
          </p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
            className="shrink-0"
          >
            <X size={16} />
          </button>

        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm"
        >

          <AlertCircle
            size={17}
            className="shrink-0"
          />

          <p className="min-w-0 flex-1 break-words">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error message"
            className="shrink-0"
          >
            <X size={16} />
          </button>

        </div>
      )}

      {/* ==================================
          ACCOUNT SECURITY
      ================================== */}

      <section className={cardClass}>

        <div className="flex items-center gap-2.5 border-b border-[#DED9D3] p-3 sm:p-4">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">

            <ShieldCheck size={19} />

          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-semibold sm:text-base">
              Account Security
            </h2>

            <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
              Manage your account security information.
            </p>

          </div>

        </div>

        <div className="space-y-2.5 p-3 sm:p-4">

          {/* EMAIL VERIFICATION */}

          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#DED9D3] p-3">

            <div className="flex min-w-0 flex-1 items-center gap-2.5">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F5F1EC] text-[#800020]">

                <Mail size={16} />

              </div>

              <div className="min-w-0">

                <h3 className="text-xs font-semibold sm:text-sm">
                  Email Address
                </h3>

                <p className="mt-1 break-all text-xs text-gray-500 sm:text-sm">
                  {email}
                </p>

              </div>

            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isEmailVerified
                  ? "bg-green-50 text-green-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >

              {isEmailVerified ? (
                <CheckCircle2 size={12} />
              ) : (
                <AlertCircle size={12} />
              )}

              {isEmailVerified
                ? "Verified"
                : "Not Verified"}

            </span>

          </div>

          {/* CHANGE PASSWORD */}

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DED9D3] p-3">

            <div className="flex min-w-0 flex-1 items-start gap-2.5">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F5F1EC] text-[#800020]">

                <LockKeyhole size={16} />

              </div>

              <div className="min-w-0">

                <h3 className="text-xs font-semibold sm:text-sm">
                  Change Password
                </h3>

                <p className="mt-1 break-words text-xs leading-relaxed text-gray-500">
                  Available after the security API is configured.
                </p>

              </div>

            </div>

            <button
              type="button"
              disabled
              className="min-h-9 w-full cursor-not-allowed rounded-md bg-gray-100 px-3 py-2 text-xs text-gray-500 sm:w-auto"
            >
              Currently Unavailable
            </button>

          </div>

        </div>

      </section>

      {/* ==================================
          NOTIFICATION PREFERENCES
      ================================== */}

      <section className={cardClass}>

        <div className="flex items-center gap-2.5 border-b border-[#DED9D3] p-3 sm:p-4">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">

            <Bell size={19} />

          </div>

          <div className="min-w-0 flex-1">

            <h2 className="text-sm font-semibold sm:text-base">
              Notification Preferences
            </h2>

            <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
              Choose the notifications you want to receive.
            </p>

          </div>

          {hasChanges && (
            <span className="shrink-0 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-700">
              Unsaved
            </span>
          )}

        </div>

        {/* PREFERENCE SWITCHES */}

        <div className="divide-y divide-[#DED9D3] px-3 sm:px-4">

          {preferenceItems.map((item) => {
            const Icon = item.icon;

            const enabled = form[item.key];

            return (
              <div
                key={item.key}
                className="flex min-w-0 items-center justify-between gap-3 py-3"
              >

                <div className="flex min-w-0 flex-1 items-center gap-2.5">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">

                    <Icon size={17} />

                  </div>

                  <div className="min-w-0">

                    <h3 className="break-words text-xs font-semibold text-[#171717] sm:text-sm">
                      {item.title}
                    </h3>

                    <p className="mt-0.5 break-words text-xs leading-relaxed text-gray-500">
                      {item.description}
                    </p>

                  </div>

                </div>

                {/* TOGGLE SWITCH */}

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  disabled={loggingOut}
                  onClick={() =>
                    handleToggle(item.key)
                  }
                  className="flex h-10 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#800020] disabled:cursor-not-allowed disabled:opacity-50"
                >

                  <span
                    aria-hidden="true"
                    className={`relative block h-6 w-11 rounded-full transition-colors duration-200 ${
                      enabled
                        ? "bg-[#800020]"
                        : "bg-gray-300"
                    }`}
                  >

                    <span
                      className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
                        enabled
                          ? "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />

                  </span>

                </button>

              </div>
            );
          })}

        </div>

        {/* PREFERENCE ACTIONS */}

        <div className="grid grid-cols-2 gap-2 border-t border-[#DED9D3] p-3 sm:flex sm:flex-wrap sm:justify-end sm:p-4">

          <button
            type="button"
            onClick={handleRestoreDefaults}
            disabled={loggingOut}
            className={buttonClass}
          >

            <RotateCcw
              size={14}
              className="shrink-0"
            />

            Restore Defaults

          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={!hasChanges || loggingOut}
            className={buttonClass}
          >
            Cancel Changes
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || loggingOut}
            className="col-span-2 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#590016] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >

            <Save size={15} />

            Save Preferences

          </button>

        </div>

      </section>

      {/* ==================================
          ACCOUNT SESSION
      ================================== */}

      <section className={`${cardClass} p-3 sm:p-4`}>

        <div className="flex items-center gap-2.5">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">

            <LogOut size={18} />

          </div>

          <h2 className="text-sm font-semibold sm:text-base">
            Account Session
          </h2>

        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DED9D3] p-3">

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-semibold">
              Sign Out
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Sign out of your current account session.
            </p>

          </div>

          <button
            type="button"
            disabled={loggingOut}
            onClick={() => setShowLogout(true)}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50 sm:w-auto sm:text-sm"
          >

            <LogOut size={15} />

            Logout

          </button>

        </div>

        {/* LOGOUT CONFIRMATION */}

        {showLogout && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3.5">

            <div className="flex items-start gap-2.5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600">

                <LogOut size={18} />

              </div>

              <div className="min-w-0">

                <h3 className="text-sm font-semibold text-red-700">
                  Confirm Logout
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-gray-600 sm:text-sm">
                  Are you sure you want to sign out?
                </p>

              </div>

            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogout(false)}
                className={`${buttonClass} bg-white`}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 sm:text-sm"
              >

                {loggingOut && (
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                )}

                {loggingOut
                  ? "Signing Out..."
                  : "Yes, Logout"}

              </button>

            </div>

          </div>
        )}

      </section>

    </div>
  );
}