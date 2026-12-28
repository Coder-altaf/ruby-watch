"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import type {
  AppStore,
} from "@/store";

import {
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  selectAddresses,
} from "@/store/slices/addressSlice";

import {
  nextCheckoutStep,
  setCheckoutStep,
  syncCartSummary,
  selectCheckoutDeliveryResult,
  selectCheckoutDeliveryMethod,
  selectIsCheckoutDeliveryConfirmed,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
  requestCheckoutDeliveryQuote,
} from "@/hooks/useCheckoutDelivery";

import {
  calculateCartSummary,
} from "@/components/cart/CartSummary";

import {
  getCartListStatistics,
} from "@/components/cart/CartList";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

import CheckoutSteps from "./CheckoutSteps";

import DeliveryOptions from "./DeliveryOptions";

import PaymentMethods, {
  validatePaymentSelection,
  type OnlinePaymentMethod,
} from "./PaymentMethods";

import OrderSummary, {
  OrderSummarySkeleton,
  isOrderSummaryConsistent,
} from "./OrderSummary";

import type {
  Address,
} from "@/types/address";

import type {
  CheckoutSummary,
} from "@/types/checkout";

import type {
  CartItem,
} from "@/types/cart";

// ==========================================
// PAYMENT PAGE TYPES
// ==========================================

export interface PaymentPageProps {
  title?: string;

  description?: string;

  cartHref?: string;

  addressHref?: string;

  reviewHref?: string;

  successHref?: string;

  enabledOnlineMethods?:
    readonly OnlinePaymentMethod[];

  showHeader?: boolean;

  showSteps?: boolean;

  showDeliveryOptions?: boolean;

  showOrderSummary?: boolean;

  showShippingAddress?: boolean;

  showBillingAddress?: boolean;

  showBackButton?: boolean;

  showContinueButton?: boolean;

  showSecurity?: boolean;

  showMobileTotal?: boolean;

  stickySummary?: boolean;

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  onBack?: () => void;

  onContinue?: () =>
    void | Promise<void>;

  className?: string;
}

// ==========================================
// PAYMENT PAGE CONFIGURATION
// ==========================================

import {
  ENABLED_ONLINE_METHODS,
} from "@/services/payment.service";

const DEFAULT_ONLINE_METHODS:
  readonly OnlinePaymentMethod[] =
    ENABLED_ONLINE_METHODS;

// ==========================================
// PRICE COMPARISON
// ==========================================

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
// ADDRESS SNAPSHOT VALIDATION
// ==========================================

export function isCheckoutAddressCurrent(
  address: Address | null,

  savedAddresses:
    readonly Address[],
): boolean {
  if (!address) {
    return false;
  }

  const savedAddress =
    savedAddresses.find(
      (item) =>
        item.id === address.id,
    );

  if (!savedAddress) {
    return false;
  }

  return (
    savedAddress.fullName ===
      address.fullName &&

    savedAddress.phone ===
      address.phone &&

    (savedAddress.alternatePhone ?? "") ===
      (address.alternatePhone ?? "") &&

    savedAddress.addressLine1 ===
      address.addressLine1 &&

    (savedAddress.addressLine2 ?? "") ===
      (address.addressLine2 ?? "") &&

    (savedAddress.landmark ?? "") ===
      (address.landmark ?? "") &&

    savedAddress.city ===
      address.city &&

    savedAddress.state ===
      address.state &&

    savedAddress.pincode ===
      address.pincode &&

    savedAddress.country ===
      address.country
  );
}

// ==========================================
// CART SUMMARY VALIDATION
// ==========================================

export function isPaymentCartSummaryCurrent(
  items: CartItem[],

  summary: CheckoutSummary,
): boolean {
  const baseSummary =
    calculateCartSummary(items);

  return (
    summary.totalItems ===
      baseSummary.totalProducts &&

    summary.totalQuantity ===
      baseSummary.totalQuantity &&

    amountsMatch(
      summary.subtotal,
      baseSummary.subtotal,
    ) &&

    amountsMatch(
      summary.originalTotal,
      baseSummary.originalTotal,
    ) &&

    amountsMatch(
      summary.productDiscount,
      baseSummary.productDiscount,
    )
  );
}

// ==========================================
// SYNCHRONIZE PAYMENT CART
// ==========================================

export function synchronizePaymentCart(
  store: AppStore,
): boolean {
  const state =
    store.getState();

  if (
    state.cart.loading ||
    state.checkout.loading ||
    state.checkout.isProcessing ||
    state.checkout.orderId ||
    state.checkout.paymentStatus ===
      "processing" ||
    state.checkout.paymentStatus ===
      "paid"
  ) {
    return false;
  }

  const items =
    state.cart.items;

  const baseSummary =
    calculateCartSummary(items);

  store.dispatch(
    syncCartSummary({
      totalItems:
        baseSummary.totalProducts,

      totalQuantity:
        baseSummary.totalQuantity,

      originalTotal:
        baseSummary.originalTotal,

      subtotal:
        baseSummary.subtotal,

      items,

      userId:
        state.auth.user?.id,

      currentDate:
        new Date().toISOString(),
    }),
  );

  // Delivery charges are intentionally
  // not passed here. The shared delivery
  // quote remains authoritative.

  return true;
}

// ==========================================
// PAYMENT PAGE SKELETON
// ==========================================

export function PaymentPageSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading checkout payment"
      className="min-h-dvh bg-[#F5F1EC] px-4 py-6 sm:px-6 lg:py-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 animate-pulse space-y-3 motion-reduce:animate-none">
          <div className="h-4 w-28 rounded bg-gray-200" />

          <div className="h-9 w-56 rounded bg-gray-200" />

          <div className="h-4 w-64 rounded bg-gray-100" />
        </div>

        <div className="mb-6 h-28 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="space-y-5">
            <div className="h-52 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />

            <div className="h-96 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />
          </div>

          <OrderSummarySkeleton />
        </div>
      </div>
    </main>
  );
}

// ==========================================
// PAYMENT WARNING COMPONENT
// ==========================================

interface PaymentWarningProps {
  title: string;

  message: string;

  href: string;

  buttonText: string;

  type?: "address" | "cart";
}

function PaymentWarning({
  title,

  message,

  href,

  buttonText,

  type = "address",
}: PaymentWarningProps) {
  const Icon =
    type === "cart"
      ? ShoppingBag
      : MapPin;

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F1EC] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-[#DED9D3] bg-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#800020]/10 text-[#800020]">
          <Icon
            size={29}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h1 className="mt-5 font-serif text-2xl font-semibold text-[#171717]">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {message}
        </p>

        <Link
          href={href}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#590016]"
        >
          <ArrowLeft
            size={16}
            aria-hidden="true"
          />

          {buttonText}
        </Link>
      </div>
    </main>
  );
}

// ==========================================
// MAIN PAYMENT PAGE
// ==========================================

export default function PaymentPage({
  title = "Payment Details",

  description =
    "Select a payment method and confirm your delivery details.",

  cartHref = "/cart",

  addressHref = "/checkout/address",

  reviewHref = "/checkout",

  successHref = "/checkout/success",

  enabledOnlineMethods =
    DEFAULT_ONLINE_METHODS,

  showHeader = true,

  showSteps = true,

  showDeliveryOptions = true,

  showOrderSummary = true,

  showShippingAddress = true,

  showBillingAddress = false,

  showBackButton = true,

  showContinueButton = true,

  showSecurity = true,

  showMobileTotal = true,

  stickySummary = true,

  loading = false,

  disabled = false,

  animated = true,

  onBack,

  onContinue,

  className = "",
}: PaymentPageProps) {
  // ========================================
  // ROUTER & REDUX STORE
  // ========================================

  const router = useRouter();

  const dispatch = useAppDispatch();

  const store = useAppStore();

  // ========================================
  // REDUX DATA
  // ========================================

  const items =
    useAppSelector(selectCartItems);

  const addresses =
    useAppSelector(selectAddresses);

  const cartLoading =
    useAppSelector(
      (state) => state.cart.loading,
    );

  const userId =
    useAppSelector(
      (state) =>
        state.auth.user?.id,
    );

  const checkout =
    useAppSelector(
      (state) => state.checkout,
    );

  const {
    shippingAddress,

    billingAddress,

    sameAsShipping,

    paymentMethod,

    paymentStatus,

    summary,

    appliedCoupon,

    completedSteps,

    currentStep,

    orderId,

    isProcessing,

    loading: checkoutLoading,
  } = checkout;

  // ========================================
  // LOCAL STATE
  // ========================================

  const [
    pageError,
    setPageError,
  ] = useState<string | null>(null);

  const [
    isContinuing,
    setIsContinuing,
  ] = useState(false);

  // Prevent duplicate checkout requests.

  const continueRequestRef =
    useRef(false);

  // Prevent step normalization from
  // repeatedly overriding navigation.

  const enteredPaymentRef =
    useRef(false);

  // ========================================
  // ANIMATION
  // ========================================

  const reduceMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  // ========================================
  // CART VALIDATION
  // ========================================

  const statistics =
    getCartListStatistics(items);

  const isEmpty =
    items.length === 0;

  const hasUnavailableProducts =
    statistics.hasUnavailableProducts;

  const hasCurrentCartSummary =
    isPaymentCartSummaryCurrent(
      items,
      summary,
    );

  // ========================================
  // ADDRESS VALIDATION
  // ========================================

  const hasValidShippingAddress =
    isCheckoutAddressCurrent(
      shippingAddress,
      addresses,
    );

  const hasValidBillingAddress =
    sameAsShipping
      ? hasValidShippingAddress
      : isCheckoutAddressCurrent(
          billingAddress,
          addresses,
        );

  const addressStepCompleted =
    completedSteps.includes(
      "address",
    );

  const shippingPincode =
    shippingAddress?.pincode.trim() ??
    "";

  const hasValidPincode =
    /^[1-9]\d{5}$/.test(
      shippingPincode,
    );

  // ========================================
  // PAYMENT LOCK STATE
  // ========================================

  const checkoutLocked =
    Boolean(orderId) ||
    isProcessing ||
    paymentStatus === "processing" ||
    paymentStatus === "paid";

  const isLoading =
    loading ||
    cartLoading ||
    checkoutLoading;

  // ========================================
  // SHARED DELIVERY HOOK
  // ========================================

  const {
    pincode,

    selectedMethod,

    deliveryResult,

    deliveryLoading,

    deliveryError,

    isDeliveryConfirmed,

    isPincodeVerified,
  } = useCheckoutDelivery({
    enabled:
      !isEmpty &&
      !checkoutLocked &&
      !cartLoading &&
      hasCurrentCartSummary &&
      hasValidShippingAddress &&
      hasValidPincode,

    autoCalculate: true,

    watchSettings: true,
  });

  // ========================================
  // SYNCHRONIZE CART WITH CHECKOUT
  // ========================================

  useEffect(() => {
    if (
      loading ||
      cartLoading ||
      checkoutLoading ||
      checkoutLocked
    ) {
      return;
    }

    synchronizePaymentCart(
      store,
    );
  }, [
    items,
    userId,
    loading,
    cartLoading,
    checkoutLoading,
    checkoutLocked,
    store,
  ]);

  // ========================================
  // REDIRECT EXISTING SUCCESSFUL ORDER
  // ========================================

  useEffect(() => {
    if (orderId) {
      router.replace(
        successHref,
      );
    }
  }, [
    orderId,
    router,
    successHref,
  ]);

  // ========================================
  // DELIVERY QUOTE VALIDATION
  // ========================================

  const hasMatchingPincode =
    hasValidShippingAddress &&
    hasValidPincode &&
    pincode === shippingPincode;

  const quote =
    hasMatchingPincode &&
    deliveryResult?.pincode ===
      shippingPincode &&
    deliveryResult.method ===
      selectedMethod
      ? deliveryResult
      : null;

  const deliveryConfirmed =
    Boolean(
      !deliveryLoading &&
      hasCurrentCartSummary &&
      hasMatchingPincode &&
      isDeliveryConfirmed &&
      isPincodeVerified &&
      quote &&
      isOrderSummaryConsistent(
        summary,
        quote,
      ),
    );

  // ========================================
  // NORMALIZE CURRENT PAYMENT STEP
  // ========================================

  useEffect(() => {
    if (
      enteredPaymentRef.current ||
      checkoutLocked ||
      isLoading ||
      !addressStepCompleted ||
      !hasValidShippingAddress ||
      !hasValidBillingAddress
    ) {
      return;
    }

    if (
      currentStep === "payment"
    ) {
      enteredPaymentRef.current =
        true;

      return;
    }

    if (!deliveryConfirmed) {
      return;
    }

    dispatch(
      setCheckoutStep(
        "payment",
      ),
    );

    if (
      store.getState()
        .checkout.currentStep ===
      "payment"
    ) {
      enteredPaymentRef.current =
        true;
    }
  }, [
    addressStepCompleted,
    checkoutLocked,
    currentStep,
    deliveryConfirmed,
    dispatch,
    hasValidBillingAddress,
    hasValidShippingAddress,
    isLoading,
    store,
  ]);

  // ========================================
  // PAYMENT METHOD VALIDATION
  // ========================================

  const paymentValidation =
    validatePaymentSelection(
      paymentMethod,

      {
        enabledOnlineMethods,

        hasShippingAddress:
          hasMatchingPincode,

        cashOnDeliveryAvailable:
          Boolean(
            deliveryConfirmed &&
            quote
              ?.cashOnDeliveryAvailable,
          ),

        deliveryConfirmed,
      },
    );

  // ========================================
  // CONTINUE BUTTON STATE
  // ========================================

  const isBusy =
    disabled ||
    checkoutLocked ||
    isLoading ||
    isContinuing;

  const canContinue =
    !isBusy &&
    !isEmpty &&
    !hasUnavailableProducts &&
    hasValidShippingAddress &&
    hasValidBillingAddress &&
    addressStepCompleted &&
    hasCurrentCartSummary &&
    deliveryConfirmed &&
    paymentValidation.valid &&
    !deliveryLoading;

  // ========================================
  // TOTAL PAYABLE
  // ========================================

  const totalAmount =
    deliveryConfirmed
      ? quote?.totalAmount ?? null
      : null;

  // ========================================
  // CONTINUE VALIDATION MESSAGE
  // ========================================

  const continueDisabledReason =
    checkoutLocked
      ? "Your checkout is currently locked."
      : hasUnavailableProducts
        ? "Please update unavailable products in your cart."
        : !hasCurrentCartSummary
          ? "Synchronizing your order summary."
          : deliveryLoading
            ? "Please wait while delivery charges are calculated."
            : !deliveryConfirmed
              ? "Please confirm your delivery options."
              : !paymentValidation.valid
                ? paymentValidation.error
                : null;

  // ========================================
  // HANDLE BACK NAVIGATION
  // ========================================

  const handleBack = () => {
    if (
      isBusy ||
      continueRequestRef.current
    ) {
      return;
    }

    setPageError(null);

    dispatch(
      setCheckoutStep(
        "address",
      ),
    );

    const latestCheckout =
      store.getState().checkout;

    if (
      latestCheckout.currentStep !==
      "address"
    ) {
      setPageError(
        latestCheckout.error ??
          "Unable to return to the address step.",
      );

      return;
    }

    if (onBack) {
      onBack();

      return;
    }

    router.push(
      addressHref,
    );
  };

  // ========================================
  // HANDLE CONTINUE TO REVIEW
  // ========================================

  const handleContinue =
    async () => {
      if (
        !canContinue ||
        continueRequestRef.current
      ) {
        return;
      }

      continueRequestRef.current =
        true;

      setIsContinuing(true);

      setPageError(null);

      let navigationStarted =
        false;

      try {
        // ==================================
        // 1. READ LATEST REDUX STATE
        // ==================================

        const initialState =
          store.getState();

        const initialCheckout =
          initialState.checkout;

        const initialItems =
          initialState.cart.items;

        const initialUserId =
          initialState.auth.user?.id;

        const initialPaymentMethod =
          initialCheckout.paymentMethod;

        const initialDeliveryMethod =
          selectCheckoutDeliveryMethod(
            initialState,
          );

        if (
          initialState.cart.loading ||
          initialCheckout.loading ||
          initialCheckout.isProcessing ||
          initialCheckout.orderId ||
          initialCheckout.paymentStatus ===
            "processing" ||
          initialCheckout.paymentStatus ===
            "paid"
        ) {
          throw new Error(
            "Checkout is currently unavailable.",
          );
        }

        // ==================================
        // 2. VALIDATE CART
        // ==================================

        if (
          !initialItems.length
        ) {
          throw new Error(
            "Your shopping cart is empty.",
          );
        }

        const currentStatistics =
          getCartListStatistics(
            initialItems,
          );

        if (
          currentStatistics
            .hasUnavailableProducts
        ) {
          throw new Error(
            "Please update unavailable products in your cart.",
          );
        }

        // ==================================
        // 3. VALIDATE SAVED ADDRESSES
        // ==================================

        const currentAddresses =
          selectAddresses(
            initialState,
          );

        if (
          !isCheckoutAddressCurrent(
            initialCheckout.shippingAddress,
            currentAddresses,
          )
        ) {
          throw new Error(
            "Your shipping address has changed. Please confirm it again.",
          );
        }

        if (
          !initialCheckout.sameAsShipping &&
          !isCheckoutAddressCurrent(
            initialCheckout.billingAddress,
            currentAddresses,
          )
        ) {
          throw new Error(
            "Please confirm your billing address.",
          );
        }

        if (
          !initialCheckout
            .completedSteps
            .includes("address")
        ) {
          throw new Error(
            "Please complete the address step first.",
          );
        }

        // ==================================
        // 4. REVALIDATE CART & COUPON
        // ==================================

        const synchronized =
          synchronizePaymentCart(
            store,
          );

        if (!synchronized) {
          throw new Error(
            "Unable to synchronize your cart.",
          );
        }

        // ==================================
        // 5. REQUEST FRESH DELIVERY QUOTE
        // ==================================

        await requestCheckoutDeliveryQuote(
          store,

          {
            force: true,
          },
        );

        // ==================================
        // 6. READ VERIFIED STATE
        // ==================================

        const verifiedState =
          store.getState();

        const verifiedCheckout =
          verifiedState.checkout;

        const verifiedQuote =
          selectCheckoutDeliveryResult(
            verifiedState,
          );

        const confirmed =
          selectIsCheckoutDeliveryConfirmed(
            verifiedState,
          );

        // Reject a cart/account change
        // during asynchronous validation.

        if (
          verifiedState.cart.items !==
            initialItems ||

          verifiedState.auth.user?.id !==
            initialUserId
        ) {
          throw new Error(
            "Your cart or account changed during verification. Please review your order again.",
          );
        }

        if (
          verifiedCheckout.paymentMethod !==
            initialPaymentMethod ||

          selectCheckoutDeliveryMethod(
            verifiedState,
          ) !== initialDeliveryMethod
        ) {
          throw new Error(
            "Your payment or delivery selection has changed. Please review it again.",
          );
        }

        if (
          verifiedCheckout.isProcessing ||
          verifiedCheckout.loading ||
          verifiedCheckout.orderId ||
          verifiedCheckout.paymentStatus ===
            "processing" ||
          verifiedCheckout.paymentStatus ===
            "paid"
        ) {
          throw new Error(
            "Your checkout is currently locked.",
          );
        }

        // ==================================
        // 7. REVALIDATE ADDRESS AFTER REQUEST
        // ==================================

        const latestAddresses =
          selectAddresses(
            verifiedState,
          );

        if (
          !isCheckoutAddressCurrent(
            verifiedCheckout.shippingAddress,
            latestAddresses,
          ) ||
          !isCheckoutAddressCurrent(
            initialCheckout.shippingAddress,
            latestAddresses,
          ) ||
          verifiedCheckout.shippingAddress
            ?.id !==
            initialCheckout.shippingAddress
              ?.id
        ) {
          throw new Error(
            "Shipping address changed during verification.",
          );
        }

        if (
          verifiedCheckout.sameAsShipping !==
            initialCheckout.sameAsShipping ||
          (
            !verifiedCheckout.sameAsShipping &&
            (
              !isCheckoutAddressCurrent(
                verifiedCheckout.billingAddress,
                latestAddresses,
              ) ||
              !isCheckoutAddressCurrent(
                initialCheckout.billingAddress,
                latestAddresses,
              ) ||
              verifiedCheckout.billingAddress
                ?.id !==
                initialCheckout.billingAddress
                  ?.id
            )
          )
        ) {
          throw new Error(
            "Billing address changed during verification.",
          );
        }

        // ==================================
        // 8. VERIFY DELIVERY QUOTE
        // ==================================

        if (
          !confirmed ||
          !verifiedQuote ||
          !verifiedQuote.success ||
          verifiedQuote.status !==
            "available" ||
          !verifiedQuote.pincodeVerified ||
          verifiedQuote.pincode !==
            verifiedCheckout.shippingAddress
              ?.pincode.trim() ||
          verifiedQuote.method !==
            initialDeliveryMethod
        ) {
          throw new Error(
            verifiedQuote?.error?.message ??
              "Unable to confirm delivery for your selected address.",
          );
        }

        // ==================================
        // 9. VERIFY PAYMENT AVAILABILITY
        // ==================================

        const latestPaymentValidation =
          validatePaymentSelection(
            verifiedCheckout.paymentMethod,

            {
              enabledOnlineMethods,

              hasShippingAddress:
                true,

              cashOnDeliveryAvailable:
                verifiedQuote.cashOnDeliveryAvailable === true,

              deliveryConfirmed:
                true,
            },
          );

        if (
          !latestPaymentValidation.valid
        ) {
          throw new Error(
            latestPaymentValidation.error ??
              "Selected payment method is unavailable.",
          );
        }

        // ==================================
        // 10. VERIFY FINAL ORDER PRICING
        // ==================================

        if (
          !isPaymentCartSummaryCurrent(
            verifiedState.cart.items,
            verifiedCheckout.summary,
          ) ||
          !isOrderSummaryConsistent(
            verifiedCheckout.summary,
            verifiedQuote,
          )
        ) {
          throw new Error(
            "Order pricing could not be verified.",
          );
        }

        const finalSummary =
          verifiedCheckout.summary;

        const priceChanged =
          !amountsMatch(
            finalSummary.totalAmount,
            summary.totalAmount,
          ) ||

          !amountsMatch(
            finalSummary.couponDiscount,
            summary.couponDiscount,
          ) ||

          !amountsMatch(
            finalSummary.deliveryCharge,
            summary.deliveryCharge,
          ) ||

          !amountsMatch(
            finalSummary.codCharge ?? 0,
            summary.codCharge ?? 0,
          ) ||

          !amountsMatch(
            finalSummary.taxAmount,
            summary.taxAmount,
          ) ||

          verifiedCheckout.appliedCoupon
            ?.code !==
            appliedCoupon?.code;

        if (priceChanged) {
          throw new Error(
            "Your order total or coupon has changed. Please review the updated amount and continue again.",
          );
        }

        // ==================================
        // 11. ENSURE PAYMENT STEP IS ACTIVE
        // ==================================

        if (
          verifiedCheckout.currentStep !==
          "payment"
        ) {
          dispatch(
            setCheckoutStep(
              "payment",
            ),
          );
        }

        if (
          store.getState()
            .checkout.currentStep !==
          "payment"
        ) {
          throw new Error(
            store.getState()
              .checkout.error ??
              "Please complete the payment step.",
          );
        }

        enteredPaymentRef.current =
          true;

        // ==================================
        // 12. MARK PAYMENT STEP COMPLETED
        // ==================================

        dispatch(
          nextCheckoutStep(),
        );

        const finalCheckout =
          store.getState().checkout;

        if (
          finalCheckout.currentStep !==
            "review" ||

          !finalCheckout.completedSteps
            .includes("payment")
        ) {
          throw new Error(
            finalCheckout.error ??
              "Unable to continue to order review.",
          );
        }

        // ==================================
        // 13. NAVIGATE TO ORDER REVIEW
        // ==================================

        if (onContinue) {
          await onContinue();
        } else {
          router.push(
            reviewHref,
          );
        }

        navigationStarted =
          true;
      } catch (err) {
        setPageError(
          err instanceof Error
            ? err.message
            : "Unable to continue to order review.",
        );
      } finally {
        if (!navigationStarted) {
          continueRequestRef.current =
            false;

          setIsContinuing(
            false,
          );
        }
      }
    };

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (
    isLoading ||
    orderId
  ) {
    return (
      <PaymentPageSkeleton />
    );
  }

  // ========================================
  // EMPTY CART SCREEN
  // ========================================

  if (isEmpty) {
    return (
      <PaymentWarning
        type="cart"
        title="Your cart is empty"
        message="Add products to your shopping bag before proceeding to checkout."
        href={cartHref}
        buttonText="Return to Cart"
      />
    );
  }

  // ========================================
  // SHIPPING ADDRESS GUARD
  // ========================================

  if (
    !hasValidShippingAddress ||
    !hasValidBillingAddress ||
    !hasValidPincode ||
    !addressStepCompleted
  ) {
    return (
      <PaymentWarning
        type="address"
        title="Complete Your Address"
        message="Please confirm your current shipping and billing address before selecting a payment method."
        href={addressHref}
        buttonText="Select Address"
      />
    );
  }

  // ========================================
  // MAIN PAYMENT PAGE RENDER
  // ========================================

  return (
    <main
      className={[
        "min-h-dvh bg-[#F5F1EC]",

        "px-4 py-6 sm:px-6 sm:py-8",

        "lg:px-8 lg:py-10",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mx-auto max-w-7xl">
        {/* ==================================
            PAGE HEADER
        ================================== */}

        {showHeader && (
          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 8,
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
                  ? 0.3
                  : 0,
            }}
            className="mb-6"
          >
            {showBackButton && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isBusy}
                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#800020] hover:text-[#590016] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft
                  size={17}
                  aria-hidden="true"
                />

                Back to Address
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#171717] sm:text-4xl">
                  {title}
                </h1>

                {description && (
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {description}
                  </p>
                )}
              </div>

              <div className="hidden items-center gap-2 text-xs font-medium text-gray-600 sm:flex">
                <LockKeyhole
                  size={17}
                  aria-hidden="true"
                  className="text-[#800020]"
                />

                Secure Checkout
              </div>
            </div>
          </motion.div>
        )}

        {/* ==================================
            CHECKOUT STEPS
        ================================== */}

        {showSteps && (
          <CheckoutSteps
            disabled={isBusy}
            animated={animated}
            routes={{
              address:
                addressHref,

              review:
                reviewHref,

              success:
                successHref,
            }}
            className="mb-6"
          />
        )}

        {/* ==================================
            PAGE ERROR
        ================================== */}

        {pageError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
          >
            <AlertCircle
              size={20}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <p className="text-sm font-semibold text-red-800">
                Unable to continue
              </p>

              <p className="mt-1 text-xs leading-relaxed text-red-700">
                {pageError}
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            CART AVAILABILITY WARNING
        ================================== */}

        {hasUnavailableProducts && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
          >
            <p className="text-sm text-amber-800">
              Some products are unavailable. Please update your cart.
            </p>

            {!isBusy && (
              <Link
                href={cartHref}
                className="text-sm font-semibold text-[#800020] hover:underline"
              >
                Edit Cart
              </Link>
            )}
          </div>
        )}

        {/* ==================================
            MAIN CHECKOUT GRID
        ================================== */}

        <div
          className={[
            "grid items-start gap-6",

            showOrderSummary
              ? "lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]"
              : "mx-auto max-w-3xl grid-cols-1",
          ].join(" ")}
        >
          {/* ================================
              LEFT SIDE
          ================================= */}

          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 10,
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
                  ? 0.35
                  : 0,
            }}
            className="min-w-0 space-y-5"
          >
            {/* Delivery selection */}

            {showDeliveryOptions && (
              <DeliveryOptions
                addressHref={
                  addressHref
                }
                showAddress={
                  showShippingAddress
                }
                showFreeDeliveryProgress={
                  true
                }
                showCodAvailability={
                  true
                }
                showChangeAddress={
                  true
                }
                showSecurity={
                  false
                }
                autoCalculate={
                  false
                }
                loading={
                  !hasCurrentCartSummary
                }
                disabled={
                  isBusy
                }
                animated={
                  animated
                }
              />
            )}

            {/* Payment method selection */}

            <PaymentMethods
              title="Choose Payment Method"
              enabledOnlineMethods={
                enabledOnlineMethods
              }
              showPaymentAmount={
                true
              }
              showCodCharge={
                true
              }
              showUnavailableMethods={
                true
              }
              showSecurity={
                showSecurity
              }
              autoCalculateDelivery={
                false
              }
              loading={
                !hasCurrentCartSummary
              }
              disabled={
                isBusy
              }
              animated={
                animated
              }
              onMethodChange={() =>
                setPageError(
                  null,
                )
              }
            />

            {/* Delivery error */}

            {!showDeliveryOptions &&
              deliveryError &&
              !deliveryLoading && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
                >
                  <AlertCircle
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-red-600"
                  />

                  <p className="text-xs leading-relaxed text-red-700">
                    {deliveryError}
                  </p>
                </div>
              )}

            {/* ==============================
                CHECKOUT ACTIONS
            ============================== */}

            {(showContinueButton ||
              showBackButton) && (
              <div className="rounded-xl border border-[#DED9D3] bg-white p-4 sm:p-5">
                {/* Mobile amount */}

                {showMobileTotal && (
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#DED9D3] pb-4 lg:hidden">
                    <span className="text-sm font-medium text-gray-600">
                      Total Payable
                    </span>

                    <span className="text-xl font-semibold tabular-nums text-[#800020]">
                      {totalAmount !==
                      null
                        ? formatCartPrice(
                            totalAmount,
                          )
                        : "Pending"}
                    </span>
                  </div>
                )}

                {/* Continue warning */}

                {!canContinue &&
                  !isContinuing &&
                  continueDisabledReason && (
                    <p
                      role="status"
                      className="mb-4 flex items-start gap-2 text-xs leading-relaxed text-gray-600"
                    >
                      <AlertCircle
                        size={15}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#800020]"
                      />

                      {
                        continueDisabledReason
                      }
                    </p>
                  )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  {showBackButton && (
                    <button
                      type="button"
                      onClick={
                        handleBack
                      }
                      disabled={
                        isBusy
                      }
                      className="flex items-center justify-center gap-2 rounded-lg border border-[#DED9D3] px-5 py-3 text-sm font-medium text-[#800020] transition-colors hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ArrowLeft
                        size={16}
                        aria-hidden="true"
                      />

                      Back
                    </button>
                  )}

                  {showContinueButton && (
                    <button
                      type="button"
                      disabled={
                        !canContinue
                      }
                      onClick={() => {
                        void handleContinue();
                      }}
                      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isContinuing ? (
                        <>
                          <Loader2
                            size={18}
                            aria-hidden="true"
                            className="animate-spin motion-reduce:animate-none"
                          />

                          Verifying Order...
                        </>
                      ) : (
                        <>
                          Continue to Review

                          <ArrowRight
                            size={18}
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Security information */}

            {showSecurity && (
              <div className="flex items-start justify-center gap-2 px-4 text-center">
                <ShieldCheck
                  size={19}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="shrink-0 text-[#800020]"
                />

                <p className="text-xs leading-relaxed text-gray-500">
                  You can review your selected products, address and final amount before confirming the order.
                </p>
              </div>
            )}
          </motion.div>

          {/* ================================
              RIGHT SIDE â€” ORDER SUMMARY
          ================================= */}

          {showOrderSummary && (
            <OrderSummary
              cartHref={
                cartHref
              }
              addressHref={
                addressHref
              }
              showProducts={
                true
              }
              showCoupon={
                true
              }
              showSavings={
                true
              }
              showDeliveryInformation={
                true
              }
              showFreeDeliveryProgress={
                false
              }
              showShippingAddress={
                false
              }
              showBillingAddress={
                showBillingAddress
              }
              showPaymentMethod={
                true
              }
              showEditPayment={
                false
              }
              showSecurity={
                false
              }
              autoCalculateDelivery={
                false
              }
              loading={
                !hasCurrentCartSummary
              }
              disabled={
                isBusy
              }
              sticky={
                stickySummary
              }
              animated={
                animated
              }
            />
          )}
        </div>

        {/* ==================================
            FOOTER INFORMATION
        ================================== */}

        {showSecurity && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-[#DED9D3] pt-5">
            <span className="flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck
                size={17}
                aria-hidden="true"
                className="text-[#800020]"
              />

              Order verification
            </span>

            <span className="flex items-center gap-2 text-xs text-gray-500">
              <CreditCard
                size={17}
                aria-hidden="true"
                className="text-[#800020]"
              />

              Payment method validation
            </span>
          </div>
        )}
      </div>
    </main>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { PaymentPage };