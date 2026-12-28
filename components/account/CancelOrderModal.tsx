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
  CheckCircle2,
  Loader2,
  Package,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  canCancelOrder,
  cancelCustomerOrder,
} from "@/services/order.service";

import type { Order } from "@/types/order";

// ==========================================
// TYPES
// ==========================================

export interface CancelOrderModalProps {
  order: Order;
  onClose: () => void;
  onSuccess: (order: Order) => void | Promise<void>;
}

// ==========================================
// CANCELLATION REASONS
// ==========================================

const cancellationReasons = [
  {
    value: "ordered_by_mistake",
    label: "Ordered by mistake",
  },
  {
    value: "changed_my_mind",
    label: "Changed my mind",
  },
  {
    value: "found_better_price",
    label: "Found a better price elsewhere",
  },
  {
    value: "delivery_too_late",
    label: "Delivery is taking too long",
  },
  {
    value: "incorrect_address",
    label: "Incorrect delivery address",
  },
  {
    value: "wrong_product",
    label: "Selected the wrong product",
  },
  {
    value: "payment_issue",
    label: "Payment-related issue",
  },
  {
    value: "other",
    label: "Other reason",
  },
] as const;

const MAX_REASON_LENGTH = 500;
const MIN_REASON_LENGTH = 5;

// ==========================================
// COMMON STYLES
// ==========================================

const inputClass =
  "w-full min-w-0 rounded-lg border border-[#E4D9CA] bg-white px-3 py-2.5 text-base outline-none transition focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/10 disabled:bg-gray-50 sm:text-sm";

const primaryButton =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:cursor-not-allowed disabled:opacity-45";

const secondaryButton =
  "flex min-h-11 w-full items-center justify-center rounded-lg border border-[#E4D9CA] bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-[#F5F1EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] disabled:cursor-not-allowed disabled:opacity-50";

// ==========================================
// CURRENCY FORMATTER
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
// DATE FORMATTER
// ==========================================

function formatDate(value: string): string {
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

function getErrorMessage(error: unknown): string {
  if (
    error instanceof Error &&
    error.message.trim()
  ) {
    return error.message;
  }

  return "Unable to cancel your order. Please try again.";
}

// ==========================================
// ELIGIBILITY MESSAGE
// ==========================================

function getEligibilityMessage(
  order: Order
): string {
  if (order.status === "cancelled") {
    return "This order has already been cancelled.";
  }

  if (order.paymentMethod !== "cod") {
    return "Online-paid orders cannot be cancelled through this option. Please contact customer support.";
  }

  if (order.paymentStatus !== "pending") {
    return "This order cannot be cancelled because its payment is no longer pending.";
  }

  return "This order is no longer eligible for cancellation.";
}

// ==========================================
// CANCEL ORDER MODAL
// ==========================================

export default function CancelOrderModal({
  order,
  onClose,
  onSuccess,
}: CancelOrderModalProps) {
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
  const confirmationId = useId();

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

  const [reason, setReason] = useState("");

  const [customReason, setCustomReason] =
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
  // MODAL FOCUS AND SCROLL MANAGEMENT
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
          element.getClientRects().length > 0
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

      const activeElement = document.activeElement;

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

  const isEligible =
    isOwner && canCancelOrder(order);

  // ========================================
  // ORDER INFORMATION
  // ========================================

  const totalItems = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const currency = order.currency || "INR";

  // ========================================
  // REASON VALIDATION
  // ========================================

  const selectedReason =
    cancellationReasons.find(
      (item) => item.value === reason
    );

  const finalReason =
    reason === "other"
      ? customReason.trim()
      : selectedReason?.label || "";

  const isValidReason =
    finalReason.length >= MIN_REASON_LENGTH &&
    finalReason.length <= MAX_REASON_LENGTH;

  const canSubmit =
    isEligible &&
    isValidReason &&
    confirmed &&
    !loading &&
    !completedOrder;

  // ========================================
  // CLOSE HANDLER
  // ========================================

  function handleClose() {
    if (submittingRef.current) return;

    onClose();
  }

  // ========================================
  // CHANGE REASON
  // ========================================

  function handleReasonChange(value: string) {
    setReason(value);
    setError(null);
    setConfirmed(false);

    if (value !== "other") {
      setCustomReason("");
    }
  }

  // ========================================
  // CANCEL ORDER HANDLER
  // ========================================

  async function handleCancelOrder() {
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

    // Eligibility validation

    if (!canCancelOrder(order)) {
      setError(getEligibilityMessage(order));
      return;
    }

    // Reason validation

    if (!isValidReason) {
      setError(
        "Please provide a valid cancellation reason."
      );
      return;
    }

    // Confirmation validation

    if (!confirmed) {
      setError(
        "Please confirm that you want to cancel this order."
      );
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    let updatedOrder: Order;

    // ======================================
    // ACTUAL CANCELLATION SERVICE
    // ======================================

    try {
      updatedOrder = await cancelCustomerOrder(
        currentUserId,
        {
          orderId: order.id,
          userId: currentUserId,
          reason: finalReason,
        }
      );

      if (
        updatedOrder.id !== order.id ||
        updatedOrder.userId !== currentUserId ||
        updatedOrder.status !== "cancelled"
      ) {
        throw new Error(
          "The cancellation could not be confirmed. Please refresh your orders before trying again."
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
    // CANCELLATION COMPLETED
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
    // REFRESH PARENT
    // ======================================

    try {
      if (mountedRef.current) {
        await onSuccess(updatedOrder);
      }
    } catch {
      if (mountedRef.current) {
        setRefreshError(
          "Your order was cancelled successfully, but the order list could not be refreshed. Please refresh your orders manually."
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
        className="flex max-h-[94dvh] w-full min-w-0 max-w-[460px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none [overflow-wrap:anywhere] sm:max-h-[90dvh] sm:rounded-xl"
      >

        {/* ==================================
            MOBILE HANDLE
        ================================== */}

        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center bg-[#FAF8F5] pt-2 sm:hidden"
        >
          <div className="h-1 w-9 rounded-full bg-[#D8D0C8]" />
        </div>

        {/* ==================================
            COMPACT MODAL HEADER
        ================================== */}

        <header className="relative shrink-0 border-b border-[#E4D9CA] bg-[#FAF8F5] px-3 py-3 sm:px-4">

          <div className="flex min-w-0 items-start gap-3 pr-9">

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                completedOrder
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-100 text-[#800020]"
              }`}
            >

              {completedOrder ? (
                <CheckCircle2 size={21} />
              ) : (
                <AlertTriangle
                  size={21}
                  strokeWidth={1.8}
                />
              )}

            </div>

            <div className="min-w-0">

              <h2
                id={titleId}
                className="font-serif text-xl font-semibold leading-tight text-[#800020] sm:text-2xl"
              >
                {completedOrder
                  ? "Order Cancelled"
                  : "Cancel Order"}
              </h2>

              <p
                id={descriptionId}
                className="mt-1 text-xs leading-relaxed text-gray-600"
              >
                {completedOrder
                  ? "Your cancellation has been completed successfully."
                  : "Review your order and select a reason for cancellation."}
              </p>

            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close cancellation modal"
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
                this order. Please sign in with the
                correct account.
              </p>
            </div>
          )}

          {isOwner && (
            <>

              {/* ============================
                  COMPACT ORDER SUMMARY
              ============================= */}

              <div className="rounded-xl border border-[#E4D9CA] bg-[#FAF8F5] p-3">

                <div className="flex min-w-0 items-center gap-2.5 border-b border-[#E4D9CA] pb-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#800020]">
                    <Package size={19} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-[11px] text-gray-500">
                      Order Number
                    </p>

                    <p className="break-all text-sm font-semibold text-[#171717]">
                      #{order.orderNumber}
                    </p>

                  </div>
                </div>

                <div className="mt-3 grid min-w-0 grid-cols-2 gap-3">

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
                      Total Items
                    </p>

                    <p className="mt-1 text-xs font-medium sm:text-sm">
                      {totalItems.toLocaleString(
                        "en-IN"
                      )}{" "}
                      {totalItems === 1
                        ? "item"
                        : "items"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Payment Method
                    </p>

                    <p className="mt-1 text-xs font-medium sm:text-sm">
                      {order.paymentMethod === "cod"
                        ? "Cash on Delivery"
                        : "Online Payment"}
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
                  SUCCESS MESSAGE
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
                      Cancellation successful
                    </p>

                    <p className="mt-1 text-xs leading-relaxed">
                      Your order has been cancelled
                      and will no longer be processed
                      for delivery.
                    </p>
                  </div>

                </div>
              )}

              {/* Refresh Error */}

              {refreshError && (
                <div
                  role="alert"
                  className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
                >
                  {refreshError}
                </div>
              )}

              {/* Not Eligible */}

              {!isEligible && !completedOrder && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
                >
                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  <p>
                    {getEligibilityMessage(order)}
                  </p>
                </div>
              )}

              {/* ============================
                  CANCELLATION FORM
              ============================= */}

              {isEligible && !completedOrder && (
                <>

                  {/* Reason Select */}

                  <div>

                    <label
                      htmlFor={reasonId}
                      className="mb-1.5 block text-sm font-medium text-[#171717]"
                    >
                      Cancellation Reason{" "}
                      <span className="text-red-600">
                        *
                      </span>
                    </label>

                    <select
                      id={reasonId}
                      value={reason}
                      disabled={loading}
                      required
                      onChange={(event) =>
                        handleReasonChange(
                          event.target.value
                        )
                      }
                      className={inputClass}
                    >

                      <option value="">
                        Select a reason
                      </option>

                      {cancellationReasons.map(
                        (item) => (
                          <option
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  {/* Custom Reason */}

                  {reason === "other" && (
                    <div>

                      <label
                        htmlFor={customReasonId}
                        className="mb-1.5 block text-sm font-medium"
                      >
                        Specify your reason{" "}
                        <span className="text-red-600">
                          *
                        </span>
                      </label>

                      <textarea
                        id={customReasonId}
                        value={customReason}
                        disabled={loading}
                        rows={3}
                        minLength={MIN_REASON_LENGTH}
                        maxLength={MAX_REASON_LENGTH}
                        placeholder="Tell us why you want to cancel..."
                        onChange={(event) => {
                          setCustomReason(
                            event.target.value
                          );

                          setError(null);
                          setConfirmed(false);
                        }}
                        className={`${inputClass} resize-y`}
                      />

                      <div className="mt-1 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500">

                        <span>
                          Minimum {MIN_REASON_LENGTH}{" "}
                          characters
                        </span>

                        <span>
                          {customReason.length}/
                          {MAX_REASON_LENGTH}
                        </span>

                      </div>

                    </div>
                  )}

                  {/* Cancellation Warning */}

                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">

                    <AlertTriangle
                      size={17}
                      className="shrink-0 text-amber-700"
                    />

                    <div className="min-w-0 text-xs leading-relaxed text-amber-900">

                      <p className="font-semibold">
                        Before you cancel
                      </p>

                      <p className="mt-1">
                        This action cannot be undone.
                        Your entire order will be
                        cancelled and delivery will
                        be stopped.
                      </p>

                      <p className="mt-1.5">
                        Since this is an unpaid Cash
                        on Delivery order, no payment
                        refund is required.
                      </p>

                    </div>
                  </div>

                  {/* Confirmation Checkbox */}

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
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#800020]"
                    />

                    <span className="text-xs leading-relaxed text-gray-700 sm:text-sm">
                      I understand that this action
                      is irreversible and confirm
                      that I want to cancel my
                      entire order.
                    </span>

                  </label>

                </>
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
                    size={17}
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

          {completedOrder || !isEligible ? (

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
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

            <div className="grid min-w-0 grid-cols-1 gap-2 min-[400px]:grid-cols-2">

              {/* Keep Order */}

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className={secondaryButton}
              >
                Keep My Order
              </button>

              {/* Confirm Cancellation */}

              <button
                type="button"
                disabled={!canSubmit}
                onClick={() => {
                  void handleCancelOrder();
                }}
                className={primaryButton}
              >

                {loading ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin motion-reduce:animate-none"
                    />

                    Cancelling...
                  </>
                ) : (
                  "Confirm Cancellation"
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

export { CancelOrderModal };