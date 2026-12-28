"use client";

import {
  useEffect,
  useId,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck,
  LockKeyhole,
  Wallet,
  BadgePercent,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ReceiptText,
  CreditCard,
  MapPin,
  RefreshCw,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useAppSelector,
} from "@/store/hooks";

import {
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  selectAppliedCoupon,
} from "@/store/slices/checkoutSlice";

import {
  formatCartPrice,
  getCartItemDetails,
} from "@/components/cart/CartItem";

import {
  getCartListStatistics,
} from "@/components/cart/CartList";

import CouponInput, {
  type AppliedCartCoupon,
  type CouponInputProps,
} from "@/components/cart/CouponInput";

import FreeDeliveryProgressCard from "@/components/cart/FreeDeliveryProgress";

import {
  coupons,
} from "@/data/coupons";

import {
  revalidateCartCoupon,
} from "@/services/coupon.service";

import {
  calculateDelivery,
} from "@/services/delivery.service";

import {
  subscribeSettings,
} from "@/services/settings.service";

import type {
  CartItem as CartItemType,
} from "@/types/cart";

import type {
  DeliveryMethod,
  DeliveryCalculationInput,
  DeliveryCalculationResult,
} from "@/types/delivery";

// ==========================================
// RUBY WATCH
// CART SUMMARY
// ==========================================

// ==========================================
// CART SUMMARY VARIANT
// ==========================================

export type CartSummaryVariant =
  | "default"
  | "compact";

// ==========================================
// CART SUMMARY VALUES
// ==========================================

export interface CartSummaryValues {
  totalProducts: number;

  totalQuantity: number;

  originalTotal: number;

  subtotal: number;

  productDiscount: number;

  couponDiscount: number;

  totalDiscount: number;

  deliveryCharge: number;

  // Optional for existing component compatibility.
  // calculateCartSummary always returns this value.

  codCharge?: number;

  taxAmount: number;

  totalAmount: number;

  totalSavings: number;
}

// ==========================================
// CALCULATION OPTIONS
// ==========================================

export interface CalculateCartSummaryOptions {
  deliveryCharge?: number;

  codCharge?: number;

  taxAmount?: number;

  appliedCoupon?: AppliedCartCoupon | null;
}

// ==========================================
// CART SUMMARY PROPS
// ==========================================

export interface CartSummaryProps {
  variant?: CartSummaryVariant;

  title?: string;

  description?: string;

  // Legacy compatibility.

  deliveryCharge?: number;

  freeDeliveryThreshold?: number;

  taxAmount?: number;

  // Dynamic delivery configuration.

  deliveryMethod?: DeliveryMethod;

  pincode?: string;

  paymentMethod?:
    DeliveryCalculationInput["paymentMethod"];

  // Parent-controlled delivery state.

  deliveryResult?: DeliveryCalculationResult | null;

  deliveryLoading?: boolean;

  deliveryError?: string | null;

  onDeliveryMethodChange?: (
    method: DeliveryMethod,
  ) => void;

  onPincodeChange?: (
    pincode: string,
  ) => void;

  onRetryDelivery?: () =>
    void | Promise<unknown>;

  // Coupon configuration.

  appliedCoupon?: AppliedCartCoupon | null;

  couponProps?: Omit<
    CouponInputProps,
    "subtotal" | "appliedCoupon" | "variant"
  >;

  // Display configuration.

  showHeader?: boolean;

  showCoupon?: boolean;

  showSavings?: boolean;

  showTax?: boolean;

  showDelivery?: boolean;

  showFreeDeliveryProgress?: boolean;

  showDeliveryOptions?: boolean;

  showPincodeInput?: boolean;

  showSecurity?: boolean;

  showPaymentMethods?: boolean;

  showContinueShopping?: boolean;

  showStockWarning?: boolean;

  showCheckoutButton?: boolean;

  // Navigation.

  checkoutHref?: string;

  shoppingHref?: string;

  checkoutButtonText?: string;

  // Component state.

  sticky?: boolean;

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  // Callbacks.

  onCheckout?: (
    summary: CartSummaryValues,
  ) => void | Promise<void>;

  onNavigate?: () => void;

  className?: string;
}

// ==========================================
// FREE DELIVERY PROGRESS TYPE
// ==========================================

export interface FreeDeliveryProgress {
  threshold: number;

  remainingAmount: number;

  percentage: number;

  isEligible: boolean;
}

// ==========================================
// DELIVERY QUOTE STATE
// ==========================================

interface DeliveryQuoteState {
  requestKey: string;

  result: DeliveryCalculationResult | null;

  error: string | null;
}

// ==========================================
// NUMBER HELPERS
// ==========================================

function safeAmount(
  amount: number | undefined | null,
): number {
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount)
  ) {
    return 0;
  }

  return Math.max(0, amount);
}

function roundCurrency(
  amount: number,
): number {
  return (
    Math.round(
      (safeAmount(amount) + Number.EPSILON) *
        100,
    ) / 100
  );
}

function isValidAmount(
  amount: unknown,
): amount is number {
  return (
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount >= 0
  );
}

function normalizeCouponCode(
  code?: string,
): string {
  return code?.trim().toUpperCase() ?? "";
}

// ==========================================
// VALIDATED COUPON DISCOUNT
// ==========================================

export function calculateCartCouponDiscount(
  subtotal: number,

  coupon?: AppliedCartCoupon | null,
): number {
  if (!coupon) {
    return 0;
  }

  const validSubtotal =
    roundCurrency(subtotal);

  const minimumOrder = safeAmount(
    coupon.minimumOrderAmount,
  );

  if (
    validSubtotal <= 0 ||
    validSubtotal < minimumOrder
  ) {
    return 0;
  }

  if (
    !isValidAmount(
      coupon.discountAmount,
    )
  ) {
    return 0;
  }

  let discount =
    coupon.discountAmount;

  if (
    isValidAmount(
      coupon.maximumDiscount,
    )
  ) {
    discount = Math.min(
      discount,
      coupon.maximumDiscount,
    );
  }

  if (
    coupon.discountType === "fixed"
  ) {
    discount = Math.min(
      discount,
      safeAmount(coupon.discountValue),
    );
  }

  return roundCurrency(
    Math.min(discount, validSubtotal),
  );
}

// ==========================================
// CART BASE TOTALS
// ==========================================

function calculateBaseCartTotals(
  items: CartItemType[],
) {
  let totalQuantity = 0;

  let originalTotal = 0;

  let subtotal = 0;

  for (const item of items) {
    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      continue;
    }

    const details =
      getCartItemDetails(item);

    const quantity =
      item.quantity;

    const price =
      safeAmount(details.price);

    const originalPrice = Math.max(
      price,
      safeAmount(details.originalPrice),
    );

    totalQuantity += quantity;

    subtotal += roundCurrency(
      price * quantity,
    );

    originalTotal += roundCurrency(
      originalPrice * quantity,
    );
  }

  return {
    totalProducts: items.length,

    totalQuantity,

    subtotal:
      roundCurrency(subtotal),

    originalTotal:
      roundCurrency(originalTotal),
  };
}

// ==========================================
// REVALIDATE COUPON
// ==========================================

export function getValidatedCartCoupon(
  items: CartItemType[],

  coupon?: AppliedCartCoupon | null,
): AppliedCartCoupon | null {
  if (!coupon || !items.length) {
    return null;
  }

  const code =
    normalizeCouponCode(coupon.code);

  if (!code) {
    return null;
  }

  const statistics =
    getCartListStatistics(items);

  if (
    statistics.hasUnavailableProducts
  ) {
    return null;
  }

  const { subtotal } =
    calculateBaseCartTotals(items);

  const result =
    revalidateCartCoupon(
      coupons,
      {
        code,
        items,
        subtotal,
      },
    );

  if (!result.success) {
    return null;
  }

  return {
    code:
      result.appliedCoupon.code,

    discountType:
      result.appliedCoupon.discountType,

    discountValue:
      result.appliedCoupon.discountValue,

    discountAmount:
      result.discountAmount,

    minimumOrderAmount:
      result.appliedCoupon.minimumOrderAmount,

    maximumDiscount:
      result.appliedCoupon.maximumDiscount,
  };
}

// ==========================================
// CART SUMMARY CALCULATION
// ==========================================

export function calculateCartSummary(
  items: CartItemType[],

  options: CalculateCartSummaryOptions = {},
): CartSummaryValues {
  const {
    totalProducts,
    totalQuantity,
    subtotal,
    originalTotal,
  } = calculateBaseCartTotals(items);

  const productDiscount =
    roundCurrency(
      originalTotal - subtotal,
    );

  const validatedCoupon =
    getValidatedCartCoupon(
      items,
      options.appliedCoupon,
    );

  const couponDiscount =
    calculateCartCouponDiscount(
      subtotal,
      validatedCoupon,
    );

  const hasItems =
    totalQuantity > 0;

  const deliveryCharge =
    hasItems
      ? roundCurrency(
          safeAmount(
            options.deliveryCharge,
          ),
        )
      : 0;

  const codCharge =
    hasItems
      ? roundCurrency(
          safeAmount(
            options.codCharge,
          ),
        )
      : 0;

  const taxAmount =
    hasItems
      ? roundCurrency(
          safeAmount(
            options.taxAmount,
          ),
        )
      : 0;

  const totalDiscount =
    roundCurrency(
      productDiscount +
        couponDiscount,
    );

  // ========================================
  // FINAL PAYABLE AMOUNT
  // ========================================

  const totalAmount =
    roundCurrency(
      subtotal -
        couponDiscount +
        deliveryCharge +
        codCharge +
        taxAmount,
    );

  return {
    totalProducts,

    totalQuantity,

    originalTotal,

    subtotal,

    productDiscount,

    couponDiscount,

    totalDiscount,

    deliveryCharge,

    codCharge,

    taxAmount,

    totalAmount,

    totalSavings: totalDiscount,
  };
}

// ==========================================
// FREE DELIVERY HELPER
// ==========================================

// Retained for existing imports.

export function getFreeDeliveryProgress(
  subtotal: number,

  threshold: number,
): FreeDeliveryProgress {
  const validSubtotal =
    safeAmount(subtotal);

  const validThreshold =
    safeAmount(threshold);

  const remainingAmount =
    roundCurrency(
      Math.max(
        0,
        validThreshold - validSubtotal,
      ),
    );

  const percentage =
    validThreshold > 0
      ? Math.min(
          100,
          (
            validSubtotal /
            validThreshold
          ) * 100,
        )
      : 100;

  return {
    threshold:
      validThreshold,

    remainingAmount,

    percentage,

    isEligible:
      validSubtotal >= validThreshold,
  };
}

// ==========================================
// STANDALONE DELIVERY QUOTE HOOK
// ==========================================

// Retained for backward compatibility.
//
// When a parent provides a Redux delivery
// result, CartSummary disables this hook.

export function useCartDeliveryQuote(
  input: DeliveryCalculationInput,

  enabled = true,
) {
  const {
    subtotal,
    couponDiscount = 0,
    taxAmount = 0,
    totalQuantity,
    pincode,
    method,
    paymentMethod,
  } = input;

  const [
    settingsVersion,
    setSettingsVersion,
  ] = useState(0);

  const [
    requestVersion,
    setRequestVersion,
  ] = useState(0);

  const [
    quoteState,
    setQuoteState,
  ] = useState<DeliveryQuoteState | null>(
    null,
  );

  // ========================================
  // REQUEST IDENTIFIER
  // ========================================

  const requestKey = JSON.stringify([
    subtotal,
    couponDiscount,
    taxAmount,
    totalQuantity ?? null,
    pincode?.trim() ?? null,
    method ?? null,
    paymentMethod ?? null,
    settingsVersion,
    requestVersion,
  ]);

  // ========================================
  // SETTINGS SUBSCRIPTION
  // ========================================

  useEffect(() => {
    if (!enabled) {
      return;
    }

    return subscribeSettings(() => {
      setSettingsVersion(
        (previous) => previous + 1,
      );
    });
  }, [enabled]);

  // ========================================
  // CALCULATE DELIVERY
  // ========================================

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let isActive = true;

    const request: DeliveryCalculationInput = {
      subtotal,

      couponDiscount,

      taxAmount,

      ...(totalQuantity !== undefined
        ? { totalQuantity }
        : {}),

      ...(pincode !== undefined
        ? { pincode }
        : {}),

      ...(method !== undefined
        ? { method }
        : {}),

      ...(paymentMethod !== undefined
        ? { paymentMethod }
        : {}),
    };

    void calculateDelivery(request)
      .then((result) => {
        if (!isActive) {
          return;
        }

        setQuoteState({
          requestKey,

          result,

          error:
            result.success
              ? null
              : result.error?.message ??
                result.message,
        });
      })
      .catch((error: unknown) => {
        if (!isActive) {
          return;
        }

        setQuoteState({
          requestKey,

          result: null,

          error:
            error instanceof Error
              ? error.message
              : "Unable to calculate delivery.",
        });
      });

    return () => {
      isActive = false;
    };
  }, [
    enabled,
    requestKey,
    subtotal,
    couponDiscount,
    taxAmount,
    totalQuantity,
    pincode,
    method,
    paymentMethod,
  ]);

  // ========================================
  // PREVENT STALE RESPONSES
  // ========================================

  const currentQuote =
    enabled &&
    quoteState?.requestKey === requestKey
      ? quoteState
      : null;

  // ========================================
  // RETRY DELIVERY
  // ========================================

  const refreshDelivery = () => {
    if (!enabled) {
      return;
    }

    setRequestVersion(
      (previous) => previous + 1,
    );
  };

  return {
    deliveryResult:
      currentQuote?.result ?? null,

    deliveryLoading:
      enabled &&
      currentQuote === null,

    deliveryError:
      currentQuote?.error ?? null,

    refreshDelivery,
  };
}

// ==========================================
// DELIVERY QUOTE VALIDATION
// ==========================================

function matchesDeliveryQuote(
  result: DeliveryCalculationResult,

  input: DeliveryCalculationInput,
): boolean {
  if (
    result.subtotal !==
      roundCurrency(input.subtotal) ||
    result.couponDiscount !==
      roundCurrency(
        input.couponDiscount ?? 0,
      ) ||
    result.taxAmount !==
      roundCurrency(
        input.taxAmount ?? 0,
      )
  ) {
    return false;
  }

  if (
    input.method !== undefined &&
    result.method !== null &&
    result.method !== input.method
  ) {
    return false;
  }

  if (
    input.pincode !== undefined &&
    result.pincode !==
      (
        input.pincode.trim() ||
        null
      )
  ) {
    return false;
  }

  if (
    (input.totalQuantity ?? 0) > 0 &&
    result.status === "not-required"
  ) {
    return false;
  }

  return true;
}

// ==========================================
// DELIVERY AMOUNT VALIDATION
// ==========================================

function hasValidDeliveryAmounts(
  result: DeliveryCalculationResult,
): boolean {
  if (
    !result.success ||
    !isValidAmount(result.deliveryCharge) ||
    !isValidAmount(result.totalAmount)
  ) {
    return false;
  }

  const codCharge =
    result.codCharge ?? 0;

  if (!isValidAmount(codCharge)) {
    return false;
  }

  const expectedTotal =
    roundCurrency(
      result.subtotal -
        result.couponDiscount +
        result.deliveryCharge +
        codCharge +
        result.taxAmount,
    );

  return (
    expectedTotal ===
    roundCurrency(result.totalAmount)
  );
}

// ==========================================
// PRICE SUMMARY ROW
// ==========================================

interface SummaryRowProps {
  label: string;

  value: number;

  discount?: boolean;

  free?: boolean;

  pending?: boolean;

  pendingLabel?: string;

  bold?: boolean;

  description?: string;

  className?: string;
}

function SummaryRow({
  label,

  value,

  discount = false,

  free = false,

  pending = false,

  pendingLabel = "At checkout",

  bold = false,

  description,

  className = "",
}: SummaryRowProps) {
  return (
    <div
      className={[
        "flex items-start justify-between gap-3",
        className,
      ].join(" ")}
    >
      <div className="min-w-0">
        <p
          className={[
            "text-sm",

            bold
              ? "font-semibold text-[#0D0D0D]"
              : "text-gray-600",
          ].join(" ")}
        >
          {label}
        </p>

        {description && (
          <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
            {description}
          </p>
        )}
      </div>

      <span
        className={[
          "shrink-0 text-right text-sm tabular-nums",

          pending
            ? "font-medium text-gray-500"
            : discount || free
              ? "font-semibold text-green-700"
              : bold
                ? "font-semibold text-[#0D0D0D]"
                : "font-medium text-[#0D0D0D]",
        ].join(" ")}
      >
        {pending
          ? pendingLabel
          : free
            ? "FREE"
            : `${
                discount && value > 0
                  ? "−"
                  : ""
              }${formatCartPrice(value)}`}
      </span>
    </div>
  );
}

// ==========================================
// CART SUMMARY SKELETON
// ==========================================

export function CartSummarySkeleton({
  compact = false,

  className = "",
}: {
  compact?: boolean;

  className?: string;
}) {
  return (
    <section
      aria-busy="true"

      aria-label="Loading order summary"

      className={[
        "animate-pulse rounded-xl border",
        "border-[#DED9D3] bg-white",
        "motion-reduce:animate-none",

        compact
          ? "p-4"
          : "p-5 sm:p-6",

        className,
      ].join(" ")}
    >
      <div className="mb-6 h-7 w-40 rounded bg-[#F5F1EC]" />

      <div className="space-y-5">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}

            className="flex items-center justify-between gap-4"
          >
            <div className="h-4 w-28 rounded bg-[#F5F1EC]" />

            <div className="h-4 w-16 rounded bg-[#F5F1EC]" />
          </div>
        ))}
      </div>

      <div className="my-5 border-t border-[#DED9D3]" />

      <div className="flex items-center justify-between">
        <div className="h-6 w-28 rounded bg-[#F5F1EC]" />

        <div className="h-8 w-24 rounded bg-[#F5F1EC]" />
      </div>

      <div className="mt-5 h-12 w-full rounded-lg bg-[#F5F1EC]" />

      <div className="mx-auto mt-4 h-4 w-3/4 rounded bg-[#F5F1EC]" />

      <span className="sr-only">
        Loading price details...
      </span>
    </section>
  );
}

// ==========================================
// SUMMARY HEADER
// ==========================================

function SummaryHeader({
  title,

  description,

  compact,
}: {
  title: string;

  description: string;

  compact: boolean;
}) {
  return (
    <div
      className={[
        "relative overflow-hidden",
        "bg-gradient-to-br",
        "from-[#800020] via-[#68001A] to-[#35000D]",

        compact
          ? "p-4"
          : "p-5 sm:p-6",
      ].join(" ")}
    >
      <div
        aria-hidden="true"

        className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"

        className="pointer-events-none absolute -bottom-20 -right-6 h-44 w-44 rounded-full border border-[#D4A64E]/20"
      />

      <div className="relative flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#D4A64E]">
          <ReceiptText
            size={23}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0">
          <h2
            className={[
              "font-semibold text-white",

              compact
                ? "text-lg"
                : "font-serif text-xl sm:text-2xl",
            ].join(" ")}
          >
            {title}
          </h2>

          {!compact && description && (
            <p className="mt-1 text-xs text-white/70">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// PAYMENT INFORMATION
// ==========================================

function PaymentInformation() {
  return (
    <section className="rounded-xl border border-[#DED9D3] bg-white p-4">
      <div className="flex items-center gap-2">
        <Wallet
          size={19}
          aria-hidden="true"
          className="text-[#800020]"
        />

        <h3 className="text-sm font-semibold text-[#0D0D0D]">
          Payment Information
        </h3>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-lg bg-[#F5F1EC]/60 p-3">
        <CreditCard
          size={22}
          aria-hidden="true"
          className="shrink-0 text-[#800020]"
        />

        <p className="text-xs leading-relaxed text-gray-600">
          Available payment methods and final
          delivery charges will be confirmed
          during checkout.
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <CheckCircle2
          size={15}
          aria-hidden="true"
          className="shrink-0 text-green-700"
        />

        <span className="text-[11px] text-gray-500">
          Review your order before confirming
          payment.
        </span>
      </div>
    </section>
  );
}

// ==========================================
// DELIVERY CONFIGURATION
// ==========================================

interface DeliveryConfigurationProps {
  result: DeliveryCalculationResult | null;

  loading: boolean;

  pincode?: string;

  method?: DeliveryMethod;

  showPincodeInput: boolean;

  showDeliveryOptions: boolean;

  disabled: boolean;

  onPincodeChange?: (
    pincode: string,
  ) => void;

  onDeliveryMethodChange?: (
    method: DeliveryMethod,
  ) => void;
}

// ==========================================
// DELIVERY CONFIGURATION COMPONENT
// ==========================================

function DeliveryConfiguration({
  result,

  loading,

  pincode,

  method,

  showPincodeInput,

  showDeliveryOptions,

  disabled,

  onPincodeChange,

  onDeliveryMethodChange,
}: DeliveryConfigurationProps) {
  const radioGroupId = useId();

  const canShowPincode =
    showPincodeInput &&
    Boolean(onPincodeChange);

  const canShowMethods =
    showDeliveryOptions &&
    Boolean(onDeliveryMethodChange);

  const selectedMethod =
    method ??
    result?.method ??
    "standard";

  if (
    !canShowPincode &&
    !canShowMethods &&
    !result?.method
  ) {
    return null;
  }

  return (
    <section className="rounded-xl border border-[#DED9D3] bg-white p-4">

      {/* Delivery heading */}

      <div className="flex items-center gap-2">
        <Truck
          size={19}
          aria-hidden="true"
          className="text-[#800020]"
        />

        <h3 className="text-sm font-semibold text-[#0D0D0D]">
          Delivery Information
        </h3>
      </div>

      {/* Pincode input */}

      {canShowPincode && (
        <label className="mt-4 block">
          <span className="mb-2 block text-xs font-medium text-gray-600">
            Delivery pincode
          </span>

          <div className="relative">
            <MapPin
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#800020]"
            />

            <input
              type="text"

              inputMode="numeric"

              autoComplete="postal-code"

              maxLength={6}

              placeholder="Enter your pincode"

              value={pincode ?? ""}

              disabled={disabled}

              onChange={(event) => {
                const value =
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6);

                onPincodeChange?.(value);
              }}

              className="w-full rounded-lg border border-[#DED9D3] bg-white py-3 pl-10 pr-3 text-sm outline-none transition-colors focus:border-[#800020] focus:ring-1 focus:ring-[#800020] disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>
        </label>
      )}

      {/* Delivery loading */}

      {loading && (
        <div
          role="status"

          className="mt-3 flex items-center gap-2 text-xs text-gray-500"
        >
          <Loader2
            size={14}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />

          Calculating delivery...
        </div>
      )}

      {/* Delivery method selection */}

      {canShowMethods &&
        Boolean(
          result?.availableMethods.length,
        ) && (
          <fieldset
            disabled={disabled || loading}

            className="mt-4 space-y-2"
          >
            <legend className="mb-2 text-xs font-medium text-gray-600">
              Delivery method
            </legend>

            {result?.availableMethods.map(
              (option) => {
                const checked =
                  selectedMethod === option.id;

                return (
                  <label
                    key={option.id}

                    className={[
                      "flex items-center gap-3 rounded-lg border p-3",
                      "transition-colors",

                      checked
                        ? "border-[#800020] bg-[#800020]/5"
                        : "border-[#DED9D3] bg-white",

                      option.isAvailable
                        ? "cursor-pointer"
                        : "cursor-not-allowed opacity-60",
                    ].join(" ")}
                  >
                    <input
                      type="radio"

                      name={radioGroupId}

                      value={option.id}

                      checked={checked}

                      disabled={
                        disabled ||
                        loading ||
                        !option.isAvailable
                      }

                      onChange={() =>
                        onDeliveryMethodChange?.(
                          option.id,
                        )
                      }

                      className="accent-[#800020]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#171717]">
                        {option.name}
                      </p>

                      <p className="mt-1 text-[11px] text-gray-500">
                        {option.isAvailable
                          ? option.estimatedDelivery
                              ?.label ??
                            "Delivery available"
                          : "Unavailable"}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs font-semibold text-[#800020]">
                      {option.deliveryCharge === null
                        ? "—"
                        : option.isFreeDelivery
                          ? "FREE"
                          : formatCartPrice(
                              option.deliveryCharge,
                            )}
                    </span>
                  </label>
                );
              },
            )}
          </fieldset>
        )}

      {/* Selected delivery method */}

      {!loading &&
        result?.success &&
        result.method &&
        result.estimatedDelivery && (
          <div className="mt-3 rounded-lg bg-[#F5F1EC] p-3">
            <p className="text-xs font-semibold text-[#171717]">
              {result.methodName}
            </p>

            <p className="mt-1 text-xs text-gray-600">
              Estimated arrival:{" "}

              {result.estimatedDelivery.label}
            </p>

            {result.location && (
              <p className="mt-1 text-[11px] text-gray-500">
                {result.location.city},{" "}

                {result.location.state}

                {" — "}

                {result.location.pincode}
              </p>
            )}

            {result.pincodeVerified &&
              result.status === "available" && (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-green-700">
                  <CheckCircle2
                    size={14}
                    aria-hidden="true"
                  />

                  Delivery available
                </div>
              )}

            {result.status === "estimated" && (
              <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                Final availability and charges
                will be confirmed using your
                delivery pincode.
              </p>
            )}
          </div>
        )}
    </section>
  );
}

// ==========================================
// DELIVERY ERROR COMPONENT
// ==========================================

function DeliveryErrorCard({
  error,

  disabled = false,

  onRetry,
}: {
  error: string;

  disabled?: boolean;

  onRetry?: () =>
    void | Promise<unknown>;
}) {
  return (
    <div
      role="alert"

      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
    >
      <AlertCircle
        size={19}

        aria-hidden="true"

        className="shrink-0 text-amber-600"
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-amber-800">
          Delivery unavailable
        </p>

        <p className="mt-1 text-xs leading-relaxed text-amber-700">
          {error}
        </p>

        {onRetry && (
          <button
            type="button"

            disabled={disabled}

            onClick={() => {
              void onRetry();
            }}

            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              aria-hidden="true"
            />

            Retry Delivery
          </button>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MAIN CART SUMMARY
// ==========================================

export function CartSummary({
  variant = "default",

  title = "Order Summary",

  description = "Review your order price details",

  taxAmount = 0,

  deliveryMethod,

  pincode,

  paymentMethod,

  deliveryResult: externalDeliveryResult,

  deliveryLoading: externalDeliveryLoading = false,

  deliveryError: externalDeliveryError,

  onDeliveryMethodChange,

  onPincodeChange,

  onRetryDelivery,

  appliedCoupon: externalCoupon,

  couponProps,

  showHeader = true,

  showCoupon = true,

  showSavings = true,

  showTax = true,

  showDelivery = true,

  showFreeDeliveryProgress = true,

  showDeliveryOptions = true,

  showPincodeInput = true,

  showSecurity = true,

  showPaymentMethods = true,

  showContinueShopping = true,

  showStockWarning = true,

  showCheckoutButton = true,

  checkoutHref = "/checkout",

  shoppingHref = "/categories",

  checkoutButtonText = "Proceed to Checkout",

  sticky = true,

  loading = false,

  disabled = false,

  animated = true,

  onCheckout,

  onNavigate,

  className = "",
}: CartSummaryProps) {
  // ========================================
  // REDUX STATE
  // ========================================

  const items =
    useAppSelector(selectCartItems);

  const cartLoading =
    useAppSelector(
      (state) =>
        state.cart.loading,
    );

  const checkoutProcessing =
    useAppSelector(
      (state) =>
        state.checkout.isProcessing,
    );

  const checkoutOrderId =
    useAppSelector(
      (state) =>
        state.checkout.orderId,
    );

  const reduxCoupon =
    useAppSelector(
      selectAppliedCoupon,
    );

  // ========================================
  // ANIMATION CONFIGURATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated &&
    !prefersReducedMotion;

  const isCompact =
    variant === "compact";

  const isLoading =
    loading ||
    cartLoading ||
    checkoutProcessing;

  // ========================================
  // CART VALIDATION
  // ========================================

  const statistics =
    getCartListStatistics(items);

  const isEmpty =
    items.length === 0;

  const hasUnavailableProducts =
    statistics.hasUnavailableProducts;

  // ========================================
  // COUPON SOURCE
  // ========================================

  const activeCoupon: AppliedCartCoupon | null =
    checkoutOrderId
      ? null
      : reduxCoupon
        ? {
            code:
              reduxCoupon.code,

            discountType:
              reduxCoupon.discountType,

            discountValue:
              reduxCoupon.discountValue,

            discountAmount:
              safeAmount(
                reduxCoupon.discountAmount,
              ),

            minimumOrderAmount:
              reduxCoupon.minimumOrderAmount,

            maximumDiscount:
              reduxCoupon.maximumDiscount,
          }
        : externalCoupon ?? null;

  // ========================================
  // VALIDATE APPLIED COUPON
  // ========================================

  const validatedCoupon =
    getValidatedCartCoupon(
      items,
      activeCoupon,
    );

  const hasInvalidCoupon = Boolean(
    activeCoupon &&
      !validatedCoupon &&
      !isEmpty,
  );

  // ========================================
  // BASE ORDER TOTALS
  // ========================================

  const baseSummary =
    calculateBaseCartTotals(items);

  const calculatedCouponDiscount =
    calculateCartCouponDiscount(
      baseSummary.subtotal,
      validatedCoupon,
    );

  // ========================================
  // DELIVERY INPUT
  // ========================================

  const deliveryInput: DeliveryCalculationInput = {
    subtotal:
      baseSummary.subtotal,

    couponDiscount:
      calculatedCouponDiscount,

    taxAmount:
      isEmpty
        ? 0
        : roundCurrency(taxAmount),

    totalQuantity:
      baseSummary.totalQuantity,

    ...(pincode !== undefined
      ? { pincode }
      : {}),

    ...(deliveryMethod !== undefined
      ? { method: deliveryMethod }
      : {}),

    ...(paymentMethod !== undefined
      ? { paymentMethod }
      : {}),
  };

  // ========================================
  // DELIVERY SOURCE CONFIGURATION
  // ========================================

  // An explicit null is also a controlled
  // delivery result. It means the parent
  // owns the delivery calculation.

  const hasExternalDeliveryResult =
    externalDeliveryResult !== undefined;

  // ========================================
  // STANDALONE FALLBACK
  // ========================================

  const internalQuote =
    useCartDeliveryQuote(
      deliveryInput,

      !isEmpty &&
        !hasExternalDeliveryResult,
    );

  // ========================================
  // VALIDATE EXTERNAL QUOTE
  // ========================================

  const validExternalResult =
    externalDeliveryResult &&
    matchesDeliveryQuote(
      externalDeliveryResult,
      deliveryInput,
    )
      ? externalDeliveryResult
      : null;

  // ========================================
  // FINAL DELIVERY QUOTE SOURCE
  // ========================================

  const deliveryQuote =
    hasExternalDeliveryResult
      ? validExternalResult
      : internalQuote.deliveryResult;

  // ========================================
  // DELIVERY LOADING STATE
  // ========================================

  const deliveryIsLoading =
    !isEmpty &&
    (
      hasExternalDeliveryResult
        ? externalDeliveryLoading
        : internalQuote.deliveryLoading
    );

  // ========================================
  // VALIDATE DELIVERY AMOUNTS
  // ========================================

  const quoteAmountsAreValid =
    deliveryQuote
      ? hasValidDeliveryAmounts(
          deliveryQuote,
        )
      : false;

  // ========================================
  // DELIVERY ERROR STATE
  // ========================================

  let deliveryError: string | null = null;

  if (!isEmpty && !deliveryIsLoading) {
    if (hasExternalDeliveryResult) {
      deliveryError =
        externalDeliveryError ??
        null;

      if (!deliveryError) {
        if (
          validExternalResult &&
          !validExternalResult.success
        ) {
          deliveryError =
            validExternalResult.error
              ?.message ??
            validExternalResult.message;
        }

        if (
          !validExternalResult
        ) {
          deliveryError =
            "Delivery charges need to be refreshed.";
        }
      }
    } else {
      deliveryError =
        internalQuote.deliveryError;
    }

    if (
      !deliveryError &&
      deliveryQuote?.success &&
      !quoteAmountsAreValid &&
      deliveryQuote.status !== "not-required"
    ) {
      deliveryError =
        "Delivery price could not be verified. Please try again.";
    }
  }

  // ========================================
  // DELIVERY RETRY HANDLER
  // ========================================

  const retryDelivery =
    hasExternalDeliveryResult
      ? onRetryDelivery
      : internalQuote.refreshDelivery;

  // ========================================
  // FINAL QUOTE VALIDATION
  // ========================================

  const hasValidDeliveryQuote =
    Boolean(
      !isEmpty &&
        !deliveryIsLoading &&
        !deliveryError &&
        deliveryQuote?.success &&
        (
          deliveryQuote.status === "available" ||
          deliveryQuote.status === "estimated"
        ) &&
        quoteAmountsAreValid,
    );

  // ========================================
  // EFFECTIVE DELIVERY CHARGE
  // ========================================

  const effectiveDeliveryCharge =
    hasValidDeliveryQuote
      ? safeAmount(
          deliveryQuote?.deliveryCharge,
        )
      : 0;

  // ========================================
  // EFFECTIVE COD CHARGE
  // ========================================

  const effectiveCodCharge =
    hasValidDeliveryQuote
      ? safeAmount(
          deliveryQuote?.codCharge,
        )
      : 0;

  // ========================================
  // DELIVERY STATUS
  // ========================================

  const deliveryPending =
    !isEmpty &&
    !hasValidDeliveryQuote;

  const deliveryEstimated =
    hasValidDeliveryQuote &&
    deliveryQuote?.status === "estimated";

  // ========================================
  // FINAL CART SUMMARY
  // ========================================

  const summary =
    calculateCartSummary(
      items,
      {
        deliveryCharge:
          effectiveDeliveryCharge,

        codCharge:
          effectiveCodCharge,

        taxAmount,

        appliedCoupon:
          validatedCoupon,
      },
    );

  // ========================================
  // SUMMARY VALUES
  // ========================================

  const {
    totalProducts,

    totalQuantity,

    originalTotal,

    subtotal,

    productDiscount,

    couponDiscount,

    deliveryCharge:
      finalDeliveryCharge,

    codCharge:
      finalCodCharge = 0,

    taxAmount:
      finalTaxAmount,

    totalAmount,

    totalSavings,
  } = summary;

  // ========================================
  // VERIFY FINAL TOTAL
  // ========================================

  const totalMatchesDeliveryQuote =
    hasValidDeliveryQuote &&
    deliveryQuote !== null &&
    deliveryQuote.totalAmount !== null &&
    roundCurrency(
      deliveryQuote.totalAmount,
    ) === roundCurrency(totalAmount);

  // ========================================
  // FREE DELIVERY
  // ========================================

  const freeDeliveryInfo =
    hasValidDeliveryQuote
      ? deliveryQuote?.freeDelivery ??
        null
      : null;

  // ========================================
  // DELIVERY DESCRIPTION
  // ========================================

  const deliveryDescription =
    deliveryQuote?.methodName
      ? [
          deliveryQuote.methodName,

          deliveryQuote.estimatedDelivery
            ?.label,
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;

  // ========================================
  // DELIVERY PENDING LABEL
  // ========================================

  const deliveryPendingLabel =
    deliveryIsLoading
      ? "Calculating..."
      : deliveryError
        ? "Unavailable"
        : "At checkout";

  // ========================================
  // COUPON DISPLAY
  // ========================================

  const displayCoupon =
    validatedCoupon
      ? {
          ...validatedCoupon,

          discountAmount:
            couponDiscount,
        }
      : null;

  const couponInputValue =
    displayCoupon ??
    (
      hasInvalidCoupon &&
      activeCoupon
        ? {
            ...activeCoupon,

            discountAmount: 0,
          }
        : null
    );

  const couponDescription =
    displayCoupon
      ? displayCoupon.discountType ===
        "percentage"
        ? `${displayCoupon.code} · ${displayCoupon.discountValue}% off eligible products`
        : `Code: ${displayCoupon.code}`
      : undefined;

  // ========================================
  // CHECKOUT VALIDATION
  // ========================================

  const canCheckout =
    !isEmpty &&
    !disabled &&
    !isLoading &&
    !deliveryIsLoading &&
    !hasUnavailableProducts &&
    !hasInvalidCoupon &&
    hasValidDeliveryQuote &&
    totalMatchesDeliveryQuote &&
    totalQuantity > 0 &&
    Number.isFinite(totalAmount);

  // ========================================
  // CHECKOUT DISABLED REASON
  // ========================================

  const checkoutDisabledReason =
    isEmpty
      ? "Your shopping bag is empty."
      : hasUnavailableProducts
        ? "Please resolve unavailable products before checkout."
        : hasInvalidCoupon
          ? "Your coupon is no longer eligible. Remove it or apply another coupon."
          : deliveryIsLoading
            ? "Calculating delivery charges."
            : deliveryError
              ? deliveryError
              : !hasValidDeliveryQuote
                ? "Delivery charges could not be confirmed."
                : !totalMatchesDeliveryQuote
                  ? "Your order total has changed. Please refresh delivery."
                  : "";

  // ========================================
  // CHECKOUT HANDLER
  // ========================================

  const handleCheckout = () => {
    if (!canCheckout) {
      return;
    }

    if (onCheckout) {
      void onCheckout(summary);
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (isLoading && isEmpty) {
    return (
      <CartSummarySkeleton
        compact={isCompact}

        className={className}
      />
    );
  }

  // ========================================
  // CHECKOUT BUTTON STYLES
  // ========================================

  const checkoutButtonStyles = [
    "group flex w-full items-center",
    "justify-center gap-2 rounded-lg",
    "px-4 py-3.5 text-sm font-semibold",
    "transition-all duration-200",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-[#D4A64E]",
    "focus-visible:ring-offset-2",
    "motion-reduce:transition-none",

    canCheckout
      ? "bg-[#800020] text-white hover:bg-[#600018] hover:shadow-lg"
      : "cursor-not-allowed bg-gray-200 text-gray-400",
  ].join(" ");

  // ========================================
  // TOTAL LABELS
  // ========================================

  const totalLabel =
    deliveryPending
      ? "Total Before Delivery"
      : deliveryEstimated
        ? "Estimated Total"
        : "Total Amount";

  const totalDescription =
    deliveryPending
      ? "Delivery and COD charges not included"
      : deliveryEstimated
        ? "Final amount confirmed at checkout"
        : "Current order total";

  const buttonLoading =
    isLoading ||
    deliveryIsLoading;

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <aside
      aria-label="Order price summary"

      aria-busy={
        isLoading ||
        deliveryIsLoading
      }

      className={[
        "min-w-0 w-full space-y-4",

        sticky && !isCompact
          ? "lg:sticky lg:top-28"
          : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          FREE DELIVERY PROGRESS
      ================================== */}

      {showFreeDeliveryProgress &&
        !isEmpty &&
        freeDeliveryInfo && (
          <FreeDeliveryProgressCard
            freeDelivery={freeDeliveryInfo}

            estimated={deliveryEstimated}

            compact={isCompact}

            animated={enableAnimation}

            showSavings={!isCompact}
          />
        )}

      {/* ==================================
          DELIVERY CONFIGURATION
      ================================== */}

      {showDelivery &&
        !isEmpty && (
          <DeliveryConfiguration
            result={deliveryQuote}

            loading={deliveryIsLoading}

            pincode={pincode}

            method={deliveryMethod}

            showPincodeInput={showPincodeInput}

            showDeliveryOptions={showDeliveryOptions}

            disabled={
              disabled ||
              isLoading
            }

            onPincodeChange={onPincodeChange}

            onDeliveryMethodChange={
              onDeliveryMethodChange
            }
          />
        )}

      {/* ==================================
          COUPON INPUT
      ================================== */}

      {showCoupon &&
        couponProps &&
        !isEmpty && (
          <CouponInput
            {...couponProps}

            subtotal={subtotal}

            appliedCoupon={couponInputValue}

            variant={variant}

            disabled={
              disabled ||
              isLoading ||
              couponProps.disabled
            }

            animated={enableAnimation}
          />
        )}

      {/* ==================================
          INVALID COUPON WARNING
      ================================== */}

      {hasInvalidCoupon && (
        <div
          role="alert"

          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <AlertCircle
            size={19}

            aria-hidden="true"

            className="shrink-0 text-amber-600"
          />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-800">
              Coupon no longer applicable
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-700">
              Your cart no longer meets the
              coupon requirements. The discount
              has been excluded from your total.
            </p>

            {!couponProps?.onRemove && (
              <Link
                href="/cart"

                onClick={onNavigate}

                className="mt-2 inline-block text-xs font-semibold text-[#800020] underline"
              >
                Manage coupon in cart
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ==================================
          DELIVERY ERROR
      ================================== */}

      {deliveryError && !isEmpty && (
        <DeliveryErrorCard
          error={deliveryError}

          disabled={
            disabled ||
            isLoading ||
            deliveryIsLoading
          }

          onRetry={retryDelivery}
        />
      )}

      {/* ==================================
          ORDER SUMMARY CARD
      ================================== */}

      <section className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white shadow-sm">

        {/* Header */}

        {showHeader && (
          <SummaryHeader
            title={title}

            description={description}

            compact={isCompact}
          />
        )}

        {/* Summary body */}

        <div
          className={
            isCompact
              ? "p-4"
              : "p-5 sm:p-6"
          }
        >
          {/* ==============================
              PRODUCT COUNT
          ============================== */}

          <div className="mb-5 flex items-center justify-between gap-3 rounded-lg bg-[#F5F1EC] px-3 py-3">
            <div className="flex items-center gap-2 text-[#800020]">
              <ShoppingBag
                size={18}

                aria-hidden="true"
              />

              <span className="text-xs font-semibold sm:text-sm">
                {totalProducts.toLocaleString(
                  "en-IN",
                )}

                {" "}

                {totalProducts === 1
                  ? "Product"
                  : "Products"}
              </span>
            </div>

            <span className="text-xs font-medium text-gray-600">
              {totalQuantity.toLocaleString(
                "en-IN",
              )}

              {" "}

              {totalQuantity === 1
                ? "Item"
                : "Items"}
            </span>
          </div>

          {/* ==============================
              PRICE BREAKDOWN
          ============================== */}

          <div className="space-y-4">
            <SummaryRow
              label="Total MRP"

              value={originalTotal}
            />

            <SummaryRow
              label="Product Discount"

              value={productDiscount}

              discount={true}
            />

            <div className="border-t border-dashed border-[#DED9D3] pt-4">
              <SummaryRow
                label="Subtotal"

                value={subtotal}

                bold={true}
              />
            </div>

            {/* Coupon discount */}

            <SummaryRow
              label="Coupon Discount"

              value={couponDiscount}

              discount={true}

              description={
                couponDescription
              }
            />

            {/* Delivery charges */}

            {showDelivery && (
              <SummaryRow
                label={
                  deliveryEstimated
                    ? "Estimated Delivery"
                    : "Delivery Charges"
                }

                value={finalDeliveryCharge}

                pending={deliveryPending}

                pendingLabel={
                  deliveryPendingLabel
                }

                free={
                  !isEmpty &&
                  hasValidDeliveryQuote &&
                  finalDeliveryCharge === 0
                }

                description={
                  deliveryDescription
                }
              />
            )}

            {/* Cash on delivery charge */}

            {finalCodCharge > 0 && (
              <SummaryRow
                label="Cash on Delivery Fee"

                value={finalCodCharge}

                description="Additional COD charge"
              />
            )}

            {/* Additional tax */}

            {showTax && (
              <SummaryRow
                label="Additional Tax"

                value={finalTaxAmount}
              />
            )}
          </div>

          {/* ==============================
              FINAL PAYABLE AMOUNT
          ============================== */}

          <div className="mt-5 border-t-2 border-dashed border-[#DED9D3] pt-5">
            <div
              aria-live="polite"

              aria-atomic="true"

              className="flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-base font-bold text-[#0D0D0D]">
                  {totalLabel}
                </p>

                <p className="mt-1 text-[11px] text-gray-500">
                  {totalDescription}
                </p>
              </div>

              <motion.span
                key={totalAmount}

                initial={
                  enableAnimation
                    ? {
                        opacity: 0.5,
                        y: 3,
                      }
                    : false
                }

                animate={{
                  opacity: 1,
                  y: 0,
                }}

                transition={{
                  duration:
                    enableAnimation
                      ? 0.2
                      : 0,
                }}

                className={[
                  "break-all text-right",
                  "font-bold tabular-nums",
                  "text-[#800020]",

                  isCompact
                    ? "text-xl"
                    : "text-2xl sm:text-3xl",
                ].join(" ")}
              >
                {formatCartPrice(totalAmount)}
              </motion.span>
            </div>
          </div>

          {/* ==============================
              TOTAL SAVINGS
          ============================== */}

          {showSavings &&
            totalSavings > 0 && (
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-3 py-3">
                <BadgePercent
                  size={23}

                  aria-hidden="true"

                  className="shrink-0 text-green-700"
                />

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-green-800 sm:text-sm">
                    You are saving{" "}

                    {formatCartPrice(
                      totalSavings,
                    )}
                  </p>

                  <p className="mt-1 text-[11px] text-green-700">
                    Product and coupon
                    discounts combined.
                  </p>
                </div>
              </div>
            )}

          {/* ==============================
              CHECKOUT VALIDATION WARNING
          ============================== */}

          {showStockWarning &&
            checkoutDisabledReason &&
            !hasInvalidCoupon &&
            !deliveryError && (
              <div
                role="status"

                className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3"
              >
                {deliveryIsLoading ? (
                  <Loader2
                    size={17}

                    aria-hidden="true"

                    className="shrink-0 animate-spin text-amber-600 motion-reduce:animate-none"
                  />
                ) : (
                  <AlertCircle
                    size={17}

                    aria-hidden="true"

                    className="shrink-0 text-amber-600"
                  />
                )}

                <p className="text-xs leading-relaxed text-amber-800">
                  {checkoutDisabledReason}
                </p>
              </div>
            )}

          {/* ==============================
              CHECKOUT BUTTON
          ============================== */}

          {showCheckoutButton && (
            <div className="mt-5">
              {canCheckout &&
              !onCheckout ? (
                <Link
                  href={checkoutHref}

                  onClick={onNavigate}

                  className={checkoutButtonStyles}
                >
                  <LockKeyhole
                    size={17}

                    aria-hidden="true"
                  />

                  {checkoutButtonText}

                  <ArrowRight
                    size={18}

                    aria-hidden="true"

                    className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  />
                </Link>
              ) : (
                <button
                  type="button"

                  disabled={!canCheckout}

                  aria-busy={buttonLoading}

                  onClick={handleCheckout}

                  className={checkoutButtonStyles}
                >
                  {buttonLoading ? (
                    <Loader2
                      size={18}

                      aria-hidden="true"

                      className="animate-spin motion-reduce:animate-none"
                    />
                  ) : (
                    <LockKeyhole
                      size={17}

                      aria-hidden="true"
                    />
                  )}

                  {buttonLoading
                    ? "Please wait..."
                    : checkoutButtonText}

                  {!buttonLoading && (
                    <ArrowRight
                      size={18}

                      aria-hidden="true"
                    />
                  )}
                </button>
              )}
            </div>
          )}

          {/* ==============================
              CONTINUE SHOPPING
          ============================== */}

          {showContinueShopping && (
            <Link
              href={shoppingHref}

              onClick={onNavigate}

              className="mt-4 flex items-center justify-center gap-2 rounded-md text-xs font-semibold text-[#800020] transition-colors hover:text-[#600018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] sm:text-sm"
            >
              <ArrowLeft
                size={16}

                aria-hidden="true"
              />

              Continue Shopping
            </Link>
          )}

          {/* ==============================
              SECURITY INFORMATION
          ============================== */}

          {showSecurity && (
            <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#DED9D3] pt-4">
              <ShieldCheck
                size={19}

                aria-hidden="true"

                className="shrink-0 text-[#800020]"
              />

              <span className="text-xs font-medium text-gray-500">
                Review payment at checkout
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ==================================
          PAYMENT INFORMATION
      ================================== */}

      {showPaymentMethods &&
        !isCompact && (
          <PaymentInformation />
        )}
    </aside>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CartSummary;