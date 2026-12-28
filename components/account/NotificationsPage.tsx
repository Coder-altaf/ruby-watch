"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Bell,
  ArrowLeft,
  CheckCheck,
  Mail,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Settings,
  X,
} from "lucide-react";

import NotificationList from "./NotificationList";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectNotifications,
  selectNotificationLoading,
  selectNotificationError,
  markAsRead,
  markAsUnread,
  deleteNotification,
} from "@/store/slices/notificationSlice";

import {
  selectUser,
  selectIsAuthInitialized,
} from "@/store/slices/authSlice";

import {
  getCustomerNotifications,
  filterNotifications,
  getUnreadCount,
} from "@/services/notification.service";

import type {
  Notification,
  NotificationFilter,
  NotificationType,
} from "@/types/notification";

// ==========================================
// FILTERS
// ==========================================

const filters: NotificationFilter[] = [
  "all",
  "unread",
  "read",
];

const notificationTypes: {
  value: NotificationType;
  label: string;
}[] = [
  { value: "order", label: "Orders" },
  { value: "payment", label: "Payments" },
  { value: "delivery", label: "Delivery" },
  { value: "offer", label: "Offers" },
  { value: "stock", label: "Stock Alerts" },
  { value: "wishlist", label: "Wishlist" },
  { value: "account", label: "Account" },
  { value: "system", label: "System" },
];

// ==========================================
// NOTIFICATIONS PAGE
// ==========================================

export default function NotificationsPage() {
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

  if (!user || !user.isActive) {
    return (
      <div className="rounded-xl border border-[#DED9D3] bg-white p-5 text-center sm:p-7">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F1EC]">

          <Bell
            size={27}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-lg font-semibold">
          Sign In Required
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Please sign in to view your notifications.
        </p>

        <Link
          href="/login"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#800020] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#590016]"
        >
          Sign In
        </Link>

      </div>
    );
  }

  return (
    <NotificationManager
      key={user.id}
      userId={user.id}
    />
  );
}

// ==========================================
// NOTIFICATION MANAGER
// ==========================================

function NotificationManager({
  userId,
}: {
  userId: string;
}) {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const allNotifications = useAppSelector(
    selectNotifications,
  );

  const loading = useAppSelector(
    selectNotificationLoading,
  );

  const error = useAppSelector(
    selectNotificationError,
  );

  const [filter, setFilter] =
    useState<NotificationFilter>("all");

  const [type, setType] =
    useState<NotificationType | null>(null);

  const [success, setSuccess] = useState("");

  const [sessionError, setSessionError] =
    useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Notification | "read" | null>(null);

  // ========================================
  // CUSTOMER NOTIFICATIONS
  // ========================================

  const notifications = getCustomerNotifications(
    allNotifications,
    userId,
  );

  const unreadCount = getUnreadCount(notifications);

  const readCount =
    notifications.length - unreadCount;

  const filteredNotifications = filterNotifications(
    notifications,
    filter,
    type,
  );

  // ========================================
  // SESSION VALIDATION
  // ========================================

  function getCurrentNotifications() {
    const state = store.getState();

    if (
      !state.auth.user?.isActive ||
      state.auth.user.id !== userId
    ) {
      setSessionError(
        "Your session has changed. Please sign in again.",
      );

      return null;
    }

    setSessionError("");

    return getCustomerNotifications(
      state.notification.notifications,
      userId,
    );
  }

  // ========================================
  // MARK AS READ
  // ========================================

  function handleRead(id: string) {
    const current = getCurrentNotifications();

    if (!current?.some((item) => item.id === id)) {
      return;
    }

    dispatch(markAsRead(id));
  }

  // ========================================
  // MARK AS UNREAD
  // ========================================

  function handleUnread(id: string) {
    const current = getCurrentNotifications();

    if (!current?.some((item) => item.id === id)) {
      return;
    }

    dispatch(markAsUnread(id));
  }

  // ========================================
  // MARK ALL AS READ
  // ========================================

  function handleMarkAllRead() {
    const current = getCurrentNotifications();

    if (!current) return;

    current
      .filter((notification) => !notification.isRead)
      .forEach((notification) => {
        dispatch(markAsRead(notification.id));
      });

    setSuccess(
      "All your notifications marked as read.",
    );
  }

  // ========================================
  // DELETE NOTIFICATION
  // ========================================

  function handleDelete() {
    const current = getCurrentNotifications();

    if (!current || !deleteTarget) return;

    if (deleteTarget === "read") {
      current
        .filter((notification) => notification.isRead)
        .forEach((notification) => {
          dispatch(
            deleteNotification(notification.id),
          );
        });

      setSuccess("Read notifications deleted.");
    } else {
      const exists = current.some(
        (notification) =>
          notification.id === deleteTarget.id,
      );

      if (!exists) {
        setDeleteTarget(null);
        return;
      }

      dispatch(
        deleteNotification(deleteTarget.id),
      );

      setSuccess(
        "Notification deleted successfully.",
      );
    }

    setDeleteTarget(null);
  }

  // ========================================
  // SUMMARY DATA
  // ========================================

  const summary = [
    {
      label: "Total",
      value: notifications.length,
      icon: Bell,
      color: "bg-[#F5F1EC] text-[#800020]",
    },
    {
      label: "Unread",
      value: unreadCount,
      icon: Mail,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Read",
      value: readCount,
      icon: CheckCheck,
      color: "bg-green-50 text-green-600",
    },
  ];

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

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">

              <h1 className="font-serif text-xl font-semibold sm:text-2xl">
                My Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-semibold text-[#590016]">
                  {unreadCount} New
                </span>
              )}

            </div>

            <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-sm">
              Stay updated with orders, offers and account activity.
            </p>

          </div>

          <Link
            href="/account/settings"
            className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#800020] transition hover:bg-[#F5F1EC] sm:w-auto sm:text-sm"
          >
            <Settings size={15} />
            Preferences
          </Link>

        </div>

      </header>

      {/* ==================================
          COMPACT SUMMARY CARDS
      ================================== */}

      <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-3">

        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-[#DED9D3] bg-white p-2.5 text-center shadow-sm sm:flex-row sm:gap-3 sm:p-3 sm:text-left"
            >

              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${item.color}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>

              <div className="min-w-0">

                <p className="break-words text-[11px] font-medium text-gray-500 sm:text-xs">
                  {item.label}
                </p>

                <p className="break-all text-lg font-bold tabular-nums text-[#171717] sm:text-xl">
                  {item.value}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* ERROR MESSAGE */}

      {(error || sessionError) && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm"
        >

          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
          />

          <p className="min-w-0 flex-1 break-words">
            {sessionError || error}
          </p>

        </div>
      )}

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

          <span className="min-w-0 flex-1 break-words">
            {success}
          </span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
            className="shrink-0"
          >
            <X size={16} />
          </button>

        </div>
      )}

      {/* ==================================
          FILTERS
      ================================== */}

      <section className="space-y-3 rounded-xl border border-[#DED9D3] bg-white p-3">

        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F5F1EC] p-1 sm:flex">

            {filters.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition sm:text-sm ${
                  filter === item
                    ? "bg-[#800020] text-white shadow-sm"
                    : "text-gray-600 hover:bg-white hover:text-[#800020]"
                }`}
              >
                {item}
              </button>
            ))}

          </div>

          <select
            aria-label="Notification category"
            value={type ?? ""}
            onChange={(event) =>
              setType(
                event.target.value
                  ? (event.target.value as NotificationType)
                  : null,
              )
            }
            className="min-h-10 w-full min-w-0 rounded-lg border border-[#DED9D3] bg-white px-3 py-2 text-base text-gray-700 outline-none focus:border-[#800020] sm:w-auto sm:text-sm"
          >

            <option value="">
              All Categories
            </option>

            {notificationTypes.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}

          </select>

        </div>

        {/* BULK ACTIONS */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DED9D3] pt-2.5">

          <p className="text-xs text-gray-500">
            Showing {filteredNotifications.length}{" "}
            notifications
          </p>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">

            <button
              type="button"
              disabled={!unreadCount || loading}
              onClick={handleMarkAllRead}
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md bg-[#F5F1EC] px-2.5 py-2 text-xs font-semibold text-[#800020] transition hover:bg-[#800020] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck
                size={15}
                className="shrink-0"
              />
              Mark All as Read
            </button>

            <button
              type="button"
              disabled={!readCount || loading}
              onClick={() => setDeleteTarget("read")}
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2
                size={14}
                className="shrink-0"
              />
              Delete Read
            </button>

          </div>

        </div>

      </section>

      {/* ==================================
          DELETE CONFIRMATION
      ================================== */}

      {deleteTarget && (
        <section className="rounded-xl border border-red-200 bg-white p-3.5 shadow-sm sm:p-4">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">

              <Trash2 size={19} />

            </div>

            <div className="min-w-0 flex-1">

              <h3 className="text-sm font-semibold sm:text-base">
                Delete Notification
              </h3>

              <p className="mt-1 break-words text-xs leading-relaxed text-gray-600 sm:text-sm">
                {deleteTarget === "read"
                  ? "Are you sure you want to delete all your read notifications?"
                  : `Are you sure you want to delete "${deleteTarget.title}"?`}
              </p>

            </div>

          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end">

            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="min-h-10 rounded-lg border border-[#DED9D3] px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 sm:text-sm"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="min-h-10 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 sm:text-sm"
            >
              Confirm Delete
            </button>

          </div>

        </section>
      )}

      {/* ==================================
          NOTIFICATION LIST
      ================================== */}

      {loading ? (
        <div
          role="status"
          className="flex min-h-40 items-center justify-center rounded-xl border border-[#DED9D3] bg-white"
        >
          <Loader2
            size={26}
            className="animate-spin text-[#800020]"
          />
        </div>
      ) : (
        <NotificationList
          notifications={filteredNotifications}
          onRead={handleRead}
          onUnread={handleUnread}
          onDelete={setDeleteTarget}
        />
      )}

    </div>
  );
}