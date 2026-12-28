"use client";

import { useId } from "react";

import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";

import {
  selectShippingAddress,
  selectPaymentStatus,
  setPaymentMethod,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
} from "@/hooks/useCheckoutDelivery";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

import type {
  CheckoutPaymentMethod,
} from "@/types/checkout";

// ==========================================
// PAYMENT METHOD TYPES
// ==========================================

export type OnlinePaymentMethod = Exclude<
  CheckoutPaymentMethod,
  "cod"
>;

export type PaymentMethodsVariant =
  | "default"
  | "compact";

export interface PaymentMethodConfig {
  id: CheckoutPaymentMethod;
  name: string;
  description: string;
  icon: LucideIcon;
  isOnline: boolean;
  supportedProviders?: readonly string[];
}

export interface PaymentMethodAvailability {
  available: boolean;
  reason?: string;
}

export interface PaymentAvailabilityContext {
  enabledOnlineMethods: readonly OnlinePaymentMethod[];
  hasShippingAddress: boolean;
  cashOnDeliveryAvailable: boolean;
  deliveryConfirmed: boolean;
}

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface PaymentMethodsProps {
  title?: string;
  description?: string;
  variant?: PaymentMethodsVariant;

  enabledOnlineMethods?:
    readonly OnlinePaymentMethod[];

  showHeader?: boolean;
  showDescriptions?: boolean;
  showProviders?: boolean;
  showUnavailableMethods?: boolean;
  showPaymentAmount?: boolean;
  showCodCharge?: boolean;
  showSecurity?: boolean;
  showSelectionStatus?: boolean;
  autoCalculateDelivery?: boolean;

  loading?: boolean;
  disabled?: boolean;
  animated?: boolean;
  error?: string | null;

  onMethodChange?: (
    method: CheckoutPaymentMethod,
  ) => void;

  className?: string;
}

// ==========================================
// DEMO PAYMENT CONFIGURATION
// ==========================================

export const IS_DEO_PAYMENT_ENV =
  process.env.NEXT_PUBLIC_PAYMENT_MODE === "demo";

export const IS_DEMO_PAYMENT =
  process.env.NODE_ENV === "development" &&
  IS_DEO_PAYMENT_ENV;

export const DEFAULT_ONLINE_METHODS:
  readonly OnlinePaymentMethod[] =
    IS_DEMO_PAYMENT
      ? ["upi", "card", "netbanking", "wallet"]
      : [];

// ==========================================
// PAYMENT METHOD CONFIGURATION
// ==========================================

export const PAYMENT_METHODS:
  readonly PaymentMethodConfig[] = [
    {
      id: "upi",
      name: "UPI",
      description:
        "Pay using your preferred UPI application.",
      icon: Smartphone,
      isOnline: true,
    },
    {
      id: "card",
      name: "Debit / Credit Card",
      description:
        "Pay using an eligible debit or credit card.",
      icon: CreditCard,
      isOnline: true,
    },
    {
      id: "netbanking",
      name: "Net Banking",
      description:
        "Pay directly through your bank's online banking service.",
      icon: Landmark,
      isOnline: true,
    },
    {
      id: "wallet",
      name: "Mobile Wallet",
      description:
        "Pay using a supported digital wallet.",
      icon: Wallet,
      isOnline: true,
    },
    {
      id: "cod",
      name: "Cash on Delivery",
      description:
        "Pay when your order is delivered.",
      icon: Banknote,
      isOnline: false,
    },
  ];

// ==========================================
// GET PAYMENT METHOD CONFIG
// ==========================================

export function getPaymentMethodConfig(
  method: CheckoutPaymentMethod | null,
): PaymentMethodConfig | null {
  if (!method) {
    return null;
  }

  return (
    PAYMENT_METHODS.find(
      (item) => item.id === method,
    ) ?? null
  );
}

// ==========================================
// GET PAYMENT METHOD NAME
// ==========================================

export function getPaymentMethodName(
  method: CheckoutPaymentMethod | null,
): string {
  return (
    getPaymentMethodConfig(method)?.name ??
    "Not Selected"
  );
}

// ==========================================
// CHECK ONLINE PAYMENT METHOD
// ==========================================

export function isOnlinePaymentMethod(
  method: CheckoutPaymentMethod | null,
): method is OnlinePaymentMethod {
  return (
    method === "upi" ||
    method === "card" ||
    method === "netbanking" ||
    method === "wallet"
  );
}

// ==========================================
// PAYMENT METHOD AVAILABILITY
// ==========================================

export function getPaymentMethodAvailability(
  method: CheckoutPaymentMethod,
  context: PaymentAvailabilityContext,
): PaymentMethodAvailability {
  if (!context.hasShippingAddress) {
    return {
      available: false,
      reason:
        "Please select a valid shipping address first.",
    };
  }

  // Cash on Delivery.

  if (method === "cod") {
    if (!context.deliveryConfirmed) {
      return {
        available: false,
        reason:
          "Confirm your delivery options to check COD availability.",
      };
    }

    if (!context.cashOnDeliveryAvailable) {
      return {
        available: false,
        reason:
          "Cash on Delivery is unavailable for this delivery selection.",
      };
    }

    return {
      available: true,
    };
  }

  // Online payment methods.

  if (
    !context.enabledOnlineMethods.includes(
      method,
    )
  ) {
    return {
      available: false,
      reason:
        "This payment method is currently unavailable.",
    };
  }

  return {
    available: true,
  };
}

// ==========================================
// VALIDATE PAYMENT SELECTION
// ==========================================

export function validatePaymentSelection(
  method: CheckoutPaymentMethod | null,
  context: PaymentAvailabilityContext,
): {
  valid: boolean;
  error: string | null;
} {
  if (!method) {
    return {
      valid: false,
      error: "Please select a payment method.",
    };
  }

  const availability =
    getPaymentMethodAvailability(
      method,
      context,
    );

  if (!availability.available) {
    return {
      valid: false,
      error:
        availability.reason ??
        "Selected payment method is unavailable.",
    };
  }

  if (!context.deliveryConfirmed) {
    return {
      valid: false,
      error:
        "Please confirm delivery before continuing.",
    };
  }

  return {
    valid: true,
    error: null,
  };
}

// ==========================================
// PAYMENT METHOD CARD PROPS
// ==========================================

interface PaymentMethodCardProps {
  method: PaymentMethodConfig;
  availability: PaymentMethodAvailability;
  groupName: string;
  selected: boolean;

  disabled?: boolean;
  compact?: boolean;
  showDescriptions?: boolean;
  showProviders?: boolean;
  additionalCharge?: number | null;

  onSelect: (
    method: CheckoutPaymentMethod,
  ) => void;
}

// ==========================================
// PAYMENT METHOD CARD
// ==========================================

function PaymentMethodCard({
  method,
  availability,
  groupName,
  selected,
  disabled = false,
  compact = false,
  showDescriptions = true,
  showProviders = true,
  additionalCharge = null,
  onSelect,
}: PaymentMethodCardProps) {
  const id = useId();

  const descriptionId =
    `${id}-description`;

  const Icon = method.icon;

  const isDisabled =
    disabled || !availability.available;

  return (
    <label
      htmlFor={id}
      className={[
        "relative flex items-start gap-3 rounded-xl border",
        "transition-colors duration-200",
        "motion-reduce:transition-none",

        compact ? "p-3" : "p-4 sm:p-5",

        selected && availability.available
          ? "border-[#800020] bg-[#800020]/5"
          : "border-[#DED9D3] bg-white",

        isDisabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:border-[#800020]",

        "has-[:focus-visible]:ring-2",
        "has-[:focus-visible]:ring-[#D4A64E]",
        "has-[:focus-visible]:ring-offset-2",
      ].join(" ")}
    >
      {/* Radio Input */}

      <input
        id={id}
        name={groupName}
        type="radio"
        value={method.id}
        checked={selected}
        disabled={isDisabled}
        aria-describedby={descriptionId}
        onChange={() => onSelect(method.id)}
        className="mt-2 h-4 w-4 shrink-0 accent-[#800020]"
      />

      {/* Payment Icon */}

      <div
        aria-hidden="true"
        className={[
          "flex shrink-0 items-center justify-center rounded-lg",

          compact
            ? "h-9 w-9"
            : "h-11 w-11",

          selected && availability.available
            ? "bg-[#800020]/10 text-[#800020]"
            : "bg-[#F5F1EC] text-gray-600",
        ].join(" ")}
      >
        <Icon
          size={compact ? 19 : 23}
          strokeWidth={1.7}
        />
      </div>

      {/* Payment Information */}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#171717]">
            {method.name}
          </span>

          {!availability.available && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
              Unavailable
            </span>
          )}

          {availability.available &&
            method.isOnline &&
            IS_DEMO_PAYMENT && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                Demo
              </span>
            )}
        </div>

        <div
          id={descriptionId}
          className="mt-1 space-y-2"
        >
          {showDescriptions && (
            <p className="text-xs leading-relaxed text-gray-500">
              {method.description}
            </p>
          )}

          {!availability.available &&
            availability.reason && (
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-gray-500">
                <AlertCircle
                  size={13}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                />

                {availability.reason}
              </p>
            )}

          {/* Supported Providers */}

          {showProviders &&
            availability.available &&
            method.supportedProviders &&
            method.supportedProviders.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {method.supportedProviders.map(
                  (provider) => (
                    <span
                      key={provider}
                      className="rounded-md border border-[#DED9D3] bg-white px-2 py-1 text-[10px] font-medium text-gray-600"
                    >
                      {provider}
                    </span>
                  ),
                )}
              </div>
            )}

          {/* Additional Charge */}

          {availability.available &&
            additionalCharge !== null &&
            additionalCharge > 0 && (
              <p className="text-xs font-medium text-[#800020]">
                Additional charge:{" "}
                {formatCartPrice(additionalCharge)}
              </p>
            )}
        </div>
      </div>

      {/* Selected Indicator */}

      {selected && availability.available && (
        <CheckCircle2
          size={19}
          aria-hidden="true"
          className="mt-1 shrink-0 text-[#800020]"
        />
      )}
    </label>
  );
}

// ==========================================
// PAYMENT METHODS SKELETON
// ==========================================

export function PaymentMethodsSkeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading payment methods"
      className={[
        "rounded-xl border border-[#DED9D3] bg-white p-5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="animate-pulse space-y-4 motion-reduce:animate-none">
        <div className="h-6 w-44 rounded bg-gray-200" />

        <div className="h-4 w-60 max-w-full rounded bg-gray-100" />

        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 rounded-lg border border-gray-100 p-4"
          >
            <div className="h-4 w-4 shrink-0 rounded-full bg-gray-200" />

            <div className="h-10 w-10 shrink-0 rounded-lg bg-gray-200" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-32 max-w-full rounded bg-gray-200" />

              <div className="h-3 w-48 max-w-full rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAYMENT METHODS COMPONENT
// ==========================================

export default function PaymentMethods({
  title = "Payment Methods",

  description =
    "Choose your preferred payment method.",

  variant = "default",

  enabledOnlineMethods =
    DEFAULT_ONLINE_METHODS,

  showHeader = true,
  showDescriptions = true,
  showProviders = true,
  showUnavailableMethods = true,
  showPaymentAmount = true,
  showCodCharge = true,
  showSecurity = true,
  showSelectionStatus = true,
  autoCalculateDelivery = true,

  loading = false,
  disabled = false,
  animated = true,
  error = null,

  onMethodChange,
  className = "",
}: PaymentMethodsProps) {
  // ========================================
  // REDUX
  // ========================================

  const dispatch = useAppDispatch();

  // ========================================
  // IDENTIFIERS AND ANIMATION
  // ========================================

  const componentId = useId();

  const headingId =
    `${componentId}-heading`;

  const errorId =
    `${componentId}-error`;

  const radioGroupName =
    `${componentId}-payment-method`;

  const reduceMotion = useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  const isCompact = variant === "compact";

  // ========================================
  // SHIPPING ADDRESS
  // ========================================

  const shippingAddress = useAppSelector(
    selectShippingAddress,
  );

  const paymentStatus = useAppSelector(
    selectPaymentStatus,
  );

  const shippingPincode =
    shippingAddress?.pincode.trim() ?? "";

  const hasValidShippingAddress =
    Boolean(shippingAddress) &&
    /^[1-9]\d{5}$/.test(shippingPincode);

  // ========================================
  // SHARED DELIVERY INTEGRATION
  // ========================================

  const {
    pincode,

    selectedMethod:
      selectedDeliveryMethod,

    paymentMethod,

    deliveryResult,

    deliveryLoading,

    deliveryError,

    isPincodeVerified,

    isDeliveryConfirmed,

    isEmpty,

    isLocked,
  } = useCheckoutDelivery({
    enabled: hasValidShippingAddress,

    autoCalculate: autoCalculateDelivery,

    watchSettings: true,
  });

  // ========================================
  // DELIVERY QUOTE VALIDATION
  // ========================================

  const hasMatchingPincode =
    hasValidShippingAddress &&
    pincode === shippingPincode;

  const deliveryQuote =
    hasMatchingPincode &&
    deliveryResult?.pincode === shippingPincode
      ? deliveryResult
      : null;

  const isLoading =
    loading || deliveryLoading;

  const deliveryConfirmed = Boolean(
    !isLoading &&
    isDeliveryConfirmed &&
    isPincodeVerified &&
    deliveryQuote?.success &&
    deliveryQuote.status === "available" &&
    deliveryQuote.method === selectedDeliveryMethod,
  );

  // ========================================
  // PAYMENT LOCK STATE
  // ========================================

  const paymentLocked =
    isLocked ||
    paymentStatus === "processing" ||
    paymentStatus === "paid";

  const isDisabled =
    disabled ||
    isLoading ||
    paymentLocked ||
    isEmpty ||
    !hasMatchingPincode;

  // ========================================
  // COD AVAILABILITY
  // ========================================

  const cashOnDeliveryAvailable = Boolean(
    deliveryConfirmed &&
    deliveryQuote?.cashOnDeliveryAvailable,
  );

  const codCharge =
    deliveryConfirmed &&
    paymentMethod === "cod" &&
    typeof deliveryQuote?.codCharge === "number" &&
    Number.isFinite(deliveryQuote.codCharge)
      ? deliveryQuote.codCharge
      : null;

  // ========================================
  // CONFIRMED PAYMENT AMOUNT
  // ========================================

  const totalAmount =
    deliveryConfirmed &&
    typeof deliveryQuote?.totalAmount === "number" &&
    Number.isFinite(deliveryQuote.totalAmount)
      ? deliveryQuote.totalAmount
      : null;

  // ========================================
  // PAYMENT AVAILABILITY CONTEXT
  // ========================================

  const availabilityContext:
    PaymentAvailabilityContext = {
      enabledOnlineMethods,

      hasShippingAddress:
        hasMatchingPincode && !isEmpty,

      cashOnDeliveryAvailable,

      deliveryConfirmed,
    };

  // ========================================
  // AVAILABLE PAYMENT METHODS
  // ========================================

  const paymentOptions =
    PAYMENT_METHODS.map((method) => ({
      method,

      availability:
        getPaymentMethodAvailability(
          method.id,
          availabilityContext,
        ),
    }));

  const visiblePaymentOptions =
    showUnavailableMethods
      ? paymentOptions
      : paymentOptions.filter(
          (item) =>
            item.availability.available ||
            item.method.id === paymentMethod,
        );

  const hasAvailablePaymentMethod =
    paymentOptions.some(
      (item) => item.availability.available,
    );

  // ========================================
  // SELECTED PAYMENT METHOD
  // ========================================

  const selectedPayment =
    getPaymentMethodConfig(paymentMethod);

  const paymentValidation =
    validatePaymentSelection(
      paymentMethod,
      availabilityContext,
    );

  const selectedPaymentAvailable =
    paymentMethod
      ? getPaymentMethodAvailability(
          paymentMethod,
          availabilityContext,
        ).available
      : false;

  // ========================================
  // PAYMENT VALIDATION ERROR
  // ========================================

  const validationError =
    !isLoading &&
    paymentMethod &&
    !paymentValidation.valid
      ? paymentValidation.error
      : null;

  const paymentError =
    error ?? validationError;

  // ========================================
  // HANDLE PAYMENT METHOD CHANGE
  // ========================================

  const handlePaymentChange = (
    method: CheckoutPaymentMethod,
  ) => {
    if (isDisabled) {
      return;
    }

    const availability =
      getPaymentMethodAvailability(
        method,
        availabilityContext,
      );

    if (!availability.available) {
      return;
    }

    if (paymentMethod === method) {
      return;
    }

    // Changing the payment method invalidates
    // the previous delivery quote in Redux.

    dispatch(setPaymentMethod(method));

    // The shared delivery hook recalculates
    // the applicable COD charges and totals.

    onMethodChange?.(method);
  };

  // ========================================
  // RENDER PAYMENT METHODS
  // ========================================

  return (
    <motion.section
      initial={
        enableAnimation
          ? { opacity: 0, y: 8 }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: enableAnimation ? 0.3 : 0,
      }}
      aria-labelledby={
        showHeader ? headingId : undefined
      }
      aria-label={
        showHeader ? undefined : title
      }
      aria-busy={isLoading}
      className={[
        "rounded-xl border border-[#DED9D3] bg-white",

        isCompact ? "p-4" : "p-5 sm:p-6",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          PAYMENT HEADER
      ================================== */}

      {showHeader && (
        <div className="mb-5 flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#800020]/10 text-[#800020]"
          >
            <Wallet
              size={23}
              strokeWidth={1.6}
            />
          </div>

          <div className="min-w-0">
            <h2
              id={headingId}
              className="font-serif text-xl font-semibold text-[#171717]"
            >
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="space-y-5">
        {/* ==================================
            DEMO PAYMENT NOTICE
        ================================== */}

        {IS_DEMO_PAYMENT && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
          >
            <AlertCircle
              size={20}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-amber-700"
            />

            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-900">
                Demo Payment Mode
              </p>

              <p className="mt-1 text-xs leading-relaxed text-amber-700">
                Online payment methods are available
                for testing only. No real money will
                be deducted. Do not enter real card
                details, OTPs or UPI PINs.
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            EMPTY CART
        ================================== */}

        {isEmpty && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg bg-[#F5F1EC] p-4"
          >
            <AlertCircle
              size={19}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#800020]"
            />

            <div>
              <p className="text-sm font-semibold text-[#171717]">
                Your cart is empty.
              </p>

              <p className="mt-1 text-xs text-gray-600">
                Add products before selecting a
                payment method.
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            SHIPPING ADDRESS REQUIRED
        ================================== */}

        {!isEmpty && !hasMatchingPincode && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
          >
            <AlertCircle
              size={19}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-amber-700"
            />

            <div>
              <p className="text-sm font-semibold text-amber-900">
                Shipping address required
              </p>

              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Select and confirm your shipping
                address before choosing a payment
                method.
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            PAYMENT LOADING
        ================================== */}

        {isLoading && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-gray-600"
          >
            <Loader2
              size={17}
              aria-hidden="true"
              className="animate-spin text-[#800020] motion-reduce:animate-none"
            />

            Checking payment availability...
          </div>
        )}

        {/* ==================================
            PAYMENT AMOUNT
        ================================== */}

        {showPaymentAmount && !isEmpty && (
          <div className="rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Total Payable
                </p>

                {totalAmount !== null ? (
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-[#800020]">
                    {formatCartPrice(totalAmount)}
                  </p>
                ) : (
                  <p className="mt-1 text-sm font-medium text-gray-600">
                    Confirmation pending
                  </p>
                )}
              </div>

              <LockKeyhole
                size={25}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[#D4A64E]"
              />
            </div>

            {showCodCharge &&
              codCharge !== null &&
              paymentMethod === "cod" && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#DED9D3] pt-3 text-xs">
                  <span className="text-gray-600">
                    Included COD charge
                  </span>

                  <span className="font-semibold text-[#171717]">
                    {codCharge === 0
                      ? "FREE"
                      : formatCartPrice(codCharge)}
                  </span>
                </div>
              )}
          </div>
        )}

        {/* ==================================
            PAYMENT METHOD SELECTION
        ================================== */}

        {!isEmpty &&
          visiblePaymentOptions.length > 0 && (
            <fieldset
              disabled={isDisabled}
              aria-describedby={
                paymentError
                  ? errorId
                  : undefined
              }
              className="min-w-0 space-y-3"
            >
              <legend className="mb-3 text-sm font-semibold text-[#171717]">
                Select Payment Method
              </legend>

              {visiblePaymentOptions.map(
                ({ method, availability }) => (
                  <PaymentMethodCard
                    key={method.id}
                    method={method}
                    availability={availability}
                    groupName={radioGroupName}
                    selected={
                      paymentMethod === method.id
                    }
                    disabled={isDisabled}
                    compact={isCompact}
                    showDescriptions={showDescriptions}
                    showProviders={showProviders}
                    additionalCharge={
                      showCodCharge &&
                      method.id === "cod"
                        ? codCharge
                        : null
                    }
                    onSelect={handlePaymentChange}
                  />
                ),
              )}
            </fieldset>
          )}

        {/* ==================================
            NO AVAILABLE PAYMENT METHODS
        ================================== */}

        {!isLoading &&
          !isEmpty &&
          hasMatchingPincode &&
          !hasAvailablePaymentMethod && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
            >
              <AlertCircle
                size={19}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-amber-700"
              />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  No payment method available
                </p>

                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Payment cannot continue until an
                  eligible payment method is
                  available.
                </p>
              </div>
            </div>
          )}

        {/* ==================================
            DELIVERY ERROR
        ================================== */}

        {!isLoading &&
          !isEmpty &&
          deliveryError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
            >
              <AlertCircle
                size={16}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              />

              <span>{deliveryError}</span>
            </div>
          )}

        {/* ==================================
            PAYMENT VALIDATION ERROR
        ================================== */}

        {paymentError && (
          <div
            id={errorId}
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
          >
            <AlertCircle
              size={16}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <span>{paymentError}</span>
          </div>
        )}

        {/* ==================================
            SELECTED PAYMENT INFORMATION
        ================================== */}

        {showSelectionStatus &&
          !isLoading &&
          !isEmpty &&
          selectedPayment &&
          selectedPaymentAvailable &&
          paymentValidation.valid && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4"
            >
              <CheckCircle2
                size={21}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-green-700"
              />

              <div>
                <p className="text-sm font-semibold text-green-800">
                  Payment Method Selected
                </p>

                <p className="mt-1 text-xs font-medium text-green-700">
                  {selectedPayment.name}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-green-700">
                  {selectedPayment.id === "cod"
                    ? "You can review your order before confirming Cash on Delivery."
                    : IS_DEMO_PAYMENT
                      ? "You can review your order before continuing to the demo payment flow."
                      : "You can review your order before continuing to the payment gateway."}
                </p>
              </div>
            </div>
          )}

        {/* ==================================
            PAYMENT PROCESSING STATUS
        ================================== */}

        {paymentStatus === "processing" && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-[#DED9D3] bg-[#F5F1EC] p-4"
          >
            <Loader2
              size={19}
              aria-hidden="true"
              className="mt-0.5 shrink-0 animate-spin text-[#800020] motion-reduce:animate-none"
            />

            <div>
              <p className="text-sm font-medium text-[#171717]">
                Processing payment
              </p>

              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Please wait for payment confirmation.
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            PAYMENT FAILURE
        ================================== */}

        {paymentStatus === "failed" && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm font-semibold text-red-700">
              Payment Failed
            </p>

            <p className="mt-1 text-xs leading-relaxed text-red-600">
              Check your payment status before
              attempting another payment.
            </p>
          </div>
        )}

        {/* ==================================
            PAYMENT CANCELLED
        ================================== */}

        {paymentStatus === "cancelled" && (
          <div
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 p-4"
          >
            <p className="text-sm font-semibold text-amber-800">
              Payment Cancelled
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-700">
              Review your payment selection before
              continuing.
            </p>
          </div>
        )}

        {/* ==================================
            SECURITY INFORMATION
        ================================== */}

        {showSecurity && (
          <div className="flex items-start justify-center gap-2 border-t border-[#DED9D3] pt-4">
            <ShieldCheck
              size={19}
              strokeWidth={1.7}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#800020]"
            />

            <p className="text-center text-xs leading-relaxed text-gray-500">
              {IS_DEMO_PAYMENT
                ? "Demo payments are for testing only. Never enter real payment credentials."
                : "Card details, CVV, OTP and UPI PIN must only be entered through the authorized payment provider."}
            </p>
          </div>
        )}
      </div>
    </motion.section>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { PaymentMethods };