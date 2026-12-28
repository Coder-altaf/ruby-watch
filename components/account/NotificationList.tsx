"use client";

import Link from "next/link";

import {
  Bell,
  Package,
  CreditCard,
  Truck,
  Gift,
  Boxes,
  Heart,
  UserRound,
  Info,
  CheckCheck,
  Mail,
  Trash2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

import {
  formatNotificationDate,
  getSafeNotificationHref,
} from "@/services/notification.service";

import type {
  Notification,
  NotificationType,
} from "@/types/notification";

// ==========================================
// TYPES
// ==========================================

interface NotificationListProps {
  notifications: Notification[];

  onRead: (id: string) => void;
  onUnread: (id: string) => void;
  onDelete: (notification: Notification) => void;
}

// ==========================================
// NOTIFICATION CONFIGURATION
// ==========================================

const notificationConfig: Record<
  NotificationType,
  {
    icon: LucideIcon;
    label: string;
    color: string;
  }
> = {
  order: {
    icon: Package,
    label: "Order",
    color: "bg-blue-50 text-blue-700",
  },

  payment: {
    icon: CreditCard,
    label: "Payment",
    color: "bg-green-50 text-green-700",
  },

  delivery: {
    icon: Truck,
    label: "Delivery",
    color: "bg-indigo-50 text-indigo-700",
  },

  offer: {
    icon: Gift,
    label: "Offer",
    color: "bg-orange-50 text-orange-700",
  },

  stock: {
    icon: Boxes,
    label: "Stock Alert",
    color: "bg-amber-50 text-amber-700",
  },

  wishlist: {
    icon: Heart,
    label: "Wishlist",
    color: "bg-pink-50 text-pink-700",
  },

  account: {
    icon: UserRound,
    label: "Account",
    color: "bg-purple-50 text-purple-700",
  },

  system: {
    icon: Info,
    label: "System",
    color: "bg-gray-100 text-gray-700",
  },
};

// ==========================================
// NOTIFICATION LIST
// ==========================================

export default function NotificationList({
  notifications,
  onRead,
  onUnread,
  onDelete,
}: NotificationListProps) {
  // ========================================
  // EMPTY STATE
  // ========================================

  if (!notifications.length) {
    return (
      <div className="rounded-xl border border-dashed border-[#DED9D3] bg-white px-4 py-7 text-center sm:py-9">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F1EC]">

          <Bell
            size={27}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-base font-semibold sm:text-lg">
          No Notifications
        </h2>

        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-gray-500 sm:text-sm">
          There are no notifications matching your selection.
        </p>

      </div>
    );
  }

  // ========================================
  // NOTIFICATION CARDS
  // ========================================

  return (
    <div className="w-full min-w-0 space-y-2.5 sm:space-y-3">

      {notifications.map((notification) => {
        const config =
          notificationConfig[notification.type] ??
          notificationConfig.system;

        const Icon = config.icon;

        const href = getSafeNotificationHref(
          notification.href,
        );

        return (
          <article
            key={notification.id}
            className={`relative min-w-0 rounded-xl border p-3 transition duration-200 hover:shadow-sm sm:p-4 ${
              notification.isRead
                ? "border-[#DED9D3] bg-white"
                : "border-[#800020]/20 border-l-[3px] border-l-[#800020] bg-[#FFF8FA]"
            }`}
          >

            {/* ==================================
                MAIN NOTIFICATION CONTENT
            ================================== */}

            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">

              {/* CATEGORY ICON */}

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${config.color}`}
              >

                <Icon className="h-[17px] w-[17px] sm:h-5 sm:w-5" />

              </div>

              {/* CONTENT */}

              <div className="min-w-0 flex-1">

                {/* CATEGORY AND STATUS */}

                <div className="flex flex-wrap items-center gap-1.5">

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold sm:text-xs ${config.color}`}
                  >
                    {config.label}
                  </span>

                  {!notification.isRead && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#800020] px-2 py-0.5 text-[10px] font-medium text-white sm:text-xs">

                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />

                      New

                    </span>
                  )}

                  {notification.priority === "high" && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-600 sm:text-xs">
                      Important
                    </span>
                  )}

                </div>

                {/* TITLE */}

                <h3 className="mt-1.5 break-words text-sm font-semibold leading-snug text-[#171717] [overflow-wrap:anywhere] sm:text-base">
                  {notification.title}
                </h3>

                {/* MESSAGE */}

                <p className="mt-1 break-words text-xs leading-relaxed text-gray-600 [overflow-wrap:anywhere] sm:text-sm">
                  {notification.message}
                </p>

                {/* DATE */}

                <p className="mt-2 break-words text-[11px] text-gray-500 sm:text-xs">
                  {formatNotificationDate(
                    notification.createdAt,
                  )}
                </p>

                {/* DETAILS LINK */}

                {href && (
                  <Link
                    href={href}
                    onClick={() =>
                      onRead(notification.id)
                    }
                    className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-[#800020] transition hover:underline"
                  >
                    View Details

                    <ArrowRight size={13} />

                  </Link>
                )}

              </div>

              {/* UNREAD INDICATOR */}

              {!notification.isRead && (
                <span
                  aria-label="Unread notification"
                  className="mt-1.5 hidden h-2 w-2 shrink-0 rounded-full bg-[#800020] sm:block"
                />
              )}

            </div>

            {/* ==================================
                NOTIFICATION ACTIONS
            ================================== */}

            <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2 border-t border-[#DED9D3]/80 pt-2.5">

              {notification.isRead ? (
                <button
                  type="button"
                  onClick={() =>
                    onUnread(notification.id)
                  }
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#DED9D3] px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:border-[#800020] hover:text-[#800020] sm:flex-none"
                >

                  <Mail
                    size={14}
                    className="shrink-0"
                  />

                  Mark as unread

                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onRead(notification.id)
                  }
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#F5F1EC] px-2.5 py-1.5 text-xs font-semibold text-[#800020] transition hover:bg-[#800020] hover:text-white sm:flex-none"
                >

                  <CheckCheck
                    size={15}
                    className="shrink-0"
                  />

                  Mark as read

                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onDelete(notification)
                }
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-600 hover:text-white"
              >

                <Trash2
                  size={14}
                  className="shrink-0"
                />

                Delete

              </button>

            </div>

          </article>
        );
      })}

    </div>
  );
}