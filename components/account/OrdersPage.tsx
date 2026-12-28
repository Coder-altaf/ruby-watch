
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Truck,
  XCircle,
  X,
} from "lucide-react";

import OrderCard, {
  OrderCardSkeleton,
} from "./OrderCard";

import {
  ORDER_STATUS_CONFIG,
} from "./OrderStatus";

import CancelOrderModal from "./CancelOrderModal";
import ReturnOrderModal from "./ReturnOrderModal";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  fetchOrders,
  selectOrders,
  selectOrderLoading,
  selectOrderError,
} from "@/store/slices/orderSlice";

import type {
  Order,
  OrderStatus,
} from "@/types/order";

// ==========================================
// PAGE PROPS
// ==========================================

export interface OrdersPageProps {
  title?: string;
  description?: string;
  pageSize?: number;
  showFilters?: boolean;
  showSummary?: boolean;
  showRefresh?: boolean;
  shoppingHref?: string;
  accountHref?: string;
  className?: string;
}

// ==========================================
// TYPES
// ==========================================

type OrderStatusFilter =
  | "all"
  | OrderStatus;

type PaymentStatusFilter =
  | "all"
  | Order["paymentStatus"];

type OrderSort =
  | "newest"
  | "oldest"
  | "price-high"
  | "price-low";

type OrderModalType =
  | "cancel"
  | "return";

interface ActiveOrderModal {
  type: OrderModalType;
  orderId: string;
  userId: string;
}

interface SuccessFeedback {
  userId: string;
  message: string;
}

// ==========================================
// FILTER CONFIGURATION
// ==========================================

const paymentOptions: Array<{
  value: PaymentStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All Payments" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const sortOptions: Array<{
  value: OrderSort;
  label: string;
}> = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-high", label: "Amount: High to Low" },
  { value: "price-low", label: "Amount: Low to High" },
];

const activeStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
];

// ==========================================
// SHARED STYLES
// ==========================================

const inputClassName = `
  h-11 w-full min-w-0
  rounded-lg border border-[#E4D9CA]
  bg-[#FAF8F5] px-2.5
  text-base text-[#333333]
  outline-none transition-colors
  placeholder:text-[#999999]
  focus:border-[#800020]
  focus:bg-white
  focus:ring-2
  focus:ring-[#800020]/10
  sm:text-xs
`;

const primaryButton = `
  inline-flex min-h-11 min-w-0
  items-center justify-center gap-1.5
  rounded-lg bg-[#800020]
  px-3.5 text-xs font-semibold text-white
  transition-colors hover:bg-[#590016]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const paginationButton = `
  flex h-9 min-w-9
  items-center justify-center
  rounded-lg border border-[#E4D9CA]
  bg-white px-2
  text-xs font-medium text-[#800020]
  hover:bg-[#F5F1EC]
  disabled:cursor-not-allowed
  disabled:opacity-40
`;

// ==========================================
// DATE FORMATTER
// ==========================================

const dateFormatter =
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function normalizeText(
  value: unknown
): string {
  return typeof value === "string"
    ? value.trim().toLowerCase()
    : "";
}

function getOrderTimestamp(
  value: string
): number {

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

function getOrderDateKey(
  value: string
): string {

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts =
    dateFormatter.formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  if (!year || !month || !day) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

// ==========================================
// ORDER SEARCH
// ==========================================

function matchesOrderSearch(
  order: Order,
  search: string
): boolean {

  if (!search) {
    return true;
  }

  const values: unknown[] = [
    order.id,
    order.orderNumber,
    order.status,
    ORDER_STATUS_CONFIG[order.status]?.label,
    order.trackingNumber,
    order.courierName,
    order.paymentMethod,
    order.couponCode,
  ];

  for (const item of order.items) {

    values.push(
      item.name,
      item.sku,
      item.brand,
      item.variantName,
      item.selectedColor,
      item.selectedSize
    );
  }

  return values.some(
    (value) =>
      normalizeText(value).includes(search)
  );
}

// ==========================================
// ORDER SORTING
// ==========================================

function sortOrders(
  orders: Order[],
  sort: OrderSort
): Order[] {

  return [...orders].sort(
    (first, second) => {

      switch (sort) {

        case "oldest":
          return (
            getOrderTimestamp(first.createdAt) -
            getOrderTimestamp(second.createdAt)
          );

        case "price-high":
          return (
            second.summary.totalAmount -
            first.summary.totalAmount
          );

        case "price-low":
          return (
            first.summary.totalAmount -
            second.summary.totalAmount
          );

        default:
          return (
            getOrderTimestamp(second.createdAt) -
            getOrderTimestamp(first.createdAt)
          );
      }
    }
  );
}

// ==========================================
// PAGINATION HELPER
// ==========================================

function getPaginationNumbers(
  currentPage: number,
  totalPages: number
): Array<number | string> {

  if (totalPages <= 5) {

    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  const pages = new Set<number>([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const validPages = Array.from(pages)
    .filter(
      (page) =>
        page >= 1 &&
        page <= totalPages
    )
    .sort((a, b) => a - b);

  const result: Array<number | string> = [];

  validPages.forEach((page, index) => {

    const previous = validPages[index - 1];

    if (
      index > 0 &&
      page - previous > 1
    ) {

      result.push(`ellipsis-${previous}`);
    }

    result.push(page);
  });

  return result;
}

// ==========================================
// ORDERS PAGE
// ==========================================

export default function OrdersPage({
  title = "My Orders",

  description =
    "View your orders, track deliveries and manage your purchases.",

  pageSize = 6,
  showFilters = true,
  showSummary = true,
  showRefresh = true,
  shoppingHref = "/products",
  accountHref = "/account",
  className = "",
}: OrdersPageProps) {

  const store = useAppStore();

  const dispatch = useAppDispatch();

  const userId = useAppSelector(
    (state) =>
      state.auth.isAuthenticated &&
      state.auth.user?.isActive
        ? state.auth.user.id
        : undefined
  );

  if (!userId) {
    return (
      <section className={`min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-5 text-center ${className}`}>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F0F2]">

          <ShoppingBag
            size={26}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-base font-bold text-[#333333]">
          Sign In Required
        </h2>

        <p className="mt-1.5 text-xs leading-relaxed text-[#777777]">
          Sign in to view and manage your orders.
        </p>

        <Link
          href="/login"
          className={`${primaryButton} mt-4`}
        >
          Sign In
          <ArrowRight size={14} />
        </Link>

      </section>
    );
  }

  return (
    <CustomerOrders
      key={userId}
      userId={userId}
      store={store}
      dispatch={dispatch}
      title={title}
      description={description}
      pageSize={pageSize}
      showFilters={showFilters}
      showSummary={showSummary}
      showRefresh={showRefresh}
      shoppingHref={shoppingHref}
      accountHref={accountHref}
      className={className}
    />
  );
}

// ==========================================
// AUTHENTICATED CUSTOMER ORDERS
// ==========================================

interface CustomerOrdersProps
  extends Required<OrdersPageProps> {

  userId: string;

  store: ReturnType<typeof useAppStore>;

  dispatch: ReturnType<typeof useAppDispatch>;
}

function CustomerOrders({
  userId,
  store,
  dispatch,
  title,
  description,
  pageSize,
  showFilters,
  showSummary,
  showRefresh,
  shoppingHref,
  accountHref,
  className,
}: CustomerOrdersProps) {

  const orders =
    useAppSelector(selectOrders);

  const loading =
    useAppSelector(selectOrderLoading);

  const error =
    useAppSelector(selectOrderError);

  // ========================================
  // FILTER STATE
  // ========================================

  const defaultPageSize =
    Number.isSafeInteger(pageSize) &&
    pageSize > 0
      ? Math.min(pageSize, 24)
      : 6;

  const [search, setSearch] = useState("");

  const [status, setStatus] =
    useState<OrderStatusFilter>("all");

  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatusFilter>("all");

  const [sort, setSort] =
    useState<OrderSort>("newest");

  const [fromDate, setFromDate] =
    useState("");

  const [toDate, setToDate] =
    useState("");

  const [advancedFilters, setAdvancedFilters] =
    useState(false);

  const [currentPage, setCurrentPage] =
    useState(1);

  const [itemsPerPage, setItemsPerPage] =
    useState(defaultPageSize);

  const [activeModal, setActiveModal] =
    useState<ActiveOrderModal | null>(null);

  const [feedback, setFeedback] =
    useState<SuccessFeedback | null>(null);

  // ========================================
  // FETCH ORDERS
  // ========================================

  useEffect(() => {

    void dispatch(fetchOrders(userId));

  }, [dispatch, userId]);

  // ========================================
  // CUSTOMER-SPECIFIC ORDERS
  // ========================================

  const customerOrders = useMemo(() => {

    return orders.filter(
      (order) => order.userId === userId
    );

  }, [orders, userId]);

  // ========================================
  // ORDER STATISTICS
  // ========================================

  const statistics = useMemo(() => ({

    total: customerOrders.length,

    active: customerOrders.filter(
      (order) =>
        activeStatuses.includes(order.status)
    ).length,

    delivered: customerOrders.filter(
      (order) => order.status === "delivered"
    ).length,

    cancelled: customerOrders.filter(
      (order) => order.status === "cancelled"
    ).length,

  }), [customerOrders]);

  const summaryItems = [
    {
      label: "Total Orders",
      value: statistics.total,
      icon: Package,
      color: "text-[#800020]",
      background: "bg-[#F8F0F2]",
    },
    {
      label: "Active Orders",
      value: statistics.active,
      icon: Truck,
      color: "text-blue-700",
      background: "bg-blue-50",
    },
    {
      label: "Delivered",
      value: statistics.delivered,
      icon: CheckCircle2,
      color: "text-green-700",
      background: "bg-green-50",
    },
    {
      label: "Cancelled",
      value: statistics.cancelled,
      icon: XCircle,
      color: "text-red-700",
      background: "bg-red-50",
    },
  ];

  // ========================================
  // FILTER VALIDATION
  // ========================================

  const hasInvalidDateRange = Boolean(
    fromDate &&
    toDate &&
    fromDate > toDate
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
    status !== "all" ||
    paymentStatus !== "all" ||
    fromDate ||
    toDate ||
    sort !== "newest"
  );

  // ========================================
  // FILTERED ORDERS
  // ========================================

  const filteredOrders = useMemo(() => {

    if (hasInvalidDateRange) {
      return [];
    }

    const query = normalizeText(search);

    const filtered = customerOrders.filter(
      (order) => {

        if (
          status !== "all" &&
          order.status !== status
        ) {
          return false;
        }

        if (
          paymentStatus !== "all" &&
          order.paymentStatus !== paymentStatus
        ) {
          return false;
        }

        if (!matchesOrderSearch(order, query)) {
          return false;
        }

        if (fromDate || toDate) {

          const date =
            getOrderDateKey(order.createdAt);

          if (!date) {
            return false;
          }

          if (fromDate && date < fromDate) {
            return false;
          }

          if (toDate && date > toDate) {
            return false;
          }
        }

        return true;
      }
    );

    return sortOrders(filtered, sort);

  }, [
    customerOrders,
    search,
    status,
    paymentStatus,
    sort,
    fromDate,
    toDate,
    hasInvalidDateRange,
  ]);

  // ========================================
  // PAGINATION
  // ========================================

  const totalResults =
    filteredOrders.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalResults / itemsPerPage)
  );

  const safeCurrentPage = Math.max(
    1,
    Math.min(currentPage, totalPages)
  );

  const startIndex =
    (safeCurrentPage - 1) * itemsPerPage;

  const visibleOrders = filteredOrders.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const pageNumbers = getPaginationNumbers(
    safeCurrentPage,
    totalPages
  );

  const availablePageSizes = Array.from(
    new Set([defaultPageSize, 6, 12, 24])
  ).sort((a, b) => a - b);

  // ========================================
  // MODAL ORDER AND FEEDBACK
  // ========================================

  const modalOrder =
    activeModal &&
    activeModal.userId === userId
      ? customerOrders.find(
          (order) =>
            order.id === activeModal.orderId
        ) ?? null
      : null;

  const feedbackMessage =
    feedback?.userId === userId
      ? feedback?.message ?? ""
      : "";

  // ========================================
  // SESSION CHECK
  // ========================================

  function hasValidSession() {

    const auth = store.getState().auth;

    return Boolean(
      auth.isAuthenticated &&
      auth.user?.isActive &&
      auth.user.id === userId
    );
  }

  // ========================================
  // REFRESH ORDERS
  // ========================================

  function handleRefresh() {

    if (!hasValidSession() || loading) {
      return;
    }

    void dispatch(fetchOrders(userId));
  }

  // ========================================
  // CLEAR FILTERS
  // ========================================

  function handleClearFilters() {

    setSearch("");
    setStatus("all");
    setPaymentStatus("all");
    setSort("newest");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  }

  // ========================================
  // OPEN ORDER MODALS
  // ========================================

  function handleOpenModal(
    order: Order,
    type: OrderModalType
  ) {

    if (
      !hasValidSession() ||
      order.userId !== userId
    ) {
      return;
    }

    setFeedback(null);

    setActiveModal({
      type,
      orderId: order.id,
      userId,
    });
  }

  function handleCancelOrder(order: Order) {

    handleOpenModal(order, "cancel");
  }

  function handleReturnOrder(order: Order) {

    handleOpenModal(order, "return");
  }

  function handleCloseModal() {

    setActiveModal(null);
  }

  // ========================================
  // ORDER UPDATE SUCCESS
  // ========================================

  async function handleOrderUpdated(
    updatedOrder: Order
  ): Promise<void> {

    if (
      !hasValidSession() ||
      updatedOrder.userId !== userId
    ) {
      return;
    }

    const message =
      updatedOrder.status === "cancelled"
        ? "Your order was cancelled successfully."
        : "Your return request was submitted successfully.";

    setActiveModal(null);

    setFeedback({
      userId,
      message,
    });

    await dispatch(fetchOrders(userId));
  }

  function handlePageChange(page: number) {

    setCurrentPage(
      Math.max(1, Math.min(page, totalPages))
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <section className={`w-full min-w-0 space-y-3 sm:space-y-4 ${className}`}>

      {/* ================================= */}
      {/* COMPACT PAGE HEADER               */}
      {/* ================================= */}

      <header className="relative isolate min-w-0 overflow-hidden rounded-xl bg-linear-to-r from-[#590016] via-[#800020] to-[#A52A48] p-3.5 text-white sm:p-4">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border-[22px] border-white/5"
        />

        <div className="relative flex min-w-0 items-center justify-between gap-3">

          <div className="min-w-0 flex-1">

            <Link
              href={accountHref}
              className="mb-2 inline-flex items-center gap-1 text-[11px] text-white/80 hover:text-white"
            >

              <ArrowLeft size={13} />

              My Account

            </Link>

            <h1 className="break-words text-lg font-bold tracking-tight sm:text-xl">

              {title}

            </h1>

            <p className="mt-1 break-words text-[11px] leading-relaxed text-white/80 sm:text-xs">

              {description}

            </p>

          </div>

          {showRefresh && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh orders"
              title="Refresh orders"
              className="flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-50 sm:w-auto sm:px-3"
            >

              {loading ? (
                <Loader2
                  size={17}
                  className="animate-spin motion-reduce:animate-none"
                />
              ) : (
                <RefreshCw size={17} />
              )}

              <span className="hidden text-xs font-medium sm:inline">
                Refresh
              </span>

            </button>
          )}

        </div>

      </header>

      {/* ================================= */}
      {/* SUCCESS FEEDBACK                  */}
      {/* ================================= */}

      {feedbackMessage && (
        <div
          role="status"
          className="flex min-w-0 items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-2.5 text-xs text-green-700"
        >

          <CheckCircle2
            size={16}
            className="mt-0.5 shrink-0"
          />

          <p className="min-w-0 flex-1 break-words leading-relaxed">

            {feedbackMessage}

          </p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
            className="shrink-0 p-1"
          >
            <X size={15} />
          </button>

        </div>
      )}

      {/* ================================= */}
      {/* COMPACT SUMMARY CARDS             */}
      {/* ================================= */}

      {showSummary && (
        <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">

          {summaryItems.map((item) => {

            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex min-w-0 items-center gap-2 rounded-xl border border-[#E4D9CA] bg-white p-2.5 shadow-sm sm:p-3"
              >

                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${item.background}`}>

                  <Icon
                    size={17}
                    strokeWidth={1.8}
                    className={item.color}
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="break-words text-[10px] leading-tight text-[#777777] sm:text-[11px]">

                    {item.label}

                  </p>

                  <p className={`mt-0.5 break-all text-lg font-bold leading-tight tabular-nums sm:text-xl ${item.color}`}>

                    {item.value.toLocaleString("en-IN")}

                  </p>

                </div>

              </div>
            );
          })}

        </div>
      )}

      {/* ================================= */}
      {/* SEARCH AND FILTERS                */}
      {/* ================================= */}

      {showFilters &&
        customerOrders.length > 0 && (

        <section className="min-w-0 space-y-2.5 rounded-xl border border-[#E4D9CA] bg-white p-2.5 shadow-sm sm:p-3">

          {/* SEARCH AND PRIMARY FILTERS */}

          <div className="grid min-w-0 grid-cols-2 gap-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">

            {/* SEARCH */}

            <div className="relative col-span-2 min-w-0 xl:col-span-1">

              <label
                htmlFor="order-search"
                className="sr-only"
              >
                Search orders
              </label>

              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#800020]"
              />

              <input
                id="order-search"
                type="search"
                value={search}
                placeholder="Search order or product..."
                onChange={(event) => {

                  setSearch(event.target.value);
                  setCurrentPage(1);

                }}
                className={`${inputClassName} pl-9`}
              />

            </div>

            {/* ORDER STATUS */}

            <div className="min-w-0">

              <label
                htmlFor="order-status-filter"
                className="sr-only"
              >
                Order status
              </label>

              <select
                id="order-status-filter"
                value={status}
                onChange={(event) => {

                  setStatus(
                    event.target.value as OrderStatusFilter
                  );

                  setCurrentPage(1);

                }}
                className={inputClassName}
              >

                <option value="all">
                  All Statuses
                </option>

                {Object.entries(
                  ORDER_STATUS_CONFIG
                ).map(([value, config]) => (

                  <option
                    key={value}
                    value={value}
                  >
                    {config.label}
                  </option>

                ))}

              </select>

            </div>

            {/* SORT ORDERS */}

            <div className="min-w-0">

              <label
                htmlFor="order-sort"
                className="sr-only"
              >
                Sort orders
              </label>

              <select
                id="order-sort"
                value={sort}
                onChange={(event) => {

                  setSort(
                    event.target.value as OrderSort
                  );

                  setCurrentPage(1);

                }}
                className={inputClassName}
              >

                {sortOptions.map((option) => (

                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>

                ))}

              </select>

            </div>

          </div>

          {/* ADVANCED FILTER TOGGLE */}

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">

            <button
              type="button"
              aria-expanded={advancedFilters}
              aria-controls="advanced-order-filters"
              onClick={() =>
                setAdvancedFilters(
                  (previous) => !previous
                )
              }
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-[#F8F0F2] px-2.5 text-[11px] font-semibold text-[#800020]"
            >

              <SlidersHorizontal size={14} />

              {advancedFilters
                ? "Hide Filters"
                : "More Filters"}

            </button>

            {hasActiveFilters && (

              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-8 items-center gap-1 text-[11px] font-semibold text-[#800020] hover:underline"
              >

                <X size={13} />

                Clear Filters

              </button>

            )}

          </div>

          {/* ADVANCED FILTERS */}

          {advancedFilters && (

            <div
              id="advanced-order-filters"
              className="grid min-w-0 grid-cols-1 gap-2.5 border-t border-[#E9E1D9] pt-3 sm:grid-cols-3"
            >

              {/* PAYMENT STATUS */}

              <div className="min-w-0">

                <label
                  htmlFor="payment-status-filter"
                  className="mb-1.5 block text-[11px] font-semibold text-[#555555]"
                >
                  Payment Status
                </label>

                <select
                  id="payment-status-filter"
                  value={paymentStatus}
                  onChange={(event) => {

                    setPaymentStatus(
                      event.target.value as PaymentStatusFilter
                    );

                    setCurrentPage(1);

                  }}
                  className={inputClassName}
                >

                  {paymentOptions.map((option) => (

                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>

                  ))}

                </select>

              </div>

              {/* FROM DATE */}

              <div className="min-w-0">

                <label
                  htmlFor="order-from-date"
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#555555]"
                >

                  <CalendarDays size={13} />

                  From Date

                </label>

                <input
                  id="order-from-date"
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => {

                    setFromDate(event.target.value);
                    setCurrentPage(1);

                  }}
                  className={inputClassName}
                />

              </div>

              {/* TO DATE */}

              <div className="min-w-0">

                <label
                  htmlFor="order-to-date"
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#555555]"
                >

                  <CalendarDays size={13} />

                  To Date

                </label>

                <input
                  id="order-to-date"
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => {

                    setToDate(event.target.value);
                    setCurrentPage(1);

                  }}
                  className={inputClassName}
                />

              </div>

            </div>

          )}

          {hasInvalidDateRange && (

            <p
              role="alert"
              className="flex items-start gap-1.5 text-[11px] text-red-600"
            >

              <AlertCircle
                size={14}
                className="shrink-0"
              />

              From date cannot be later than to date.

            </p>

          )}

        </section>

      )}

      {/* ================================= */}
      {/* ERROR STATE                       */}
      {/* ================================= */}

      {error && (

        <div
          role="alert"
          className="flex min-w-0 flex-wrap items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
        >

          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div className="min-w-0 flex-1">

            <p className="text-xs font-semibold text-red-800">
              Unable to refresh orders
            </p>

            <p className="mt-1 break-words text-[11px] leading-relaxed text-red-700">

              {error}

            </p>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleRefresh}
            className="min-h-8 shrink-0 rounded-md border border-red-300 px-2.5 text-[11px] font-medium text-red-800 hover:bg-red-100 disabled:opacity-50"
          >

            Try Again

          </button>

        </div>

      )}

      {/* ================================= */}
      {/* LOADING SKELETON                  */}
      {/* ================================= */}

      {loading &&
        customerOrders.length === 0 && (

        <div
          aria-busy="true"
          className="min-w-0 space-y-3"
        >

          {Array.from({ length: 3 }).map(
            (_, index) => (

              <OrderCardSkeleton
                key={index}
                items={2}
              />

            )
          )}

        </div>

      )}

      {/* ================================= */}
      {/* EMPTY ORDER HISTORY               */}
      {/* ================================= */}

      {!loading &&
        !error &&
        customerOrders.length === 0 && (

        <div className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white px-4 py-8 text-center shadow-sm sm:py-10">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#E4D9CA] bg-[#F8F0F2]">

            <ShoppingBag
              size={30}
              strokeWidth={1.5}
              className="text-[#800020]"
            />

          </div>

          <h2 className="mt-3 text-base font-bold text-[#333333] sm:text-lg">
            No Orders Yet
          </h2>

          <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[#777777]">

            Your order history will appear here
            after you place your first order.

          </p>

          <Link
            href={shoppingHref}
            className={`${primaryButton} mt-4`}
          >

            Start Shopping

            <ArrowRight size={14} />

          </Link>

        </div>

      )}

      {/* ================================= */}
      {/* NO MATCHING ORDERS                */}
      {/* ================================= */}

      {!hasInvalidDateRange &&
        customerOrders.length > 0 &&
        filteredOrders.length === 0 && (

        <div className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-5 text-center shadow-sm">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F0F2]">

            <Search
              size={23}
              className="text-[#800020]"
            />

          </div>

          <h2 className="mt-3 text-sm font-bold text-[#333333]">

            No Matching Orders

          </h2>

          <p className="mt-1.5 text-xs text-[#777777]">

            Try a different search or clear your filters.

          </p>

          <button
            type="button"
            onClick={handleClearFilters}
            className={`${primaryButton} mt-4`}
          >

            Clear Filters

          </button>

        </div>

      )}

      {/* ================================= */}
      {/* ORDER LIST                        */}
      {/* ================================= */}

      {visibleOrders.length > 0 && (

        <>

          {/* RESULT COUNT */}

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">

            <div
              aria-live="polite"
              className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-[#666666] sm:text-xs"
            >

              <Package
                size={15}
                className="shrink-0 text-[#800020]"
              />

              <span className="min-w-0 break-words">

                Showing {startIndex + 1}–

                {Math.min(
                  startIndex + itemsPerPage,
                  totalResults
                )}{" "}

                of {totalResults}{" "}

                {totalResults === 1
                  ? "order"
                  : "orders"}

              </span>

            </div>

            {/* PAGE SIZE */}

            <div className="flex shrink-0 items-center gap-1.5">

              <label
                htmlFor="orders-page-size"
                className="text-[11px] text-[#777777]"
              >

                Per page:

              </label>

              <select
                id="orders-page-size"
                value={itemsPerPage}
                onChange={(event) => {

                  setItemsPerPage(
                    Number(event.target.value)
                  );

                  setCurrentPage(1);

                }}
                className="h-8 rounded-md border border-[#E4D9CA] bg-white px-2 text-xs text-[#333333] outline-none focus:border-[#800020]"
              >

                {availablePageSizes.map((size) => (

                  <option
                    key={size}
                    value={size}
                  >

                    {size}

                  </option>

                ))}

              </select>

            </div>

          </div>

          {/* CUSTOMER ORDER CARDS */}

          <div
            aria-busy={loading}
            className="w-full min-w-0 space-y-3"
          >

            {visibleOrders.map((order) => (

              <OrderCard
                key={order.id}
                order={order}
                maxItems={2}
                showOrderItems={true}
                showPaymentInformation={true}
                showOrderTotal={true}
                showDetails={true}
                showTracking={true}
                showCancel={true}
                showReturn={true}
                disabled={loading}
                onCancel={handleCancelOrder}
                onReturn={handleReturnOrder}
              />

            ))}

          </div>

        </>

      )}

      {/* ================================= */}
      {/* RESPONSIVE PAGINATION             */}
      {/* ================================= */}

      {totalPages > 1 && (

        <nav
          aria-label="Orders pagination"
          className="flex min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#E4D9CA] bg-white p-2.5"
        >

          {/* PREVIOUS */}

          <button
            type="button"
            aria-label="Previous page"
            disabled={safeCurrentPage === 1}
            onClick={() =>
              handlePageChange(safeCurrentPage - 1)
            }
            className={paginationButton}
          >

            <ChevronLeft size={17} />

          </button>

          {/* MOBILE PAGE COUNTER */}

          <span className="px-2 text-xs font-medium text-[#555555] sm:hidden">

            Page {safeCurrentPage} of {totalPages}

          </span>

          {/* DESKTOP PAGE NUMBERS */}

          <div className="hidden flex-wrap items-center justify-center gap-1.5 sm:flex">

            {pageNumbers.map((page) =>

              typeof page === "number" ? (

                <button
                  key={page}
                  type="button"
                  aria-label={`Page ${page}`}
                  aria-current={
                    safeCurrentPage === page
                      ? "page"
                      : undefined
                  }
                  onClick={() =>
                    handlePageChange(page)
                  }
                  className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors ${
                    safeCurrentPage === page
                      ? "border-[#800020] bg-[#800020] text-white"
                      : "border-[#E4D9CA] bg-white text-[#555555] hover:bg-[#F5F1EC]"
                  }`}
                >

                  {page}

                </button>

              ) : (

                <span
                  key={page}
                  className="px-1 text-xs text-[#777777]"
                >

                  …

                </span>

              )
            )}

          </div>

          {/* NEXT */}

          <button
            type="button"
            aria-label="Next page"
            disabled={
              safeCurrentPage === totalPages
            }
            onClick={() =>
              handlePageChange(safeCurrentPage + 1)
            }
            className={paginationButton}
          >

            <ChevronRight size={17} />

          </button>

        </nav>

      )}

      {/* ================================= */}
      {/* CANCEL ORDER MODAL                */}
      {/* ================================= */}

      {activeModal?.type === "cancel" &&
        modalOrder && (

        <CancelOrderModal
          key={`cancel-${modalOrder.id}`}
          order={modalOrder}
          onClose={handleCloseModal}
          onSuccess={handleOrderUpdated}
        />

      )}

      {/* ================================= */}
      {/* RETURN ORDER MODAL                */}
      {/* ================================= */}

      {activeModal?.type === "return" &&
        modalOrder && (

        <ReturnOrderModal
          key={`return-${modalOrder.id}`}
          order={modalOrder}
          onClose={handleCloseModal}
          onSuccess={handleOrderUpdated}
        />

      )}

    </section>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { OrdersPage };
