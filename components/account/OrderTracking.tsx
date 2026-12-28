"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  ShoppingBag,
  CalendarDays,
  Loader2,
} from "lucide-react";

import OrderStatus from "./OrderStatus";

import {
  getOrderDetailsHref,
  formatOrderCardDate,
} from "./OrderCard";

import {
  getCustomerOrder,
  subscribeToOrders,
} from "@/services/order.service";

import { useAppSelector } from "@/store/hooks";

import type {
  Order,
  OrderStatus as OrderStatusType,
} from "@/types/order";

// ==========================================
// ORDER TRACKING STEPS
// ==========================================

const steps: {
  status: OrderStatusType;
  label: string;
  icon: typeof Package;
}[] = [
  {
    status: "pending",
    label: "Order Placed",
    icon: ShoppingBag,
  },
  {
    status: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
  },
  {
    status: "processing",
    label: "Processing",
    icon: Clock,
  },
  {
    status: "packed",
    label: "Packed",
    icon: Package,
  },
  {
    status: "shipped",
    label: "Shipped",
    icon: Truck,
  },
  {
    status: "out_for_delivery",
    label: "Out for Delivery",
    icon: MapPin,
  },
  {
    status: "delivered",
    label: "Delivered",
    icon: CheckCircle2,
  },
];

// ==========================================
// COMMON STYLES
// ==========================================

const cardStyle =
  "min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-3 sm:p-4 [overflow-wrap:anywhere]";

// ==========================================
// DATE FORMAT
// ==========================================

function formatDateTime(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

// ==========================================
// ORDER TRACKING COMPONENT
// ==========================================

export default function OrderTracking() {
  const searchParams = useSearchParams();

  const orderId =
    searchParams.get("orderId")?.trim() || "";

  const userId = useAppSelector(
    (state) => state.auth.user?.id
  );

  const [order, setOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  // ========================================
  // LOAD ORDER
  // ========================================

  useEffect(() => {
    if (!userId || !orderId) return;

    let active = true;
    let requestId = 0;

    async function loadOrder(showLoading = true) {
      const currentRequest = ++requestId;

      if (showLoading) {
        setLoading(true);
      }

      setError("");

      try {
        const data = await getCustomerOrder(
          userId!,
          orderId
        );

        if (
          !active ||
          currentRequest !== requestId
        ) {
          return;
        }

        if (
          !data ||
          data.userId !== userId ||
          data.id !== orderId
        ) {
          setOrder(null);
          setError("Order not found.");
          return;
        }

        setOrder(data);
      } catch (err) {
        if (
          !active ||
          currentRequest !== requestId
        ) {
          return;
        }

        setOrder(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load tracking details."
        );
      } finally {
        if (
          active &&
          currentRequest === requestId
        ) {
          setLoading(false);
        }
      }
    }

    void loadOrder();

    const unsubscribe = subscribeToOrders(() => {
      void loadOrder(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId, orderId, refresh]);

  // ========================================
  // INVALID ORDER / SESSION
  // ========================================

  if (!userId || !orderId) {
    return (
      <div
        className={`${cardStyle} py-7 text-center`}
      >
        <AlertCircle
          className="mx-auto mb-2 text-[#800020]"
          size={28}
        />

        <h2 className="text-xl font-semibold">
          {!userId
            ? "Please sign in"
            : "Invalid Order"}
        </h2>

        <Link
          href="/account/orders"
          className="mt-3 inline-block text-sm font-semibold text-[#800020]"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div
        className={`${cardStyle} flex min-h-48 flex-col items-center justify-center`}
      >
        <Loader2
          size={24}
          className="animate-spin text-[#800020]"
        />

        <p className="mt-3 text-sm text-gray-500">
          Loading tracking details...
        </p>
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (
    error ||
    !order ||
    order.userId !== userId ||
    order.id !== orderId
  ) {
    return (
      <div
        className={`${cardStyle} py-7 text-center`}
      >
        <AlertCircle
          size={28}
          className="mx-auto mb-2 text-red-500"
        />

        <h2 className="text-xl font-semibold">
          Tracking Unavailable
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "Order not found."}
        </p>

        <button
          type="button"
          onClick={() =>
            setRefresh((value) => value + 1)
          }
          className="mt-3 min-h-10 rounded-lg bg-[#800020] px-4 py-2.5 text-sm text-white"
        >
          Try Again
        </button>

        <Link
          href="/account/orders"
          className="mt-3 block text-sm text-[#800020]"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  // ========================================
  // ORDER INFORMATION
  // ========================================

  const isCancelled =
    order.status === "cancelled";

  const isReturnOrder =
    order.status === "return_requested" ||
    order.status === "returned";

  const currentStep = steps.findIndex(
    (step) => step.status === order.status
  );

  const trackingHistory = [
    ...(order.tracking || []),
  ].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() -
      new Date(a.timestamp).getTime()
  );

  const courier =
    order.shipment?.courierName ||
    order.courierName;

  const trackingNumber =
    order.shipment?.trackingNumber ||
    order.trackingNumber;

  const estimatedDelivery =
    order.shipment?.estimatedDelivery ||
    order.estimatedDelivery ||
    order.delivery?.estimatedDelivery;

  const deliveredAt =
    order.shipment?.deliveredAt ||
    order.deliveredAt;

  const trackingUrl =
    order.shipment?.trackingUrl;

  const validTrackingUrl =
    trackingUrl && /^https?:\/\//i.test(trackingUrl)
      ? trackingUrl
      : null;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div className="w-full min-w-0 space-y-3 text-[#171717] [overflow-wrap:anywhere] sm:space-y-4">

      {/* ==================================
          COMPACT HEADER
      ================================== */}

      <div className="rounded-xl bg-gradient-to-r from-[#590016] via-[#800020] to-[#A52A48] p-3 text-white sm:p-4">

        <Link
          href="/account/orders"
          className="mb-2 inline-flex items-center gap-2 text-xs text-white/80 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Back to My Orders
        </Link>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">

          <div className="min-w-0">
            <h1 className="text-xl font-bold sm:text-2xl">
              Track Your Order
            </h1>

            <p className="mt-1 break-all text-xs text-white/80 sm:text-sm">
              Order #{order.orderNumber}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setRefresh((value) => value + 1)
            }
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs transition hover:bg-white/20 sm:text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>
      </div>

      {/* ==================================
          CURRENT ORDER STATUS
      ================================== */}

      <OrderStatus
        status={order.status}
        variant="card"
        size="md"
        showDescription
      />

      {/* ==================================
          DELIVERY SUMMARY
      ================================== */}

      <div className="grid min-w-0 gap-3 sm:grid-cols-2">

        {/* Order Placed */}

        <div className={cardStyle}>
          <div className="flex items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">
              <CalendarDays size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">
                Order Placed
              </p>

              <p className="mt-1 text-sm font-semibold">
                {formatOrderCardDate(order.createdAt)}
              </p>
            </div>

          </div>
        </div>

        {/* Expected Delivery */}

        <div className={cardStyle}>
          <div className="flex items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">
              <Truck size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">
                {deliveredAt
                  ? "Delivered On"
                  : "Estimated Delivery"}
              </p>

              <p className="mt-1 text-sm font-semibold">
                {deliveredAt
                  ? formatOrderCardDate(deliveredAt)
                  : isCancelled
                    ? "Order Cancelled"
                    : estimatedDelivery
                      ? formatOrderCardDate(
                          estimatedDelivery
                        )
                      : "Awaiting update"}
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* ==================================
          ORDER PROGRESS TIMELINE
      ================================== */}

      {!isCancelled && !isReturnOrder && (
        <section className={cardStyle}>

          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
            <Package
              size={18}
              className="text-[#800020]"
            />
            Order Progress
          </h2>

          <div>
            {steps.map((step, index) => {
              const completed =
                index <= currentStep;

              const current =
                index === currentStep;

              const Icon = step.icon;

              const event = trackingHistory.find(
                (item) =>
                  item.status === step.status
              );

              return (
                <div
                  key={step.status}
                  className="group relative flex min-w-0 gap-3"
                >

                  {/* Timeline Connector */}

                  {index < steps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-0 left-4 top-8 w-0.5 -translate-x-1/2 ${
                        index < currentStep
                          ? "bg-[#800020]"
                          : "bg-gray-200"
                      }`}
                    />
                  )}

                  {/* Step Icon */}

                  <div
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-[#800020] text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={16} />
                  </div>

                  {/* Step Information */}

                  <div className="min-w-0 flex-1 pb-4 group-last:pb-0">

                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm font-semibold ${
                          completed
                            ? "text-[#171717]"
                            : "text-gray-500"
                        }`}
                      >
                        {step.label}
                      </h3>

                      {current && (
                        <span className="rounded-full bg-[#F9E8ED] px-2.5 py-1 text-[10px] font-semibold text-[#800020]">
                          Current Status
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      {event
                        ? formatDateTime(
                            event.timestamp
                          )
                        : step.status === "pending"
                          ? formatDateTime(
                              order.createdAt
                            )
                          : completed
                            ? "Completed"
                            : "Pending"}
                    </p>

                    {event?.description && (
                      <p className="mt-2 break-words text-sm text-gray-600">
                        {event.description}
                      </p>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================================
          CANCELLATION INFORMATION
      ================================== */}

      {isCancelled && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 sm:p-4">

          <h2 className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={17} />
            Order Cancelled
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {order.cancellationReason ||
              "This order has been cancelled."}
          </p>

          {order.cancelledAt && (
            <p className="mt-2 text-xs text-red-600">
              {formatDateTime(order.cancelledAt)}
            </p>
          )}

        </div>
      )}

      {/* ==================================
          RETURN INFORMATION
      ================================== */}

      {isReturnOrder && (
        <section className={cardStyle}>

          <h2 className="mb-3 text-base font-semibold">
            Return Status
          </h2>

          <div className="space-y-3">

            {order.returnRequests.map((request) => (
              <div
                key={request.id}
                className="rounded-lg border border-[#E4D9CA] bg-[#F5F1EC] p-3"
              >

                <div className="flex flex-wrap justify-between gap-2">

                  <p className="min-w-0 break-words text-sm font-semibold">
                    {order.items.find(
                      (item) =>
                        item.id ===
                        request.orderItemId
                    )?.name || "Product Return"}
                  </p>

                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize text-[#800020]">
                    {request.status}
                  </span>

                </div>

                <p className="mt-2 text-sm text-gray-600">
                  Quantity: {request.quantity}
                </p>

                <p className="mt-1 break-words text-sm text-gray-600">
                  Reason: {request.reason}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {formatDateTime(
                    request.requestedAt
                  )}
                </p>

                {request.rejectionReason && (
                  <p className="mt-2 break-words text-sm text-red-600">
                    {request.rejectionReason}
                  </p>
                )}

              </div>
            ))}

          </div>
        </section>
      )}

      {/* ==================================
          SHIPMENT DETAILS
      ================================== */}

      <section className={cardStyle}>

        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
          <Truck
            size={18}
            className="text-[#800020]"
          />
          Shipment Details
        </h2>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">

          {/* Courier Partner */}

          <div className="min-w-0 rounded-lg bg-[#FAF8F5] p-3">
            <p className="text-xs text-gray-500">
              Courier Partner
            </p>

            <p className="mt-1 break-words text-sm font-semibold">
              {courier || "Not assigned yet"}
            </p>
          </div>

          {/* Tracking Number */}

          <div className="min-w-0 rounded-lg bg-[#FAF8F5] p-3">
            <p className="text-xs text-gray-500">
              Tracking Number
            </p>

            <p className="mt-1 break-all text-sm font-semibold">
              {trackingNumber ||
                "Not available yet"}
            </p>
          </div>

          {/* Delivery Method */}

          <div className="min-w-0 rounded-lg bg-[#FAF8F5] p-3">
            <p className="text-xs text-gray-500">
              Delivery Method
            </p>

            <p className="mt-1 text-sm font-semibold">
              {order.delivery?.methodName ||
                "Not available"}
            </p>
          </div>

          {/* Shipping Date */}

          <div className="min-w-0 rounded-lg bg-[#FAF8F5] p-3">
            <p className="text-xs text-gray-500">
              Shipped On
            </p>

            <p className="mt-1 text-sm font-semibold">
              {formatDateTime(
                order.shipment?.shippedAt ||
                  order.shippedAt
              )}
            </p>
          </div>

        </div>

        {/* External Courier Tracking */}

        {validTrackingUrl && (
          <a
            href={validTrackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#590016] sm:w-auto"
          >
            Track with Courier
            <ExternalLink size={15} />
          </a>
        )}

      </section>

      {/* ==================================
          TRACKING HISTORY
      ================================== */}

      <section className={cardStyle}>

        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
          <Clock
            size={18}
            className="text-[#800020]"
          />
          Tracking History
        </h2>

        {trackingHistory.length > 0 ? (
          <div className="divide-y divide-[#E4D9CA]/60">

            {trackingHistory.map((event) => (
              <div
                key={event.id}
                className="flex min-w-0 items-start gap-2.5 py-3 first:pt-0 last:pb-0"
              >

                <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#800020]" />

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <h3 className="min-w-0 break-words text-sm font-semibold">
                      {event.title}
                    </h3>

                    <OrderStatus
                      status={event.status}
                      size="sm"
                    />

                  </div>

                  {event.description && (
                    <p className="mt-1 break-words text-sm text-gray-600">
                      {event.description}
                    </p>
                  )}

                  {event.location && (
                    <p className="mt-2 flex items-start gap-1 text-xs text-gray-500">
                      <MapPin
                        size={13}
                        className="mt-0.5 shrink-0"
                      />

                      <span className="min-w-0 break-words">
                        {event.location}
                      </span>
                    </p>
                  )}

                  <p className="mt-2 text-xs text-gray-500">
                    {formatDateTime(
                      event.timestamp
                    )}
                  </p>

                </div>
              </div>
            ))}

          </div>
        ) : (
          <div className="py-5 text-center">

            <Package
              size={28}
              className="mx-auto mb-3 text-gray-300"
            />

            <p className="text-sm text-gray-500">
              No tracking updates available yet.
            </p>

          </div>
        )}

      </section>

      {/* ==================================
          NAVIGATION BUTTONS
      ================================== */}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

        <Link
          href={getOrderDetailsHref(order.id)}
          className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#590016]"
        >
          <Package size={16} />
          View Order Details
        </Link>

        <Link
          href="/account/orders"
          className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E4D9CA] bg-white px-4 py-2.5 text-center text-sm font-semibold transition hover:border-[#800020] hover:text-[#800020]"
        >
          <ArrowLeft size={16} />
          My Orders
        </Link>

      </div>

    </div>
  );
}

export { OrderTracking };