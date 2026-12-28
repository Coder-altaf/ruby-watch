"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Home,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  MapPin,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Truck,
  RotateCcw,
  AlertCircle,
  Package,
  X,
  LockKeyhole,
  Loader2,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import CartList, {
  CartListSkeleton,
  getCartListStatistics,
} from "@/components/cart/CartList";

import CartSummary, {
  CartSummarySkeleton,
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
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  syncCartSummary,
  setTaxAmount,
  setCheckoutStep,
  applyValidatedCoupon,
  removeCoupon,
  resetCheckout,
  selectAppliedCoupon,
  clearCheckoutMessages,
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

import { coupons } from "@/data/coupons";

import {
  getPublicCoupons,
  revalidateCartCoupon,
} from "@/services/coupon.service";

import type {
  CartItem,
} from "@/types/cart";

import type {
  CheckoutCoupon,
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DeliveryMethod,
  DeliveryCalculationResult,
} from "@/types/delivery";

// CART PAGE TYPES

export interface CartPageProps {
  title?: string;
  description?: string;

  shoppingHref?: string;
  checkoutHref?: string;

  showBreadcrumb?: boolean;
  showHeader?: boolean;
  showShoppingProgress?: boolean;
  showBenefits?: boolean;
  showCoupon?: boolean;
  showStockWarning?: boolean;
  showMobileCheckout?: boolean;
  showDeliveryOptions?: boolean;
  showPincodeInput?: boolean;
  showFreeDeliveryProgress?: boolean;

  freeDeliveryThreshold?: number;
  deliveryCharge?: number;
  taxAmount?: number;

  pincode?: string;
  deliveryMethod?: DeliveryMethod;

  onPincodeChange?: (pincode: string) => void;
  onDeliveryMethodChange?: (method: DeliveryMethod) => void;

  appliedCoupon?: AppliedCartCoupon | null;

  couponProps?: Omit<
    CouponInputProps,
    "subtotal" | "appliedCoupon" | "variant"
  >;

  loading?: boolean;
  animated?: boolean;
  className?: string;
}

// SHOPPING STEPS

const shoppingSteps = [
  {
    id: "cart",
    title: "Shopping Bag",
    mobileTitle: "Cart",
    icon: ShoppingBag,
  },
  {
    id: "address",
    title: "Delivery Address",
    mobileTitle: "Address",
    icon: MapPin,
  },
  {
    id: "payment",
    title: "Payment",
    mobileTitle: "Payment",
    icon: CreditCard,
  },
  {
    id: "confirmation",
    title: "Confirmation",
    mobileTitle: "Done",
    icon: CheckCircle2,
  },
];

const shoppingBenefits = [
  {
    id: "delivery",
    title: "Delivery Options",
    description: "Check availability for your pincode.",
    icon: Truck,
  },
  {
    id: "returns",
    title: "Return Options",
    description: "Eligibility depends on the product.",
    icon: RotateCcw,
  },
  {
    id: "checkout",
    title: "Order Review",
    description: "Review details before confirming payment.",
    icon: ShieldCheck,
  },
];

// HELPERS

function getSafeAmount(
  amount?: number | null,
  fallback = 0,
): number {
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return fallback;
  }

  return Math.round(
    (amount + Number.EPSILON) * 100,
  ) / 100;
}

function normalizeCouponCode(code?: string): string {
  return code?.trim().toUpperCase() ?? "";
}

function normalizePincode(pincode: string): string {
  return pincode.replace(/\D/g, "").slice(0, 6);
}

function amountsMatch(first: number, second: number): boolean {
  return (
    Number.isFinite(first) &&
    Number.isFinite(second) &&
    Math.round(first * 100) === Math.round(second * 100)
  );
}

function getAppliedCartCoupon(
  coupon: CheckoutCoupon | null,
): AppliedCartCoupon | null {
  if (!coupon) return null;

  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount: getSafeAmount(coupon.discountAmount),
    minimumOrderAmount: coupon.minimumOrderAmount,
    maximumDiscount: coupon.maximumDiscount,
  };
}

function hasValidDeliveryResult(
  result: DeliveryCalculationResult | null,
): result is DeliveryCalculationResult & {
  success: true;
  status: "available" | "estimated";
} {
  if (!result || !result.success) return false;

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

  const codCharge = result.codCharge ?? 0;

  if (!Number.isFinite(codCharge) || codCharge < 0) {
    return false;
  }

  const expectedTotal =
    result.subtotal -
    result.couponDiscount +
    result.deliveryCharge +
    codCharge +
    result.taxAmount;

  return amountsMatch(expectedTotal, result.totalAmount);
}

function baseSummaryMatches(
  cartSummary: CartSummaryValues,
  checkoutSummary: CheckoutSummary,
): boolean {
  return (
    cartSummary.totalProducts === checkoutSummary.totalItems &&
    cartSummary.totalQuantity === checkoutSummary.totalQuantity &&
    amountsMatch(cartSummary.subtotal, checkoutSummary.subtotal) &&
    amountsMatch(cartSummary.originalTotal, checkoutSummary.originalTotal) &&
    amountsMatch(cartSummary.productDiscount, checkoutSummary.productDiscount) &&
    amountsMatch(cartSummary.couponDiscount, checkoutSummary.couponDiscount) &&
    amountsMatch(cartSummary.taxAmount, checkoutSummary.taxAmount)
  );
}

function deliveryMatchesCart(
  result: DeliveryCalculationResult,
  summary: CartSummaryValues,
  pincode: string,
  method?: DeliveryMethod,
): boolean {
  return (
    amountsMatch(result.subtotal, summary.subtotal) &&
    amountsMatch(result.couponDiscount, summary.couponDiscount) &&
    amountsMatch(result.taxAmount, summary.taxAmount) &&
    result.pincode === (pincode.trim() || null) &&
    (method === undefined || result.method === method)
  );
}

function cartSummariesMatch(
  first: CartSummaryValues,
  second: CartSummaryValues,
): boolean {
  return (
    first.totalProducts === second.totalProducts &&
    first.totalQuantity === second.totalQuantity &&
    amountsMatch(first.originalTotal, second.originalTotal) &&
    amountsMatch(first.subtotal, second.subtotal) &&
    amountsMatch(first.productDiscount, second.productDiscount) &&
    amountsMatch(first.couponDiscount, second.couponDiscount) &&
    amountsMatch(first.totalDiscount, second.totalDiscount) &&
    amountsMatch(first.deliveryCharge, second.deliveryCharge) &&
    amountsMatch(first.codCharge ?? 0, second.codCharge ?? 0) &&
    amountsMatch(first.taxAmount, second.taxAmount) &&
    amountsMatch(first.totalAmount, second.totalAmount)
  );
}

function checkoutSummaryMatches(
  summary: CartSummaryValues,
  checkoutSummary: CheckoutSummary,
): boolean {
  return (
    baseSummaryMatches(summary, checkoutSummary) &&
    amountsMatch(summary.totalDiscount, checkoutSummary.totalDiscount) &&
    amountsMatch(summary.deliveryCharge, checkoutSummary.deliveryCharge) &&
    amountsMatch(summary.codCharge ?? 0, checkoutSummary.codCharge ?? 0) &&
    amountsMatch(summary.totalAmount, checkoutSummary.totalAmount)
  );
}

// BREADCRUMB

export function CartPageBreadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-[#706660] sm:text-sm"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 hover:text-[#800020] focus-visible:underline"
      >
        <Home size={14} aria-hidden="true" />
        Home
      </Link>

      <ChevronRight size={13} className="text-[#B0A49C]" />

      <Link
        href="/categories"
        className="hover:text-[#800020] focus-visible:underline"
      >
        Shop
      </Link>

      <ChevronRight size={13} className="text-[#B0A49C]" />

      <span
        aria-current="page"
        className="font-semibold text-[#800020]"
      >
        Cart
      </span>
    </nav>
  );
}

// SHOPPING PROGRESS

export function CartShoppingProgress() {
  return (
    <section
      aria-label="Shopping progress"
      className="overflow-hidden rounded-xl border border-[#E7E1DB] bg-white px-2 py-3 sm:px-4 sm:py-4"
    >
      <ol className="mx-auto flex max-w-4xl items-start">
        {shoppingSteps.map((step, index) => {
          const StepIcon = step.icon;
          const active = index === 0;

          return (
            <li
              key={step.id}
              aria-current={active ? "step" : undefined}
              className="relative flex min-w-0 flex-1 flex-col items-center text-center"
            >
              {index < shoppingSteps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-[18px] h-px w-full bg-[#E7E1DB]"
                />
              )}

              <span
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border ${
                  active
                    ? "border-[#800020] bg-[#800020] text-white shadow-sm ring-4 ring-[#800020]/10"
                    : "border-[#E7E1DB] bg-[#FAF8F5] text-[#8B817A]"
                }`}
              >
                <StepIcon
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>

              <span
                className={`mt-2 text-[11px] font-medium sm:hidden ${
                  active ? "text-[#800020]" : "text-[#706660]"
                }`}
              >
                {step.mobileTitle}
              </span>

              <span
                className={`mt-2 hidden text-xs font-medium sm:block ${
                  active ? "text-[#800020]" : "text-[#706660]"
                }`}
              >
                {step.title}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// SHOPPING BENEFITS

export function CartShoppingBenefits() {
  return (
    <section
      aria-label="Shopping information"
      className="grid divide-y divide-[#E7E1DB] overflow-hidden rounded-xl border border-[#E7E1DB] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      {shoppingBenefits.map((benefit) => {
        const BenefitIcon = benefit.icon;

        return (
          <article
            key={benefit.id}
            className="flex min-w-0 items-center gap-3 px-4 py-4 sm:items-start lg:px-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F1EA] text-[#800020]">
              <BenefitIcon
                size={20}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#29221E]">
                {benefit.title}
              </h3>

              <p className="mt-0.5 text-xs leading-relaxed text-[#706660]">
                {benefit.description}
              </p>
            </div>
          </article>
        );
      })}
    </section>
  );
}

// LOADING SKELETON

export function CartPageSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading shopping cart"
      className="min-h-screen bg-[#F8F6F2]"
    >
      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mb-3 h-4 w-40 animate-pulse rounded bg-[#E7E1DB] motion-reduce:animate-none" />

        <div className="mb-4 h-24 animate-pulse rounded-xl bg-[#E7E1DB]/70 motion-reduce:animate-none" />

        <div className="mb-4 h-20 animate-pulse rounded-xl border border-[#E7E1DB] bg-white motion-reduce:animate-none" />

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <CartListSkeleton count={3} />
          <CartSummarySkeleton />
        </div>

        <span className="sr-only">
          Loading your shopping bag...
        </span>
      </div>
    </main>
  );
}

// MOBILE CHECKOUT

interface MobileCheckoutBarProps {
  totalAmount: number;
  totalQuantity: number;
  totalSavings: number;

  deliveryPending?: boolean;
  estimated?: boolean;

  disabled?: boolean;
  loading?: boolean;

  disabledReason?: string;
  onCheckout: () => void;
}

export function MobileCheckoutBar({
  totalAmount,
  totalQuantity,
  totalSavings,
  deliveryPending = false,
  estimated = false,
  disabled = false,
  loading = false,
  disabledReason,
  onCheckout,
}: MobileCheckoutBarProps) {
  const totalLabel = deliveryPending
    ? "Total Before Delivery"
    : estimated
      ? "Estimated Total"
      : "Total Amount";

  return (
    <div
      className="
        sticky bottom-[var(--mobile-navigation-height,0px)]
        z-30 border-t border-[#E7E1DB]
        bg-white/95 px-3 pt-2.5
        pb-[calc(0.625rem+env(safe-area-inset-bottom))]
        shadow-[0_-6px_25px_rgba(62,34,24,0.09)]
        backdrop-blur-md lg:hidden
      "
    >
      {disabledReason && !loading && (
        <p
          role="status"
          className="mx-auto mb-2 max-w-2xl text-xs leading-snug text-amber-800"
        >
          {disabledReason}
        </p>
      )}

      <div className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3">
        <div
          aria-live="polite"
          aria-atomic="true"
          className="min-w-0"
        >
          <p className="text-[11px] font-medium leading-tight text-[#706660]">
            {totalLabel} · {totalQuantity.toLocaleString("en-IN")}{" "}
            {totalQuantity === 1 ? "item" : "items"}
          </p>

          <p className="mt-0.5 break-words text-xl font-bold leading-tight tabular-nums text-[#800020] sm:text-2xl">
            {formatCartPrice(totalAmount)}
          </p>

          {totalSavings > 0 && (
            <p className="mt-0.5 text-[11px] font-medium text-green-700">
              Save {formatCartPrice(totalSavings)}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={disabled || loading}
          aria-busy={loading}
          onClick={onCheckout}
          className="
            flex min-h-12 min-w-0 items-center
            justify-center gap-2 rounded-lg
            bg-[#800020] px-3 py-3
            text-xs font-semibold text-white
            shadow-sm transition-colors
            hover:bg-[#600018]
            disabled:cursor-not-allowed
            disabled:bg-[#E7E1DB]
            disabled:text-[#8B817A]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#B88B39]
            focus-visible:ring-offset-2
            sm:text-sm
          "
        >
          {loading ? (
            <Loader2
              size={16}
              className="shrink-0 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <LockKeyhole
              size={15}
              className="shrink-0"
              aria-hidden="true"
            />
          )}

          <span>{loading ? "Please Wait" : "Checkout"}</span>

          {!loading && (
            <ArrowRight
              size={15}
              className="hidden shrink-0 min-[360px]:block"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </div>
  );
}

// CART HEADER

interface CartPageHeaderProps {
  title: string;
  description: string;
  totalProducts: number;
  totalQuantity: number;
  animated: boolean;
}

function CartPageHeader({
  title,
  description,
  totalProducts,
  totalQuantity,
  animated,
}: CartPageHeaderProps) {
  return (
    <motion.section
      initial={animated ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: animated ? 0.25 : 0 }}
      className="
        mb-4 flex min-w-0 items-center
        justify-between gap-3 rounded-xl
        border border-[#E7E1DB] bg-white
        px-4 py-4 sm:gap-6 sm:px-6 sm:py-5
      "
    >
      <div className="min-w-0 border-l-2 border-[#B88B39] pl-3 sm:pl-4">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#800020] sm:text-3xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#706660] sm:text-sm">
            {description}
          </p>
        )}
      </div>

      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex shrink-0 items-center gap-2 rounded-lg bg-[#F7F1EA] px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3"
      >
        <ShoppingBag
          size={23}
          strokeWidth={1.6}
          className="hidden text-[#800020] sm:block"
          aria-hidden="true"
        />

        <div>
          <p className="text-xs font-semibold tabular-nums text-[#800020] sm:text-sm">
            {totalQuantity.toLocaleString("en-IN")}{" "}
            {totalQuantity === 1 ? "item" : "items"}
          </p>

          {totalProducts !== totalQuantity && (
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#706660] sm:text-xs">
              <Package size={11} aria-hidden="true" />

              {totalProducts.toLocaleString("en-IN")}{" "}
              {totalProducts === 1 ? "product" : "products"}
            </p>
          )}
        </div>
      </div>
    </motion.section>
  );
}

// ERROR MESSAGE

function CartCheckoutError({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      <AlertCircle size={20} className="shrink-0" />

      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          Please review your cart
        </p>

        <p className="mt-1 break-words text-xs leading-relaxed sm:text-sm">
          {message}
        </p>
      </div>

      <button
        type="button"
        aria-label="Dismiss error"
        onClick={onDismiss}
        className="shrink-0 rounded-md p-1 hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <X size={18} />
      </button>
    </div>
  );
}

// COUPON SUCCESS

function CartCouponSuccess({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-green-700"
    >
      <CheckCircle2 size={20} className="shrink-0" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          Coupon Update
        </p>

        <p className="mt-1 text-xs leading-relaxed sm:text-sm">
          {message}
        </p>
      </div>

      <button
        type="button"
        aria-label="Dismiss message"
        onClick={onDismiss}
        className="rounded-md p-1 transition-colors hover:bg-green-100"
      >
        <X size={17} />
      </button>
    </div>
  );
}

// CART REVIEW INFORMATION

function CartReviewInformation() {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-[#F1ECE5] px-3 py-3 text-xs leading-relaxed text-[#706660]">
      <ShieldCheck
        size={17}
        className="shrink-0 text-[#800020]"
        aria-hidden="true"
      />

      <p>
        Review your product variants and quantities.
        Final delivery charges and payment options will
        be confirmed during checkout.
      </p>
    </div>
  );
}

// MAIN CART PAGE

export function CartPage({
  title = "Shopping Cart",
  description = "Review your items and delivery options.",

  shoppingHref = "/categories",
  checkoutHref = "/checkout",

  showBreadcrumb = true,
  showHeader = true,
  showShoppingProgress = true,
  showBenefits = true,
  showCoupon = true,
  showStockWarning = true,
  showMobileCheckout = true,
  showDeliveryOptions = true,
  showPincodeInput = true,
  showFreeDeliveryProgress = true,

  taxAmount = 0,

  pincode: controlledPincode,
  deliveryMethod: controlledDeliveryMethod,

  onPincodeChange,
  onDeliveryMethodChange,

  appliedCoupon: externalCoupon = null,
  couponProps: externalCouponProps,

  loading = false,
  animated = true,
  className = "",
}: CartPageProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();
  const store = useAppStore();

  const items = useAppSelector(selectCartItems);

  const cartLoading = useAppSelector(
    (state) => state.cart.loading,
  );

  const checkoutProcessing = useAppSelector(
    (state) => state.checkout.isProcessing,
  );

  const checkoutOrderId = useAppSelector(
    (state) => state.checkout.orderId,
  );

  const reduxCoupon = useAppSelector(selectAppliedCoupon);

  const reduxCheckoutError = useAppSelector(
    (state) => state.checkout.error,
  );

  const checkoutSummary = useAppSelector(
    (state) => state.checkout.summary,
  );

  const reduxPincode = useAppSelector(
    selectCheckoutPincode,
  );

  const reduxDeliveryMethod = useAppSelector(
    selectCheckoutDeliveryMethod,
  );

  const userId = useAppSelector(
    (state) => state.auth.user?.id,
  );

  // LOCAL STATE

  const [checkoutError, setCheckoutError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const [isNavigating, startNavigation] = useTransition();

  const checkoutRequestRef = useRef(false);
  const couponRequestRef = useRef(false);

  const prefersReducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  // CART STATISTICS

  const statistics = getCartListStatistics(items);

  const {
    totalProducts,
    totalQuantity,
    hasUnavailableProducts,
  } = statistics;

  const isEmpty = items.length === 0;

  const isLoading = loading || cartLoading;

  const isBusy =
    isNavigating ||
    checkoutProcessing ||
    isCheckingOut;

  const effectiveTaxAmount = isEmpty
    ? 0
    : getSafeAmount(taxAmount);

  // ACTIVE COUPON

  const activeCoupon = checkoutOrderId
    ? null
    : getAppliedCartCoupon(reduxCoupon);

  const appliedCoupon = getValidatedCartCoupon(
    items,
    activeCoupon,
  );

  const hasInvalidCoupon = Boolean(
    activeCoupon && !appliedCoupon && !isEmpty,
  );

  const baseSummary = calculateCartSummary(items, {
    taxAmount: effectiveTaxAmount,
    appliedCoupon,
  });

  const baseSubtotal = baseSummary.subtotal;
  const baseOriginalTotal = baseSummary.originalTotal;
  const baseTotalProducts = baseSummary.totalProducts;
  const baseTotalQuantity = baseSummary.totalQuantity;

  const reduxCouponCode = reduxCoupon?.code ?? "";
  const reduxCouponDiscount = reduxCoupon?.discountAmount ?? 0;

  // SYNCHRONIZE CART WITH CHECKOUT

  useEffect(() => {
    if (
      isLoading ||
      checkoutProcessing ||
      isCheckingOut ||
      isNavigating
    ) {
      return;
    }

    const currentState = store.getState();

    if (
      currentState.checkout.isProcessing ||
      currentState.cart.loading
    ) {
      return;
    }

    if (
      currentState.cart.items !== items ||
      currentState.auth.user?.id !== userId
    ) {
      return;
    }

    if (currentState.checkout.orderId) {
      if (items.length > 0) {
        dispatch(resetCheckout());
      }

      return;
    }

    if (
      (items.length === 0 || hasUnavailableProducts) &&
      currentState.checkout.appliedCoupon
    ) {
      dispatch(removeCoupon());
    }

    dispatch(
      syncCartSummary({
        totalItems: baseTotalProducts,
        totalQuantity: baseTotalQuantity,
        subtotal: baseSubtotal,
        originalTotal: baseOriginalTotal,
        items,
        userId,
      }),
    );

    dispatch(setTaxAmount(effectiveTaxAmount));
  }, [
    dispatch,
    store,
    items,
    baseTotalProducts,
    baseTotalQuantity,
    baseSubtotal,
    baseOriginalTotal,
    reduxCouponCode,
    reduxCouponDiscount,
    effectiveTaxAmount,
    isLoading,
    checkoutProcessing,
    checkoutOrderId,
    isCheckingOut,
    isNavigating,
    hasUnavailableProducts,
    userId,
  ]);

  // CONTROLLED DELIVERY CONFIGURATION

  useEffect(() => {
    if (checkoutProcessing || checkoutOrderId) {
      return;
    }

    if (controlledPincode !== undefined) {
      const nextPincode = normalizePincode(
        controlledPincode,
      );

      if (
        nextPincode !==
        selectCheckoutPincode(store.getState())
      ) {
        dispatch(setCheckoutPincode(nextPincode));
      }
    }

    if (
      controlledDeliveryMethod !== undefined &&
      controlledDeliveryMethod !==
        selectCheckoutDeliveryMethod(store.getState())
    ) {
      dispatch(
        setCheckoutDeliveryMethod(controlledDeliveryMethod),
      );
    }
  }, [
    controlledPincode,
    controlledDeliveryMethod,
    checkoutProcessing,
    checkoutOrderId,
    dispatch,
    store,
  ]);

  const controlledSelectionReady =
    (
      controlledPincode === undefined ||
      normalizePincode(controlledPincode) === reduxPincode
    ) &&
    (
      controlledDeliveryMethod === undefined ||
      controlledDeliveryMethod === reduxDeliveryMethod
    );

  const deliveryContextReady =
    baseSummaryMatches(baseSummary, checkoutSummary) &&
    controlledSelectionReady;

  // DELIVERY HOOK

  const sharedDelivery = useCheckoutDelivery({
    enabled:
      !isEmpty &&
      !isLoading &&
      !checkoutProcessing &&
      !checkoutOrderId &&
      deliveryContextReady,

    autoCalculate: true,
    watchSettings: true,
  });

  const selectedPincode = sharedDelivery.pincode;

  const selectedDeliveryMethod =
    sharedDelivery.selectedMethod ?? undefined;

  const deliveryLoading =
    !isEmpty &&
    (
      !deliveryContextReady ||
      Boolean(checkoutOrderId) ||
      sharedDelivery.deliveryLoading
    );

  const deliveryResult = deliveryContextReady
    ? sharedDelivery.deliveryResult
    : null;

  const deliveryError = deliveryLoading
    ? null
    : sharedDelivery.deliveryError;

  const validDeliveryQuote =
    !deliveryLoading &&
    !deliveryError &&
    deliveryContextReady &&
    hasValidDeliveryResult(deliveryResult) &&
    deliveryMatchesCart(
      deliveryResult,
      baseSummary,
      selectedPincode,
      selectedDeliveryMethod,
    );

  const effectiveDeliveryCharge = validDeliveryQuote
    ? getSafeAmount(deliveryResult?.deliveryCharge)
    : 0;

  const effectiveCodCharge = validDeliveryQuote
    ? getSafeAmount(deliveryResult?.codCharge)
    : 0;

  const deliveryPending =
    !isEmpty && !validDeliveryQuote;

  const deliveryEstimated =
    validDeliveryQuote &&
    deliveryResult?.status === "estimated";

  const summary = calculateCartSummary(items, {
    deliveryCharge: effectiveDeliveryCharge,
    codCharge: effectiveCodCharge,
    taxAmount: effectiveTaxAmount,
    appliedCoupon,
  });

  // PINCODE HANDLER

  const handlePincodeChange = (pincode: string) => {
    if (isBusy || isLoading) return;

    const normalized = normalizePincode(pincode);

    if (controlledPincode === undefined) {
      sharedDelivery.setPincode(normalized);
    }

    setCheckoutError("");

    onPincodeChange?.(normalized);
  };

  // DELIVERY METHOD HANDLER

  const handleDeliveryMethodChange = (
    method: DeliveryMethod,
  ) => {
    if (isBusy || isLoading) return;

    if (controlledDeliveryMethod === undefined) {
      sharedDelivery.setDeliveryMethod(method);
    }

    setCheckoutError("");

    onDeliveryMethodChange?.(method);
  };

  // RETRY DELIVERY

  const handleRetryDelivery = async () => {
    if (
      isBusy ||
      isLoading ||
      !deliveryContextReady
    ) {
      return;
    }

    setCheckoutError("");

    try {
      await requestCheckoutDeliveryQuote(store, {
        force: true,
      });
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to refresh delivery.",
      );
    }
  };

  // AVAILABLE COUPONS

  const availableCoupons = getPublicCoupons(coupons).map(
    (coupon) => ({
      id: coupon.id,
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minimumOrderAmount: coupon.minimumOrderAmount,
      maximumDiscount: coupon.maximumDiscount,
      isActive: coupon.isActive,
      expiresAt: coupon.expiresAt,
    }),
  );

  // CART SYNCHRONIZATION

  const synchronizeCurrentCart = (
    currentItems: CartItem[],
  ) => {
    const currentSummary = calculateCartSummary(
      currentItems,
      {
        taxAmount: currentItems.length
          ? getSafeAmount(taxAmount)
          : 0,
      },
    );

    dispatch(
      syncCartSummary({
        totalItems: currentSummary.totalProducts,
        totalQuantity: currentSummary.totalQuantity,
        subtotal: currentSummary.subtotal,
        originalTotal: currentSummary.originalTotal,
        items: currentItems,
        userId: store.getState().auth.user?.id,
      }),
    );

    dispatch(setTaxAmount(currentSummary.taxAmount));

    return currentSummary;
  };

  // APPLY COUPON

  const handleApplyCoupon = (
    rawCode: string,
  ): CouponActionResult => {
    if (
      couponRequestRef.current ||
      checkoutRequestRef.current ||
      isBusy ||
      loading
    ) {
      return {
        success: false,
        message: "Please wait and try again.",
      };
    }

    setCheckoutError("");
    setCouponSuccess("");

    const code = normalizeCouponCode(rawCode);

    if (!/^[A-Z0-9_-]{1,50}$/.test(code)) {
      return {
        success: false,
        message: "Please enter a valid coupon code.",
      };
    }

    const currentState = store.getState();
    const currentCart = currentState.cart;

    if (
      currentCart.loading ||
      currentState.checkout.isProcessing
    ) {
      return {
        success: false,
        message: "Your shopping cart is updating.",
      };
    }

    const currentItems = currentCart.items;

    if (!currentItems.length) {
      return {
        success: false,
        message: "Your shopping cart is empty.",
      };
    }

    const currentStatistics =
      getCartListStatistics(currentItems);

    if (currentStatistics.hasUnavailableProducts) {
      return {
        success: false,
        message:
          "Please update unavailable products before applying a coupon.",
      };
    }

    if (
      !currentState.checkout.orderId &&
      normalizeCouponCode(
        currentState.checkout.appliedCoupon?.code,
      ) === code
    ) {
      return {
        success: false,
        message: "This coupon is already applied.",
      };
    }

    couponRequestRef.current = true;

    try {
      if (currentState.checkout.orderId) {
        dispatch(resetCheckout());
      }

      synchronizeCurrentCart(currentItems);

      dispatch(
        applyValidatedCoupon({
          code,
          items: currentItems,
          userId: currentState.auth.user?.id,
        }),
      );

      const checkout = store.getState().checkout;

      if (
        checkout.error ||
        !checkout.appliedCoupon ||
        normalizeCouponCode(checkout.appliedCoupon.code) !== code ||
        checkout.summary.couponDiscount <= 0
      ) {
        return {
          success: false,
          message:
            checkout.error ??
            "Unable to apply this coupon.",
        };
      }

      const message =
        `Coupon ${code} applied. You saved ${
          formatCartPrice(checkout.summary.couponDiscount)
        }!`;

      setCouponSuccess(message);

      return {
        success: true,
        message,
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
    }
  };

  // REMOVE COUPON

  const handleRemoveCoupon = (): CouponActionResult => {
    if (
      couponRequestRef.current ||
      checkoutRequestRef.current ||
      isBusy ||
      loading
    ) {
      return {
        success: false,
        message: "Please wait and try again.",
      };
    }

    const currentState = store.getState();

    if (
      currentState.checkout.isProcessing ||
      currentState.cart.loading
    ) {
      return {
        success: false,
        message: "Your cart is updating.",
      };
    }

    if (currentState.checkout.orderId) {
      return {
        success: false,
        message: "This checkout has already been completed.",
      };
    }

    couponRequestRef.current = true;

    try {
      dispatch(removeCoupon());

      const checkout = store.getState().checkout;

      if (
        checkout.appliedCoupon ||
        checkout.summary.couponDiscount !== 0
      ) {
        return {
          success: false,
          message: "Unable to remove coupon.",
        };
      }

      setCheckoutError("");

      const message = "Coupon removed successfully.";

      setCouponSuccess(message);

      return {
        success: true,
        message,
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
    }
  };

  const couponProps: Omit<
    CouponInputProps,
    "subtotal" | "appliedCoupon" | "variant"
  > = {
    ...externalCouponProps,

    availableCoupons:
      externalCouponProps?.availableCoupons ??
      availableCoupons,

    onApply: handleApplyCoupon,
    onRemove: handleRemoveCoupon,

    showAvailableCoupons:
      externalCouponProps?.showAvailableCoupons ?? true,

    showDiscount: true,
    showDescription: true,

    disabled:
      isBusy ||
      isLoading ||
      hasUnavailableProducts ||
      isEmpty ||
      Boolean(externalCouponProps?.disabled),
  };

  // CHECKOUT VALIDATION

  const totalMatchesRedux =
    validDeliveryQuote &&
    checkoutSummaryMatches(summary, checkoutSummary);

  let checkoutDisabledReason = "";

  if (isEmpty) {
    checkoutDisabledReason =
      "Your shopping bag is empty.";
  } else if (isLoading) {
    checkoutDisabledReason =
      "Your shopping bag is updating.";
  } else if (hasUnavailableProducts) {
    checkoutDisabledReason =
      "Update unavailable products before checkout.";
  } else if (hasInvalidCoupon) {
    checkoutDisabledReason =
      "Remove or replace your invalid coupon before checkout.";
  } else if (deliveryLoading) {
    checkoutDisabledReason =
      "Calculating delivery charges.";
  } else if (deliveryError) {
    checkoutDisabledReason = deliveryError;
  } else if (!validDeliveryQuote) {
    checkoutDisabledReason =
      "Delivery charges could not be confirmed.";
  } else if (!totalMatchesRedux) {
    checkoutDisabledReason =
      "Order totals are being synchronized.";
  }

  const canCheckout =
    !isEmpty &&
    !isLoading &&
    !isBusy &&
    !hasUnavailableProducts &&
    !hasInvalidCoupon &&
    !deliveryLoading &&
    validDeliveryQuote &&
    totalMatchesRedux &&
    summary.totalQuantity > 0 &&
    Number.isFinite(summary.totalAmount);

  const handleCartChange = () => {
    setCheckoutError("");
    setCouponSuccess("");

    dispatch(clearCheckoutMessages());
  };

  const handleDismissError = () => {
    setCheckoutError("");

    dispatch(clearCheckoutMessages());
  };

  // CHECKOUT HANDLER

  const handleCheckout = async (
    requestedSummary?: CartSummaryValues,
  ) => {
    if (
      checkoutRequestRef.current ||
      couponRequestRef.current ||
      isBusy
    ) {
      return;
    }

    setCheckoutError("");
    setCouponSuccess("");

    const currentState = store.getState();
    const currentCart = currentState.cart;
    const currentCheckout = currentState.checkout;
    const currentItems = currentCart.items;

    if (
      loading ||
      currentCart.loading ||
      currentCheckout.isProcessing
    ) {
      setCheckoutError(
        "Your cart is updating. Please wait.",
      );

      return;
    }

    if (!currentItems.length) {
      setCheckoutError(
        "Your shopping bag is empty.",
      );

      return;
    }

    const currentStatistics =
      getCartListStatistics(currentItems);

    if (currentStatistics.hasUnavailableProducts) {
      setCheckoutError(
        "Some products are unavailable or exceed available stock. Please update your cart.",
      );

      return;
    }

    if (
      currentItems.some(
        (item) =>
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0,
      )
    ) {
      setCheckoutError(
        "Your cart contains an invalid product quantity.",
      );

      return;
    }

    if (
      deliveryLoading ||
      !validDeliveryQuote ||
      !totalMatchesRedux
    ) {
      setCheckoutError(
        deliveryError ??
        "Please wait for the delivery calculation to complete.",
      );

      return;
    }

    checkoutRequestRef.current = true;

    setIsCheckingOut(true);

    try {
      if (currentCheckout.orderId) {
        dispatch(resetCheckout());
      }

      const activeState = store.getState();
      const activeCheckout = activeState.checkout;

      const currentBaseSummary =
        calculateCartSummary(currentItems);

      // REVALIDATE COUPON

      if (activeCheckout.appliedCoupon) {
        const couponResult = revalidateCartCoupon(
          coupons,
          {
            code: activeCheckout.appliedCoupon.code,
            items: currentItems,
            subtotal: currentBaseSummary.subtotal,
          },
        );

        if (!couponResult.success) {
          dispatch(removeCoupon());

          setCheckoutError(couponResult.message);

          return;
        }

        if (
          !amountsMatch(
            couponResult.discountAmount,
            activeCheckout.summary.couponDiscount,
          )
        ) {
          synchronizeCurrentCart(currentItems);

          setCheckoutError(
            "Your coupon discount has changed. Please review your updated total.",
          );

          return;
        }
      }

      const currentCoupon = getValidatedCartCoupon(
        currentItems,
        getAppliedCartCoupon(activeCheckout.appliedCoupon),
      );

      if (
        activeCheckout.appliedCoupon &&
        !currentCoupon
      ) {
        setCheckoutError(
          "Your coupon is no longer applicable. Please remove it or apply another coupon.",
        );

        return;
      }

      const currentPricing = calculateCartSummary(
        currentItems,
        {
          taxAmount: getSafeAmount(taxAmount),
          appliedCoupon: currentCoupon,
        },
      );

      synchronizeCurrentCart(currentItems);

      const requestState = store.getState();

      if (
        !baseSummaryMatches(
          currentPricing,
          requestState.checkout.summary,
        )
      ) {
        setCheckoutError(
          "Your cart price has changed. Please review your order.",
        );

        return;
      }

      const requestedPincode =
        selectCheckoutPincode(requestState);

      const requestedMethod =
        selectCheckoutDeliveryMethod(requestState);

      const requestedPaymentMethod =
        requestState.checkout.paymentMethod;

      // REFRESH DELIVERY

      await requestCheckoutDeliveryQuote(store, {
        force: true,
      });

      const latestState = store.getState();

      const latestDeliveryResult =
        selectCheckoutDeliveryResult(latestState);

      if (!hasValidDeliveryResult(latestDeliveryResult)) {
        setCheckoutError(
          selectCheckoutDeliveryError(latestState) ??
          latestDeliveryResult?.error?.message ??
          latestDeliveryResult?.message ??
          "Delivery is unavailable for this order.",
        );

        return;
      }

      const couponChanged =
        normalizeCouponCode(
          latestState.checkout.appliedCoupon?.code,
        ) !==
          normalizeCouponCode(
            requestState.checkout.appliedCoupon?.code,
          ) ||
        !amountsMatch(
          getSafeAmount(
            latestState.checkout.appliedCoupon?.discountAmount,
          ),
          getSafeAmount(
            requestState.checkout.appliedCoupon?.discountAmount,
          ),
        );

      const currentPincode =
        selectCheckoutPincode(latestState);

      const currentMethod =
        selectCheckoutDeliveryMethod(latestState);

      const deliverySelectionChanged =
        currentPincode !== requestedPincode ||
        (
          requestedMethod !== null &&
          requestedMethod !== undefined &&
          currentMethod !== requestedMethod
        ) ||
        latestState.checkout.paymentMethod !==
          requestedPaymentMethod;

      if (
        latestState.cart.items !== currentItems ||
        latestState.cart.loading ||
        latestState.checkout.isProcessing ||
        latestState.checkout.orderId ||
        couponChanged ||
        deliverySelectionChanged ||
        latestState.auth.user?.id !== requestState.auth.user?.id
      ) {
        setCheckoutError(
          "Your cart changed during delivery calculation. Please review the updated total.",
        );

        return;
      }

      if (
        !deliveryMatchesCart(
          latestDeliveryResult,
          currentPricing,
          currentPincode,
          currentMethod ?? undefined,
        )
      ) {
        setCheckoutError(
          "Delivery information changed. Please refresh your order total.",
        );

        return;
      }

      const finalSummary = calculateCartSummary(
        currentItems,
        {
          deliveryCharge: getSafeAmount(
            latestDeliveryResult.deliveryCharge,
          ),

          codCharge: getSafeAmount(
            latestDeliveryResult.codCharge,
          ),

          taxAmount: getSafeAmount(taxAmount),

          appliedCoupon: currentCoupon,
        },
      );

      if (
        !Number.isFinite(finalSummary.totalAmount) ||
        finalSummary.totalAmount < 0 ||
        finalSummary.totalQuantity <= 0
      ) {
        setCheckoutError(
          "Unable to calculate your order amount. Please review your cart.",
        );

        return;
      }

      if (
        latestDeliveryResult.totalAmount === null ||
        !amountsMatch(
          latestDeliveryResult.totalAmount,
          finalSummary.totalAmount,
        )
      ) {
        setCheckoutError(
          "Delivery and order totals do not match. Please review your cart.",
        );

        return;
      }

      if (
        !cartSummariesMatch(
          requestedSummary ?? summary,
          finalSummary,
        )
      ) {
        setCheckoutError(
          "Your cart total has changed. Please review the updated quantities and price.",
        );

        return;
      }

      const synchronizedCheckout =
        store.getState().checkout;

      const synchronizedCouponCode =
        normalizeCouponCode(
          synchronizedCheckout.appliedCoupon?.code,
        );

      const currentCouponCode =
        normalizeCouponCode(currentCoupon?.code);

      if (
        synchronizedCouponCode !== currentCouponCode
      ) {
        setCheckoutError(
          "Your coupon has changed. Please review your order summary.",
        );

        return;
      }

      if (
        !checkoutSummaryMatches(
          finalSummary,
          synchronizedCheckout.summary,
        )
      ) {
        setCheckoutError(
          "Unable to synchronize the order summary. Please try again.",
        );

        return;
      }

      // INITIALIZE CHECKOUT

      dispatch(clearCheckoutMessages());

      dispatch(setCheckoutStep("address"));

      const finalCheckout = store.getState().checkout;

      if (
        finalCheckout.error ||
        finalCheckout.currentStep !== "address"
      ) {
        setCheckoutError(
          finalCheckout.error ??
          "Unable to initialize checkout.",
        );

        return;
      }

      startNavigation(() => {
        router.push(checkoutHref);
      });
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

  const activeError =
    checkoutError ||
    (
      checkoutOrderId
        ? ""
        : reduxCheckoutError ?? ""
    );

  if (isLoading && isEmpty) {
    return <CartPageSkeleton />;
  }

  // MAIN UI

  return (
    <main
      aria-busy={isLoading || isBusy || deliveryLoading}
      className={[
        "min-h-screen",
        "bg-[#F8F6F2]",
        className,
      ].filter(Boolean).join(" ")}
    >
      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">

        {/* Breadcrumb */}

        {showBreadcrumb && (
          <div className="mb-3">
            <CartPageBreadcrumb />
          </div>
        )}

        {/* Page Header */}

        {showHeader && (
          <CartPageHeader
            title={title}
            description={description}
            totalProducts={totalProducts}
            totalQuantity={totalQuantity}
            animated={enableAnimation}
          />
        )}

        {/* Checkout Progress */}

        {showShoppingProgress && !isEmpty && (
          <div className="mb-4">
            <CartShoppingProgress />
          </div>
        )}

        <CartCheckoutError
          message={activeError}
          onDismiss={handleDismissError}
        />

        {!activeError && !isEmpty && (
          <CartCouponSuccess
            message={couponSuccess}
            onDismiss={() => setCouponSuccess("")}
          />
        )}

        {/* Available Coupon */}

        {externalCoupon &&
          !activeCoupon &&
          !isEmpty &&
          showCoupon && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4A64E]/40 bg-[#FFFCF5] p-3 sm:p-4">
              <div>
                <p className="text-sm font-semibold text-[#800020]">
                  Available Coupon
                </p>

                <p className="mt-1 text-xs text-gray-600">
                  Apply{" "}
                  <strong>{externalCoupon.code}</strong>
                  {" "}to verify your discount.
                </p>
              </div>

              <button
                type="button"
                disabled={
                  isBusy ||
                  isLoading ||
                  hasUnavailableProducts
                }
                onClick={() => {
                  const result = handleApplyCoupon(
                    externalCoupon.code,
                  );

                  if (!result.success) {
                    setCheckoutError(
                      result.message ??
                      "Unable to apply coupon.",
                    );
                  }
                }}
                className="min-h-10 rounded-lg bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#600018] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply Coupon
              </button>
            </div>
          )}

        {/* Empty Cart */}

        {isEmpty ? (
          <CartList
            variant="default"
            showHeader={false}
            showClearCart={false}
            showEmptyState={true}
            showWishlist={true}
            showFeedback={true}
            shoppingHref={shoppingHref}
            animated={enableAnimation}
          />
        ) : (
          <div
            className="
              grid grid-cols-1 items-start gap-4
              lg:grid-cols-[minmax(0,1fr)_360px]
              lg:gap-6
              xl:grid-cols-[minmax(0,1fr)_400px]
            "
          >
            {/* Left: Cart Products */}

            <motion.div
              initial={
                enableAnimation
                  ? { opacity: 0, y: 10 }
                  : false
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: enableAnimation ? 0.35 : 0,
              }}
              className="min-w-0 space-y-3"
            >
              <CartList
                variant="default"
                title="Cart Items"
                description=""
                showHeader={true}
                showCount={true}
                showClearCart={true}
                showContinueShopping={true}
                showWishlist={true}
                showStock={true}
                showDiscount={true}
                showEmptyState={true}
                showFeedback={true}
                showStockWarning={showStockWarning}
                confirmBeforeRemove={true}
                confirmBeforeClear={true}
                shoppingHref={shoppingHref}
                loading={isLoading}
                disabled={isBusy}
                animated={enableAnimation}
                onItemRemove={handleCartChange}
                onQuantityChange={handleCartChange}
                onMoveToWishlist={handleCartChange}
                onClearCart={handleCartChange}
              />

              <CartReviewInformation />
            </motion.div>

            {/* Right: Order Summary */}

            <div className="min-w-0 lg:sticky lg:top-28">

              {/* Applied Coupon */}

              {reduxCoupon &&
                appliedCoupon &&
                !checkoutOrderId && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3">
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-green-700"
                      aria-hidden="true"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-green-800">
                        {reduxCoupon.code} Applied
                      </p>

                      <p className="mt-1 text-xs text-green-700">
                        {reduxCoupon.discountType === "percentage"
                          ? `${reduxCoupon.discountValue}% discount`
                          : `${formatCartPrice(
                              reduxCoupon.discountValue,
                            )} discount`}

                        {" · "}You saved{" "}

                        {formatCartPrice(summary.couponDiscount)}
                      </p>

                      {reduxCoupon.applicability &&
                        reduxCoupon.applicability !== "all" && (
                          <p className="mt-1 text-[11px] text-green-700">
                            Discount applies to eligible products only.
                          </p>
                        )}
                    </div>

                    <button
                      type="button"
                      disabled={isBusy || isLoading}
                      onClick={() => {
                        const result = handleRemoveCoupon();

                        if (!result.success) {
                          setCheckoutError(
                            result.message ??
                            "Unable to remove coupon.",
                          );
                        }
                      }}
                      className="rounded-md px-2 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                )}

              <CartSummary
                variant="default"
                title="Order Summary"
                description=""

                taxAmount={effectiveTaxAmount}

                deliveryResult={deliveryResult}
                deliveryLoading={deliveryLoading}
                deliveryError={deliveryError}

                paymentMethod={
                  sharedDelivery.paymentMethod ?? undefined
                }

                pincode={selectedPincode}
                deliveryMethod={selectedDeliveryMethod}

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

                onRetryDelivery={handleRetryDelivery}

                showPincodeInput={showPincodeInput}
                showDeliveryOptions={showDeliveryOptions}

                appliedCoupon={activeCoupon}
                couponProps={couponProps}

                showHeader={true}
                showCoupon={showCoupon}
                showSavings={true}
                showTax={effectiveTaxAmount > 0}
                showDelivery={true}

                showFreeDeliveryProgress={
                  showFreeDeliveryProgress
                }

                showSecurity={true}
                showPaymentMethods={true}
                showContinueShopping={false}
                showStockWarning={showStockWarning}
                showCheckoutButton={true}

                checkoutButtonText={
                  isBusy
                    ? "Please Wait..."
                    : "Proceed to Checkout"
                }

                checkoutHref={checkoutHref}
                shoppingHref={shoppingHref}

                sticky={false}
                loading={isLoading || isBusy}

                disabled={
                  isBusy ||
                  isLoading ||
                  Boolean(checkoutOrderId) ||
                  (
                    validDeliveryQuote &&
                    !totalMatchesRedux
                  )
                }

                animated={enableAnimation}
                onCheckout={handleCheckout}
              />

              {deliveryEstimated && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#DED9D3] bg-white p-3 text-xs leading-relaxed text-gray-600">
                  <Truck
                    size={17}
                    className="shrink-0 text-[#800020]"
                    aria-hidden="true"
                  />

                  Your delivery charges are estimated.
                  Final availability will be confirmed using
                  your delivery address.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shopping Information */}

        {showBenefits && (
          <div className="mt-5 sm:mt-6">
            <CartShoppingBenefits />
          </div>
        )}
      </div>

      {/* Mobile Sticky Checkout Bar */}

      {showMobileCheckout && !isEmpty && (
        <MobileCheckoutBar
          totalAmount={summary.totalAmount}
          totalQuantity={summary.totalQuantity}
          totalSavings={summary.totalSavings}
          deliveryPending={deliveryPending}
          estimated={deliveryEstimated}
          disabled={!canCheckout}
          loading={isBusy || deliveryLoading}
          disabledReason={checkoutDisabledReason}
          onCheckout={() => {
            void handleCheckout(summary);
          }}
        />
      )}
    </main>
  );
}

export default CartPage;