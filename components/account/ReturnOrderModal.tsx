"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  canReturnProduct,
  getReturnableQuantity,
  requestCustomerReturn,
} from "@/services/order.service";

import type {
  Order,
  OrderItem,
  ReturnStatus,
} from "@/types/order";

// ==========================================
// TYPES
// ==========================================

export interface ReturnOrderModalProps {
  order: Order;
  onClose: () => void;
  onSuccess: (order: Order) => void | Promise<void>;
}

// ==========================================
// RETURN REASONS
// ==========================================

const returnReasons = [
  {
    value: "damaged",
    label: "Product received damaged",
  },
  {
    value: "defective",
    label: "Product is defective",
  },
  {
    value: "wrong_product",
    label: "Received the wrong product",
  },
  {
    value: "quality_issue",
    label: "Product quality issue",
  },
  {
    value: "not_as_described",
    label: "Product is not as described",
  },
  {
    value: "size_issue",
    label: "Size or fitting issue",
  },
  {
    value: "missing_parts",
    label: "Missing accessories or parts",
  },
  {
    value: "changed_mind",
    label: "Changed my mind",
  },
  {
    value: "other",
    label: "Other reason",
  },
] as const;

// ==========================================
// RETURN STATUS CONFIGURATION
// ==========================================

const returnStatusConfig: Record<
  ReturnStatus,
  {
    label: string;
    className: string;
  }
> = {
  requested: {
    label: "Requested",
    className:
      "bg-amber-50 text-amber-700 border-amber-200",
  },

  approved: {
    label: "Approved",
    className:
      "bg-blue-50 text-blue-700 border-blue-200",
  },

  rejected: {
    label: "Rejected",
    className:
      "bg-red-50 text-red-700 border-red-200",
  },

  completed: {
    label: "Completed",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

// ==========================================
// CONSTANTS
// ==========================================

const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_CUSTOM_REASON_LENGTH = 500;
const MIN_CUSTOM_REASON_LENGTH = 5;

// ==========================================
// COMMON STYLES
// ==========================================

const inputClassName =
  "w-full min-w-0 rounded-lg border border-[#E4D9CA] bg-white px-3 py-2.5 text-base text-[#171717] outline-none transition-colors focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/10 disabled:cursor-not-allowed disabled:bg-gray-50 sm:text-sm";

const primaryButton =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:cursor-not-allowed disabled:opacity-45";

const secondaryButton =
  "flex min-h-11 w-full items-center justify-center rounded-lg border border-[#E4D9CA] bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-[#F5F1EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:cursor-not-allowed disabled:opacity-50";

const sectionStyle =
  "min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-3";

// ==========================================
// FORMAT CURRENCY
// ==========================================

function formatCurrency(
  amount: number,
  currency = "INR"
): string {
  const safeAmount =
    Number.isFinite(amount) ? amount : 0;

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toLocaleString(
      "en-IN"
    )}`;
  }
}

// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value?: string): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

// ==========================================
// ERROR MESSAGE
// ==========================================

function getErrorMessage(
  error: unknown
): string {
  if (
    error instanceof Error &&
    error.message.trim()
  ) {
    return error.message;
  }

  return "Unable to submit your return request. Please try again.";
}

// ==========================================
// ELIGIBILITY MESSAGE
// ==========================================

function getReturnEligibilityMessage(
  order: Order,
  item: OrderItem
): string {
  if (
    order.status !== "delivered" &&
    order.status !== "return_requested"
  ) {
    return "Returns are unavailable for the current order status.";
  }

  if (!item.returnAvailable) {
    return "This product is not eligible for return.";
  }

  if (
    item.returnDeadline &&
    Date.parse(item.returnDeadline) < Date.now()
  ) {
    return "The return window has expired.";
  }

  if (
    getReturnableQuantity(order, item.id) <= 0
  ) {
    return "No remaining quantity is available for return.";
  }

  return "This product is eligible for return.";
}

// ==========================================
// MAIN RETURN ORDER MODAL
// ==========================================

export default function ReturnOrderModal({
  order,
  onClose,
  onSuccess,
}: ReturnOrderModalProps) {
  const store = useAppStore();

  const userId = useAppSelector(
    (state) => state.auth.user?.id
  );

  // ========================================
  // ACCESSIBILITY IDS
  // ========================================

  const titleId = useId();
  const descriptionId = useId();
  const reasonId = useId();
  const customReasonId = useId();
  const additionalDescriptionId = useId();
  const confirmationId = useId();
  const productGroupId = useId();
  const quantityId = useId();

  // ========================================
  // REFS
  // ========================================

  const dialogRef = useRef<HTMLDivElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const submittingRef = useRef(false);
  const completedRef = useRef(false);
  const mountedRef = useRef(false);
  const onCloseRef = useRef(onClose);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [mounted, setMounted] = useState(false);

  const [selectedItemId, setSelectedItemId] =
    useState("");

  const [quantity, setQuantity] = useState(1);

  const [reason, setReason] = useState("");

  const [customReason, setCustomReason] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [confirmed, setConfirmed] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [completedOrder, setCompletedOrder] =
    useState<Order | null>(null);

  const [refreshError, setRefreshError] =
    useState<string | null>(null);

  const [showReturnHistory, setShowReturnHistory] =
    useState(false);

  // ========================================
  // KEEP CLOSE CALLBACK CURRENT
  // ========================================

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // ========================================
  // CLIENT MOUNT
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    setMounted(true);

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ========================================
  // KEYBOARD AND SCROLL MANAGEMENT
  // ========================================

  useEffect(() => {
    if (!mounted) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();

        if (!submittingRef.current) {
          onCloseRef.current();
        }

        return;
      }

      if (
        event.key !== "Tab" ||
        !dialogRef.current
      ) {
        return;
      }

      const focusableElements = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          [
            "button:not([disabled])",
            "input:not([disabled])",
            "select:not([disabled])",
            "textarea:not([disabled])",
            "a[href]",
            '[tabindex]:not([tabindex="-1"])',
          ].join(",")
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          element.tabIndex >= 0
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstElement = focusableElements[0];

      const lastElement =
        focusableElements[
          focusableElements.length - 1
        ];

      const activeElement =
        document.activeElement;

      if (
        !dialogRef.current.contains(activeElement)
      ) {
        event.preventDefault();
        firstElement.focus();
        return;
      }

      if (
        event.shiftKey &&
        activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [mounted]);

  // ========================================
  // CUSTOMER OWNERSHIP
  // ========================================

  const isOwner = Boolean(
    userId && order.userId === userId
  );

  // ========================================
  // ELIGIBLE PRODUCTS
  // ========================================

  const eligibleItems = isOwner
    ? order.items.filter((item) =>
        canReturnProduct(order, item.id)
      )
    : [];

  const hasEligibleProducts =
    eligibleItems.length > 0;

  // ========================================
  // SELECTED PRODUCT
  // ========================================

  const selectedItem =
    eligibleItems.find(
      (item) => item.id === selectedItemId
    ) ?? null;

  // ========================================
  // RETURNABLE QUANTITY
  // ========================================

  const maxReturnableQuantity = selectedItem
    ? getReturnableQuantity(order, selectedItem.id)
    : 0;

  const isValidQuantity =
    Number.isSafeInteger(quantity) &&
    quantity >= 1 &&
    quantity <= maxReturnableQuantity;

  // ========================================
  // REASON VALIDATION
  // ========================================

  const selectedReason = returnReasons.find(
    (item) => item.value === reason
  );

  const finalReason =
    reason === "other"
      ? customReason.trim()
      : selectedReason?.label || "";

  const isValidReason =
    finalReason.length >= MIN_CUSTOM_REASON_LENGTH &&
    finalReason.length <= MAX_CUSTOM_REASON_LENGTH;

  const isValidDescription =
    description.trim().length <=
    MAX_DESCRIPTION_LENGTH;

  // ========================================
  // SELECTED PRODUCT VALUE
  // ========================================

  const currency = order.currency || "INR";

  const returnItemValue =
    selectedItem && isValidQuantity
      ? selectedItem.price * quantity
      : 0;

  // ========================================
  // RETURN HISTORY
  // ========================================

  const displayedOrder = completedOrder ?? order;

  const returnHistory = [
    ...displayedOrder.returnRequests,
  ].sort(
    (first, second) =>
      Date.parse(second.requestedAt) -
      Date.parse(first.requestedAt)
  );

  // ========================================
  // SUBMIT ELIGIBILITY
  // ========================================

  const canSubmit =
    isOwner &&
    hasEligibleProducts &&
    Boolean(selectedItem) &&
    isValidQuantity &&
    isValidReason &&
    isValidDescription &&
    confirmed &&
    !loading &&
    !completedOrder;

  // ========================================
  // CLOSE MODAL
  // ========================================

  function handleClose() {
    if (submittingRef.current) return;

    onClose();
  }

  // ========================================
  // SELECT PRODUCT
  // ========================================

  function handleSelectProduct(item: OrderItem) {
    if (
      loading ||
      completedRef.current ||
      !isOwner ||
      !canReturnProduct(order, item.id)
    ) {
      return;
    }

    setSelectedItemId(item.id);
    setQuantity(1);
    setConfirmed(false);
    setError(null);
  }

  // ========================================
  // CHANGE QUANTITY
  // ========================================

  function handleQuantityChange(value: number) {
    if (
      loading ||
      !selectedItem ||
      maxReturnableQuantity <= 0
    ) {
      return;
    }

    const safeValue = Number.isFinite(value)
      ? Math.trunc(value)
      : 1;

    const nextQuantity = Math.max(
      1,
      Math.min(maxReturnableQuantity, safeValue)
    );

    setQuantity(nextQuantity);
    setConfirmed(false);
    setError(null);
  }

  // ========================================
  // CHANGE RETURN REASON
  // ========================================

  function handleReasonChange(value: string) {
    setReason(value);
    setConfirmed(false);
    setError(null);

    if (value !== "other") {
      setCustomReason("");
    }
  }

  // ========================================
  // SUBMIT RETURN REQUEST
  // ========================================

  async function handleSubmitReturn() {
    if (
      submittingRef.current ||
      completedRef.current
    ) {
      return;
    }

    setError(null);

    const currentUserId =
      store.getState().auth.user?.id;

    // Session validation

    if (
      !currentUserId ||
      currentUserId !== userId ||
      order.userId !== currentUserId
    ) {
      setError(
        "Your session has changed. Please sign in again."
      );
      return;
    }

    // Product validation

    if (!selectedItem) {
      setError(
        "Please select a product to return."
      );
      return;
    }

    // Eligibility validation

    if (
      !canReturnProduct(order, selectedItem.id)
    ) {
      setError(
        getReturnEligibilityMessage(
          order,
          selectedItem
        )
      );
      return;
    }

    // Quantity validation

    const latestReturnableQuantity =
      getReturnableQuantity(
        order,
        selectedItem.id
      );

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > latestReturnableQuantity
    ) {
      setError(
        "The selected quantity is not eligible for return."
      );
      return;
    }

    // Reason validation

    if (!isValidReason) {
      setError(
        "Please provide a valid return reason."
      );
      return;
    }

    // Description validation

    if (!isValidDescription) {
      setError(
        "The additional description is too long."
      );
      return;
    }

    // Confirmation validation

    if (!confirmed) {
      setError(
        "Please confirm your return request."
      );
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    let updatedOrder: Order;

    // Existing return request IDs

    const previousReturnIds = new Set(
      order.returnRequests.map(
        (request) => request.id
      )
    );

    // ======================================
    // ACTUAL RETURN SERVICE
    // ======================================

    try {
      updatedOrder = await requestCustomerReturn(
        currentUserId,
        {
          orderId: order.id,
          orderItemId: selectedItem.id,
          userId: currentUserId,
          quantity,
          reason: finalReason,
          description:
            description.trim() || undefined,
        }
      );

      if (
        updatedOrder.id !== order.id ||
        updatedOrder.userId !== currentUserId
      ) {
        throw new Error(
          "The returned order could not be verified. Please refresh your orders."
        );
      }

      const createdReturnRequest =
        updatedOrder.returnRequests.find(
          (request) =>
            !previousReturnIds.has(request.id) &&
            request.orderItemId === selectedItem.id &&
            request.quantity === quantity &&
            request.reason === finalReason &&
            request.status === "requested"
        );

      if (!createdReturnRequest) {
        throw new Error(
          "The return request could not be confirmed. Please refresh your order before submitting another request."
        );
      }
    } catch (serviceError) {
      submittingRef.current = false;

      if (mountedRef.current) {
        setError(getErrorMessage(serviceError));
        setLoading(false);
      }

      return;
    }

    // ======================================
    // RETURN REQUEST COMPLETED
    // ======================================

    completedRef.current = true;

    if (mountedRef.current) {
      setCompletedOrder(updatedOrder);
    }

    const latestUserId =
      store.getState().auth.user?.id;

    if (latestUserId !== currentUserId) {
      submittingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
        onCloseRef.current();
      }

      return;
    }

    // ======================================
    // REFRESH PARENT COMPONENT
    // ======================================

    try {
      if (mountedRef.current) {
        await onSuccess(updatedOrder);
      }
    } catch {
      if (mountedRef.current) {
        setRefreshError(
          "Your return request was submitted successfully, but the order list could not be refreshed. Please refresh your orders manually."
        );
      }
    } finally {
      submittingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  // ========================================
  // PREVENT SERVER PORTAL RENDERING
  // ========================================

  if (!mounted) return null;

  // ========================================
  // MODAL RENDER
  // ========================================

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={loading}
        tabIndex={-1}
        className="flex max-h-[94dvh] w-full min-w-0 max-w-[520px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none [overflow-wrap:anywhere] sm:max-h-[90dvh] sm:rounded-xl"
      >

        {/* MOBILE HANDLE */}

        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center bg-[#FAF8F5] pt-2 sm:hidden"
        >
          <div className="h-1 w-9 rounded-full bg-[#D8D0C8]" />
        </div>

        {/* ==================================
            MODAL HEADER
        ================================== */}

        <header className="relative shrink-0 border-b border-[#E4D9CA] bg-[#FAF8F5] px-3 py-3 sm:px-4">

          <div className="flex min-w-0 items-start gap-3 pr-9">

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                completedOrder
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-[#800020]/10 text-[#800020]"
              }`}
            >
              {completedOrder ? (
                <CheckCircle2 size={21} />
              ) : (
                <RotateCcw size={21} />
              )}
            </div>

            <div className="min-w-0">

              <h2
                id={titleId}
                className="font-serif text-xl font-semibold leading-tight text-[#800020] sm:text-2xl"
              >
                {completedOrder
                  ? "Return Request Submitted"
                  : "Request Product Return"}
              </h2>

              <p
                id={descriptionId}
                className="mt-1 text-xs leading-relaxed text-gray-600"
              >
                {completedOrder
                  ? "Your return request has been submitted for review."
                  : "Select the product and provide return details."}
              </p>

            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            disabled={loading}
            onClick={handleClose}
            aria-label="Close return modal"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#E4D9CA] bg-white text-gray-500 transition hover:bg-[#F5F1EC] hover:text-[#800020] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:opacity-40"
          >
            <X size={17} />
          </button>

        </header>

        {/* ==================================
            SCROLLABLE MODAL BODY
        ================================== */}

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4">

          {/* Unauthorized Customer */}

          {!isOwner && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <ShieldCheck
                size={18}
                className="shrink-0"
              />

              <p>
                You are not authorized to manage
                this order. Please sign in with
                the correct account.
              </p>
            </div>
          )}

          {isOwner && (
            <>

              {/* ============================
                  ORDER SUMMARY
              ============================= */}

              <div className="rounded-xl border border-[#E4D9CA] bg-[#FAF8F5] p-3">

                <div className="flex min-w-0 items-center gap-2.5 border-b border-[#E4D9CA] pb-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#800020]">
                    <Package size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Order Number
                    </p>

                    <p className="break-all text-sm font-semibold">
                      #{order.orderNumber}
                    </p>
                  </div>

                </div>

                <div className="mt-3 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3">

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Order Date
                    </p>

                    <p className="mt-1 text-xs font-medium sm:text-sm">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Delivered On
                    </p>

                    <p className="mt-1 text-xs font-medium sm:text-sm">
                      {formatDate(
                        order.deliveredAt ??
                          order.shipment?.deliveredAt
                      )}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Order Total
                    </p>

                    <p className="mt-1 break-words text-sm font-bold text-[#800020]">
                      {formatCurrency(
                        order.summary.totalAmount,
                        currency
                      )}
                    </p>
                  </div>

                </div>
              </div>

              {/* ============================
                  SUCCESS STATE
              ============================= */}

              {completedOrder && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
                >

                  <CheckCircle2
                    size={19}
                    className="shrink-0"
                  />

                  <div className="min-w-0">

                    <p className="font-semibold">
                      Return request submitted
                    </p>

                    <p className="mt-1 text-xs leading-relaxed">
                      Your request is awaiting review.
                      You can check its current status
                      from your order details.
                    </p>

                  </div>
                </div>
              )}

              {refreshError && (
                <div
                  role="alert"
                  className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
                >
                  {refreshError}
                </div>
              )}

              {/* No Eligible Products */}

              {!hasEligibleProducts &&
                !completedOrder && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
                  >

                    <AlertCircle
                      size={18}
                      className="shrink-0"
                    />

                    <div>
                      <p className="font-semibold">
                        No eligible products
                      </p>

                      <p className="mt-1 text-xs leading-relaxed">
                        There are currently no products
                        available for return in this
                        order.
                      </p>
                    </div>

                  </div>
                )}

              {/* ============================
                  PRODUCT SELECTION
              ============================= */}

              {!completedOrder && (
                <fieldset
                  disabled={loading}
                  className="min-w-0"
                >

                  <legend className="mb-2 text-sm font-semibold text-[#171717]">
                    Select Product to Return
                  </legend>

                  <div className="space-y-2.5">

                    {order.items.map((item) => {
                      const availableQuantity =
                        getReturnableQuantity(
                          order,
                          item.id
                        );

                      const isEligible =
                        canReturnProduct(
                          order,
                          item.id
                        );

                      const isSelected =
                        selectedItemId === item.id &&
                        isEligible;

                      const requestedQuantity =
                        order.returnRequests
                          .filter(
                            (request) =>
                              request.orderItemId ===
                                item.id &&
                              request.status !==
                                "rejected"
                          )
                          .reduce(
                            (total, request) =>
                              total + request.quantity,
                            0
                          );

                      const variant = [
                        item.variantName,
                        item.selectedColor,
                        item.selectedSize,
                      ]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <label
                          key={item.id}
                          className={`flex min-w-0 items-start gap-2.5 rounded-lg border p-2.5 transition ${
                            isSelected
                              ? "border-[#800020] bg-[#F8F0F2]"
                              : "border-[#E4D9CA] bg-white"
                          } ${
                            isEligible && !loading
                              ? "cursor-pointer hover:border-[#800020]/50"
                              : "cursor-not-allowed opacity-65"
                          }`}
                        >

                          <input
                            type="radio"
                            name={productGroupId}
                            checked={isSelected}
                            disabled={
                              !isEligible || loading
                            }
                            onChange={() =>
                              handleSelectProduct(
                                item
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-[#800020]"
                          />

                          {/* Product Image */}

                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F1EC] sm:h-14 sm:w-14">

                            <Package
                              size={21}
                              className="text-[#800020]/40"
                              aria-hidden="true"
                            />

                            {item.image && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    "none";
                                }}
                                className="absolute inset-0 h-full w-full bg-white object-contain p-1"
                              />
                            )}

                          </div>

                          {/* Product Information */}

                          <div className="min-w-0 flex-1 space-y-1">

                            <p className="break-words text-xs font-semibold text-[#171717] sm:text-sm">
                              {item.name}
                            </p>

                            {item.brand && (
                              <p className="text-[11px] text-gray-500">
                                {item.brand}
                              </p>
                            )}

                            {variant && (
                              <p className="break-words text-[11px] text-gray-500">
                                {variant}
                              </p>
                            )}

                            <p className="text-sm font-semibold text-[#800020]">
                              {formatCurrency(
                                item.price,
                                currency
                              )}
                            </p>

                            <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-gray-500">

                              <span>
                                Ordered: {item.quantity}
                              </span>

                              <span>
                                Requested / returned:{" "}
                                {requestedQuantity}
                              </span>

                            </div>

                            {item.returnDeadline && (
                              <div className="flex items-center gap-1 text-[11px] text-gray-500">

                                <CalendarDays
                                  size={12}
                                  className="shrink-0"
                                />

                                Return by{" "}
                                {formatDate(
                                  item.returnDeadline
                                )}

                              </div>
                            )}

                            {isEligible ? (
                              <span className="inline-flex max-w-full rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 sm:text-xs">
                                {availableQuantity}{" "}
                                available for return
                              </span>
                            ) : (
                              <p className="text-[11px] text-red-600">
                                {getReturnEligibilityMessage(
                                  order,
                                  item
                                )}
                              </p>
                            )}

                          </div>
                        </label>
                      );
                    })}

                  </div>
                </fieldset>
              )}

              {/* ============================
                  RETURN REQUEST FORM
              ============================= */}

              {selectedItem && !completedOrder && (
                <>

                  {/* RETURN QUANTITY */}

                  <div className={sectionStyle}>

                    <label
                      htmlFor={quantityId}
                      className="block text-sm font-semibold"
                    >
                      Return Quantity
                    </label>

                    <p className="mt-1 text-xs text-gray-500">
                      Maximum returnable quantity:{" "}
                      {maxReturnableQuantity}
                    </p>

                    <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-3">

                      <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#E4D9CA]">

                        <button
                          type="button"
                          disabled={
                            loading || quantity <= 1
                          }
                          aria-label="Decrease return quantity"
                          onClick={() =>
                            handleQuantityChange(
                              quantity - 1
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center text-[#800020] hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Minus size={16} />
                        </button>

                        <input
                          id={quantityId}
                          type="number"
                          min={1}
                          max={maxReturnableQuantity}
                          step={1}
                          value={quantity}
                          disabled={loading}
                          onChange={(event) =>
                            handleQuantityChange(
                              Number(event.target.value)
                            )
                          }
                          className="h-10 w-12 border-x border-[#E4D9CA] bg-white text-center text-base font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none sm:text-sm"
                        />

                        <button
                          type="button"
                          disabled={
                            loading ||
                            quantity >=
                              maxReturnableQuantity
                          }
                          aria-label="Increase return quantity"
                          onClick={() =>
                            handleQuantityChange(
                              quantity + 1
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center text-[#800020] hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Plus size={16} />
                        </button>

                      </div>

                      <div className="min-w-0">

                        <p className="text-[11px] text-gray-500">
                          Selected Item Value
                        </p>

                        <p className="mt-1 break-words text-base font-bold text-[#800020]">
                          {formatCurrency(
                            returnItemValue,
                            currency
                          )}
                        </p>

                      </div>
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                      This is the selected product
                      value, not a confirmed refund
                      amount. Any applicable refund
                      will be determined after review.
                    </p>

                  </div>

                  {/* RETURN REASON */}

                  <div>

                    <label
                      htmlFor={reasonId}
                      className="mb-1.5 block text-sm font-medium"
                    >
                      Return Reason{" "}
                      <span className="text-red-600">
                        *
                      </span>
                    </label>

                    <select
                      id={reasonId}
                      value={reason}
                      required
                      disabled={loading}
                      onChange={(event) =>
                        handleReasonChange(
                          event.target.value
                        )
                      }
                      className={inputClassName}
                    >

                      <option value="">
                        Select a return reason
                      </option>

                      {returnReasons.map((item) => (
                        <option
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </option>
                      ))}

                    </select>

                  </div>

                  {/* CUSTOM REASON */}

                  {reason === "other" && (
                    <div>

                      <label
                        htmlFor={customReasonId}
                        className="mb-1.5 block text-sm font-medium"
                      >
                        Specify Your Reason{" "}
                        <span className="text-red-600">
                          *
                        </span>
                      </label>

                      <textarea
                        id={customReasonId}
                        rows={3}
                        value={customReason}
                        disabled={loading}
                        minLength={
                          MIN_CUSTOM_REASON_LENGTH
                        }
                        maxLength={
                          MAX_CUSTOM_REASON_LENGTH
                        }
                        placeholder="Enter your return reason..."
                        onChange={(event) => {
                          setCustomReason(
                            event.target.value
                          );

                          setConfirmed(false);
                          setError(null);
                        }}
                        className={`${inputClassName} resize-y`}
                      />

                      <div className="mt-1 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500">

                        <span>
                          Minimum{" "}
                          {MIN_CUSTOM_REASON_LENGTH}{" "}
                          characters
                        </span>

                        <span>
                          {customReason.length}/
                          {MAX_CUSTOM_REASON_LENGTH}
                        </span>

                      </div>
                    </div>
                  )}

                  {/* ADDITIONAL DESCRIPTION */}

                  <div>

                    <label
                      htmlFor={additionalDescriptionId}
                      className="mb-1.5 block text-sm font-medium"
                    >
                      Additional Details{" "}

                      <span className="text-xs font-normal text-gray-400">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      id={additionalDescriptionId}
                      rows={3}
                      value={description}
                      disabled={loading}
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      placeholder="Describe the issue with your product..."
                      onChange={(event) => {
                        setDescription(
                          event.target.value
                        );

                        setConfirmed(false);
                        setError(null);
                      }}
                      className={`${inputClassName} resize-y`}
                    />

                    <p className="mt-1 text-right text-[11px] text-gray-500">
                      {description.length}/
                      {MAX_DESCRIPTION_LENGTH}
                    </p>

                  </div>

                  {/* RETURN RULES */}

                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">

                    <AlertTriangle
                      size={17}
                      className="shrink-0 text-amber-700"
                    />

                    <div className="min-w-0 text-xs leading-relaxed text-amber-900">

                      <p className="font-semibold">
                        Important Return Information
                      </p>

                      <ul className="mt-2 list-disc space-y-1 pl-4">

                        <li>
                          Only the selected product
                          and quantity are included.
                        </li>

                        <li>
                          Return requests are subject
                          to review and approval.
                        </li>

                        <li>
                          Keep the product, packaging
                          and accessories available
                          for verification.
                        </li>

                        <li>
                          Submitting a request does
                          not immediately initiate
                          a refund.
                        </li>

                      </ul>

                    </div>
                  </div>

                  {/* CONFIRMATION */}

                  <label
                    htmlFor={confirmationId}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition ${
                      confirmed
                        ? "border-[#800020]/50 bg-[#F8F0F2]"
                        : "border-[#E4D9CA] bg-white hover:border-[#800020]/40"
                    }`}
                  >

                    <input
                      id={confirmationId}
                      type="checkbox"
                      checked={confirmed}
                      disabled={loading}
                      onChange={(event) => {
                        setConfirmed(
                          event.target.checked
                        );
                        setError(null);
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#800020]"
                    />

                    <span className="text-xs leading-relaxed text-gray-700 sm:text-sm">
                      I confirm that the information
                      provided is correct and I want
                      to submit a return request for
                      the selected product and
                      quantity.
                    </span>

                  </label>

                </>
              )}

              {/* ============================
                  RETURN HISTORY
              ============================= */}

              {returnHistory.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-[#E4D9CA] bg-white">

                  <button
                    type="button"
                    aria-expanded={showReturnHistory}
                    onClick={() =>
                      setShowReturnHistory(
                        (previous) => !previous
                      )
                    }
                    className="flex min-h-11 w-full items-center justify-between gap-2 bg-[#FAF8F5] p-3 text-left"
                  >

                    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[#800020]">

                      <RotateCcw
                        size={16}
                        className="shrink-0"
                      />

                      Return History

                      <span className="rounded-full bg-[#800020]/10 px-2 py-0.5 text-xs">
                        {returnHistory.length}
                      </span>

                    </div>

                    <ChevronDown
                      size={17}
                      className={`shrink-0 text-[#800020] transition-transform motion-reduce:transition-none ${
                        showReturnHistory
                          ? "rotate-180"
                          : ""
                      }`}
                    />

                  </button>

                  {showReturnHistory && (
                    <div className="divide-y divide-[#E4D9CA]">

                      {returnHistory.map((request) => {
                        const product = order.items.find(
                          (item) =>
                            item.id ===
                            request.orderItemId
                        );

                        const statusConfig =
                          returnStatusConfig[
                            request.status
                          ];

                        return (
                          <div
                            key={request.id}
                            className="min-w-0 space-y-2.5 p-3"
                          >

                            <div className="flex flex-wrap items-start justify-between gap-2">

                              <p className="min-w-0 break-words text-sm font-semibold">
                                {product?.name ||
                                  "Order Product"}
                              </p>

                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                  statusConfig?.className ??
                                  "border-gray-200 bg-gray-50 text-gray-600"
                                }`}
                              >
                                {statusConfig?.label ??
                                  request.status}
                              </span>

                            </div>

                            <div className="grid min-w-0 grid-cols-2 gap-3 text-xs text-gray-500">

                              <div>
                                <p>Quantity</p>

                                <p className="mt-1 font-medium text-gray-800">
                                  {request.quantity}
                                </p>
                              </div>

                              <div>
                                <p>Requested On</p>

                                <p className="mt-1 font-medium text-gray-800">
                                  {formatDate(
                                    request.requestedAt
                                  )}
                                </p>
                              </div>

                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Reason
                              </p>

                              <p className="mt-1 break-words text-sm">
                                {request.reason}
                              </p>
                            </div>

                            {request.description && (
                              <p className="break-words text-xs leading-relaxed text-gray-600">
                                {request.description}
                              </p>
                            )}

                            {request.rejectionReason && (
                              <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">

                                <p className="font-semibold">
                                  Rejection Reason
                                </p>

                                <p className="mt-1 break-words">
                                  {request.rejectionReason}
                                </p>

                              </div>
                            )}

                          </div>
                        );
                      })}

                    </div>
                  )}

                </div>
              )}

              {/* ============================
                  ERROR FEEDBACK
              ============================= */}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >

                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  <p className="min-w-0 flex-1 break-words">
                    {error}
                  </p>

                  <button
                    type="button"
                    aria-label="Dismiss error"
                    onClick={() => setError(null)}
                    className="shrink-0"
                  >
                    <X size={16} />
                  </button>

                </div>
              )}

            </>
          )}

        </div>

        {/* ==================================
            FIXED MODAL FOOTER
        ================================== */}

        <footer className="shrink-0 border-t border-[#E4D9CA] bg-white px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-4">

          {completedOrder ||
          !isOwner ||
          !hasEligibleProducts ? (

            <button
              type="button"
              disabled={loading}
              onClick={handleClose}
              className={primaryButton}
            >

              {loading ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin motion-reduce:animate-none"
                  />

                  Updating Orders...
                </>
              ) : (
                "Close"
              )}

            </button>

          ) : (

            <div className="grid min-w-0 grid-cols-1 gap-2 min-[440px]:grid-cols-[1fr_1.5fr]">

              <button
                type="button"
                disabled={loading}
                onClick={handleClose}
                className={secondaryButton}
              >
                Close
              </button>

              <button
                type="button"
                disabled={!canSubmit}
                onClick={() => {
                  void handleSubmitReturn();
                }}
                className={primaryButton}
              >

                {loading ? (
                  <>
                    <Loader2
                      size={16}
                      className="shrink-0 animate-spin motion-reduce:animate-none"
                    />

                    Submitting...
                  </>
                ) : (
                  <>
                    <RotateCcw
                      size={16}
                      className="shrink-0"
                    />

                    Submit Return Request
                  </>
                )}

              </button>

            </div>

          )}

        </footer>

      </div>
    </div>,
    document.body
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { ReturnOrderModal };