"use client";

import {
  useEffect,
  useRef,
  useId,
  useState,
} from "react";

import Link from "next/link";

import { usePathname } from "next/navigation";

import {
  ShoppingBag,
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Package,
  ShieldCheck,
  Truck,
  AlertCircle,
  BadgePercent,
  CheckCircle2,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import CartList, {
  getCartListStatistics,
} from "@/components/cart/CartList";

import CartSummary, {
  calculateCartSummary,
  getValidatedCartCoupon,
  type CartSummaryValues,
} from "@/components/cart/CartSummary";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

import type {
  AppliedCartCoupon,
  CouponInputProps,
  CouponActionResult,
} from "@/components/cart/CouponInput";

import {
  useAppSelector,
  useAppStore,
  useAppDispatch,
} from "@/store/hooks";

import {
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  selectAppliedCoupon,
  applyValidatedCoupon,
  removeCoupon,
  syncCartSummary,
  setTaxAmount,
  setCheckoutPincode,
  setCheckoutDeliveryMethod,
  selectCheckoutPincode,
  selectCheckoutDeliveryMethod,
  selectCheckoutDeliveryResult,
  selectCheckoutDeliveryError,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
  requestCheckoutDeliveryQuote,
} from "@/hooks/useCheckoutDelivery";

import {
  getPublicCoupons,
  validateCoupon,
} from "@/services/coupon.service";

import { coupons } from "@/data/coupons";

import type {
  CheckoutCoupon,
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DeliveryMethod,
  DeliveryCalculationResult,
} from "@/types/delivery";

// ==========================================
// RUBY WATCH
// CART DRAWER
// REDUX DELIVERY INTEGRATION
// ==========================================

// ==========================================
// DRAWER SIZE
// ==========================================

export type CartDrawerSize =
  | "small"
  | "medium"
  | "large";

// ==========================================
// DRAWER PROPS
// ==========================================

export interface CartDrawerProps {
  open: boolean;

  onClose: () => void;

  title?: string;

  description?: string;

  size?: CartDrawerSize;

  cartHref?: string;

  shoppingHref?: string;

  checkoutHref?: string;

  // Legacy compatibility.

  deliveryCharge?: number;

  freeDeliveryThreshold?: number;

  taxAmount?: number;

  // Delivery configuration.

  deliveryMethod?: DeliveryMethod;

  pincode?: string;

  onDeliveryMethodChange?: (
    method: DeliveryMethod,
  ) => void;

  onPincodeChange?: (
    pincode: string,
  ) => void;

  // Coupon configuration.

  appliedCoupon?: AppliedCartCoupon | null;

  couponProps?: Omit<
    CouponInputProps,
    "subtotal" | "appliedCoupon" | "variant"
  >;

  // Display configuration.

  showHeader?: boolean;

  showCount?: boolean;

  showCoupon?: boolean;

  showSummary?: boolean;

  showWishlist?: boolean;

  showClearCart?: boolean;

  showStock?: boolean;

  showDiscount?: boolean;

  showViewCart?: boolean;

  showCheckout?: boolean;

  showContinueShopping?: boolean;

  showSecurity?: boolean;

  showFreeDeliveryProgress?: boolean;

  showDeliveryOptions?: boolean;

  showPincodeInput?: boolean;

  // Closing behavior.

  closeOnOverlayClick?: boolean;

  closeOnEscape?: boolean;

  closeOnRouteChange?: boolean;

  // Component state.

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  // Callbacks.

  onCheckout?: (
    summary: CartSummaryValues,
  ) => void | Promise<void>;

  onCartChange?: () => void;

  className?: string;
}

// ==========================================
// NUMBER HELPERS
// ==========================================

function safeAmount(
  amount?: number | null,
): number {
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount)
  ) {
    return 0;
  }

  return Math.max(0, amount);
}

function normalizeCouponCode(
  code?: string,
): string {
  return code?.trim().toUpperCase() ?? "";
}

function normalizePincode(
  pincode: string,
): string {
  return pincode
    .replace(/\D/g, "")
    .slice(0, 6);
}

function amountsMatch(
  first: number,
  second: number,
): boolean {
  return (
    Number.isFinite(first) &&
    Number.isFinite(second) &&
    Math.round(first * 100) ===
      Math.round(second * 100)
  );
}

// ==========================================
// DRAWER WIDTH
// ==========================================

export function getCartDrawerWidth(
  size: CartDrawerSize,
): string {
  switch (size) {
    case "small":
      return "sm:max-w-[400px]";

    case "large":
      return "sm:max-w-[600px]";

    case "medium":
    default:
      return "sm:max-w-[480px]";
  }
}

// ==========================================
// COUPON CONVERSION
// ==========================================

function convertCheckoutCoupon(
  coupon: CheckoutCoupon | null,
): AppliedCartCoupon | null {
  if (!coupon) {
    return null;
  }

  return {
    code: coupon.code,

    discountType:
      coupon.discountType,

    discountValue:
      coupon.discountValue,

    discountAmount:
      safeAmount(coupon.discountAmount),

    minimumOrderAmount:
      coupon.minimumOrderAmount,

    maximumDiscount:
      coupon.maximumDiscount,
  };
}

// ==========================================
// ACTIVE COUPON SOURCE
// ==========================================

function getActiveDrawerCoupon(
  reduxCoupon: CheckoutCoupon | null,

  orderId?: string | null,
): AppliedCartCoupon | null {
  if (orderId) {
    return null;
  }

  return convertCheckoutCoupon(reduxCoupon);
}

// ==========================================
// VALIDATE DELIVERY QUOTE
// ==========================================

function hasUsableDeliveryQuote(
  result: DeliveryCalculationResult | null,
): result is DeliveryCalculationResult & {
  success: true;
  status: "available" | "estimated";
} {
  if (
    !result ||
    !result.success
  ) {
    return false;
  }

  if (
    result.status !== "available" &&
    result.status !== "estimated"
  ) {
    return false;
  }

  if (
    result.deliveryCharge === null ||
    result.totalAmount === null
  ) {
    return false;
  }

  if (
    !Number.isFinite(result.deliveryCharge) ||
    !Number.isFinite(result.totalAmount) ||
    result.deliveryCharge < 0 ||
    result.totalAmount < 0
  ) {
    return false;
  }

  const codCharge =
    result.codCharge ?? 0;

  if (
    !Number.isFinite(codCharge) ||
    codCharge < 0
  ) {
    return false;
  }

  const expectedTotal =
    result.subtotal -
      result.couponDiscount +
      result.deliveryCharge +
      codCharge +
      result.taxAmount;

  return amountsMatch(
    expectedTotal,
    result.totalAmount,
  );
}

// ==========================================
// COMPARE BASE CART AND REDUX SUMMARY
// ==========================================

function baseSummaryMatches(
  cartSummary: CartSummaryValues,

  checkoutSummary: CheckoutSummary,
): boolean {
  return (
    cartSummary.totalProducts ===
      checkoutSummary.totalItems &&

    cartSummary.totalQuantity ===
      checkoutSummary.totalQuantity &&

    amountsMatch(
      cartSummary.originalTotal,
      checkoutSummary.originalTotal,
    ) &&

    amountsMatch(
      cartSummary.subtotal,
      checkoutSummary.subtotal,
    ) &&

    amountsMatch(
      cartSummary.productDiscount,
      checkoutSummary.productDiscount,
    ) &&

    amountsMatch(
      cartSummary.couponDiscount,
      checkoutSummary.couponDiscount,
    ) &&

    amountsMatch(
      cartSummary.taxAmount,
      checkoutSummary.taxAmount,
    )
  );
}

// ==========================================
// VERIFY QUOTE CONTEXT
// ==========================================

function deliveryMatchesCart(
  result: DeliveryCalculationResult,

  summary: CartSummaryValues,

  pincode: string,

  method?: DeliveryMethod,
): boolean {
  return (
    amountsMatch(
      result.subtotal,
      summary.subtotal,
    ) &&

    amountsMatch(
      result.couponDiscount,
      summary.couponDiscount,
    ) &&

    amountsMatch(
      result.taxAmount,
      summary.taxAmount,
    ) &&

    result.pincode ===
      (pincode.trim() || null) &&

    (
      method === undefined ||
      result.method === method
    )
  );
}

// ==========================================
// SUMMARY COMPARISON
// ==========================================

function summariesMatch(
  first: CartSummaryValues,

  second: CartSummaryValues,
): boolean {
  return (
    first.totalProducts ===
      second.totalProducts &&

    first.totalQuantity ===
      second.totalQuantity &&

    amountsMatch(
      first.originalTotal,
      second.originalTotal,
    ) &&

    amountsMatch(
      first.subtotal,
      second.subtotal,
    ) &&

    amountsMatch(
      first.productDiscount,
      second.productDiscount,
    ) &&

    amountsMatch(
      first.couponDiscount,
      second.couponDiscount,
    ) &&

    amountsMatch(
      first.totalDiscount,
      second.totalDiscount,
    ) &&

    amountsMatch(
      first.deliveryCharge,
      second.deliveryCharge,
    ) &&

    amountsMatch(
      first.codCharge ?? 0,
      second.codCharge ?? 0,
    ) &&

    amountsMatch(
      first.taxAmount,
      second.taxAmount,
    ) &&

    amountsMatch(
      first.totalAmount,
      second.totalAmount,
    )
  );
}

// ==========================================
// REDUX TOTAL VERIFICATION
// ==========================================

function checkoutSummaryMatches(
  summary: CartSummaryValues,

  checkoutSummary: CheckoutSummary,
): boolean {
  return (
    baseSummaryMatches(
      summary,
      checkoutSummary,
    ) &&

    amountsMatch(
      summary.deliveryCharge,
      checkoutSummary.deliveryCharge,
    ) &&

    amountsMatch(
      summary.codCharge ?? 0,
      checkoutSummary.codCharge ?? 0,
    ) &&

    amountsMatch(
      summary.totalDiscount,
      checkoutSummary.totalDiscount,
    ) &&

    amountsMatch(
      summary.totalAmount,
      checkoutSummary.totalAmount,
    )
  );
}

// ==========================================
// DRAWER HEADER PROPS
// ==========================================

interface CartDrawerHeaderProps {
  title: string;

  description?: string;

  totalProducts: number;

  totalQuantity: number;

  showCount: boolean;

  titleId: string;

  descriptionId: string;

  onClose: () => void;
}

// ==========================================
// DRAWER HEADER
// ==========================================

function CartDrawerHeader({
  title,

  description,

  totalProducts,

  totalQuantity,

  showCount,

  titleId,

  descriptionId,

  onClose,
}: CartDrawerHeaderProps) {
  return (
    <header className="relative isolate shrink-0 overflow-hidden bg-gradient-to-br from-[#800020] via-[#68001A] to-[#35000D] px-4 py-5 sm:px-6 sm:py-6">
      {/* Decorative background */}

      <div
        aria-hidden="true"

        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#D4A64E]/20"
      />

      <div
        aria-hidden="true"

        className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full border border-white/10"
      />

      {/* Header content */}

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#D4A64E]">
            <ShoppingBag
              size={25}

              strokeWidth={1.6}

              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D4A64E]">
              <Sparkles
                size={11}

                aria-hidden="true"
              />

              Ruby Watch
            </div>

            <h2
              id={titleId}

              className="break-words font-serif text-xl font-semibold text-white sm:text-2xl"
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}

                className="mt-1 text-xs leading-relaxed text-white/70"
              >
                {description}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"

          onClick={onClose}

          aria-label="Close shopping cart"

          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]"
        >
          <X size={20} />
        </button>
      </div>

      {/* Cart count */}

      {showCount && (
        <div
          aria-live="polite"

          aria-atomic="true"

          className="relative z-10 mt-4 flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white">
            <Package
              size={14}

              className="text-[#D4A64E]"

              aria-hidden="true"
            />

            {totalProducts.toLocaleString(
              "en-IN",
            )}

            {" "}

            {totalProducts === 1
              ? "Product"
              : "Products"}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white">
            <ShoppingBag
              size={14}

              className="text-[#D4A64E]"

              aria-hidden="true"
            />

            {totalQuantity.toLocaleString(
              "en-IN",
            )}

            {" "}

            {totalQuantity === 1
              ? "Item"
              : "Items"}
          </span>
        </div>
      )}
    </header>
  );
}

// ==========================================
// COUPON STATUS
// ==========================================

interface DrawerCouponStatusProps {
  coupon: AppliedCartCoupon | null;

  discountAmount: number;

  invalid?: boolean;
}

function DrawerCouponStatus({
  coupon,

  discountAmount,

  invalid = false,
}: DrawerCouponStatusProps) {
  if (!coupon) {
    return null;
  }

  if (invalid) {
    return (
      <div
        role="alert"

        className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3"
      >
        <AlertCircle
          size={20}

          aria-hidden="true"

          className="shrink-0 text-amber-600"
        />

        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-800">
            Coupon no longer applicable
          </p>

          <p className="mt-1 text-xs leading-relaxed text-amber-700">
            Remove or replace coupon{" "}

            <strong>
              {coupon.code}
            </strong>

            {" "}to continue.
          </p>
        </div>
      </div>
    );
  }

  if (discountAmount <= 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"

      className="mb-4 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
        <BadgePercent
          size={21}

          aria-hidden="true"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-sm font-semibold text-green-800">
            {coupon.code}
          </p>

          <CheckCircle2
            size={14}

            className="text-green-700"

            aria-hidden="true"
          />
        </div>

        <p className="mt-1 text-[11px] text-green-700">
          Coupon applied successfully
        </p>
      </div>

      <span className="shrink-0 text-sm font-bold tabular-nums text-green-800">
        −{formatCartPrice(discountAmount)}
      </span>
    </div>
  );
}

// ==========================================
// DRAWER FOOTER PROPS
// ==========================================

interface CartDrawerFooterProps {
  summary: CartSummaryValues;

  deliveryPending: boolean;

  deliveryEstimated: boolean;

  deliveryLoading: boolean;

  deliveryError: string | null;

  cartHref: string;

  shoppingHref: string;

  showViewCart: boolean;

  showContinueShopping: boolean;

  showSecurity: boolean;

  hasUnavailableProducts: boolean;

  hasInvalidCoupon: boolean;

  disabled?: boolean;

  onClose: () => void;
}

// ==========================================
// DRAWER FOOTER
// ==========================================

function CartDrawerFooter({
  summary,

  deliveryPending,

  deliveryEstimated,

  deliveryLoading,

  deliveryError,

  cartHref,

  shoppingHref,

  showViewCart,

  showContinueShopping,

  showSecurity,

  hasUnavailableProducts,

  hasInvalidCoupon,

  disabled = false,

  onClose,
}: CartDrawerFooterProps) {
  const {
    subtotal,

    totalQuantity,

    totalSavings,

    couponDiscount,

    deliveryCharge,

    codCharge = 0,

    taxAmount,

    totalAmount,
  } = summary;

  const totalLabel =
    deliveryPending
      ? "Total Before Delivery"
      : deliveryEstimated
        ? "Estimated Total"
        : "Total Amount";

  return (
    <footer className="shrink-0 border-t border-[#DED9D3] bg-white px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-5px_20px_rgba(0,0,0,0.05)] sm:px-5">

      {/* Subtotal */}

      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500">
          Subtotal ({totalQuantity} items)
        </span>

        <span className="text-sm font-medium tabular-nums text-[#0D0D0D]">
          {formatCartPrice(subtotal)}
        </span>
      </div>

      {/* Coupon discount */}

      {couponDiscount > 0 && (
        <div
          aria-live="polite"

          className="mb-2 flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-1.5 text-xs font-medium text-green-700">
            <BadgePercent
              size={15}

              aria-hidden="true"
            />

            Coupon Discount
          </span>

          <span className="text-sm font-semibold tabular-nums text-green-700">
            −{formatCartPrice(couponDiscount)}
          </span>
        </div>
      )}

      {/* Delivery charge */}

      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-xs text-gray-500">
          <Truck
            size={15}

            aria-hidden="true"
          />

          {deliveryEstimated
            ? "Estimated Delivery"
            : "Delivery Charge"}
        </span>

        {deliveryPending ? (
          <span className="text-xs font-medium text-gray-500">
            {deliveryLoading
              ? "Calculating..."
              : deliveryError
                ? "Unavailable"
                : "Pending"}
          </span>
        ) : deliveryCharge === 0 ? (
          <span className="text-xs font-semibold text-green-700">
            FREE
          </span>
        ) : (
          <span className="text-sm font-medium tabular-nums text-[#0D0D0D]">
            {formatCartPrice(deliveryCharge)}
          </span>
        )}
      </div>

      {/* Cash on delivery charge */}

      {codCharge > 0 && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            Cash on Delivery Fee
          </span>

          <span className="text-sm font-medium tabular-nums text-[#0D0D0D]">
            {formatCartPrice(codCharge)}
          </span>
        </div>
      )}

      {/* Additional tax */}

      {taxAmount > 0 && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            Additional Tax
          </span>

          <span className="text-sm font-medium tabular-nums text-[#0D0D0D]">
            {formatCartPrice(taxAmount)}
          </span>
        </div>
      )}

      {/* Final total */}

      <div
        aria-live="polite"

        aria-atomic="true"

        className="mb-3 flex items-center justify-between gap-3 border-t border-dashed border-[#DED9D3] pt-3"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0D0D0D]">
            {totalLabel}
          </p>

          <p className="mt-1 text-[11px] text-gray-500">
            {deliveryPending
              ? "Delivery and COD charges not included"
              : deliveryEstimated
                ? "Final amount confirmed at checkout"
                : "Including applied discounts"}
          </p>
        </div>

        <p className="text-right text-xl font-bold tabular-nums text-[#800020] sm:text-2xl">
          {formatCartPrice(totalAmount)}
        </p>
      </div>

      {/* Total savings */}

      {totalSavings > 0 && (
        <div
          aria-live="polite"

          className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-green-100 bg-green-50 px-3 py-2 text-xs text-green-700"
        >
          <span>
            Total Savings
          </span>

          <span className="font-semibold tabular-nums">
            {formatCartPrice(totalSavings)}
          </span>
        </div>
      )}

      {/* Stock warning */}

      {hasUnavailableProducts && (
        <div
          role="alert"

          className="mb-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800"
        >
          <AlertCircle
            size={15}

            aria-hidden="true"

            className="shrink-0"
          />

          <span>
            Update unavailable products
            before proceeding to checkout.
          </span>
        </div>
      )}

      {/* Coupon warning */}

      {hasInvalidCoupon && (
        <div
          role="alert"

          className="mb-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800"
        >
          <AlertCircle
            size={15}

            aria-hidden="true"

            className="shrink-0"
          />

          <span>
            Your coupon requires attention.
          </span>
        </div>
      )}

      {/* View cart button */}

      {showViewCart &&
        (disabled ? (
          <button
            type="button"

            disabled

            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-gray-200 px-4 py-3.5 text-sm font-semibold text-gray-400"
          >
            <ShoppingBag size={18} />

            View Shopping Cart
          </button>
        ) : (
          <Link
            href={cartHref}

            onClick={onClose}

            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#600018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2"
          >
            <ShoppingBag
              size={18}

              aria-hidden="true"
            />

            View Shopping Cart

            <ArrowRight
              size={18}

              aria-hidden="true"

              className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
            />
          </Link>
        ))}

      {/* Continue shopping */}

      {showContinueShopping && (
        <Link
          href={shoppingHref}

          onClick={onClose}

          className="mt-3 flex items-center justify-center gap-2 rounded-md py-2 text-xs font-semibold text-[#800020] transition-colors hover:text-[#600018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]"
        >
          <ArrowLeft
            size={15}

            aria-hidden="true"
          />

          Continue Shopping
        </Link>
      )}

      {/* Security information */}

      {showSecurity && (
        <div className="mt-3 flex items-center justify-center gap-2 border-t border-[#DED9D3] pt-3">
          <ShieldCheck
            size={17}

            aria-hidden="true"

            className="text-[#800020]"
          />

          <span className="text-[11px] text-gray-500">
            Review your order before payment
          </span>
        </div>
      )}
    </footer>
  );
}

// ==========================================
// FALLBACK DELIVERY INFORMATION
// ==========================================

function CartDrawerDeliveryInformation({
  result,

  loading,

  error,
}: {
  result: DeliveryCalculationResult | null;

  loading: boolean;

  error: string | null;
}) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#DED9D3] bg-white p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F1EC] text-[#800020]">
        <Truck
          size={19}

          aria-hidden="true"
        />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#0D0D0D]">
          Delivery Information
        </p>

        <p
          role="status"

          className="mt-1 text-[11px] leading-relaxed text-gray-500"
        >
          {loading
            ? "Calculating delivery charges..."
            : error
              ? error
              : result?.message ||
                "Delivery charges will be confirmed during checkout."}
        </p>

        {!loading &&
          result?.success &&
          result.estimatedDelivery && (
            <p className="mt-1 text-xs font-medium text-[#800020]">
              Estimated delivery:{" "}

              {result.estimatedDelivery.label}
            </p>
          )}
      </div>
    </div>
  );
}

// ==========================================
// MAIN CART DRAWER
// ==========================================

export function CartDrawer({
  open,

  onClose,

  title = "My Shopping Bag",

  description = "Your premium selection",

  size = "medium",

  cartHref = "/cart",

  shoppingHref = "/categories",

  checkoutHref = "/checkout",

  taxAmount = 0,

  pincode: controlledPincode,

  deliveryMethod: controlledDeliveryMethod,

  onPincodeChange,

  onDeliveryMethodChange,

  couponProps,

  showHeader = true,

  showCount = true,

  showCoupon = true,

  showSummary = true,

  showWishlist = true,

  showClearCart = false,

  showStock = true,

  showDiscount = true,

  showViewCart = true,

  showCheckout = true,

  showContinueShopping = true,

  showSecurity = true,

  showFreeDeliveryProgress = true,

  showDeliveryOptions = true,

  showPincodeInput = true,

  closeOnOverlayClick = true,

  closeOnEscape = true,

  closeOnRouteChange = true,

  loading = false,

  disabled = false,

  animated = true,

  onCheckout,

  onCartChange,

  className = "",
}: CartDrawerProps) {
  // ========================================
  // ROUTE
  // ========================================

  const pathname =
    usePathname();

  // ========================================
  // REDUX STORE
  // ========================================

  const store =
    useAppStore();

  const dispatch =
    useAppDispatch();

  const items =
    useAppSelector(selectCartItems);

  const cartLoading =
    useAppSelector(
      (state) => state.cart.loading,
    );

  const reduxCoupon =
    useAppSelector(
      selectAppliedCoupon,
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

  const checkoutSummary =
    useAppSelector(
      (state) =>
        state.checkout.summary,
    );

  const reduxPincode =
    useAppSelector(
      selectCheckoutPincode,
    );

  const reduxDeliveryMethod =
    useAppSelector(
      selectCheckoutDeliveryMethod,
    );

  const userId =
    useAppSelector(
      (state) =>
        state.auth.user?.id,
    );

  // ========================================
  // ACCESSIBILITY
  // ========================================

  const generatedId =
    useId();

  const titleId =
    `${generatedId}-cart-drawer-title`;

  const descriptionId =
    `${generatedId}-cart-drawer-description`;

  // ========================================
  // REFERENCES
  // ========================================

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const previousPathRef =
    useRef(pathname);

  const checkoutRequestRef =
    useRef(false);

  const couponRequestRef =
    useRef(false);

  // ========================================
  // LOCAL UI STATE
  // ========================================

  const [
    isCheckingOut,

    setIsCheckingOut,
  ] = useState(false);

  const [
    checkoutError,

    setCheckoutError,
  ] = useState("");

  const [
    isCouponProcessing,

    setIsCouponProcessing,
  ] = useState(false);

  const [
    availableCoupons,

    setAvailableCoupons,
  ] = useState<
    NonNullable<
      CouponInputProps["availableCoupons"]
    >
  >([]);

  // ========================================
  // ANIMATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated &&
    !prefersReducedMotion;

  // ========================================
  // CART STATISTICS
  // ========================================

  const statistics =
    getCartListStatistics(items);

  const {
    totalProducts,

    totalQuantity,

    hasUnavailableProducts,
  } = statistics;

  const isEmpty =
    items.length === 0;

  const effectiveTaxAmount =
    isEmpty
      ? 0
      : safeAmount(taxAmount);

  // ========================================
  // ACTIVE COUPON
  // ========================================

  const activeCoupon =
    getActiveDrawerCoupon(
      reduxCoupon,

      checkoutOrderId,
    );

  const validatedCoupon =
    getValidatedCartCoupon(
      items,

      activeCoupon,
    );

  const hasInvalidCoupon =
    Boolean(
      activeCoupon &&
      !validatedCoupon &&
      !isEmpty,
    );

  // ========================================
  // BASE CART SUMMARY
  // ========================================

  const baseSummary =
    calculateCartSummary(
      items,
      {
        taxAmount:
          effectiveTaxAmount,

        appliedCoupon:
          validatedCoupon,
      },
    );

  // ========================================
  // COUPON DEPENDENCIES
  // ========================================

  const reduxCouponCode =
    reduxCoupon?.code ?? "";

  const reduxCouponDiscount =
    reduxCoupon?.discountAmount ?? 0;

  // ========================================
  // SYNC MERCHANDISE TOTALS WITH REDUX
  // ========================================

  // Delivery charge is intentionally absent.
  // The shared delivery hook owns shipping
  // and COD calculations.

  useEffect(() => {
    if (
      !open ||
      loading ||
      cartLoading ||
      checkoutProcessing ||
      checkoutOrderId ||
      isCheckingOut ||
      isCouponProcessing
    ) {
      return;
    }

    const latestState =
      store.getState();

    if (
      latestState.checkout.isProcessing ||
      latestState.checkout.orderId ||
      latestState.cart.loading
    ) {
      return;
    }

    const latestItems =
      latestState.cart.items;

    if (latestItems !== items) {
      return;
    }

    if (
      latestState.auth.user?.id !== userId
    ) {
      return;
    }

    const latestStatistics =
      getCartListStatistics(latestItems);

    const latestSummary =
      calculateCartSummary(
        latestItems,
      );

    // Remove coupons from empty
    // or unavailable carts.

    if (
      latestItems.length === 0 ||
      latestStatistics.hasUnavailableProducts
    ) {
      if (
        latestState.checkout.appliedCoupon
      ) {
        dispatch(removeCoupon());
      }
    }

    // Synchronize product totals.

    dispatch(
      syncCartSummary({
        totalItems:
          latestSummary.totalProducts,

        totalQuantity:
          latestSummary.totalQuantity,

        subtotal:
          latestSummary.subtotal,

        originalTotal:
          latestSummary.originalTotal,

        items:
          latestItems,

        userId,
      }),
    );

    // Synchronize additional tax.

    dispatch(
      setTaxAmount(
        latestItems.length > 0
          ? safeAmount(taxAmount)
          : 0,
      ),
    );
  }, [
    open,
    items,
    loading,
    cartLoading,
    checkoutProcessing,
    checkoutOrderId,
    isCheckingOut,
    isCouponProcessing,
    reduxCouponCode,
    reduxCouponDiscount,
    taxAmount,
    userId,
    store,
    dispatch,
  ]);

  // ========================================
  // CONTROLLED DELIVERY SELECTION
  // ========================================

  useEffect(() => {
    if (
      !open ||
      checkoutProcessing ||
      checkoutOrderId
    ) {
      return;
    }

    const state =
      store.getState();

    if (
      controlledPincode !== undefined
    ) {
      const nextPincode =
        normalizePincode(
          controlledPincode,
        );

      if (
        nextPincode !==
        selectCheckoutPincode(state)
      ) {
        dispatch(
          setCheckoutPincode(
            nextPincode,
          ),
        );
      }
    }

    if (
      controlledDeliveryMethod !== undefined &&
      controlledDeliveryMethod !==
        selectCheckoutDeliveryMethod(
          store.getState(),
        )
    ) {
      dispatch(
        setCheckoutDeliveryMethod(
          controlledDeliveryMethod,
        ),
      );
    }
  }, [
    open,
    controlledPincode,
    controlledDeliveryMethod,
    checkoutProcessing,
    checkoutOrderId,
    store,
    dispatch,
  ]);

  // ========================================
  // VALIDATE REDUX DELIVERY CONTEXT
  // ========================================

  const controlledSelectionReady =
    (
      controlledPincode === undefined ||
      normalizePincode(
        controlledPincode,
      ) === reduxPincode
    ) &&

    (
      controlledDeliveryMethod === undefined ||
      controlledDeliveryMethod ===
        reduxDeliveryMethod
    );

  const deliveryContextReady =
    baseSummaryMatches(
      baseSummary,

      checkoutSummary,
    ) && controlledSelectionReady;

  // ========================================
  // SHARED REDUX DELIVERY HOOK
  // ========================================

  const sharedDelivery =
    useCheckoutDelivery({
      enabled:
        open &&
        !isEmpty &&
        !loading &&
        !cartLoading &&
        !checkoutProcessing &&
        !checkoutOrderId &&
        deliveryContextReady,

      autoCalculate: true,

      watchSettings: true,
    });

  // ========================================
  // SELECTED DELIVERY STATE
  // ========================================

  const selectedPincode =
    sharedDelivery.pincode;

  const selectedDeliveryMethod =
    sharedDelivery.selectedMethod ??
    undefined;

  // ========================================
  // DELIVERY LOADING STATE
  // ========================================

  const deliveryLoading =
    open &&
    !isEmpty &&
    !checkoutOrderId &&
    (
      !deliveryContextReady ||
      sharedDelivery.deliveryLoading
    );

  // ========================================
  // DELIVERY RESULT
  // ========================================

  const deliveryResult =
    deliveryContextReady
      ? sharedDelivery.deliveryResult
      : null;

  const deliveryError =
    deliveryLoading
      ? null
      : sharedDelivery.deliveryError;

  // ========================================
  // VALIDATE SHARED DELIVERY QUOTE
  // ========================================

  const validDeliveryQuote =
    !deliveryLoading &&
    !deliveryError &&
    deliveryContextReady &&
    hasUsableDeliveryQuote(
      deliveryResult,
    ) &&
    deliveryMatchesCart(
      deliveryResult,
      baseSummary,
      selectedPincode,
      selectedDeliveryMethod,
    );

  // ========================================
  // SHIPPING CHARGE
  // ========================================

  const effectiveDeliveryCharge =
    validDeliveryQuote
      ? safeAmount(
          deliveryResult?.deliveryCharge,
        )
      : 0;

  // ========================================
  // COD CHARGE
  // ========================================

  const effectiveCodCharge =
    validDeliveryQuote
      ? safeAmount(
          deliveryResult?.codCharge,
        )
      : 0;

  // ========================================
  // DELIVERY STATUS
  // ========================================

  const deliveryPending =
    !isEmpty &&
    !validDeliveryQuote;

  const deliveryEstimated =
    validDeliveryQuote &&
    deliveryResult?.status ===
      "estimated";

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

        taxAmount:
          effectiveTaxAmount,

        appliedCoupon:
          validatedCoupon,
      },
    );

  // ========================================
  // COMPONENT STATE
  // ========================================

  const isLoading =
    loading ||
    cartLoading ||
    checkoutProcessing;

  const isDisabled =
    disabled ||
    isLoading ||
    isCheckingOut ||
    isCouponProcessing;

  // ========================================
  // PINCODE CHANGE
  // ========================================

  const handlePincodeChange = (
    nextPincode: string,
  ) => {
    if (isDisabled) {
      return;
    }

    const normalized =
      normalizePincode(nextPincode);

    // Uncontrolled mode uses Redux directly.

    if (
      controlledPincode === undefined
    ) {
      sharedDelivery.setPincode(
        normalized,
      );
    }

    setCheckoutError("");

    // Preserve controlled parent callbacks.

    onPincodeChange?.(normalized);
  };

  // ========================================
  // DELIVERY METHOD CHANGE
  // ========================================

  const handleDeliveryMethodChange = (
    method: DeliveryMethod,
  ) => {
    if (isDisabled) {
      return;
    }

    if (
      controlledDeliveryMethod === undefined
    ) {
      sharedDelivery.setDeliveryMethod(
        method,
      );
    }

    setCheckoutError("");

    onDeliveryMethodChange?.(method);
  };

  // ========================================
  // RETRY DELIVERY
  // ========================================

  const handleRetryDelivery = async () => {
    if (
      isDisabled ||
      !deliveryContextReady
    ) {
      return;
    }

    setCheckoutError("");

    try {
      await requestCheckoutDeliveryQuote(
        store,
        {
          force: true,
        },
      );
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to refresh delivery.",
      );
    }
  };

  // ========================================
  // LOAD PUBLIC COUPONS
  // ========================================

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    const loadCoupons = async () => {
      const result =
        getPublicCoupons(coupons).map(
          (coupon) => ({
            id: coupon.id,

            code: coupon.code,

            title: coupon.title,

            description:
              coupon.description,

            discountType:
              coupon.discountType,

            discountValue:
              coupon.discountValue,

            minimumOrderAmount:
              coupon.minimumOrderAmount,

            maximumDiscount:
              coupon.maximumDiscount,

            isActive:
              coupon.isActive,

            expiresAt:
              coupon.expiresAt,
          }),
        );

      await Promise.resolve();

      if (!cancelled) {
        setAvailableCoupons(result);
      }
    };

    void loadCoupons();

    return () => {
      cancelled = true;
    };
  }, [open]);

  // ========================================
  // CLOSE ON ROUTE CHANGE
  // ========================================

  useEffect(() => {
    const previousPath =
      previousPathRef.current;

    previousPathRef.current =
      pathname;

    if (
      open &&
      closeOnRouteChange &&
      previousPath !== pathname
    ) {
      onClose();
    }
  }, [
    pathname,
    open,
    closeOnRouteChange,
    onClose,
  ]);

  // ========================================
  // NATIVE DIALOG MANAGEMENT
  // ========================================

  useEffect(() => {
    const dialog =
      dialogRef.current;

    if (!dialog) {
      return;
    }

    if (
      open &&
      !dialog.open
    ) {
      dialog.showModal();
    }

    if (
      !open &&
      dialog.open
    ) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  // ========================================
  // BACKGROUND SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  // ========================================
  // CLOSE DRAWER
  // ========================================

  const handleClose = () => {
    setCheckoutError("");

    onClose();
  };

  // ========================================
  // CART CHANGE HANDLER
  // ========================================

  const handleCartChange = () => {
    setCheckoutError("");

    onCartChange?.();
  };

  // ========================================
  // APPLY COUPON
  // ========================================

  const handleApplyCoupon = async (
    rawCode: string,
  ): Promise<CouponActionResult> => {
    if (
      couponRequestRef.current ||
      checkoutRequestRef.current ||
      disabled ||
      loading
    ) {
      return {
        success: false,

        message:
          "Please wait for the current operation.",
      };
    }

    const latestState =
      store.getState();

    if (
      latestState.cart.loading ||
      latestState.checkout.isProcessing
    ) {
      return {
        success: false,

        message:
          "Your cart is updating. Please try again.",
      };
    }

    if (
      latestState.checkout.orderId
    ) {
      return {
        success: false,

        message:
          "Please start a new checkout from your shopping cart.",
      };
    }

    // ======================================
    // NORMALIZE COUPON
    // ======================================

    const code =
      normalizeCouponCode(rawCode);

    if (!code) {
      return {
        success: false,

        message:
          "Please enter a coupon code.",
      };
    }

    if (
      !/^[A-Z0-9_-]{1,50}$/.test(code)
    ) {
      return {
        success: false,

        message:
          "Please enter a valid coupon code.",
      };
    }

    const latestItems =
      latestState.cart.items;

    // ======================================
    // EMPTY CART VALIDATION
    // ======================================

    if (!latestItems.length) {
      return {
        success: false,

        message:
          "Your shopping bag is empty.",
      };
    }

    // ======================================
    // STOCK VALIDATION
    // ======================================

    const latestStatistics =
      getCartListStatistics(
        latestItems,
      );

    if (
      latestStatistics.hasUnavailableProducts
    ) {
      return {
        success: false,

        message:
          "Please update unavailable products before applying a coupon.",
      };
    }

    // ======================================
    // DUPLICATE COUPON VALIDATION
    // ======================================

    if (
      normalizeCouponCode(
        latestState.checkout.appliedCoupon
          ?.code,
      ) === code
    ) {
      return {
        success: false,

        message:
          "This coupon is already applied.",
      };
    }

    couponRequestRef.current = true;

    setIsCouponProcessing(true);

    setCheckoutError("");

    try {
      // ====================================
      // CUSTOM PARENT COUPON HANDLER
      // ====================================

      if (couponProps?.onApply) {
        const customResult =
          await couponProps.onApply(code);

        if (!customResult.success) {
          return customResult;
        }

        const currentCoupon =
          store.getState().checkout.appliedCoupon;

        if (
          !currentCoupon ||
          normalizeCouponCode(
            currentCoupon.code,
          ) !== code
        ) {
          return {
            success: false,

            message:
              "The coupon was not synchronized with your shopping cart.",
          };
        }

        onCartChange?.();

        return customResult;
      }

      // ====================================
      // LATEST MERCHANDISE TOTALS
      // ====================================

      const latestSummary =
        calculateCartSummary(
          latestItems,
        );

      // ====================================
      // VALIDATE COUPON SERVICE
      // ====================================

      const result =
        validateCoupon(
          coupons,
          {
            code,

            items:
              latestItems,

            subtotal:
              latestSummary.subtotal,

            userId:
              latestState.auth.user?.id,

            appliedCouponCode:
              latestState.checkout
                .appliedCoupon?.code,
          },
        );

      if (!result.success) {
        return {
          success: false,

          message:
            result.message,
        };
      }

      // ====================================
      // SYNCHRONIZE BASE CART
      // ====================================

      dispatch(
        syncCartSummary({
          totalItems:
            latestSummary.totalProducts,

          totalQuantity:
            latestSummary.totalQuantity,

          subtotal:
            latestSummary.subtotal,

          originalTotal:
            latestSummary.originalTotal,

          items:
            latestItems,

          userId:
            latestState.auth.user?.id,
        }),
      );

      dispatch(
        setTaxAmount(
          safeAmount(taxAmount),
        ),
      );

      // ====================================
      // APPLY VALIDATED COUPON
      // ====================================

      dispatch(
        applyValidatedCoupon({
          code,

          items:
            latestItems,

          userId:
            latestState.auth.user?.id,
        }),
      );

      // ====================================
      // VERIFY REDUX COUPON
      // ====================================

      const updatedCheckout =
        store.getState().checkout;

      const updatedCoupon =
        updatedCheckout.appliedCoupon;

      if (
        updatedCheckout.error ||
        !updatedCoupon ||
        normalizeCouponCode(
          updatedCoupon.code,
        ) !== code
      ) {
        return {
          success: false,

          message:
            updatedCheckout.error ??
            "Unable to apply this coupon.",
        };
      }

      // ====================================
      // VERIFY COUPON DISCOUNT
      // ====================================

      if (
        !amountsMatch(
          updatedCheckout.summary
            .couponDiscount,

          result.discountAmount,
        )
      ) {
        dispatch(removeCoupon());

        return {
          success: false,

          message:
            "Coupon totals could not be synchronized. Please try again.",
        };
      }

      // The Redux delivery hook observes
      // the updated coupon discount and
      // recalculates the delivery quote.

      onCartChange?.();

      return {
        success: true,

        message:
          result.message,
      };
    } catch (error) {
      return {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to apply coupon. Please try again.",
      };
    } finally {
      couponRequestRef.current = false;

      setIsCouponProcessing(false);
    }
  };

  // ========================================
  // REMOVE COUPON
  // ========================================

  const handleRemoveCoupon =
    async (): Promise<CouponActionResult> => {
      if (
        couponRequestRef.current ||
        checkoutRequestRef.current ||
        disabled ||
        loading
      ) {
        return {
          success: false,

          message:
            "Please wait for the current operation.",
        };
      }

      const latestState =
        store.getState();

      if (
        latestState.cart.loading ||
        latestState.checkout.isProcessing ||
        latestState.checkout.orderId
      ) {
        return {
          success: false,

          message:
            "Your checkout is currently locked.",
        };
      }

      if (
        !latestState.checkout.appliedCoupon
      ) {
        return {
          success: true,

          message:
            "No coupon is currently applied.",
        };
      }

      couponRequestRef.current = true;

      setIsCouponProcessing(true);

      setCheckoutError("");

      try {
        // ==================================
        // CUSTOM REMOVE HANDLER
        // ==================================

        if (couponProps?.onRemove) {
          const customResult =
            await couponProps.onRemove();

          if (!customResult.success) {
            return customResult;
          }

          if (
            store.getState().checkout
              .appliedCoupon
          ) {
            return {
              success: false,

              message:
                "The coupon could not be removed from your shopping cart.",
            };
          }

          onCartChange?.();

          return customResult;
        }

        // ==================================
        // REMOVE REDUX COUPON
        // ==================================

        dispatch(removeCoupon());

        const updatedCheckout =
          store.getState().checkout;

        if (
          updatedCheckout.appliedCoupon ||
          updatedCheckout.summary
            .couponDiscount > 0
        ) {
          return {
            success: false,

            message:
              updatedCheckout.error ??
              "Unable to remove coupon.",
          };
        }

        // Delivery is automatically
        // recalculated from the new totals.

        onCartChange?.();

        return {
          success: true,

          message:
            "Coupon removed successfully.",
        };
      } catch (error) {
        return {
          success: false,

          message:
            error instanceof Error
              ? error.message
              : "Unable to remove coupon.",
        };
      } finally {
        couponRequestRef.current = false;

        setIsCouponProcessing(false);
      }
    };

  // ========================================
  // COUPON INPUT CONFIGURATION
  // ========================================

  const drawerCouponProps: Omit<
    CouponInputProps,
    "subtotal" | "appliedCoupon" | "variant"
  > = {
    ...couponProps,

    availableCoupons:
      couponProps?.availableCoupons ??
      availableCoupons,

    onApply:
      handleApplyCoupon,

    onRemove:
      handleRemoveCoupon,

    showAvailableCoupons:
      couponProps?.showAvailableCoupons ??
      true,

    loading:
      isCouponProcessing ||
      Boolean(couponProps?.loading),

    disabled:
      disabled ||
      isLoading ||
      isCheckingOut ||
      Boolean(couponProps?.disabled),
  };

  // ========================================
  // CHECKOUT HANDLER
  // ========================================

  const handleCheckout = async (
    requestedSummary: CartSummaryValues,
  ) => {
    if (
      checkoutRequestRef.current ||
      couponRequestRef.current ||
      disabled ||
      loading ||
      !onCheckout
    ) {
      return;
    }

    setCheckoutError("");

    // ======================================
    // READ LATEST REDUX STATE
    // ======================================

    const latestState =
      store.getState();

    const latestCart =
      latestState.cart;

    const latestItems =
      latestCart.items;

    // ======================================
    // VALIDATE LOADING
    // ======================================

    if (
      latestCart.loading ||
      latestState.checkout.isProcessing
    ) {
      setCheckoutError(
        "Your cart is updating. Please try again.",
      );

      return;
    }

    // ======================================
    // VALIDATE COMPLETED CHECKOUT
    // ======================================

    if (
      latestState.checkout.orderId
    ) {
      setCheckoutError(
        "Please start a new checkout from your shopping cart.",
      );

      return;
    }

    // ======================================
    // VALIDATE EMPTY CART
    // ======================================

    if (!latestItems.length) {
      setCheckoutError(
        "Your shopping bag is empty.",
      );

      return;
    }

    // ======================================
    // VALIDATE STOCK
    // ======================================

    const latestStatistics =
      getCartListStatistics(
        latestItems,
      );

    if (
      latestStatistics.hasUnavailableProducts
    ) {
      setCheckoutError(
        "Some products are unavailable or exceed available stock. Please update your cart.",
      );

      return;
    }

    // ======================================
    // REVALIDATE COUPON
    // ======================================

    const latestActiveCoupon =
      getActiveDrawerCoupon(
        latestState.checkout.appliedCoupon,

        latestState.checkout.orderId,
      );

    const latestValidatedCoupon =
      getValidatedCartCoupon(
        latestItems,

        latestActiveCoupon,
      );

    if (
      latestActiveCoupon &&
      !latestValidatedCoupon
    ) {
      setCheckoutError(
        "Your coupon is no longer applicable. Remove it or apply another coupon.",
      );

      return;
    }

    // ======================================
    // CALCULATE CURRENT BASE SUMMARY
    // ======================================

    const latestBaseSummary =
      calculateCartSummary(
        latestItems,
        {
          taxAmount:
            safeAmount(taxAmount),

          appliedCoupon:
            latestValidatedCoupon,
        },
      );

    // ======================================
    // PREVENT DUPLICATE CHECKOUT
    // ======================================

    checkoutRequestRef.current = true;

    setIsCheckingOut(true);

    try {
      // ====================================
      // SYNC BASE CART BEFORE REQUEST
      // ====================================

      dispatch(
        syncCartSummary({
          totalItems:
            latestBaseSummary.totalProducts,

          totalQuantity:
            latestBaseSummary.totalQuantity,

          subtotal:
            latestBaseSummary.subtotal,

          originalTotal:
            latestBaseSummary.originalTotal,

          items:
            latestItems,

          userId:
            latestState.auth.user?.id,
        }),
      );

      dispatch(
        setTaxAmount(
          safeAmount(taxAmount),
        ),
      );

      const requestState =
        store.getState();

      // ====================================
      // VERIFY REQUEST CONTEXT
      // ====================================

      if (
        !baseSummaryMatches(
          latestBaseSummary,

          requestState.checkout.summary,
        )
      ) {
        setCheckoutError(
          "Your cart totals have changed. Please review your shopping bag.",
        );

        return;
      }

      const requestedPincode =
        selectCheckoutPincode(
          requestState,
        );

      const requestedMethod =
        selectCheckoutDeliveryMethod(
          requestState,
        );

      const requestedPaymentMethod =
        requestState.checkout.paymentMethod;

      // ====================================
      // REQUEST FRESH REDUX DELIVERY QUOTE
      // ====================================

      await requestCheckoutDeliveryQuote(
        store,
        {
          force: true,
        },
      );

      // ====================================
      // READ VALIDATED REDUX RESULT
      // ====================================

      const currentState =
        store.getState();

      const latestDeliveryResult =
        selectCheckoutDeliveryResult(
          currentState,
        );

      if (
        !hasUsableDeliveryQuote(
          latestDeliveryResult,
        )
      ) {
        setCheckoutError(
          selectCheckoutDeliveryError(
            currentState,
          ) ??
          latestDeliveryResult?.error?.message ??
          latestDeliveryResult?.message ??
          "Delivery is unavailable for this order.",
        );

        return;
      }

      // ====================================
      // PREVENT STALE CART REQUEST
      // ====================================

      const couponChanged =
        normalizeCouponCode(
          currentState.checkout.appliedCoupon
            ?.code,
        ) !==
          normalizeCouponCode(
            requestState.checkout.appliedCoupon
              ?.code,
          ) ||

        !amountsMatch(
          safeAmount(
            currentState.checkout.appliedCoupon
              ?.discountAmount,
          ),

          safeAmount(
            requestState.checkout.appliedCoupon
              ?.discountAmount,
          ),
        );

      const currentPincode =
        selectCheckoutPincode(
          currentState,
        );

      const currentMethod =
        selectCheckoutDeliveryMethod(
          currentState,
        );

      const deliverySelectionChanged =
        currentPincode !==
          requestedPincode ||

        (
          requestedMethod !== null &&
          requestedMethod !== undefined &&
          currentMethod !==
            requestedMethod
        ) ||

        currentState.checkout.paymentMethod !==
          requestedPaymentMethod;

      if (
        currentState.cart.items !== latestItems ||
        currentState.cart.loading ||
        currentState.checkout.isProcessing ||
        currentState.checkout.orderId ||
        currentState.auth.user?.id !==
          requestState.auth.user?.id ||
        couponChanged ||
        deliverySelectionChanged
      ) {
        setCheckoutError(
          "Your cart changed during delivery calculation. Please review the updated total.",
        );

        return;
      }

      // ====================================
      // VERIFY DELIVERY RESULT CONTEXT
      // ====================================

      if (
        !deliveryMatchesCart(
          latestDeliveryResult,

          latestBaseSummary,

          currentPincode,

          currentMethod ?? undefined,
        )
      ) {
        setCheckoutError(
          "Delivery information changed. Please refresh your order total.",
        );

        return;
      }

      // ====================================
      // CALCULATE FINAL SUMMARY
      // ====================================

      const finalSummary =
        calculateCartSummary(
          latestItems,
          {
            deliveryCharge:
              safeAmount(
                latestDeliveryResult.deliveryCharge,
              ),

            codCharge:
              safeAmount(
                latestDeliveryResult.codCharge,
              ),

            taxAmount:
              safeAmount(taxAmount),

            appliedCoupon:
              latestValidatedCoupon,
          },
        );

      // ====================================
      // VALIDATE FINAL AMOUNT
      // ====================================

      if (
        !Number.isFinite(
          finalSummary.totalAmount,
        ) ||
        finalSummary.totalAmount < 0
      ) {
        setCheckoutError(
          "Unable to calculate your order total.",
        );

        return;
      }

      // ====================================
      // COMPARE DELIVERY SERVICE TOTAL
      // ====================================

      if (
        latestDeliveryResult.totalAmount ===
          null ||

        !amountsMatch(
          finalSummary.totalAmount,

          latestDeliveryResult.totalAmount,
        )
      ) {
        setCheckoutError(
          "Delivery and cart totals could not be synchronized.",
        );

        return;
      }

      // ====================================
      // COMPARE DISPLAYED CART SUMMARY
      // ====================================

      if (
        !summariesMatch(
          requestedSummary,

          finalSummary,
        )
      ) {
        setCheckoutError(
          "Your cart total has changed. Please review the updated price and try again.",
        );

        return;
      }

      // ====================================
      // VERIFY REDUX CHECKOUT TOTALS
      // ====================================

      const updatedCheckout =
        store.getState().checkout;

      if (
        !checkoutSummaryMatches(
          finalSummary,

          updatedCheckout.summary,
        )
      ) {
        setCheckoutError(
          "Your checkout total has changed. Please review your cart.",
        );

        return;
      }

      // ====================================
      // PROCEED TO CHECKOUT
      // ====================================

      // Estimated delivery allows entering
      // checkout. A confirmed serviceable
      // pincode is required before ordering.

      await onCheckout(finalSummary);

      handleClose();
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to proceed to checkout. Please try again.",
      );
    } finally {
      checkoutRequestRef.current = false;

      setIsCheckingOut(false);
    }
  };

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <dialog
      ref={dialogRef}

      aria-labelledby={titleId}

      aria-describedby={
        showHeader && description
          ? descriptionId
          : undefined
      }

      aria-modal="true"

      aria-busy={
        isLoading ||
        isCheckingOut ||
        isCouponProcessing ||
        deliveryLoading
      }

      onCancel={(event) => {
        event.preventDefault();

        if (closeOnEscape) {
          handleClose();
        }
      }}

      onClick={(event) => {
        if (
          closeOnOverlayClick &&
          event.target ===
            event.currentTarget
        ) {
          handleClose();
        }
      }}

      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 outline-none backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
    >
      <AnimatePresence initial={false}>
        {open && (
          <motion.aside
            key="ruby-watch-cart-drawer"

            initial={
              enableAnimation
                ? {
                    x: "100%",
                    opacity: 0.8,
                  }
                : false
            }

            animate={{
              x: 0,

              opacity: 1,
            }}

            exit={{
              x: "100%",

              opacity: 0,
            }}

            transition={{
              duration:
                enableAnimation
                  ? 0.3
                  : 0,

              ease: "easeOut",
            }}

            className={[
              "absolute inset-y-0 right-0",

              "flex h-full w-full",

              "min-h-0 flex-col",

              "overflow-hidden",

              "bg-[#F5F1EC]",

              "shadow-2xl",

              getCartDrawerWidth(size),

              className,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {/* ============================
                DRAWER HEADER
            ============================ */}

            {showHeader ? (
              <CartDrawerHeader
                title={title}

                description={description}

                totalProducts={totalProducts}

                totalQuantity={totalQuantity}

                showCount={showCount}

                titleId={titleId}

                descriptionId={descriptionId}

                onClose={handleClose}
              />
            ) : (
              <div className="flex shrink-0 items-center justify-between border-b border-[#DED9D3] bg-white px-4 py-3">
                <h2
                  id={titleId}

                  className="text-base font-semibold text-[#0D0D0D]"
                >
                  {title}
                </h2>

                <button
                  type="button"

                  onClick={handleClose}

                  aria-label="Close cart"

                  className="rounded-full p-2 text-[#800020] hover:bg-[#F5F1EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]"
                >
                  <X size={20} />
                </button>
              </div>
            )}

            {/* ============================
                SCROLLABLE DRAWER BODY
            ============================ */}

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">

              {/* Checkout error */}

              <AnimatePresence initial={false}>
                {checkoutError && (
                  <motion.div
                    role="alert"

                    initial={
                      enableAnimation
                        ? {
                            opacity: 0,
                            y: -5,
                          }
                        : false
                    }

                    animate={{
                      opacity: 1,

                      y: 0,
                    }}

                    exit={{
                      opacity: 0,
                    }}

                    transition={{
                      duration:
                        enableAnimation
                          ? 0.2
                          : 0,
                    }}

                    className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                  >
                    <AlertCircle
                      size={17}

                      aria-hidden="true"

                      className="shrink-0"
                    />

                    <p className="min-w-0 flex-1 break-words leading-relaxed">
                      {checkoutError}
                    </p>

                    <button
                      type="button"

                      aria-label="Dismiss error"

                      onClick={() =>
                        setCheckoutError("")
                      }

                      className="shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ==========================
                  ACTIVE COUPON STATUS
              ========================== */}

              {!isEmpty &&
                activeCoupon &&
                (
                  !hasInvalidCoupon ||
                  !showSummary
                ) && (
                  <DrawerCouponStatus
                    coupon={activeCoupon}

                    discountAmount={
                      summary.couponDiscount
                    }

                    invalid={hasInvalidCoupon}
                  />
                )}

              {/* ==========================
                  CART PRODUCTS
              ========================== */}

              <CartList
                variant="compact"

                title="Your Products"

                showHeader={!isEmpty}

                showCount={showCount}

                showClearCart={showClearCart}

                showContinueShopping={false}

                showWishlist={showWishlist}

                showStock={showStock}

                showDiscount={showDiscount}

                showEmptyState={true}

                showFeedback={true}

                showStockWarning={true}

                confirmBeforeRemove={false}

                confirmBeforeClear={true}

                shoppingHref={shoppingHref}

                loading={isLoading}

                disabled={isDisabled}

                animated={enableAnimation}

                onItemRemove={
                  handleCartChange
                }

                onQuantityChange={
                  handleCartChange
                }

                onMoveToWishlist={
                  handleCartChange
                }

                onClearCart={
                  handleCartChange
                }

                onNavigate={handleClose}
              />

              {/* ==========================
                  REDUX CART SUMMARY
              ========================== */}

              {!isEmpty &&
                showSummary && (
                  <div className="mt-4">
                    <CartSummary
                      variant="compact"

                      title="Price Details"

                      taxAmount={
                        effectiveTaxAmount
                      }

                      // Shared Redux result.

                      deliveryResult={
                        deliveryResult
                      }

                      deliveryLoading={
                        deliveryLoading
                      }

                      deliveryError={
                        deliveryError
                      }

                      paymentMethod={
                        sharedDelivery.paymentMethod ??
                        undefined
                      }

                      pincode={
                        selectedPincode
                      }

                      deliveryMethod={
                        selectedDeliveryMethod
                      }

                      onPincodeChange={
                        controlledPincode === undefined ||
                        onPincodeChange
                          ? handlePincodeChange
                          : undefined
                      }

                      onDeliveryMethodChange={
                        controlledDeliveryMethod === undefined ||
                        onDeliveryMethodChange
                          ? handleDeliveryMethodChange
                          : undefined
                      }

                      onRetryDelivery={
                        handleRetryDelivery
                      }

                      showDeliveryOptions={
                        showDeliveryOptions
                      }

                      showPincodeInput={
                        showPincodeInput
                      }

                      appliedCoupon={
                        activeCoupon
                      }

                      couponProps={
                        drawerCouponProps
                      }

                      showHeader={true}

                      showCoupon={showCoupon}

                      showSavings={true}

                      showTax={
                        effectiveTaxAmount > 0
                      }

                      showDelivery={true}

                      showFreeDeliveryProgress={
                        showFreeDeliveryProgress
                      }

                      showSecurity={false}

                      showPaymentMethods={false}

                      showContinueShopping={false}

                      showStockWarning={true}

                      showCheckoutButton={
                        showCheckout
                      }

                      checkoutHref={
                        onCheckout
                          ? checkoutHref
                          : cartHref
                      }

                      checkoutButtonText={
                        isCheckingOut
                          ? "Please Wait..."
                          : onCheckout
                            ? "Proceed to Checkout"
                            : "Review Cart & Checkout"
                      }

                      shoppingHref={
                        shoppingHref
                      }

                      sticky={false}

                      loading={
                        isLoading ||
                        isCheckingOut
                      }

                      disabled={
                        isDisabled ||
                        Boolean(checkoutOrderId)
                      }

                      animated={
                        enableAnimation
                      }

                      onCheckout={
                        onCheckout
                          ? handleCheckout
                          : undefined
                      }

                      onNavigate={
                        handleClose
                      }
                    />
                  </div>
                )}

              {/* ==========================
                  FALLBACK DELIVERY INFO
              ========================== */}

              {!isEmpty &&
                !showSummary && (
                  <CartDrawerDeliveryInformation
                    result={deliveryResult}

                    loading={deliveryLoading}

                    error={deliveryError}
                  />
                )}
            </div>

            {/* ============================
                FIXED DRAWER FOOTER
            ============================ */}

            {!isEmpty ? (
              <CartDrawerFooter
                summary={summary}

                deliveryPending={
                  deliveryPending
                }

                deliveryEstimated={
                  deliveryEstimated
                }

                deliveryLoading={
                  deliveryLoading
                }

                deliveryError={
                  deliveryError
                }

                cartHref={cartHref}

                shoppingHref={shoppingHref}

                showViewCart={
                  showViewCart
                }

                showContinueShopping={
                  showContinueShopping
                }

                showSecurity={
                  showSecurity
                }

                hasUnavailableProducts={
                  hasUnavailableProducts
                }

                hasInvalidCoupon={
                  hasInvalidCoupon
                }

                disabled={
                  isDisabled
                }

                onClose={handleClose}
              />
            ) : (
              <div className="shrink-0 border-t border-[#DED9D3] bg-white px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <button
                  type="button"

                  onClick={handleClose}

                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#600018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]"
                >
                  <ArrowLeft
                    size={18}

                    aria-hidden="true"
                  />

                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </dialog>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CartDrawer;