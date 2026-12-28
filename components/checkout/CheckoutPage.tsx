"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import type { RootState } from "@/store";

import { selectCartItems } from "@/store/slices/cartSlice";
import { selectAddresses } from "@/store/slices/addressSlice";

import {
  orderStart,
  orderSuccess,
  orderFailure,
  setOrderNotes,
  setCheckoutStep,
  setCheckoutError,
  selectCanPlaceOrder,
  selectCheckoutDeliveryMethod,
  selectCheckoutDeliveryResult,
  selectIsCheckoutDeliveryConfirmed,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
  requestCheckoutDeliveryQuote,
} from "@/hooks/useCheckoutDelivery";

import { isLocalMode } from "@/config/dataSource";

import {
  ENABLED_ONLINE_METHODS,
  IS_DEMO_PAYMENT,
} from "@/services/payment.service";

import { formatCartPrice } from "@/components/cart/CartItem";
import { getCartListStatistics } from "@/components/cart/CartList";

import CheckoutSteps from "./CheckoutSteps";

import OrderSummary, {
  OrderSummarySkeleton,
  isOrderSummaryConsistent,
} from "./OrderSummary";

import {
  isCheckoutAddressCurrent,
  isPaymentCartSummaryCurrent,
  synchronizePaymentCart,
} from "./PaymentPage";

import {
  getPaymentMethodName,
  validatePaymentSelection,
  type OnlinePaymentMethod,
} from "./PaymentMethods";

import type { Address } from "@/types/address";
import type { CartItem } from "@/types/cart";
import type { DemoPaymentSnapshot } from "@/types/order";
import type { PaymentMode } from "@/types/payment";

import type {
  CheckoutCoupon,
  CheckoutPaymentMethod,
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DeliveryCalculationResult,
  DeliveryMethod,
} from "@/types/delivery";

// CHECKOUT REQUEST

export interface CheckoutOrderRequest {
  idempotencyKey: string;
  userId?: string;
  items: CartItem[];
  shippingAddress: Address;
  billingAddress: Address;
  sameAsShipping: boolean;
  paymentMethod: CheckoutPaymentMethod;
  deliveryMethod: DeliveryMethod;
  deliveryPincode: string;
  deliveryQuote: DeliveryCalculationResult;
  appliedCoupon: CheckoutCoupon | null;
  summary: CheckoutSummary;
  orderNotes: string;
  termsAccepted: boolean;
}

// CHECKOUT RESPONSE

export interface ConfirmedCheckoutOrder {
  status: "confirmed";
  orderId: string;
  paymentStatus: "pending" | "paid";
  totalAmount: number;
  transactionId?: string;
  paymentMode?: PaymentMode;
  isDemoOrder?: boolean;
  demoPayment?: DemoPaymentSnapshot;
}

export interface RejectedCheckoutOrder {
  status: "rejected";
  message: string;
}

export interface PendingCheckoutOrder {
  status: "pending";
  message: string;
}

export type CheckoutOrderResponse =
  | ConfirmedCheckoutOrder
  | RejectedCheckoutOrder
  | PendingCheckoutOrder;

export type SubmitCheckoutOrder = (
  request: CheckoutOrderRequest,
) => Promise<CheckoutOrderResponse>;

// PAGE PROPS

export interface CheckoutPageProps {
  title?: string;
  description?: string;
  cartHref?: string;
  addressHref?: string;
  paymentHref?: string;
  successHref?: string;
  termsHref?: string;
  enabledOnlineMethods?: readonly OnlinePaymentMethod[];
  submitOrder?: SubmitCheckoutOrder;
  showHeader?: boolean;
  showSteps?: boolean;
  showOrderNotes?: boolean;
  showOrderSummary?: boolean;
  showPlaceOrderButton?: boolean;
  showBackButton?: boolean;
  showSecurity?: boolean;
  requireTermsAcceptance?: boolean;
  loading?: boolean;
  disabled?: boolean;
  animated?: boolean;

  onOrderConfirmed?: (
    order: ConfirmedCheckoutOrder,
  ) => void | Promise<void>;

  className?: string;
}

// CONFIGURATION

const DEFAULT_ONLINE_METHODS:
  readonly OnlinePaymentMethod[] =
    isLocalMode && IS_DEMO_PAYMENT
      ? ENABLED_ONLINE_METHODS
      : [];

const MAX_ORDER_NOTES_LENGTH = 500;

// REVIEW VALIDATION TYPES

export type CheckoutReviewValidation =
  | {
      valid: true;
      quote: DeliveryCalculationResult;
      shippingAddress: Address;
      billingAddress: Address;
      paymentMethod: CheckoutPaymentMethod;
      error: null;
    }
  | {
      valid: false;
      error: string;
    };

// AMOUNT COMPARISON

function amountsMatch(
  first: number,
  second: number,
): boolean {
  return (
    Number.isFinite(first) &&
    Number.isFinite(second) &&
    Math.round(first * 100) === Math.round(second * 100)
  );
}

// REVIEW SIGNATURE

function getCheckoutReviewSignature(
  state: RootState,
): string {
  const checkout = state.checkout;

  return JSON.stringify({
    userId: state.auth.user?.id ?? null,
    items: state.cart.items,
    shippingAddress: checkout.shippingAddress,

    billingAddress: checkout.sameAsShipping
      ? checkout.shippingAddress
      : checkout.billingAddress,

    sameAsShipping: checkout.sameAsShipping,
    paymentMethod: checkout.paymentMethod,
    deliveryMethod: selectCheckoutDeliveryMethod(state),
    summary: checkout.summary,
    couponCode: checkout.appliedCoupon?.code ?? null,
    orderNotes: checkout.orderNotes,
  });
}

// COMPLETE REVIEW VALIDATION

export function validateCheckoutReview(
  state: RootState,
  enabledOnlineMethods: readonly OnlinePaymentMethod[],
): CheckoutReviewValidation {
  const { checkout, cart } = state;

  // Processing validation

  if (
    checkout.isProcessing ||
    checkout.loading ||
    cart.loading ||
    checkout.orderId ||
    checkout.paymentStatus === "processing" ||
    checkout.paymentStatus === "paid"
  ) {
    return {
      valid: false,
      error: "Checkout is currently locked.",
    };
  }

  // Checkout step validation

  if (
    checkout.currentStep !== "review" ||
    !checkout.completedSteps.includes("address") ||
    !checkout.completedSteps.includes("payment")
  ) {
    return {
      valid: false,
      error:
        "Please complete the address and payment steps first.",
    };
  }

  // Cart validation

  if (
    !cart.items.length ||
    checkout.summary.totalQuantity <= 0
  ) {
    return {
      valid: false,
      error: "Your shopping cart is empty.",
    };
  }

  const statistics = getCartListStatistics(cart.items);

  if (statistics.hasUnavailableProducts) {
    return {
      valid: false,
      error:
        "Some products are unavailable. Please update your cart.",
    };
  }

  // Cart summary

  if (
    !isPaymentCartSummaryCurrent(
      cart.items,
      checkout.summary,
    )
  ) {
    return {
      valid: false,
      error:
        "Your checkout amount is not synchronized with the current cart.",
    };
  }

  // Shipping address

  const addresses = selectAddresses(state);
  const shippingAddress = checkout.shippingAddress;

  if (
    !shippingAddress ||
    !isCheckoutAddressCurrent(
      shippingAddress,
      addresses,
    )
  ) {
    return {
      valid: false,
      error:
        "Please confirm your shipping address again.",
    };
  }

  // Billing address

  const billingAddress = checkout.sameAsShipping
    ? shippingAddress
    : checkout.billingAddress;

  if (
    !billingAddress ||
    !isCheckoutAddressCurrent(
      billingAddress,
      addresses,
    )
  ) {
    return {
      valid: false,
      error:
        "Please confirm your billing address again.",
    };
  }

  // Delivery verification

  const quote = selectCheckoutDeliveryResult(state);

  const deliveryConfirmed =
    selectIsCheckoutDeliveryConfirmed(state);

  const selectedDeliveryMethod =
    selectCheckoutDeliveryMethod(state);

  if (
    !deliveryConfirmed ||
    !quote ||
    !quote.success ||
    quote.status !== "available" ||
    !quote.pincodeVerified ||
    quote.method !== selectedDeliveryMethod ||
    quote.pincode !== shippingAddress.pincode.trim()
  ) {
    return {
      valid: false,
      error:
        quote?.error?.message ??
        "Please confirm your delivery options.",
    };
  }

  // Payment validation

  const paymentValidation = validatePaymentSelection(
    checkout.paymentMethod,
    {
      enabledOnlineMethods:
        isLocalMode && IS_DEMO_PAYMENT
          ? enabledOnlineMethods.filter((method) =>
              ENABLED_ONLINE_METHODS.includes(method),
            )
          : [],

      hasShippingAddress: true,

      cashOnDeliveryAvailable:
        quote.cashOnDeliveryAvailable === true,

      deliveryConfirmed: true,
    },
  );

  if (
    !paymentValidation.valid ||
    !checkout.paymentMethod
  ) {
    return {
      valid: false,
      error:
        paymentValidation.error ??
        "Select a valid payment method.",
    };
  }

  // Final amount validation

  if (
    !isOrderSummaryConsistent(
      checkout.summary,
      quote,
    )
  ) {
    return {
      valid: false,
      error:
        "The final order amount does not match your verified delivery quote.",
    };
  }

  // Redux validation

  if (!selectCanPlaceOrder(state)) {
    return {
      valid: false,
      error:
        checkout.error ??
        "Checkout validation is incomplete.",
    };
  }

  return {
    valid: true,
    quote,
    shippingAddress,
    billingAddress,
    paymentMethod: checkout.paymentMethod,
    error: null,
  };
}

// ORDER CONFIRMATION VALIDATION

function isOrderConfirmationValid(
  result: ConfirmedCheckoutOrder,
  request: CheckoutOrderRequest,
): boolean {
  if (
    typeof result.orderId !== "string" ||
    !result.orderId.trim() ||
    !amountsMatch(
      result.totalAmount,
      request.summary.totalAmount,
    )
  ) {
    return false;
  }

  const hasDemoPayment =
    result.paymentMode === "demo" ||
    result.isDemoOrder === true ||
    result.demoPayment != null ||
    (
      typeof result.transactionId === "string" &&
      result.transactionId.startsWith("demo_")
    );

  // COD

  if (request.paymentMethod === "cod") {
    return (
      result.paymentStatus === "pending" &&
      !hasDemoPayment
    );
  }

  // Demo online payment

  if (hasDemoPayment) {
    const demo = result.demoPayment;

    return (
      isLocalMode &&
      IS_DEMO_PAYMENT &&
      ENABLED_ONLINE_METHODS.includes(
        request.paymentMethod,
      ) &&
      result.paymentMode === "demo" &&
      result.isDemoOrder === true &&
      result.paymentStatus === "pending" &&
      demo != null &&
      demo.mode === "demo" &&
      demo.provider === "demo" &&
      demo.status === "authorized" &&
      demo.method === request.paymentMethod &&
      demo.currency === "INR" &&
      typeof result.transactionId === "string" &&
      result.transactionId.startsWith("demo_") &&
      demo.transactionId === result.transactionId &&
      typeof demo.referenceId === "string" &&
      demo.referenceId.startsWith("demo_ref_") &&
      amountsMatch(demo.amount, result.totalAmount)
    );
  }

  // Real payment response

  return (
    result.paymentStatus === "paid" &&
    typeof result.transactionId === "string" &&
    Boolean(result.transactionId.trim())
  );
}

// CHECKOUT SKELETON

export function CheckoutPageSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading checkout"
      className="min-h-dvh bg-[#F5F1EC] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 animate-pulse space-y-3 motion-reduce:animate-none">
          <div className="h-4 w-28 rounded bg-gray-200" />
          <div className="h-9 w-56 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-100" />
        </div>

        <div className="mb-6 h-28 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <OrderSummarySkeleton />

          <div className="h-80 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />
        </div>
      </div>
    </main>
  );
}

// EMPTY CHECKOUT

function EmptyCheckout({
  cartHref,
}: {
  cartHref: string;
}) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F1EC] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-[#DED9D3] bg-white p-8 text-center">
        <ShoppingBag
          size={48}
          strokeWidth={1.3}
          aria-hidden="true"
          className="mx-auto text-[#D4A64E]"
        />

        <h1 className="mt-5 font-serif text-2xl font-semibold text-[#171717]">
          Your shopping bag is empty
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Add products to your cart before placing an order.
        </p>

        <Link
          href={cartHref}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#590016]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Return to Cart
        </Link>
      </div>
    </main>
  );
}

// MAIN CHECKOUT PAGE

export default function CheckoutPage({
  title = "Review Your Order",
  description =
    "Confirm your order details before placing your order.",

  cartHref = "/cart",
  addressHref = "/checkout/address",
  paymentHref = "/checkout/payment",
  successHref = "/checkout/success",

  termsHref,

  enabledOnlineMethods = DEFAULT_ONLINE_METHODS,

  submitOrder,

  showHeader = true,
  showSteps = true,
  showOrderNotes = true,
  showOrderSummary = true,
  showPlaceOrderButton = true,
  showBackButton = true,
  showSecurity = true,

  requireTermsAcceptance = true,

  loading = false,
  disabled = false,
  animated = true,

  onOrderConfirmed,

  className = "",
}: CheckoutPageProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();

  // Redux state

  const items = useAppSelector(selectCartItems);
  const addresses = useAppSelector(selectAddresses);

  const checkout = useAppSelector(
    (state) => state.checkout,
  );

  const cartLoading = useAppSelector(
    (state) => state.cart.loading,
  );

  const userId = useAppSelector(
    (state) => state.auth.user?.id,
  );

  const reviewSignature = useAppSelector(
    getCheckoutReviewSignature,
  );

  const {
    currentStep,
    completedSteps,
    shippingAddress,
    billingAddress,
    sameAsShipping,
    paymentMethod,
    paymentStatus,
    summary,
    orderNotes,
    orderId,
    isProcessing,
    loading: checkoutLoading,
  } = checkout;

  // Local state

  const [acceptedSignature, setAcceptedSignature] =
    useState<string | null>(null);

  const [submitting, setSubmitting] =
    useState(false);

  const [submissionUncertain, setSubmissionUncertain] =
    useState(false);

  const [pageError, setPageError] =
    useState<string | null>(null);

  // Request references

  const submissionRef = useRef(false);

  const orderRequestRef = useRef<{
    signature: string;
    key: string;
  } | null>(null);

  // Animation

  const reduceMotion = useReducedMotion();
  const enableAnimation = animated && !reduceMotion;

  // Cart state

  const isEmpty = items.length === 0;

  const isDemoCheckout =
    isLocalMode &&
    IS_DEMO_PAYMENT &&
    paymentMethod !== null &&
    paymentMethod !== "cod" &&
    ENABLED_ONLINE_METHODS.includes(paymentMethod);

  const statistics = getCartListStatistics(items);

  const hasUnavailableProducts =
    statistics.hasUnavailableProducts;

  const cartSummaryCurrent =
    isPaymentCartSummaryCurrent(items, summary);

  // Address verification

  const shippingAddressValid =
    isCheckoutAddressCurrent(
      shippingAddress,
      addresses,
    );

  const billingAddressValid = sameAsShipping
    ? shippingAddressValid
    : isCheckoutAddressCurrent(
        billingAddress,
        addresses,
      );

  const addressCompleted =
    completedSteps.includes("address");

  const paymentCompleted =
    completedSteps.includes("payment");

  // Checkout state

  const checkoutLocked =
    Boolean(orderId) ||
    isProcessing ||
    paymentStatus === "processing" ||
    paymentStatus === "paid";

  const isLoading =
    loading ||
    cartLoading ||
    (
      checkoutLoading &&
      !isProcessing &&
      !submitting
    );

  const isBusy =
    disabled ||
    submitting ||
    checkoutLocked ||
    submissionUncertain ||
    isLoading;

  // Delivery hook

  const {
    deliveryResult,
    deliveryLoading,
    deliveryError,
    isDeliveryConfirmed,
  } = useCheckoutDelivery({
    enabled:
      !isEmpty &&
      !checkoutLocked &&
      !cartLoading &&
      cartSummaryCurrent &&
      shippingAddressValid,

    autoCalculate: true,
    watchSettings: true,
  });

  // Synchronize cart

  useEffect(() => {
    if (
      loading ||
      cartLoading ||
      checkoutLoading ||
      checkoutLocked
    ) {
      return;
    }

    synchronizePaymentCart(store);
  }, [
    items,
    userId,
    loading,
    cartLoading,
    checkoutLoading,
    checkoutLocked,
    store,
  ]);

  // Route determination

  let redirectHref: string | null = null;

  if (orderId) {
    redirectHref = successHref;
  } else if (
    !isLoading &&
    !isEmpty &&
    !checkoutLocked &&
    !submitting
  ) {
    if (
      !shippingAddressValid ||
      !billingAddressValid ||
      !addressCompleted ||
      currentStep === "address"
    ) {
      redirectHref = addressHref;
    } else if (
      !paymentCompleted ||
      currentStep !== "review"
    ) {
      redirectHref = paymentHref;
    }
  }

  // Route guard

  useEffect(() => {
    if (!redirectHref) {
      return;
    }

    const latestCheckout =
      store.getState().checkout;

    if (latestCheckout.orderId) {
      router.replace(successHref);
      return;
    }

    if (latestCheckout.isProcessing) {
      return;
    }

    if (redirectHref === addressHref) {
      dispatch(setCheckoutStep("address"));
    } else if (redirectHref === paymentHref) {
      dispatch(setCheckoutStep("payment"));

      if (
        store.getState().checkout.currentStep !==
        "payment"
      ) {
        dispatch(setCheckoutStep("address"));
        router.replace(addressHref);
        return;
      }
    }

    router.replace(redirectHref);
  }, [
    redirectHref,
    addressHref,
    paymentHref,
    successHref,
    router,
    dispatch,
    store,
  ]);

  // Review validation

  const reviewValidation = validateCheckoutReview(
    store.getState(),
    enabledOnlineMethods,
  );

  // Final amount

  const totalAmount =
    !deliveryLoading &&
    isDeliveryConfirmed &&
    deliveryResult &&
    isOrderSummaryConsistent(
      summary,
      deliveryResult,
    )
      ? deliveryResult.totalAmount
      : null;

  // Terms

  const termsAccepted =
    acceptedSignature === reviewSignature;

  const termsValid =
    !requireTermsAcceptance || termsAccepted;

  // Place order availability

  const canPlaceOrder =
    Boolean(submitOrder) &&
    !isBusy &&
    !isEmpty &&
    !hasUnavailableProducts &&
    !deliveryLoading &&
    reviewValidation.valid &&
    termsValid;

  const disabledReason = submissionUncertain
    ? "Your order status needs to be verified before another attempt."
    : checkoutLocked
      ? "Order processing is currently in progress."
      : !submitOrder
        ? "Order submission service is not connected."
        : deliveryLoading
          ? "Verifying delivery and order pricing."
          : !reviewValidation.valid
            ? reviewValidation.error
            : !termsValid
              ? "Please confirm your order details."
              : null;

  // Order notes

  const handleNotesChange = (notes: string) => {
    if (isBusy) {
      return;
    }

    dispatch(
      setOrderNotes(
        notes.slice(0, MAX_ORDER_NOTES_LENGTH),
      ),
    );

    setPageError(null);
  };

  // Back navigation

  const handleBack = () => {
    if (isBusy || submissionRef.current) {
      return;
    }

    dispatch(setCheckoutStep("payment"));

    const state = store.getState();

    if (state.checkout.currentStep !== "payment") {
      setPageError(
        state.checkout.error ??
          "Unable to return to the payment step.",
      );

      return;
    }

    router.push(paymentHref);
  };

  // PLACE ORDER

  const handlePlaceOrder = async () => {
    if (
      !submitOrder ||
      !canPlaceOrder ||
      submissionRef.current
    ) {
      return;
    }

    submissionRef.current = true;
    setSubmitting(true);
    setPageError(null);

    let lockedByThisRequest = false;
    let requestSent = false;
    let orderConfirmed = false;

    try {
      // Latest state

      const initialState = store.getState();

      const initialSignature =
        getCheckoutReviewSignature(initialState);

      if (initialSignature !== reviewSignature) {
        setAcceptedSignature(null);

        throw new Error(
          "Your order details changed. Please review them again.",
        );
      }

      if (
        requireTermsAcceptance &&
        acceptedSignature !== initialSignature
      ) {
        throw new Error(
          "Please confirm your latest order details.",
        );
      }

      // Initial validation

      const initialValidation =
        validateCheckoutReview(
          initialState,
          enabledOnlineMethods,
        );

      if (!initialValidation.valid) {
        throw new Error(initialValidation.error);
      }

      // Synchronize cart

      if (!synchronizePaymentCart(store)) {
        throw new Error(
          "Unable to synchronize your cart.",
        );
      }

      // Fresh delivery quote

      await requestCheckoutDeliveryQuote(store, {
        force: true,
      });

      // Final checkout verification

      const verifiedState = store.getState();
      const verifiedCheckout = verifiedState.checkout;

      const verifiedSignature =
        getCheckoutReviewSignature(verifiedState);

      const validation = validateCheckoutReview(
        verifiedState,
        enabledOnlineMethods,
      );

      if (!validation.valid) {
        setAcceptedSignature(null);
        throw new Error(validation.error);
      }

      // Prevent unapproved price changes

      if (verifiedSignature !== initialSignature) {
        setAcceptedSignature(null);

        throw new Error(
          "Your order amount or order details have changed. Please review and confirm them again.",
        );
      }

      // Generate unique order request key

      if (
        orderRequestRef.current?.signature !==
        verifiedSignature
      ) {
        if (
          typeof globalThis.crypto?.randomUUID !==
          "function"
        ) {
          throw new Error(
            "Order submission requires a secure browser connection.",
          );
        }

        orderRequestRef.current = {
          signature: verifiedSignature,
          key: globalThis.crypto.randomUUID(),
        };
      }

      const orderRequest = orderRequestRef.current;

      // Prepare order request

      const request: CheckoutOrderRequest = {
        idempotencyKey: orderRequest.key,

        userId: verifiedState.auth.user?.id,

        items: verifiedState.cart.items,

        shippingAddress: validation.shippingAddress,
        billingAddress: validation.billingAddress,

        sameAsShipping:
          verifiedCheckout.sameAsShipping,

        paymentMethod: validation.paymentMethod,

        deliveryMethod:
          requireVerifiedDeliveryMethod(
            validation.quote,
          ),

        deliveryPincode:
          validation.shippingAddress.pincode,

        deliveryQuote: validation.quote,

        appliedCoupon:
          verifiedCheckout.appliedCoupon,

        summary: verifiedCheckout.summary,

        orderNotes:
          verifiedCheckout.orderNotes.trim(),

        termsAccepted,
      };

      // Start order processing

      dispatch(
        orderStart({
          items: verifiedState.cart.items,
          userId: verifiedState.auth.user?.id,
        }),
      );

      const processingState = store.getState();

      if (!processingState.checkout.isProcessing) {
        setAcceptedSignature(null);

        throw new Error(
          processingState.checkout.error ??
            "Unable to start order processing.",
        );
      }

      lockedByThisRequest = true;

      // Check for changes during order start

      if (
        getCheckoutReviewSignature(
          processingState,
        ) !== verifiedSignature
      ) {
        setAcceptedSignature(null);

        throw new Error(
          "Order pricing changed before submission. Please review again.",
        );
      }

      // Submit order

      requestSent = true;

      const result = await submitOrder(request);

      // Rejected order

      if (result.status === "rejected") {
        dispatch(orderFailure(result.message));

        lockedByThisRequest = false;
        requestSent = false;
        orderRequestRef.current = null;

        throw new Error(result.message);
      }

      // Pending order

      if (result.status === "pending") {
        throw new Error(
          result.message ||
            "Your order status is awaiting confirmation.",
        );
      }

      // Verify confirmed order

      if (
        result.status !== "confirmed" ||
        !isOrderConfirmationValid(result, request)
      ) {
        throw new Error(
          "The order response could not be verified.",
        );
      }

      const latestState = store.getState();

      if (
        latestState.auth.user?.id !== request.userId
      ) {
        throw new Error(
          "The active account changed during order submission.",
        );
      }

      // Save order success

      dispatch(
        orderSuccess({
          orderId: result.orderId,
          transactionId: result.transactionId,
          paymentStatus: result.paymentStatus,
        }),
      );

      const finalCheckout = store.getState().checkout;

      if (
        finalCheckout.orderId !== result.orderId ||
        finalCheckout.currentStep !== "success"
      ) {
        throw new Error(
          "Order confirmation could not be synchronized.",
        );
      }

      orderConfirmed = true;

      // Optional order confirmation callback

      try {
        await onOrderConfirmed?.(result);
      } catch {
        setPageError(
          "Your order is confirmed, but additional order synchronization is pending.",
        );
      }

      // Success navigation

      router.replace(successHref);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to complete your order.";

      if (requestSent && !orderConfirmed) {
        setSubmissionUncertain(true);

        const uncertainMessage =
          `${message} Do not submit another order until the existing request has been verified.`;

        dispatch(setCheckoutError(uncertainMessage));

        setPageError(uncertainMessage);
      } else if (!orderConfirmed) {
        if (lockedByThisRequest) {
          dispatch(orderFailure(message));
        }

        setPageError(message);
      }
    } finally {
      if (!orderConfirmed) {
        submissionRef.current = false;
        setSubmitting(false);
      }
    }
  };

  // Loading state

  if (isLoading || redirectHref) {
    return <CheckoutPageSkeleton />;
  }

  // Empty state

  if (isEmpty && !checkoutLocked) {
    return <EmptyCheckout cartHref={cartHref} />;
  }

  // MAIN UI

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

        {/* Header */}

        {showHeader && (
          <motion.div
            initial={
              enableAnimation
                ? { opacity: 0, y: 8 }
                : false
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: enableAnimation ? 0.3 : 0,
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
                <ArrowLeft size={17} aria-hidden="true" />

                Back to Payment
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

        {/* Checkout steps */}

        {showSteps && (
          <CheckoutSteps
            disabled={isBusy}
            animated={animated}
            routes={{
              address: addressHref,
              payment: paymentHref,
              success: successHref,
            }}
            className="mb-6"
          />
        )}

        {/* Error notice */}

        {(pageError || checkout.error) && (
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
                {submissionUncertain
                  ? "Order status unconfirmed"
                  : "Checkout Notice"}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-red-700">
                {pageError ?? checkout.error}
              </p>
            </div>
          </div>
        )}

        {/* Product availability */}

        {hasUnavailableProducts && !checkoutLocked && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
          >
            <p className="text-sm text-amber-800">
              Some items require your attention before checkout.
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

        {/* Checkout grid */}

        <div
          className={[
            "grid items-start gap-6",

            showOrderSummary
              ? "lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]"
              : "mx-auto max-w-2xl grid-cols-1",
          ].join(" ")}
        >

          {/* Left side: Order summary */}

          {showOrderSummary && (
            <div className="min-w-0 space-y-5">
              <OrderSummary
                title="Review Order Details"
                cartHref={cartHref}
                addressHref={addressHref}
                paymentHref={paymentHref}
                showProducts={true}
                showProductImages={true}
                showCoupon={true}
                showSavings={true}
                showDeliveryInformation={true}
                showFreeDeliveryProgress={true}
                showShippingAddress={true}
                showBillingAddress={true}
                showPaymentMethod={true}
                showOrderNotes={false}
                showSecurity={false}
                autoCalculateDelivery={false}
                animated={animated}
                disabled={isBusy}
              />

              {/* Order notes */}

              {showOrderNotes && (
                <section className="rounded-xl border border-[#DED9D3] bg-white p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <ReceiptText
                      size={20}
                      aria-hidden="true"
                      className="text-[#800020]"
                    />

                    <label
                      htmlFor="checkout-order-notes"
                      className="font-serif text-xl font-semibold text-[#171717]"
                    >
                      Order Notes
                    </label>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-gray-500">
                    Add optional delivery instructions for your order.
                  </p>

                  <textarea
                    id="checkout-order-notes"
                    value={orderNotes}
                    maxLength={MAX_ORDER_NOTES_LENGTH}
                    rows={4}
                    disabled={isBusy}
                    placeholder="Any specific instructions..."
                    onChange={(event) =>
                      handleNotesChange(event.target.value)
                    }
                    className="mt-4 w-full resize-y rounded-lg border border-[#DED9D3] p-3 text-sm leading-relaxed text-[#171717] outline-none focus:border-[#800020] focus:ring-1 focus:ring-[#800020] disabled:bg-gray-50"
                  />

                  <p className="mt-1 text-right text-xs text-gray-500">
                    {orderNotes.length}/{MAX_ORDER_NOTES_LENGTH}
                  </p>
                </section>
              )}
            </div>
          )}

          {/* Right side: Confirm order */}

          <motion.aside
            initial={
              enableAnimation
                ? { opacity: 0, y: 10 }
                : false
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: enableAnimation ? 0.35 : 0,
            }}
            className="min-w-0 space-y-5 lg:sticky lg:top-28"
          >
            <section className="rounded-xl border border-[#DED9D3] bg-white p-5 sm:p-6">

              {/* Heading */}

              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#800020]/10 text-[#800020]">
                  <PackageCheck
                    size={23}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#171717]">
                    Confirm Order
                  </h2>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    Review the final payable amount.
                  </p>
                </div>
              </div>

              {/* Payable amount */}

              <div className="mt-5 rounded-lg border border-[#DED9D3] bg-[#F5F1EC] p-4">
                <p className="text-xs font-medium text-gray-500">
                  Total Payable
                </p>

                <p
                  aria-live="polite"
                  className="mt-2 text-3xl font-semibold tabular-nums text-[#800020]"
                >
                  {totalAmount !== null
                    ? formatCartPrice(totalAmount)
                    : "Pending"}
                </p>

                <p className="mt-2 text-xs text-gray-600">
                  {summary.totalQuantity}{" "}
                  {summary.totalQuantity === 1
                    ? "item"
                    : "items"}
                </p>

                <div className="mt-3 border-t border-[#DED9D3] pt-3">
                  <p className="text-xs text-gray-500">
                    Payment Method
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#171717]">
                    {getPaymentMethodName(paymentMethod)}
                  </p>
                </div>
              </div>

              {/* Demo payment information */}

              {isDemoCheckout && (
                <div
                  role="status"
                  className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
                >
                  Demo payment mode. No real payment will be collected.
                </div>
              )}

              {/* Verified order */}

              {reviewValidation.valid && (
                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3">
                  <CheckCircle2
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-green-700"
                  />

                  <div>
                    <p className="text-sm font-medium text-green-800">
                      Order details verified
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-green-700">
                      Address, payment selection and order pricing have been checked.
                    </p>
                  </div>
                </div>
              )}

              {/* Delivery loading */}

              {deliveryLoading && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-gray-600"
                >
                  <Loader2
                    size={17}
                    aria-hidden="true"
                    className="animate-spin text-[#800020] motion-reduce:animate-none"
                  />

                  Verifying order amount...
                </div>
              )}

              {/* Terms and conditions */}

              {requireTermsAcceptance && (
                <div className="mt-5 rounded-lg border border-[#DED9D3] p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      disabled={isBusy}
                      onChange={(event) =>
                        setAcceptedSignature(
                          event.target.checked
                            ? reviewSignature
                            : null,
                        )
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#800020]"
                    />

                    <span className="text-xs leading-relaxed text-gray-600">
                      I confirm my shipping address, selected products, payment method and final order amount.

                      {termsHref &&
                        " I agree to the applicable terms and conditions."}
                    </span>
                  </label>

                  {termsHref && (
                    <Link
                      href={termsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-7 mt-2 inline-block text-xs font-medium text-[#800020] hover:underline"
                    >
                      Terms & Conditions
                    </Link>
                  )}
                </div>
              )}

              {/* Disabled reason */}

              {!canPlaceOrder &&
                !submitting &&
                disabledReason && (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-2 rounded-lg bg-[#F5F1EC] p-3"
                  >
                    <AlertCircle
                      size={16}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-[#800020]"
                    />

                    <p className="text-xs leading-relaxed text-gray-600">
                      {disabledReason}
                    </p>
                  </div>
                )}

              {/* Delivery error */}

              {!showOrderSummary &&
                !deliveryLoading &&
                deliveryError && (
                  <p
                    role="alert"
                    className="mt-4 text-xs text-red-600"
                  >
                    {deliveryError}
                  </p>
                )}

              {/* Place order button */}

              {showPlaceOrderButton && (
                <button
                  type="button"
                  disabled={!canPlaceOrder}
                  onClick={() => {
                    void handlePlaceOrder();
                  }}
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2
                        size={19}
                        aria-hidden="true"
                        className="animate-spin motion-reduce:animate-none"
                      />

                      Processing Order...
                    </>
                  ) : (
                    <>
                      {paymentMethod === "cod"
                        ? "Place Order"
                        : isDemoCheckout
                          ? "Place Demo Order"
                          : "Proceed to Payment"}

                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              )}

              {/* Back button */}

              {showBackButton && (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isBusy}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#DED9D3] px-5 py-3 text-sm font-medium text-[#800020] transition-colors hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft
                    size={16}
                    aria-hidden="true"
                  />

                  Back to Payment
                </button>
              )}

              {/* Security information */}

              {showSecurity && (
                <div className="mt-5 flex items-start justify-center gap-2 border-t border-[#DED9D3] pt-4">
                  <ShieldCheck
                    size={19}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="shrink-0 text-[#800020]"
                  />

                  <p className="text-center text-xs leading-relaxed text-gray-500">
                    Your order is confirmed only after the order service verifies the request.
                  </p>
                </div>
              )}
            </section>

            {/* Order processing */}

            {(submitting || isProcessing) && (
              <section
                role="status"
                className="rounded-xl border border-[#DED9D3] bg-white p-5"
              >
                <div className="flex items-start gap-3">

                  {submissionUncertain ? (
                    <AlertCircle
                      size={22}
                      aria-hidden="true"
                      className="shrink-0 text-amber-600"
                    />
                  ) : (
                    <Loader2
                      size={22}
                      aria-hidden="true"
                      className="shrink-0 animate-spin text-[#800020] motion-reduce:animate-none"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-semibold text-[#171717]">
                      {submissionUncertain
                        ? "Order verification pending"
                        : "Processing your order"}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-gray-600">
                      {submissionUncertain
                        ? "Do not attempt another payment or order until the original request has been checked."
                        : "Please wait while your order is being verified. Do not refresh or submit another request."}
                    </p>
                  </div>
                </div>
              </section>
            )}
          </motion.aside>
        </div>
      </div>
    </main>
  );
}

// VERIFIED DELIVERY METHOD

function requireVerifiedDeliveryMethod(
  quote: DeliveryCalculationResult,
): DeliveryMethod {
  const method = quote.method;

  if (
    !quote.success ||
    quote.status !== "available" ||
    !quote.pincodeVerified ||
    method === null
  ) {
    throw new Error(
      "Please verify your delivery method before placing the order.",
    );
  }

  return method;
}

// NAMED EXPORT

export { CheckoutPage };