
"use client";

import { useEffect } from "react";

import Link from "next/link";

import {
  Package,
  Truck,
  CheckCircle2,
  MapPin,
  Bell,
  UserRound,
  Settings,
  ShoppingBag,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Loader2,
  Heart,
  Crown,
  RefreshCw,
} from "lucide-react";

import {
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";

import {
  selectUser,
} from "@/store/slices/authSlice";

import {
  fetchOrders,
  selectOrders,
  selectOrderLoading,
  selectOrderError,
} from "@/store/slices/orderSlice";

import {
  selectAddresses,
} from "@/store/slices/addressSlice";

import {
  selectNotifications,
} from "@/store/slices/notificationSlice";

import OrderStatus from "./OrderStatus";

import {
  formatOrderCardDate,
  formatOrderCardPrice,
  getOrderDetailsHref,
} from "./OrderCard";

import type {
  OrderStatus as OrderStatusType,
} from "@/types/order";

// ==========================================
// ACTIVE ORDER STATUSES
// ==========================================

const activeStatuses: OrderStatusType[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
];

// ==========================================
// QUICK ACCESS LINKS
// ==========================================

const quickLinks = [
  {
    title: "My Orders",
    description: "View and track orders.",
    href: "/account/orders",
    icon: Package,
  },
  {
    title: "My Profile",
    description: "Personal information.",
    href: "/account/profile",
    icon: UserRound,
  },
  {
    title: "My Addresses",
    description: "Delivery addresses.",
    href: "/account/addresses",
    icon: MapPin,
  },
  {
    title: "Wishlist",
    description: "Your saved products.",
    href: "/wishlist",
    icon: Heart,
  },
  {
    title: "Notifications",
    description: "Latest account updates.",
    href: "/account/notifications",
    icon: Bell,
  },
  {
    title: "Settings",
    description: "Account preferences.",
    href: "/account/settings",
    icon: Settings,
  },
];

// ==========================================
// ACCOUNT OVERVIEW
// ==========================================

export default function AccountOverview() {

  const dispatch = useAppDispatch();

  // ========================================
  // REDUX STATE
  // ========================================

  const user = useAppSelector(selectUser);

  const userId = user?.id;

  const allOrders = useAppSelector(
    selectOrders
  );

  const addresses = useAppSelector(
    selectAddresses
  );

  const notifications = useAppSelector(
    selectNotifications
  );

  const loading = useAppSelector(
    selectOrderLoading
  );

  const error = useAppSelector(
    selectOrderError
  );

  // ========================================
  // FETCH CUSTOMER ORDERS
  // ========================================

  useEffect(() => {

    if (userId) {

      dispatch(fetchOrders(userId));
    }

  }, [dispatch, userId]);

  // ========================================
  // USER VALIDATION
  // ========================================

  if (!user?.isActive) {
    return null;
  }

  // ========================================
  // CUSTOMER ORDERS
  // ========================================

  const orders = allOrders
    .filter(
      (order) => order.userId === user.id
    )
    .sort(
      (a, b) =>
        b.createdAt.localeCompare(a.createdAt)
    );

  // ========================================
  // CUSTOMER ADDRESSES
  // ========================================

  const customerAddresses = addresses.filter(
    (address) =>
      address.userId === user.id
  );

  // ========================================
  // ORDER STATISTICS
  // ========================================

  const activeOrders = orders.filter(
    (order) =>
      activeStatuses.includes(order.status)
  ).length;

  const deliveredOrders = orders.filter(
    (order) =>
      order.status === "delivered"
  ).length;

  // ========================================
  // UNREAD NOTIFICATIONS
  // ========================================

  const unreadCount = notifications.filter(
    (item) =>
      item.userId === user.id &&
      !item.isRead
  ).length;

  // ========================================
  // RECENT ORDERS
  // ========================================

  const recentOrders = orders.slice(0, 3);

  // ========================================
  // STATISTICS CONFIGURATION
  // ========================================

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: Package,
      href: "/account/orders",
      color: "bg-blue-50 text-blue-700",
      orderMetric: true,
    },
    {
      title: "Active Orders",
      value: activeOrders,
      icon: Truck,
      href: "/account/orders",
      color: "bg-amber-50 text-amber-700",
      orderMetric: true,
    },
    {
      title: "Delivered",
      value: deliveredOrders,
      icon: CheckCircle2,
      href: "/account/orders",
      color: "bg-green-50 text-green-700",
      orderMetric: true,
    },
    {
      title: "Saved Addresses",
      value: customerAddresses.length,
      icon: MapPin,
      href: "/account/addresses",
      color: "bg-purple-50 text-purple-700",
      orderMetric: false,
    },
    {
      title: "Unread Notifications",
      value: unreadCount,
      icon: Bell,
      href: "/account/notifications",
      color: "bg-[#F8F0F2] text-[#800020]",
      orderMetric: false,
    },
    {
      title: "Wishlist",
      value: null,
      icon: Heart,
      href: "/wishlist",
      color: "bg-[#F8F0F2] text-[#800020]",
      orderMetric: false,
    },
  ];

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-5">

      {/* ================================= */}
      {/* COMPACT WELCOME BANNER            */}
      {/* ================================= */}

      <section className="relative isolate min-w-0 overflow-hidden rounded-xl border border-[#800020] bg-linear-to-r from-[#590016] via-[#800020] to-[#A52A48] px-3.5 py-4 text-white shadow-sm sm:px-5 sm:py-5">

        {/* DECORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full border-[22px] border-white/5"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-16 h-32 w-32 rounded-full border-[18px] border-white/5"
        />

        {/* WELCOME CONTENT */}

        <div className="relative flex min-w-0 items-center justify-between gap-3">

          <div className="min-w-0 flex-1">

            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#D4AF37] sm:text-[10px]">
              Your Personal Space
            </p>

            <h2 className="mt-1.5 break-words text-lg font-bold leading-tight tracking-tight sm:text-xl">

              Welcome, {user.firstName}!

            </h2>

            <p className="mt-1.5 max-w-md text-[11px] leading-relaxed text-white/80 sm:text-xs">
              Manage your orders, personal information
              and shopping preferences.
            </p>

            <Link
              href="/products"
              className="mt-3 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-semibold text-[#800020] transition-colors hover:bg-[#F5F1EC]"
            >

              Explore Collections

              <ArrowRight size={13} />

            </Link>

          </div>

          {/* PREMIUM CROWN */}

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-white/10 sm:h-14 sm:w-14">

            <Crown
              size={27}
              strokeWidth={1.5}
              className="text-[#D4AF37]"
            />

          </div>

        </div>

      </section>

      {/* ================================= */}
      {/* ACCOUNT STATISTICS                */}
      {/* ================================= */}

      <section aria-labelledby="account-stats-heading">

        <div className="mb-2.5 flex items-center justify-between gap-2">

          <h2
            id="account-stats-heading"
            className="text-sm font-bold text-[#333333] sm:text-base"
          >
            Account Overview
          </h2>

          <span className="text-[10px] text-[#777777]">
            Your Activity
          </span>

        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">

          {stats.map((item) => {

            const Icon = item.icon;

            const displayValue =
              item.orderMetric && loading
                ? "..."
                : item.orderMetric && error
                  ? "—"
                  : item.value;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex min-w-0 flex-col justify-between rounded-xl border border-[#E4D9CA] bg-white p-2.5 shadow-sm transition-colors hover:border-[#800020] sm:p-3"
              >

                {/* STAT ICON AND VALUE */}

                <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">

                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${item.color}`}
                  >

                    <Icon
                      size={17}
                      strokeWidth={1.8}
                    />

                  </div>

                  {item.value === null ? (

                    <ArrowRight
                      size={16}
                      className="shrink-0 text-[#800020]"
                    />

                  ) : (

                    <span className="min-w-0 break-all text-lg font-bold tabular-nums text-[#333333] sm:text-xl">

                      {displayValue}

                    </span>

                  )}

                </div>

                {/* STAT LABEL */}

                <div className="mt-2 flex min-w-0 items-center justify-between gap-1">

                  <p className="min-w-0 break-words text-[11px] font-medium leading-snug text-[#666666] sm:text-xs">

                    {item.title}

                  </p>

                  <ChevronRight
                    size={12}
                    className="shrink-0 text-[#A69C92] group-hover:text-[#800020]"
                  />

                </div>

              </Link>
            );
          })}

        </div>

      </section>

      {/* ================================= */}
      {/* RECENT ORDERS                     */}
      {/* ================================= */}

      <section
        aria-labelledby="recent-orders-heading"
        className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white shadow-sm"
      >

        {/* SECTION HEADER */}

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-[#E9E1D9] px-3 py-3 sm:px-4">

          <div className="flex min-w-0 items-center gap-2">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2]">

              <Package
                size={17}
                strokeWidth={1.8}
                className="text-[#800020]"
              />

            </div>

            <div className="min-w-0">

              <h2
                id="recent-orders-heading"
                className="text-sm font-bold text-[#333333]"
              >
                Recent Orders
              </h2>

              <p className="mt-0.5 text-[10px] text-[#777777]">
                Your latest purchases
              </p>

            </div>

          </div>

          <Link
            href="/account/orders"
            className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md bg-[#F8F0F2] px-2.5 text-[11px] font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white"
          >

            View All

            <ArrowRight size={12} />

          </Link>

        </div>

        {/* =============================== */}
        {/* LOADING STATE                   */}
        {/* =============================== */}

        {loading ? (

          <div
            role="status"
            className="flex min-h-32 flex-col items-center justify-center gap-2 p-4"
          >

            <Loader2
              size={24}
              className="animate-spin text-[#800020] motion-reduce:animate-none"
            />

            <p className="text-xs text-[#777777]">
              Loading your orders...
            </p>

          </div>

        ) : error ? (

          /* ============================= */
          /* ERROR STATE                   */
          /* ============================= */

          <div
            role="alert"
            className="p-4 text-center sm:p-5"
          >

            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-50">

              <AlertCircle
                size={22}
                className="text-red-600"
              />

            </div>

            <h3 className="mt-2.5 text-sm font-semibold text-[#333333]">
              Unable to Load Orders
            </h3>

            <p className="mt-1 break-words text-xs leading-relaxed text-[#777777]">
              Please try again to view your recent orders.
            </p>

            <button
              type="button"
              onClick={() =>
                dispatch(fetchOrders(user.id))
              }
              className="mx-auto mt-3 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E4D9CA] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#800020] transition-colors hover:border-[#800020]"
            >

              <RefreshCw size={13} />

              Try Again

            </button>

          </div>

        ) : recentOrders.length === 0 ? (

          /* ============================= */
          /* EMPTY ORDER STATE             */
          /* ============================= */

          <div className="px-3 py-5 text-center sm:px-5 sm:py-6">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E9E1D9] bg-[#F8F0F2]">

              <ShoppingBag
                size={24}
                strokeWidth={1.7}
                className="text-[#800020]"
              />

            </div>

            <h3 className="mt-3 text-sm font-bold text-[#333333]">
              No Orders Yet
            </h3>

            <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-[#777777] sm:text-xs">
              Discover your favourite products and
              place your first order.
            </p>

            <Link
              href="/products"
              className="mt-3 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#590016]"
            >

              Start Shopping

              <ArrowRight size={14} />

            </Link>

          </div>

        ) : (

          /* ============================= */
          /* RECENT ORDER LIST             */
          /* ============================= */

          <div className="divide-y divide-[#E9E1D9]">

            {recentOrders.map((order) => (

              <div
                key={order.id}
                className="min-w-0 px-3 py-3 transition-colors hover:bg-[#FAF8F5] sm:px-4"
              >

                <div className="flex min-w-0 items-start gap-2.5">

                  {/* ORDER ICON */}

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9E1D9] bg-[#FAF8F5]">

                    <Package
                      size={17}
                      strokeWidth={1.8}
                      className="text-[#800020]"
                    />

                  </div>

                  {/* ORDER CONTENT */}

                  <div className="min-w-0 flex-1">

                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">

                      <div className="min-w-0 flex-1">

                        <p className="break-all text-xs font-bold text-[#333333]">

                          #{order.orderNumber}

                        </p>

                        <p className="mt-1 text-[10px] leading-relaxed text-[#777777]">

                          {formatOrderCardDate(
                            order.createdAt
                          )}

                        </p>

                      </div>

                      {/* ORDER PRICE */}

                      <p className="max-w-full break-all text-xs font-bold tabular-nums text-[#800020] sm:text-sm">

                        {formatOrderCardPrice(
                          order.summary.totalAmount
                        )}

                      </p>

                    </div>

                    {/* ORDER STATUS AND ACTION */}

                    <div className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-2">

                      <div className="min-w-0 max-w-full">

                        <OrderStatus
                          status={order.status}
                          size="sm"
                        />

                      </div>

                      <Link
                        href={getOrderDetailsHref(
                          order.id
                        )}
                        className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-1.5 text-[11px] font-semibold text-[#800020] transition-colors hover:bg-[#F8F0F2]"
                      >

                        Details

                        <ArrowRight size={13} />

                      </Link>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* ================================= */}
      {/* QUICK ACCESS                      */}
      {/* ================================= */}

      <section aria-labelledby="quick-access-heading">

        <div className="mb-2.5">

          <h2
            id="quick-access-heading"
            className="text-sm font-bold text-[#333333] sm:text-base"
          >
            Quick Access
          </h2>

          <p className="mt-0.5 text-[11px] text-[#777777]">
            Manage your account in one place.
          </p>

        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">

          {quickLinks.map((item) => {

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-w-0 flex-col gap-2 rounded-xl border border-[#E4D9CA] bg-white p-2.5 shadow-sm transition-colors hover:border-[#800020] sm:flex-row sm:items-center sm:gap-2.5 sm:p-3"
              >

                {/* QUICK LINK ICON */}

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2] text-[#800020] transition-colors group-hover:bg-[#800020] group-hover:text-white sm:h-9 sm:w-9">

                  <Icon
                    size={17}
                    strokeWidth={1.8}
                  />

                </div>

                {/* QUICK LINK CONTENT */}

                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-xs font-semibold leading-snug text-[#333333]">

                    {item.title}

                  </h3>

                  <p className="mt-1 break-words text-[10px] leading-relaxed text-[#777777]">

                    {item.description}

                  </p>

                </div>

                {/* QUICK LINK ARROW */}

                <ChevronRight
                  size={14}
                  className="hidden shrink-0 text-[#A69C92] group-hover:text-[#800020] sm:block"
                />

              </Link>
            );
          })}

        </div>

      </section>

      {/* ================================= */}
      {/* ACCOUNT SUPPORT                   */}
      {/* ================================= */}

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4D9CA] bg-[#FAF8F5] px-3 py-2.5">

        <div className="min-w-0">

          <p className="text-xs font-semibold text-[#333333]">
            Need Assistance?
          </p>

          <p className="mt-0.5 text-[10px] text-[#777777]">
            We are here to help.
          </p>

        </div>

        <Link
          href="/contact"
          className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[#E4D9CA] bg-white px-2.5 text-[11px] font-semibold text-[#800020] transition-colors hover:border-[#800020]"
        >

          Contact Support

          <ArrowRight size={12} />

        </Link>

      </div>

    </div>
  );
}
