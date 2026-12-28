
"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Package,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

import OrderStatus from "./OrderStatus";

import {
  canCancelOrder,
} from "@/services/order.service";

import type {
  Order,
  OrderItem,
} from "@/types/order";

// ==========================================
// TYPES
// ==========================================

export interface OrderCardProps {
  order: Order;

  maxItems?: number;

  showOrderItems?: boolean;
  showPaymentInformation?: boolean;
  showOrderTotal?: boolean;
  showDetails?: boolean;
  showTracking?: boolean;
  showCancel?: boolean;
  showReturn?: boolean;

  disabled?: boolean;

  detailsHref?: string;
  trackingHref?: string;

  onCancel?: (order: Order) => void;
  onReturn?: (order: Order) => void;

  className?: string;
}

interface OrderItemImageProps {
  item: OrderItem;
}

interface OrderItemPreviewProps {
  item: OrderItem;
}

export interface OrderCardSkeletonProps {
  items?: number;
  className?: string;
}

// ==========================================
// SHARED STYLES
// ==========================================

const actionButton = `
  inline-flex min-h-10 min-w-0
  flex-1 items-center justify-center
  gap-1.5 rounded-lg px-2.5
  py-2 text-xs font-semibold
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#800020]
  disabled:cursor-not-allowed
  disabled:opacity-50
  motion-reduce:transition-none
  sm:flex-none sm:px-3.5
`;

// ==========================================
// CURRENCY FORMATTER
// ==========================================

const currencyFormatter =
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

// ==========================================
// DATE FORMATTER
// ==========================================

const dateFormatter =
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

// ==========================================
// FORMAT PRICE
// ==========================================

export function formatOrderCardPrice(
  amount: number,
): string {
  if (
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return "—";
  }

  return currencyFormatter.format(amount);
}

// ==========================================
// FORMAT DATE
// ==========================================

export function formatOrderCardDate(
  date?: string,
): string {
  if (!date) {
    return "Date unavailable";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return dateFormatter.format(parsed);
}

// ==========================================
// PAYMENT METHODS
// ==========================================

const paymentMethodLabels: Record<
  Order["paymentMethod"],
  string
> = {
  cod: "Cash on Delivery",
  upi: "UPI",
  card: "Card",
  netbanking: "Net Banking",
  wallet: "Wallet",
};

// ==========================================
// PAYMENT STATUS
// ==========================================

const paymentStatusConfig: Record<
  Order["paymentStatus"],
  {
    label: string;
    className: string;
  }
> = {
  pending: {
    label: "Payment Pending",
    className: "text-amber-700",
  },

  processing: {
    label: "Payment Processing",
    className: "text-blue-700",
  },

  paid: {
    label: "Paid",
    className: "text-emerald-700",
  },

  failed: {
    label: "Payment Failed",
    className: "text-red-700",
  },

  cancelled: {
    label: "Payment Cancelled",
    className: "text-gray-600",
  },
};

// ==========================================
// PAYMENT METHOD LABEL
// ==========================================

export function getOrderPaymentMethodLabel(
  method: Order["paymentMethod"],
): string {
  return (
    paymentMethodLabels[method] ??
    "Unknown Payment Method"
  );
}

// ==========================================
// PRODUCT VARIANT LABEL
// ==========================================

export function getOrderItemVariantLabel(
  item: OrderItem,
): string {
  const values = [
    item.variantName,

    item.selectedColor
      ? `Color: ${item.selectedColor}`
      : "",

    item.selectedSize
      ? `Size: ${item.selectedSize}`
      : "",
  ].filter(Boolean);

  return Array.from(
    new Set(values),
  ).join(" · ");
}

// ==========================================
// ORDER DETAILS ROUTE
// ==========================================

export function getOrderDetailsHref(
  orderId: string,
): string {
  return (
    "/account/orders/details?orderId=" +
    encodeURIComponent(orderId)
  );
}

// ==========================================
// ORDER TRACKING ROUTE
// ==========================================

export function getOrderTrackingHref(
  orderId: string,
): string {
  return (
    "/account/orders/tracking?orderId=" +
    encodeURIComponent(orderId)
  );
}

// ==========================================
// PRODUCT IMAGE
// ==========================================

function OrderItemImage({
  item,
}: OrderItemImageProps) {
  const [imageError, setImageError] =
    useState(false);

  const image = item.image?.trim();

  const hasValidImage = Boolean(
    image && !imageError
  );

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4D9CA] bg-[#F5F1EC] sm:h-16 sm:w-16">

      {hasValidImage && image ? (

        <Image
          src={image}
          alt={item.name}
          fill
          sizes="(max-width: 639px) 56px, 64px"
          unoptimized={
            /^https?:\/\//i.test(image)
          }
          className="object-contain p-1"
          onError={() => setImageError(true)}
        />

      ) : (

        <ShoppingBag
          size={23}
          strokeWidth={1.5}
          aria-hidden="true"
          className="text-[#B9B1A8]"
        />

      )}

    </div>
  );
}

// ==========================================
// PRODUCT PREVIEW
// ==========================================

function OrderItemPreview({
  item,
}: OrderItemPreviewProps) {
  const variant =
    getOrderItemVariantLabel(item);

  const hasDiscount =
    item.originalPrice > item.price;

  return (
    <div className="flex w-full min-w-0 items-start gap-2.5 sm:gap-3">

      {/* Product Image */}

      <OrderItemImage
        key={`${item.id}:${item.image}`}
        item={item}
      />

      {/* Product Information */}

      <div className="min-w-0 flex-1">

        <h3 className="break-words text-xs font-semibold leading-relaxed text-[#333333] sm:text-sm">
          {item.name}
        </h3>

        {item.brand && (
          <p className="mt-0.5 break-words text-[11px] text-[#777777]">
            {item.brand}
          </p>
        )}

        {variant && (
          <p className="mt-0.5 break-words text-[11px] leading-relaxed text-[#777777]">
            {variant}
          </p>
        )}

        {/* Price & Quantity */}

        <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">

          <span className="break-all text-xs font-bold tabular-nums text-[#800020] sm:text-sm">
            {formatOrderCardPrice(item.price)}
          </span>

          {hasDiscount && (
            <span className="break-all text-[10px] text-[#999999] line-through">
              {formatOrderCardPrice(
                item.originalPrice,
              )}
            </span>
          )}

          <span className="rounded bg-[#F5F1EC] px-1.5 py-0.5 text-[10px] font-medium text-[#666666]">
            Qty: {item.quantity}
          </span>

        </div>

        {/* Mobile Item Total */}

        <p className="mt-1.5 break-all text-[11px] text-[#777777] sm:hidden">

          Item Total:{" "}

          <span className="font-semibold text-[#333333]">
            {formatOrderCardPrice(
              item.totalAmount,
            )}
          </span>

        </p>

      </div>

      {/* Desktop Item Total */}

      <div className="hidden min-w-0 max-w-[35%] shrink-0 text-right sm:block">

        <p className="text-[10px] text-[#777777]">
          Item Total
        </p>

        <p className="mt-1 break-all text-sm font-bold tabular-nums text-[#333333]">

          {formatOrderCardPrice(
            item.totalAmount,
          )}

        </p>

      </div>

    </div>
  );
}

// ==========================================
// MAIN ORDER CARD
// ==========================================

export default function OrderCard({
  order,

  maxItems = 2,

  showOrderItems = true,
  showPaymentInformation = true,
  showOrderTotal = true,
  showDetails = true,
  showTracking = true,
  showCancel = true,
  showReturn = true,

  disabled = false,

  detailsHref,
  trackingHref,

  onCancel,
  onReturn,

  className = "",
}: OrderCardProps) {

  // ========================================
  // ORDER INFORMATION
  // ========================================

  const orderItems =
    Array.isArray(order.items)
      ? order.items
      : [];

  const totalQuantity =
    orderItems.reduce(
      (total, item) =>
        total + item.quantity,
      0,
    );

  const orderNumber =
    order.orderNumber || order.id;

  const itemLimit =
    Number.isSafeInteger(maxItems)
      ? Math.max(1, maxItems)
      : 2;

  const visibleItems =
    orderItems.slice(0, itemLimit);

  const hiddenItems = Math.max(
    0,
    orderItems.length -
      visibleItems.length,
  );

  // ========================================
  // ORDER LINKS
  // ========================================

  const orderDetailsHref =
    detailsHref ??
    getOrderDetailsHref(order.id);

  const orderTrackingHref =
    trackingHref ??
    getOrderTrackingHref(order.id);

  // ========================================
  // PAYMENT INFORMATION
  // ========================================

  const payment =
    paymentStatusConfig[
      order.paymentStatus
    ] ?? {
      label: "Payment Status Unavailable",
      className: "text-gray-500",
    };

  const paymentLabel =
    order.paymentMethod === "cod" &&
    order.paymentStatus === "pending"
      ? order.status === "cancelled"
        ? "Not Paid"
        : "Payment Due on Delivery"
      : payment.label;

  // ========================================
  // CANCELLATION ELIGIBILITY
  // ========================================

  const canCancel =
    showCancel &&
    Boolean(onCancel) &&
    canCancelOrder(order);

  // ========================================
  // RETURN ELIGIBILITY
  // ========================================

  const hasReturnOptions =
    showReturn &&
    Boolean(onReturn) &&
    (
      order.status === "delivered" ||
      order.status === "return_requested"
    ) &&
    orderItems.some(
      (item) => item.returnAvailable,
    );

  const hasActions =
    showDetails ||
    showTracking ||
    canCancel ||
    hasReturnOptions;

  // ========================================
  // ORDER CARD UI
  // ========================================

  return (
    <article
      aria-label={`Order ${orderNumber}`}
      className={`w-full min-w-0 overflow-hidden rounded-xl border border-[#E4D9CA] bg-white shadow-sm transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none ${className}`}
    >

      {/* Premium Accent */}

      <div
        aria-hidden="true"
        className="h-0.5 bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]"
      />

      {/* ================================= */}
      {/* ORDER HEADER                      */}
      {/* ================================= */}

      <header className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-[#E9E1D9] bg-[#FAF8F5] p-3 sm:p-3.5">

        <div className="flex min-w-0 flex-1 items-center gap-2">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2] text-[#800020]">

            <Package
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
            />

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-[10px] text-[#777777]">
              Order Number
            </p>

            <p className="mt-0.5 break-all text-xs font-bold text-[#800020] sm:text-sm">
              {orderNumber}
            </p>

            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[10px] text-[#777777] sm:text-[11px]">

              <CalendarDays
                size={12}
                className="shrink-0"
                aria-hidden="true"
              />

              <span className="min-w-0 break-words">
                {formatOrderCardDate(
                  order.createdAt,
                )}
              </span>

            </div>

          </div>

        </div>

        {/* Order Status */}

        <div className="min-w-0 max-w-full">

          <OrderStatus
            status={order.status}
            size="sm"
          />

        </div>

      </header>

      {/* ================================= */}
      {/* ORDER PRODUCTS                    */}
      {/* ================================= */}

      {showOrderItems && (

        <section className="min-w-0 p-3 sm:p-3.5">

          <div className="mb-2.5 flex min-w-0 flex-wrap items-center justify-between gap-2">

            <h2 className="text-xs font-bold text-[#333333]">
              Order Items
            </h2>

            <span className="rounded-full bg-[#F5F1EC] px-2 py-0.5 text-[10px] font-medium text-[#666666]">

              {totalQuantity}{" "}

              {totalQuantity === 1
                ? "item"
                : "items"}

            </span>

          </div>

          {visibleItems.length > 0 ? (

            <div className="min-w-0 divide-y divide-[#E9E1D9]">

              {visibleItems.map(
                (item, index) => (

                  <div
                    key={item.id}
                    className={
                      index === 0
                        ? "min-w-0 pb-2.5 last:pb-0"
                        : "min-w-0 py-2.5 last:pb-0"
                    }
                  >

                    <OrderItemPreview
                      item={item}
                    />

                  </div>

                ),
              )}

            </div>

          ) : (

            <p className="rounded-lg bg-[#FAF8F5] p-3 text-center text-xs text-[#777777]">
              Order items are unavailable.
            </p>

          )}

          {/* Additional Products */}

          {hiddenItems > 0 && (

            disabled ? (

              <span
                aria-disabled="true"
                className="mt-2.5 inline-flex min-h-8 items-center gap-1 text-[11px] font-semibold text-[#999999]"
              >

                + {hiddenItems} more{" "}

                {hiddenItems === 1
                  ? "product"
                  : "products"}

              </span>

            ) : (

              <Link
                href={orderDetailsHref}
                className="mt-2.5 inline-flex min-h-8 items-center gap-1 rounded-md bg-[#F8F0F2] px-2.5 text-[11px] font-semibold text-[#800020] hover:bg-[#F5E4E9]"
              >

                + {hiddenItems} more{" "}

                {hiddenItems === 1
                  ? "product"
                  : "products"}

                <ChevronRight
                  size={13}
                  aria-hidden="true"
                />

              </Link>

            )

          )}

        </section>

      )}

      {/* ================================= */}
      {/* PAYMENT AND TOTAL                 */}
      {/* ================================= */}

      {(showPaymentInformation ||
        showOrderTotal) && (

        <div className={`grid min-w-0 gap-2.5 border-t border-[#E9E1D9] px-3 py-2.5 sm:px-3.5 ${
          showPaymentInformation &&
          showOrderTotal
            ? "grid-cols-1 min-[380px]:grid-cols-2"
            : "grid-cols-1"
        }`}>

          {/* Payment Method */}

          {showPaymentInformation && (

            <div className="flex min-w-0 items-start gap-2">

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F0F2]">

                <CreditCard
                  size={14}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="text-[#800020]"
                />

              </div>

              <div className="min-w-0 flex-1">

                <p className="text-[10px] text-[#777777]">
                  Payment Method
                </p>

                <p className="mt-0.5 break-words text-xs font-semibold text-[#333333]">

                  {getOrderPaymentMethodLabel(
                    order.paymentMethod,
                  )}

                </p>

                <p className={`mt-0.5 break-words text-[10px] font-medium leading-relaxed ${payment.className}`}>

                  {paymentLabel}

                </p>

              </div>

            </div>

          )}

          {/* Order Total */}

          {showOrderTotal && (

            <div className="flex min-w-0 items-start gap-2 min-[380px]:justify-end">

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F0F2]">

                <ReceiptText
                  size={14}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="text-[#800020]"
                />

              </div>

              <div className="min-w-0 min-[380px]:text-right">

                <p className="text-[10px] text-[#777777]">
                  Order Total
                </p>

                <p className="mt-0.5 break-all text-base font-bold tabular-nums text-[#800020] sm:text-lg">

                  {formatOrderCardPrice(
                    order.summary.totalAmount,
                  )}

                </p>

              </div>

            </div>

          )}

        </div>

      )}

      {/* ================================= */}
      {/* ORDER ACTION BUTTONS              */}
      {/* ================================= */}

      {hasActions && (

        <footer className="flex min-w-0 flex-wrap items-center gap-2 border-t border-[#E9E1D9] bg-[#FAF8F5] p-2.5 sm:p-3">

          {/* View Details */}

          {showDetails && (

            disabled ? (

              <span
                aria-disabled="true"
                className={`${actionButton} border border-[#E4D9CA] bg-white text-[#800020] opacity-50`}
              >

                View Details

                <ArrowRight
                  size={13}
                  className="shrink-0"
                  aria-hidden="true"
                />

              </span>

            ) : (

              <Link
                href={orderDetailsHref}
                className={`${actionButton} border border-[#E4D9CA] bg-white text-[#800020] hover:border-[#800020] hover:bg-[#F8F0F2]`}
              >

                View Details

                <ArrowRight
                  size={13}
                  className="shrink-0"
                  aria-hidden="true"
                />

              </Link>

            )

          )}

          {/* Track Order */}

          {showTracking && (

            disabled ? (

              <span
                aria-disabled="true"
                className={`${actionButton} bg-[#800020] text-white opacity-50`}
              >

                <Truck
                  size={14}
                  className="shrink-0"
                  aria-hidden="true"
                />

                Track Order

              </span>

            ) : (

              <Link
                href={orderTrackingHref}
                className={`${actionButton} bg-[#800020] text-white hover:bg-[#590016]`}
              >

                <Truck
                  size={14}
                  className="shrink-0"
                  aria-hidden="true"
                />

                Track Order

              </Link>

            )

          )}

          {/* Cancel Order */}

          {canCancel && (

            <button
              type="button"
              disabled={disabled}
              onClick={() => onCancel?.(order)}
              className={`${actionButton} basis-full border border-red-100 bg-red-50 text-red-700 hover:bg-red-100 sm:basis-auto`}
            >

              <XCircle
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />

              Cancel Order

            </button>

          )}

          {/* Return Options */}

          {hasReturnOptions && (

            <button
              type="button"
              disabled={disabled}
              onClick={() => onReturn?.(order)}
              className={`${actionButton} basis-full border border-[#E4D9CA] bg-[#F8F0F2] text-[#800020] hover:bg-[#F5E4E9] sm:basis-auto`}
            >

              <RotateCcw
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />

              Return Options

            </button>

          )}

        </footer>

      )}

    </article>
  );
}

// ==========================================
// COMPACT LOADING SKELETON
// ==========================================

export function OrderCardSkeleton({
  items = 2,
  className = "",
}: OrderCardSkeletonProps) {

  const count =
    Number.isSafeInteger(items)
      ? Math.min(
          6,
          Math.max(1, items),
        )
      : 2;

  return (
    <div
      role="status"
      aria-label="Loading order"
      className={`w-full min-w-0 animate-pulse overflow-hidden rounded-xl border border-[#E4D9CA] bg-white motion-reduce:animate-none ${className}`}
    >

      {/* Header Skeleton */}

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-[#E9E1D9] bg-[#FAF8F5] p-3">

        <div className="flex min-w-0 flex-1 items-center gap-2">

          <div className="h-9 w-9 shrink-0 rounded-lg bg-[#E9E1D9]" />

          <div className="min-w-0 flex-1 space-y-1.5">

            <div className="h-2 w-16 max-w-full rounded bg-[#E9E1D9]" />

            <div className="h-3 w-24 max-w-full rounded bg-[#E9E1D9]" />

            <div className="h-2 w-20 max-w-full rounded bg-[#E9E1D9]" />

          </div>

        </div>

        <div className="h-5 w-16 shrink-0 rounded-full bg-[#E9E1D9]" />

      </div>

      {/* Product Skeletons */}

      <div className="min-w-0 space-y-3 p-3">

        <div className="h-3 w-20 rounded bg-[#E9E1D9]" />

        {Array.from({
          length: count,
        }).map((_, index) => (

          <div
            key={index}
            className="flex min-w-0 items-start gap-2.5"
          >

            <div className="h-14 w-14 shrink-0 rounded-lg bg-[#E9E1D9] sm:h-16 sm:w-16" />

            <div className="min-w-0 flex-1 space-y-2 py-1">

              <div className="h-3 w-3/4 rounded bg-[#E9E1D9]" />

              <div className="h-2 w-1/3 rounded bg-[#E9E1D9]" />

              <div className="h-3 w-20 max-w-full rounded bg-[#E9E1D9]" />

            </div>

          </div>

        ))}

      </div>

      {/* Payment Skeleton */}

      <div className="grid min-w-0 grid-cols-2 gap-3 border-t border-[#E9E1D9] p-3">

        <div className="min-w-0 space-y-2">

          <div className="h-2 w-16 max-w-full rounded bg-[#E9E1D9]" />

          <div className="h-3 w-24 max-w-full rounded bg-[#E9E1D9]" />

        </div>

        <div className="min-w-0 space-y-2">

          <div className="ml-auto h-2 w-14 max-w-full rounded bg-[#E9E1D9]" />

          <div className="ml-auto h-4 w-20 max-w-full rounded bg-[#E9E1D9]" />

        </div>

      </div>

      {/* Action Skeletons */}

      <div className="grid min-w-0 grid-cols-2 gap-2 border-t border-[#E9E1D9] bg-[#FAF8F5] p-2.5">

        <div className="h-10 rounded-lg bg-[#E9E1D9]" />

        <div className="h-10 rounded-lg bg-[#E9E1D9]" />

      </div>

    </div>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { OrderCard };
