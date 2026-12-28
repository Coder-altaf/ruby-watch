"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  MapPin,
  Package,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";

import OrderStatus from "./OrderStatus";
import CancelOrderModal from "./CancelOrderModal";
import ReturnOrderModal from "./ReturnOrderModal";

import {
  formatOrderCardDate,
  getOrderItemVariantLabel,
  getOrderPaymentMethodLabel,
  getOrderTrackingHref,
} from "./OrderCard";

import {
  getCustomerOrder,
  canCancelOrder,
  getReturnableQuantity,
  subscribeToOrders,
} from "@/services/order.service";

import {
  useAppSelector,
  useAppDispatch,
  useAppStore,
} from "@/store/hooks";

import { fetchOrders } from "@/store/slices/orderSlice";

import type { Order, OrderItem } from "@/types/order";
import type { Address } from "@/types/address";

// ==========================================
// TYPES
// ==========================================

interface OrderDetailsProps {
  className?: string;
}

interface SectionProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

interface PriceRowProps {
  label: string;
  value: string;
  discount?: boolean;
  bold?: boolean;
}

type ActiveModal = "cancel" | "return" | null;

interface OrderLoadState {
  userId: string;
  orderId: string;
  order: Order | null;
  loading: boolean;
  error: string | null;
}

// ==========================================
// COMMON STYLES
// ==========================================

const primaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E4D9CA] bg-white px-4 py-2 text-sm font-semibold text-[#171717] transition-colors hover:border-[#800020] hover:text-[#800020] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:cursor-not-allowed disabled:opacity-50";

const informationGrid =
  "grid min-w-0 gap-3 sm:grid-cols-2";

// ==========================================
// FORMAT CURRENCY
// ==========================================

function formatPrice(
  amount: number,
  currency = "INR"
): string {
  if (!Number.isFinite(amount)) {
    return "—";
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

// ==========================================
// FORMAT LABEL
// ==========================================

function formatLabel(value?: string): string {
  if (!value) {
    return "Not available";
  }

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

// ==========================================
// SAFE DOCUMENT URL
// ==========================================

function getSafeUrl(value?: string): string | null {
  if (!value) return null;

  const url = value.trim();

  if (/^https?:\/\//i.test(url)) {
    try {
      return new URL(url).href;
    } catch {
      return null;
    }
  }

  if (
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("\\")
  ) {
    return url;
  }

  return null;
}

// ==========================================
// SHARED SECTION COMPONENT
// ==========================================

function Section({
  title,
  icon,
  children,
  className = "",
}: SectionProps) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-[#E4D9CA] bg-white [overflow-wrap:anywhere] ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5 border-b border-[#E4D9CA]/70 px-3 py-3 sm:px-4">

        {icon && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">
            {icon}
          </div>
        )}

        <h2 className="min-w-0 break-words text-sm font-semibold text-[#171717] sm:text-base">
          {title}
        </h2>

      </div>

      <div className="p-3 sm:p-4">
        {children}
      </div>
    </section>
  );
}

// ==========================================
// INFORMATION FIELD
// ==========================================

function Information({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="text-xs text-gray-500">
        {label}
      </p>

      <div className="mt-1 break-words text-sm font-semibold text-[#171717]">
        {children}
      </div>
    </div>
  );
}

// ==========================================
// PRICE ROW
// ==========================================

function PriceRow({
  label,
  value,
  discount = false,
  bold = false,
}: PriceRowProps) {
  return (
    <div
      className={`flex items-start justify-between gap-3 [overflow-wrap:anywhere] ${
        bold
          ? "text-base font-bold"
          : "text-sm"
      }`}
    >
      <span
        className={
          bold
            ? "text-[#171717]"
            : "text-gray-600"
        }
      >
        {label}
      </span>

      <span
        className={`min-w-0 max-w-[55%] break-words text-right font-semibold ${
          discount
            ? "text-emerald-700"
            : "text-[#171717]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ==========================================
// PRODUCT IMAGE
// ==========================================

function ProductImage({
  item,
}: {
  item: OrderItem;
}) {
  const [imageError, setImageError] =
    useState(false);

  const image = getSafeUrl(item.image);

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4D9CA] bg-[#F5F1EC] sm:h-16 sm:w-16">

      {image && !imageError ? (
        <Image
          src={image}
          alt={item.name}
          fill
          sizes="(min-width: 640px) 64px, 56px"
          unoptimized={/^https?:\/\//i.test(image)}
          className="object-contain p-1.5"
          onError={() => setImageError(true)}
        />
      ) : (
        <ShoppingBag
          size={24}
          strokeWidth={1.5}
          className="text-gray-400"
        />
      )}

    </div>
  );
}

// ==========================================
// PRODUCT ROW
// ==========================================

function ProductRow({
  item,
  order,
}: {
  item: OrderItem;
  order: Order;
}) {
  const currency = order.currency || "INR";

  const variant =
    getOrderItemVariantLabel(item);

  const returnableQuantity =
    getReturnableQuantity(order, item.id);

  return (
    <div className="flex min-w-0 flex-col gap-2.5 py-3 first:pt-0 last:pb-0 2xl:flex-row 2xl:items-start">

      <div className="flex min-w-0 flex-1 items-start gap-3">

        <ProductImage
          key={`${item.id}-${item.image}`}
          item={item}
        />

        <div className="min-w-0 flex-1">

          {item.brand && (
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-gray-500 sm:text-xs">
              {item.brand}
            </p>
          )}

          <h3 className="break-words text-sm font-semibold text-[#171717]">
            {item.name}
          </h3>

          {variant && (
            <p className="mt-1 text-xs text-gray-500">
              {variant}
            </p>
          )}

          {item.sku && (
            <p className="mt-1 break-all text-xs text-gray-500">
              SKU: {item.sku}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">

            <span className="text-sm font-semibold text-[#800020]">
              {formatPrice(item.price, currency)}
            </span>

            {item.originalPrice > item.price && (
              <span className="text-xs text-gray-400 line-through">
                {formatPrice(
                  item.originalPrice,
                  currency
                )}
              </span>
            )}

            <span className="text-xs text-gray-500">
              × {item.quantity}
            </span>

          </div>

          {returnableQuantity > 0 && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {returnableQuantity} item(s) eligible
              for return
            </p>
          )}

          {Boolean(item.returnedQuantity) && (
            <p className="mt-2 text-xs text-gray-500">
              Returned quantity:{" "}
              {item.returnedQuantity}
            </p>
          )}

        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[#FAF8F5] px-3 py-2 2xl:block 2xl:max-w-[40%] 2xl:bg-transparent 2xl:p-0 2xl:text-right">

        <p className="text-xs text-gray-500">
          Item Total
        </p>

        <p className="text-sm font-bold text-[#171717]">
          {formatPrice(
            item.totalAmount,
            currency
          )}
        </p>

      </div>
    </div>
  );
}

// ==========================================
// ADDRESS DETAILS
// ==========================================

function AddressDetails({
  address,
}: {
  address: Address;
}) {
  const data = address as unknown as Record<
    string,
    unknown
  >;

  function read(...keys: string[]): string {
    for (const key of keys) {
      const value = data[key];

      if (
        typeof value === "string" &&
        value.trim()
      ) {
        return value.trim();
      }

      if (
        typeof value === "number" &&
        Number.isFinite(value)
      ) {
        return String(value);
      }
    }

    return "";
  }

  const name =
    read(
      "fullName",
      "name",
      "recipientName"
    ) ||
    [
      read("firstName"),
      read("lastName"),
    ]
      .filter(Boolean)
      .join(" ");

  const addressLine1 = read(
    "addressLine1",
    "address1",
    "line1",
    "address",
    "streetAddress"
  );

  const addressLine2 = read(
    "addressLine2",
    "address2",
    "line2"
  );

  const locality = read("locality", "area");
  const landmark = read("landmark");
  const city = read("city");
  const district = read("district");
  const state = read("state");

  const pincode = read(
    "pincode",
    "pinCode",
    "postalCode",
    "zipCode"
  );

  const country = read("country");

  const phone = read(
    "phone",
    "mobile",
    "phoneNumber"
  );

  const lines = [
    addressLine1,
    addressLine2,
    locality,
    landmark ? `Landmark: ${landmark}` : "",
    Array.from(
      new Set(
        [city, district, state].filter(Boolean)
      )
    ).join(", "),
    pincode,
    country,
  ].filter(Boolean);

  return (
    <div className="space-y-1 break-words text-sm leading-relaxed text-gray-600">

      {name && (
        <p className="mb-2 font-semibold text-[#171717]">
          {name}
        </p>
      )}

      {lines.length > 0 ? (
        lines.map((line, index) => (
          <p key={`${index}-${line}`}>
            {line}
          </p>
        ))
      ) : (
        <p>Address unavailable</p>
      )}

      {phone && (
        <p className="pt-2">
          <span className="font-medium text-[#171717]">
            Phone:
          </span>{" "}
          {phone}
        </p>
      )}

    </div>
  );
}

// ==========================================
// PAYMENT STATUS
// ==========================================

function PaymentStatus({
  order,
}: {
  order: Order;
}) {
  const isPaid =
    order.paymentStatus === "paid";

  const isFailed =
    order.paymentStatus === "failed" ||
    order.paymentStatus === "cancelled";

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        isPaid
          ? "bg-emerald-50 text-emerald-700"
          : isFailed
            ? "bg-red-50 text-red-700"
            : "bg-amber-50 text-amber-700"
      }`}
    >

      {isPaid && (
        <CheckCircle2
          size={13}
          className="shrink-0"
        />
      )}

      {isFailed && (
        <XCircle
          size={13}
          className="shrink-0"
        />
      )}

      {formatLabel(order.paymentStatus)}

    </span>
  );
}

// ==========================================
// ORDER DETAILS SKELETON
// ==========================================

export function OrderDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order details"
      className="animate-pulse space-y-3 sm:space-y-4"
    >

      <div className="h-6 w-40 rounded-lg bg-[#EAE5DF]" />

      <div className="h-24 rounded-xl bg-[#EAE5DF]" />

      <div className="grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1fr)_280px]">

        <div className="space-y-3">
          <div className="h-44 rounded-xl bg-[#EAE5DF]" />
          <div className="h-32 rounded-xl bg-[#EAE5DF]" />
        </div>

        <div className="h-52 rounded-xl bg-[#EAE5DF]" />

      </div>
    </div>
  );
}

// ==========================================
// EMPTY / ERROR STATE
// ==========================================

function OrderMessage({
  title,
  message,
  retry,
}: {
  title: string;
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[#E4D9CA] bg-white px-4 py-6 text-center">

      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F1EC] text-[#800020]">
        <AlertCircle size={24} />
      </div>

      <h2 className="text-xl font-semibold text-[#171717]">
        {title}
      </h2>

      <p className="mt-2 max-w-md break-words text-sm leading-relaxed text-gray-500">
        {message}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2.5">

        <Link
          href="/account/orders"
          className={secondaryButton}
        >
          <ArrowLeft size={16} />
          My Orders
        </Link>

        {retry && (
          <button
            type="button"
            onClick={retry}
            className={primaryButton}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        )}

      </div>
    </div>
  );
}

// ==========================================
// MAIN ORDER DETAILS COMPONENT
// ==========================================

export default function OrderDetails({
  className = "",
}: OrderDetailsProps) {
  const searchParams = useSearchParams();

  const orderId =
    searchParams.get("orderId")?.trim() || "";

  const userId =
    useAppSelector(
      (state) => state.auth.user?.id
    ) || "";

  const dispatch = useAppDispatch();
  const store = useAppStore();

  const [loadState, setLoadState] =
    useState<OrderLoadState>({
      userId: "",
      orderId: "",
      order: null,
      loading: true,
      error: null,
    });

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const [activeModal, setActiveModal] =
    useState<ActiveModal>(null);

  const [feedback, setFeedback] = useState<{
    userId: string;
    orderId: string;
    message: string;
  } | null>(null);

  // ========================================
  // FETCH CUSTOMER ORDER
  // ========================================

  useEffect(() => {
    if (!userId || !orderId) {
      return;
    }

    let disposed = false;
    let requestVersion = 0;

    async function loadOrder(
      background = false
    ) {
      const version = ++requestVersion;

      if (!background) {
        setLoadState({
          userId,
          orderId,
          order: null,
          loading: true,
          error: null,
        });
      }

      try {
        const result = await getCustomerOrder(
          userId,
          orderId
        );

        if (
          disposed ||
          version !== requestVersion ||
          store.getState().auth.user?.id !== userId
        ) {
          return;
        }

        const validOrder =
          result &&
          result.userId === userId &&
          result.id === orderId
            ? result
            : null;

        setLoadState({
          userId,
          orderId,
          order: validOrder,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          disposed ||
          version !== requestVersion
        ) {
          return;
        }

        setLoadState({
          userId,
          orderId,
          order: null,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load order details.",
        });
      }
    }

    void loadOrder();

    const unsubscribe = subscribeToOrders(() => {
      void loadOrder(true);
    });

    return () => {
      disposed = true;
      unsubscribe();
    };
  }, [
    userId,
    orderId,
    refreshVersion,
    store,
  ]);

  // ========================================
  // RESET MODAL
  // ========================================

  useEffect(() => {
    setActiveModal(null);
  }, [userId, orderId]);

  // ========================================
  // REFRESH ORDER
  // ========================================

  function refreshOrder() {
    setRefreshVersion(
      (previous) => previous + 1
    );
  }

  // ========================================
  // ORDER UPDATE HANDLER
  // ========================================

  async function handleOrderUpdated(
    updatedOrder: Order
  ): Promise<void> {
    const currentUserId =
      store.getState().auth.user?.id;

    if (
      !currentUserId ||
      currentUserId !== userId ||
      updatedOrder.userId !== currentUserId ||
      updatedOrder.id !== orderId
    ) {
      throw new Error(
        "Order ownership could not be verified."
      );
    }

    setLoadState({
      userId,
      orderId,
      order: updatedOrder,
      loading: false,
      error: null,
    });

    setFeedback({
      userId,
      orderId,
      message:
        updatedOrder.status === "cancelled"
          ? "Your order has been cancelled successfully."
          : "Your order has been updated successfully.",
    });

    setActiveModal(null);

    await dispatch(fetchOrders(currentUserId));

    refreshOrder();
  }

  // ========================================
  // INVALID ORDER
  // ========================================

  if (!orderId) {
    return (
      <OrderMessage
        title="Invalid Order"
        message="No order was selected. Please select an order from your order history."
      />
    );
  }

  // ========================================
  // SESSION VALIDATION
  // ========================================

  if (!userId) {
    return (
      <OrderMessage
        title="Sign In Required"
        message="Please sign in to your account to view your order details."
      />
    );
  }

  const matchingRequest =
    loadState.userId === userId &&
    loadState.orderId === orderId;

  // ========================================
  // LOADING
  // ========================================

  if (!matchingRequest || loadState.loading) {
    return <OrderDetailsSkeleton />;
  }

  // ========================================
  // ERROR
  // ========================================

  if (loadState.error) {
    return (
      <OrderMessage
        title="Unable to Load Order"
        message={loadState.error}
        retry={refreshOrder}
      />
    );
  }

  const order = loadState.order;

  if (!order || order.userId !== userId) {
    return (
      <OrderMessage
        title="Order Not Found"
        message="This order does not exist or is not available in your account."
      />
    );
  }

  // ========================================
  // DERIVED ORDER DATA
  // ========================================

  const currency = order.currency || "INR";
  const summary = order.summary;

  const items = order.items || [];
  const returnRequests = order.returnRequests || [];
  const refunds = order.refunds || [];

  const canCancel = canCancelOrder(order);

  const canReturn = items.some(
    (item) =>
      getReturnableQuantity(order, item.id) > 0
  );

  const invoiceUrl = getSafeUrl(
    order.invoice?.invoiceUrl
  );

  const trackingUrl = getSafeUrl(
    order.shipment?.trackingUrl
  );

  const courierName =
    order.shipment?.courierName ||
    order.courierName;

  const trackingNumber =
    order.shipment?.trackingNumber ||
    order.trackingNumber;

  const estimatedDelivery =
    order.shipment?.estimatedDelivery ||
    order.estimatedDelivery ||
    order.delivery?.estimatedDelivery;

  const successMessage =
    feedback !== null &&
    feedback.userId === userId &&
    feedback.orderId === orderId
      ? feedback.message
      : null;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`w-full min-w-0 space-y-3 text-[#171717] [overflow-wrap:anywhere] sm:space-y-4 ${className}`}
    >

      {/* ==================================
          BREADCRUMB
      ================================== */}

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-gray-500 sm:text-sm"
      >
        <Link
          href="/account"
          className="hover:text-[#800020]"
        >
          My Account
        </Link>

        <ChevronRight size={13} />

        <Link
          href="/account/orders"
          className="hover:text-[#800020]"
        >
          My Orders
        </Link>

        <ChevronRight size={13} />

        <span
          aria-current="page"
          className="font-medium text-[#800020]"
        >
          Order Details
        </span>
      </nav>

      {/* ==================================
          COMPACT PREMIUM BANNER
      ================================== */}

      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#590016] via-[#800020] to-[#A52A48] p-3 text-white sm:p-4">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full border-[20px] border-white/5"
        />

        <div className="relative flex min-w-0 flex-wrap items-center justify-between gap-3">

          <div className="min-w-0">

            <Link
              href="/account/orders"
              className="mb-2 inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white"
            >
              <ArrowLeft size={14} />
              Back to My Orders
            </Link>

            <h1 className="text-xl font-bold sm:text-2xl">
              Order Details
            </h1>

            <p className="mt-1 break-all text-xs text-white/80 sm:text-sm">
              Order #{order.orderNumber}
            </p>

          </div>

          <button
            type="button"
            onClick={refreshOrder}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs font-medium transition hover:bg-white/20 sm:text-sm"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

        </div>
      </div>

      {/* ==================================
          SUCCESS MESSAGE
      ================================== */}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            size={18}
            className="shrink-0"
          />

          <span>{successMessage}</span>
        </div>
      )}

      {/* ==================================
          ORDER OVERVIEW
      ================================== */}

      <div className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-[#E4D9CA] bg-white p-3 min-[420px]:grid-cols-2 sm:p-4 2xl:grid-cols-4">

        <div className="min-w-0">

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <CalendarDays
              size={15}
              className="text-[#800020]"
            />
            Order Placed
          </p>

          <p className="mt-2 text-sm font-semibold">
            {formatOrderCardDate(order.createdAt)}
          </p>

        </div>

        <div className="min-w-0">

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <Package
              size={15}
              className="text-[#800020]"
            />
            Total Quantity
          </p>

          <p className="mt-2 text-sm font-semibold">
            {items.reduce(
              (total, item) => total + item.quantity,
              0
            )}{" "}
            item(s)
          </p>

        </div>

        <div className="min-w-0">

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <CreditCard
              size={15}
              className="text-[#800020]"
            />
            Order Total
          </p>

          <p className="mt-2 text-base font-bold text-[#800020]">
            {formatPrice(
              summary.totalAmount,
              currency
            )}
          </p>

        </div>

        <div className="min-w-0">
          <p className="mb-2 text-xs text-gray-500">
            Order Status
          </p>

          <OrderStatus
            status={order.status}
            size="md"
          />
        </div>

      </div>

      {/* ==================================
          CURRENT STATUS
      ================================== */}

      <OrderStatus
        status={order.status}
        variant="card"
        size="md"
        showDescription
      />

      {/* ==================================
          CANCELLED ORDER
      ================================== */}

      {order.status === "cancelled" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 sm:p-4">

          <h2 className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <XCircle size={17} />
            Cancellation Information
          </h2>

          {order.cancelledAt && (
            <p className="mt-2 text-sm text-red-700">
              Cancelled on:{" "}
              {formatOrderCardDate(order.cancelledAt)}
            </p>
          )}

          {order.cancellationReason && (
            <p className="mt-2 break-words text-sm text-red-700">
              Reason: {order.cancellationReason}
            </p>
          )}

        </div>
      )}

      {/* ==================================
          MAIN RESPONSIVE GRID
      ================================== */}

      <div className="grid min-w-0 items-start gap-3 sm:gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">

        {/* ================================
            LEFT COLUMN
        ================================= */}

        <div className="min-w-0 space-y-3 sm:space-y-4">

          {/* ORDER PRODUCTS */}

          <Section
            title={`Ordered Products (${items.length})`}
            icon={<ShoppingBag size={16} />}
          >

            {items.length > 0 ? (
              <div className="divide-y divide-[#E4D9CA]/70">

                {items.map((item) => (
                  <ProductRow
                    key={item.id}
                    item={item}
                    order={order}
                  />
                ))}

              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No products available.
              </p>
            )}

          </Section>

          {/* DELIVERY INFORMATION */}

          <Section
            title="Delivery Information"
            icon={<Truck size={16} />}
          >

            <div className={informationGrid}>

              <Information label="Delivery Method">
                {order.delivery?.methodName ||
                  "Not available"}
              </Information>

              <Information label="Estimated Delivery">
                {estimatedDelivery
                  ? formatOrderCardDate(
                      estimatedDelivery
                    )
                  : "Not available"}
              </Information>

              {courierName && (
                <Information label="Courier Partner">
                  {courierName}
                </Information>
              )}

              {trackingNumber && (
                <Information label="Tracking Number">
                  <span className="break-all">
                    {trackingNumber}
                  </span>
                </Information>
              )}

              {order.shippedAt && (
                <Information label="Shipped On">
                  {formatOrderCardDate(order.shippedAt)}
                </Information>
              )}

              {order.deliveredAt && (
                <Information label="Delivered On">
                  <span className="text-emerald-700">
                    {formatOrderCardDate(
                      order.deliveredAt
                    )}
                  </span>
                </Information>
              )}

            </div>

            {trackingUrl && (
              <a
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#800020] hover:underline"
              >
                Track with Courier
                <ChevronRight size={15} />
              </a>
            )}

          </Section>

          {/* SHIPPING AND BILLING ADDRESSES */}

          <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">

            <Section
              title="Shipping Address"
              icon={<MapPin size={16} />}
            >
              <AddressDetails
                address={order.shippingAddress}
              />
            </Section>

            <Section
              title="Billing Address"
              icon={<ReceiptText size={16} />}
            >
              <AddressDetails
                address={order.billingAddress}
              />

              {order.sameAsShipping && (
                <p className="mt-2 rounded-md bg-[#F5F1EC] p-2 text-xs text-gray-500">
                  Same as shipping address
                </p>
              )}

            </Section>

          </div>

          {/* CUSTOMER INFORMATION */}

          <Section
            title="Customer Information"
            icon={<UserRound size={16} />}
          >

            <div className={informationGrid}>

              <Information label="Full Name">
                {order.customerName}
              </Information>

              <Information label="Phone Number">
                {order.customerPhone}
              </Information>

              <Information
                label="Email Address"
                className="sm:col-span-2"
              >
                <span className="break-all">
                  {order.customerEmail ||
                    "Not provided"}
                </span>
              </Information>

            </div>

          </Section>

          {/* ORDER NOTES */}

          {order.orderNotes && (
            <Section title="Order Notes">

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                {order.orderNotes}
              </p>

            </Section>
          )}

          {/* ==================================
              RETURN HISTORY
          ================================== */}

          {returnRequests.length > 0 && (
            <Section
              title="Return History"
              icon={<RotateCcw size={16} />}
            >

              <div className="space-y-3">

                {returnRequests.map((request) => {
                  const product = items.find(
                    (item) =>
                      item.id === request.orderItemId
                  );

                  return (
                    <div
                      key={request.id}
                      className="min-w-0 rounded-lg border border-[#E4D9CA] bg-[#FAF8F6] p-3"
                    >

                      <div className="flex flex-wrap items-start justify-between gap-2">

                        <h3 className="min-w-0 break-words text-sm font-semibold">
                          {product?.name ||
                            "Returned Product"}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            request.status ===
                              "completed" ||
                            request.status ===
                              "approved"
                              ? "bg-emerald-100 text-emerald-700"
                              : request.status ===
                                  "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {formatLabel(request.status)}
                        </span>

                      </div>

                      <div className="mt-2.5 space-y-1.5 break-words text-xs leading-relaxed text-gray-600 sm:text-sm">

                        <p>
                          Quantity: {request.quantity}
                        </p>

                        <p>
                          Reason: {request.reason}
                        </p>

                        {request.description && (
                          <p>
                            Description:{" "}
                            {request.description}
                          </p>
                        )}

                        <p>
                          Requested on:{" "}
                          {formatOrderCardDate(
                            request.requestedAt
                          )}
                        </p>

                        {request.rejectionReason && (
                          <p className="text-red-700">
                            Rejection reason:{" "}
                            {request.rejectionReason}
                          </p>
                        )}

                      </div>
                    </div>
                  );
                })}

              </div>

            </Section>
          )}

          {/* ==================================
              REFUND HISTORY
          ================================== */}

          {refunds.length > 0 && (
            <Section
              title="Refund History"
              icon={<CreditCard size={16} />}
            >

              <div className="space-y-3">

                {refunds.map((refund) => (
                  <div
                    key={refund.id}
                    className="min-w-0 rounded-lg border border-[#E4D9CA] bg-[#FAF8F6] p-3"
                  >

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <p className="font-bold text-[#800020]">
                        {formatPrice(
                          refund.amount,
                          refund.currency || currency
                        )}
                      </p>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          refund.status === "completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : refund.status === "failed" ||
                                refund.status === "cancelled"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {formatLabel(refund.status)}
                      </span>

                    </div>

                    <div className="mt-2.5 space-y-1.5 break-words text-sm text-gray-600">

                      <p>
                        Method:{" "}
                        {formatLabel(refund.method)}
                      </p>

                      <p>
                        Reason: {refund.reason}
                      </p>

                      <p>
                        Requested:{" "}
                        {formatOrderCardDate(
                          refund.requestedAt
                        )}
                      </p>

                      {refund.transactionId && (
                        <p className="break-all">
                          Transaction ID:{" "}
                          {refund.transactionId}
                        </p>
                      )}

                      {refund.completedAt && (
                        <p>
                          Completed:{" "}
                          {formatOrderCardDate(
                            refund.completedAt
                          )}
                        </p>
                      )}

                      {refund.failureReason && (
                        <p className="text-red-700">
                          {refund.failureReason}
                        </p>
                      )}

                    </div>
                  </div>
                ))}

              </div>

            </Section>
          )}

        </div>

        {/* ================================
            RIGHT COLUMN
        ================================= */}

        <aside className="min-w-0 space-y-3 sm:space-y-4">

          {/* ==================================
              PRICE SUMMARY
          ================================== */}

          <Section
            title="Price Summary"
            icon={<ReceiptText size={16} />}
          >

            <div className="space-y-3">

              <PriceRow
                label="Original Price"
                value={formatPrice(
                  summary.originalTotal,
                  currency
                )}
              />

              {summary.productDiscount > 0 && (
                <PriceRow
                  label="Product Discount"
                  value={`-${formatPrice(
                    summary.productDiscount,
                    currency
                  )}`}
                  discount
                />
              )}

              <PriceRow
                label="Subtotal"
                value={formatPrice(
                  summary.subtotal,
                  currency
                )}
              />

              {summary.couponDiscount > 0 && (
                <PriceRow
                  label={
                    order.couponCode
                      ? `Coupon (${order.couponCode})`
                      : "Coupon Discount"
                  }
                  value={`-${formatPrice(
                    summary.couponDiscount,
                    currency
                  )}`}
                  discount
                />
              )}

              <PriceRow
                label="Delivery Charge"
                value={
                  summary.deliveryCharge === 0
                    ? "FREE"
                    : formatPrice(
                        summary.deliveryCharge,
                        currency
                      )
                }
                discount={
                  summary.deliveryCharge === 0
                }
              />

              {Boolean(summary.codCharge) && (
                <PriceRow
                  label="COD Charge"
                  value={formatPrice(
                    summary.codCharge || 0,
                    currency
                  )}
                />
              )}

              {summary.taxAmount > 0 && (
                <PriceRow
                  label="Tax"
                  value={formatPrice(
                    summary.taxAmount,
                    currency
                  )}
                />
              )}

              <div className="border-t border-dashed border-[#E4D9CA] pt-3">

                <PriceRow
                  label="Total Amount"
                  value={formatPrice(
                    summary.totalAmount,
                    currency
                  )}
                  bold
                />

              </div>

              {summary.totalDiscount > 0 && (
                <div className="rounded-lg bg-emerald-50 p-2.5 text-center text-xs font-medium text-emerald-700">
                  You saved{" "}
                  {formatPrice(
                    summary.totalDiscount,
                    currency
                  )}{" "}
                  on this order.
                </div>
              )}

              {(order.refundedAmount || 0) > 0 && (
                <PriceRow
                  label="Refunded Amount"
                  value={formatPrice(
                    order.refundedAmount || 0,
                    currency
                  )}
                  discount
                />
              )}

            </div>

          </Section>

          {/* ==================================
              PAYMENT INFORMATION
          ================================== */}

          <Section
            title="Payment Information"
            icon={<CreditCard size={16} />}
          >

            <div className="space-y-3">

              <Information label="Payment Method">
                {getOrderPaymentMethodLabel(
                  order.paymentMethod
                )}
              </Information>

              <div>
                <p className="mb-2 text-xs text-gray-500">
                  Payment Status
                </p>

                <PaymentStatus order={order} />
              </div>

              {order.paidAmount !== undefined && (
                <PriceRow
                  label="Paid Amount"
                  value={formatPrice(
                    order.paidAmount,
                    currency
                  )}
                />
              )}

              {order.transactionId && (
                <Information label="Transaction ID">
                  <span className="break-all text-xs">
                    {order.transactionId}
                  </span>
                </Information>
              )}

              {order.paidAt && (
                <Information label="Payment Date">
                  {formatOrderCardDate(order.paidAt)}
                </Information>
              )}

              {order.paymentMethod === "cod" &&
                order.paymentStatus === "pending" &&
                order.status !== "cancelled" && (
                  <div className="rounded-lg bg-[#F5F1EC] p-3 text-xs leading-relaxed text-gray-600">
                    Payment is to be collected according
                    to the cash on delivery terms.
                  </div>
                )}

            </div>

          </Section>

          {/* ==================================
              INVOICE
          ================================== */}

          <Section
            title="Invoice"
            icon={<ReceiptText size={16} />}
          >

            {order.invoice ? (

              <div className="space-y-3">

                <Information label="Invoice Number">
                  <span className="break-all">
                    {order.invoice.invoiceNumber}
                  </span>
                </Information>

                <p className="text-xs text-gray-500">
                  Issued on:{" "}
                  {formatOrderCardDate(
                    order.invoice.issuedAt
                  )}
                </p>

                {invoiceUrl ? (
                  <a
                    href={invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${secondaryButton} w-full`}
                  >
                    <Download size={16} />
                    View Invoice
                  </a>
                ) : (
                  <p className="text-xs leading-relaxed text-gray-500">
                    Invoice document is currently
                    unavailable.
                  </p>
                )}

              </div>

            ) : (

              <p className="text-sm leading-relaxed text-gray-500">
                An invoice is not available for this
                order yet.
              </p>

            )}

          </Section>

          {/* ==================================
              ORDER ACTIONS
          ================================== */}

          <Section
            title="Order Actions"
            icon={<Package size={16} />}
          >

            <div className="space-y-2.5">

              {/* Track Order */}

              <Link
                href={getOrderTrackingHref(order.id)}
                className={`${primaryButton} w-full`}
              >
                <Truck size={17} />
                Track Order
              </Link>

              {/* Cancel Order */}

              {canCancel && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveModal("cancel")
                  }
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <XCircle size={17} />
                  Cancel Order
                </button>
              )}

              {/* Return Order */}

              {canReturn && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveModal("return")
                  }
                  className={`${secondaryButton} w-full`}
                >
                  <RotateCcw size={17} />
                  Request Return
                </button>
              )}

              {/* Back to Orders */}

              <Link
                href="/account/orders"
                className={`${secondaryButton} w-full`}
              >
                <ArrowLeft size={17} />
                Back to My Orders
              </Link>

            </div>

          </Section>

        </aside>

      </div>

      {/* ==================================
          CANCEL ORDER MODAL
      ================================== */}

      {activeModal === "cancel" && canCancel && (
        <CancelOrderModal
          key={`cancel-${order.id}`}
          order={order}
          onClose={() => setActiveModal(null)}
          onSuccess={handleOrderUpdated}
        />
      )}

      {/* ==================================
          RETURN ORDER MODAL
      ================================== */}

      {activeModal === "return" && canReturn && (
        <ReturnOrderModal
          key={`return-${order.id}`}
          order={order}
          onClose={() => setActiveModal(null)}
          onSuccess={handleOrderUpdated}
        />
      )}

    </div>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { OrderDetails };