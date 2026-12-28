"use client";

import { useId } from "react";

import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { useAppSelector } from "@/store/hooks";

import {
  selectShippingAddress,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
} from "@/hooks/useCheckoutDelivery";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

import FreeDeliveryProgress from "@/components/cart/FreeDeliveryProgress";

import type {
  DeliveryMethod,
  DeliveryOption,
} from "@/types/delivery";

// ==========================================
// DELIVERY OPTIONS TYPES
// ==========================================

export type DeliveryOptionsVariant =
  | "default"
  | "compact";

export interface DeliveryOptionsProps {
  title?: string;
  description?: string;

  variant?: DeliveryOptionsVariant;

  addressHref?: string;

  showHeader?: boolean;
  showAddress?: boolean;
  showChangeAddress?: boolean;

  showEstimatedDelivery?: boolean;
  showDeliveryCharges?: boolean;
  showFreeDeliveryProgress?: boolean;
  showCodAvailability?: boolean;
  showSecurity?: boolean;
  showRetry?: boolean;

  autoCalculate?: boolean;

  loading?: boolean;
  disabled?: boolean;
  animated?: boolean;

  onMethodChange?: (
    method: DeliveryMethod,
  ) => void;

  onChangeAddress?: () => void;

  className?: string;
}

// ==========================================
// DELIVERY METHOD CARD TYPES
// ==========================================

interface DeliveryMethodCardProps {
  option: DeliveryOption;

  name: string;

  selected: boolean;

  disabled?: boolean;

  compact?: boolean;

  showEstimatedDelivery?: boolean;

  showDeliveryCharges?: boolean;

  onSelect: (
    method: DeliveryMethod,
  ) => void;
}

// ==========================================
// DELIVERY NOTICE TYPES
// ==========================================

interface DeliveryNoticeProps {
  type: "success" | "error" | "info";

  title: string;

  message?: string;
}

// ==========================================
// DELIVERY METHOD CONFIGURATION
// ==========================================

const deliveryMethodIcons = {
  standard: Truck,
  express: Zap,
} satisfies Record<
  DeliveryMethod,
  typeof Truck
>;

const deliveryMethodDescriptions: Record<
  DeliveryMethod,
  string
> = {
  standard: "Reliable delivery to your doorstep.",

  express: "Priority delivery for faster arrival.",
};

// ==========================================
// DELIVERY CHARGE FORMATTER
// ==========================================

export function formatDeliveryCharge(
  amount: number | null | undefined,
): string {
  if (
    amount === null ||
    amount === undefined ||
    !Number.isFinite(amount)
  ) {
    return "Not available";
  }

  if (amount === 0) {
    return "FREE";
  }

  return formatCartPrice(amount);
}

// ==========================================
// DELIVERY METHOD CARD
// ==========================================

function DeliveryMethodCard({
  option,

  name,

  selected,

  disabled = false,

  compact = false,

  showEstimatedDelivery = true,

  showDeliveryCharges = true,

  onSelect,
}: DeliveryMethodCardProps) {
  const inputId = useId();

  const descriptionId =
    `${inputId}-description`;

  const Icon =
    deliveryMethodIcons[option.id] ??
    Truck;

  const isDisabled =
    disabled || !option.isAvailable;

  const isFree =
    option.isAvailable &&
    option.deliveryCharge === 0;

  return (
    <label
      htmlFor={inputId}
      className={[
        "relative flex items-start gap-3 rounded-xl border",
        "transition-colors duration-200",
        "motion-reduce:transition-none",

        compact ? "p-3" : "p-4 sm:p-5",

        selected && option.isAvailable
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
      {/* Native radio button */}

      <input
        id={inputId}
        type="radio"
        name={name}
        value={option.id}
        checked={selected}
        disabled={isDisabled}
        aria-describedby={descriptionId}
        onChange={() => onSelect(option.id)}
        className="mt-2 h-4 w-4 shrink-0 accent-[#800020]"
      />

      {/* Delivery method icon */}

      <div
        aria-hidden="true"
        className={[
          "flex shrink-0 items-center justify-center rounded-lg",

          compact
            ? "h-9 w-9"
            : "h-11 w-11",

          selected
            ? "bg-[#800020]/10 text-[#800020]"
            : "bg-[#F5F1EC] text-gray-600",
        ].join(" ")}
      >
        <Icon
          size={compact ? 18 : 22}
          strokeWidth={1.7}
        />
      </div>

      {/* Delivery method details */}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#171717]">
            {option.name}
          </span>

          {isFree && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
              Free Shipping
            </span>
          )}
        </div>

        <div
          id={descriptionId}
          className="mt-1 space-y-1"
        >
          {!compact && (
            <p className="text-xs leading-relaxed text-gray-500">
              {
                deliveryMethodDescriptions[
                  option.id
                ]
              }
            </p>
          )}

          {!option.isAvailable ? (
            <p className="text-xs font-medium text-red-600">
              Unavailable for this pincode.
            </p>
          ) : (
            showEstimatedDelivery &&
            option.estimatedDelivery?.label && (
              <p className="flex items-center gap-1.5 text-xs text-gray-600">
                <Clock3
                  size={13}
                  aria-hidden="true"
                  className="shrink-0"
                />

                {
                  option.estimatedDelivery
                    .label
                }
              </p>
            )
          )}
        </div>
      </div>

      {/* Delivery price */}

      {showDeliveryCharges && (
        <div className="shrink-0 text-right">
          <span
            className={[
              "text-sm font-semibold",

              isFree
                ? "text-green-700"
                : "text-[#800020]",
            ].join(" ")}
          >
            {option.isAvailable
              ? formatDeliveryCharge(
                  option.deliveryCharge,
                )
              : "—"}
          </span>
        </div>
      )}
    </label>
  );
}

// ==========================================
// DELIVERY STATUS NOTICE
// ==========================================

function DeliveryNotice({
  type,
  title,
  message,
}: DeliveryNoticeProps) {
  const Icon =
    type === "success"
      ? CheckCircle2
      : type === "error"
        ? AlertCircle
        : Truck;

  const styles =
    type === "success"
      ? "border-green-200 bg-green-50 text-green-800"
      : type === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-[#DED9D3] bg-[#F5F1EC] text-gray-700";

  return (
    <div
      role={
        type === "error"
          ? "alert"
          : "status"
      }
      className={[
        "flex items-start gap-3 rounded-lg border p-3",

        styles,
      ].join(" ")}
    >
      <Icon
        size={19}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />

      <div className="min-w-0">
        <p className="text-sm font-medium">
          {title}
        </p>

        {message && (
          <p className="mt-1 text-xs leading-relaxed">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// DELIVERY OPTIONS SKELETON
// ==========================================

export function DeliveryOptionsSkeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading delivery options"
      className={[
        "rounded-xl border border-[#DED9D3] bg-white p-5",

        className,
      ].join(" ")}
    >
      <div className="animate-pulse space-y-4 motion-reduce:animate-none">
        <div className="h-6 w-40 rounded bg-gray-200" />

        <div className="h-4 w-52 rounded bg-gray-100" />

        <div className="h-16 rounded-lg bg-gray-100" />

        {[1, 2].map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 rounded-lg border border-gray-100 p-4"
          >
            <div className="h-4 w-4 rounded-full bg-gray-200" />

            <div className="h-10 w-10 rounded-lg bg-gray-200" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-28 rounded bg-gray-200" />

              <div className="h-3 w-36 rounded bg-gray-100" />
            </div>

            <div className="h-4 w-12 rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// MAIN DELIVERY OPTIONS COMPONENT
// ==========================================

export default function DeliveryOptions({
  title = "Delivery Options",

  description = "Choose your preferred delivery method.",

  variant = "default",

  addressHref = "/checkout/address",

  showHeader = true,

  showAddress = true,

  showChangeAddress = true,

  showEstimatedDelivery = true,

  showDeliveryCharges = true,

  showFreeDeliveryProgress = true,

  showCodAvailability = true,

  showSecurity = true,

  showRetry = true,

  autoCalculate = true,

  loading = false,

  disabled = false,

  animated = true,

  onMethodChange,

  onChangeAddress,

  className = "",
}: DeliveryOptionsProps) {
  // ========================================
  // IDENTIFIERS & ANIMATION
  // ========================================

  const groupId = useId();

  const headingId =
    `${groupId}-heading`;

  const radioGroupName =
    `${groupId}-delivery-method`;

  const reduceMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  const isCompact =
    variant === "compact";

  // ========================================
  // REDUX SHIPPING ADDRESS
  // ========================================

  const shippingAddress =
    useAppSelector(selectShippingAddress);

  const shippingPincode =
    shippingAddress?.pincode.trim() ?? "";

  const hasValidShippingPincode =
    /^[1-9]\d{5}$/.test(shippingPincode);

  // ========================================
  // SHARED DELIVERY HOOK
  // ========================================

  const {
    pincode,
    selectedMethod,
    paymentMethod,
    deliveryResult,
    deliveryLoading,
    deliveryError,
    isPincodeVerified,
    isDeliveryConfirmed,
    isEmpty,
    isLocked,
    setDeliveryMethod,
    refreshDelivery,
  } = useCheckoutDelivery({
    enabled:
      Boolean(shippingAddress) &&
      hasValidShippingPincode,

    autoCalculate,

    watchSettings: true,
  });

  // ========================================
  // DELIVERY STATE VALIDATION
  // ========================================

  const hasMatchingPincode =
    Boolean(shippingAddress) &&
    hasValidShippingPincode &&
    pincode === shippingPincode;

  const quote =
    hasMatchingPincode &&
    deliveryResult?.pincode === shippingPincode
      ? deliveryResult
      : null;

  const availableMethods =
    quote?.availableMethods ?? [];

  const hasAvailableMethod =
    availableMethods.some(
      (option) => option.isAvailable,
    );

  const isLoading =
    loading || deliveryLoading;

  const isDisabled =
    disabled ||
    isLocked ||
    isLoading ||
    isEmpty ||
    !hasMatchingPincode;

  const isConfirmed =
    !isLoading &&
    hasMatchingPincode &&
    isPincodeVerified &&
    isDeliveryConfirmed &&
    quote?.status === "available" &&
    quote.method === selectedMethod &&
    quote.success;

  const errorMessage =
    deliveryError ??
    (
      quote && !quote.success
        ? quote.error?.message ??
          quote.message
        : null
    );

  const canRetry =
    showRetry &&
    hasMatchingPincode &&
    !isEmpty &&
    !isLoading &&
    !disabled &&
    !isLocked &&
    !isConfirmed;

  // ========================================
  // DELIVERY METHOD CHANGE
  // ========================================

  const handleMethodChange = (
    method: DeliveryMethod,
  ) => {
    if (isDisabled) {
      return;
    }

    const option =
      availableMethods.find(
        (item) => item.id === method,
      );

    if (!option?.isAvailable) {
      return;
    }

    if (selectedMethod === method) {
      return;
    }

    // Redux remains the source of truth.

    setDeliveryMethod(method);

    // Optional notification to parent component.

    onMethodChange?.(method);
  };

  // ========================================
  // RETRY DELIVERY CALCULATION
  // ========================================

  const handleRetry = async () => {
    if (!canRetry) {
      return;
    }

    await refreshDelivery();
  };

  // ========================================
  // CHANGE ADDRESS ACTION
  // ========================================

  const renderChangeAddress = (
    label = "Change",
  ) => {
    if (!showChangeAddress) {
      return null;
    }

    const buttonClassName =
      "inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-semibold text-[#800020] transition-colors hover:text-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]";

    if (disabled || isLocked) {
      return (
        <span className="text-xs text-gray-400">
          {label}
        </span>
      );
    }

    if (onChangeAddress) {
      return (
        <button
          type="button"
          onClick={onChangeAddress}
          className={buttonClassName}
        >
          {label}

          <ArrowRight
            size={13}
            aria-hidden="true"
          />
        </button>
      );
    }

    return (
      <Link
        href={addressHref}
        className={buttonClassName}
      >
        {label}

        <ArrowRight
          size={13}
          aria-hidden="true"
        />
      </Link>
    );
  };

  // ========================================
  // RENDER DELIVERY OPTIONS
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
        duration: enableAnimation
          ? 0.3
          : 0,
      }}
      aria-labelledby={
        showHeader
          ? headingId
          : undefined
      }
      aria-label={
        showHeader
          ? undefined
          : title
      }
      aria-busy={isLoading}
      className={[
        "rounded-xl border border-[#DED9D3] bg-white",

        isCompact
          ? "p-4"
          : "p-5 sm:p-6",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          HEADER
      ================================== */}

      {showHeader && (
        <div className="mb-5 flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#800020]/10 text-[#800020]"
          >
            <Truck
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

      {/* ==================================
          EMPTY CART
      ================================== */}

      {isEmpty ? (
        <DeliveryNotice
          type="info"
          title="Your cart is empty"
          message="Add products to your cart to check delivery options."
        />
      ) : !shippingAddress ? (
        /* ================================
           SHIPPING ADDRESS REQUIRED
        ================================= */

        <div className="space-y-4">
          <DeliveryNotice
            type="info"
            title="Select a shipping address"
            message="Delivery availability and shipping charges depend on your delivery address."
          />

          {renderChangeAddress(
            "Select Address",
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* ==============================
              SHIPPING ADDRESS INFORMATION
          ============================== */}

          {showAddress && (
            <div className="rounded-lg border border-[#DED9D3] bg-[#F5F1EC]/60 p-4">
              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#800020]"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-500">
                    Delivering to
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#171717]">
                    {
                      shippingAddress.fullName
                    }
                  </p>

                  {!isCompact && (
                    <p className="mt-1 break-words text-xs leading-relaxed text-gray-600">
                      {
                        [
                          shippingAddress.addressLine1,

                          shippingAddress.addressLine2,

                          shippingAddress.landmark,
                        ]
                          .filter(Boolean)
                          .join(", ")
                      }
                    </p>
                  )}

                  <p className="mt-1 text-xs leading-relaxed text-gray-600">
                    {shippingAddress.city},{" "}
                    {shippingAddress.state}
                    {" — "}
                    {shippingPincode}
                  </p>

                  {hasMatchingPincode &&
                    isPincodeVerified && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-green-700">
                        <CheckCircle2
                          size={13}
                          aria-hidden="true"
                        />

                        Delivery pincode verified
                      </p>
                    )}
                </div>

                {renderChangeAddress()}
              </div>
            </div>
          )}

          {/* ==============================
              INVALID SHIPPING PINCODE
          ============================== */}

          {!hasValidShippingPincode ? (
            <DeliveryNotice
              type="error"
              title="Invalid shipping pincode"
              message="Please update your shipping address with a valid six-digit pincode."
            />
          ) : !hasMatchingPincode ? (
            <DeliveryNotice
              type="info"
              title="Confirm your delivery address"
              message="Please select your shipping address again to confirm the delivery pincode."
            />
          ) : (
            <>
              {/* ==========================
                  DELIVERY LOADING
              ========================== */}

              {isLoading && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs font-medium text-gray-600"
                >
                  <Loader2
                    size={17}
                    aria-hidden="true"
                    className="animate-spin text-[#800020] motion-reduce:animate-none"
                  />

                  Checking delivery availability...
                </div>
              )}

              {/* ==========================
                  DELIVERY METHOD SELECTION
              ========================== */}

              {availableMethods.length >
                0 && (
                <fieldset
                  disabled={isDisabled}
                  className="min-w-0 space-y-3"
                >
                  <legend className="mb-3 text-sm font-semibold text-[#171717]">
                    Select Delivery Method
                  </legend>

                  {availableMethods.map(
                    (option) => (
                      <DeliveryMethodCard
                        key={option.id}
                        name={radioGroupName}
                        option={option}
                        selected={
                          selectedMethod ===
                          option.id
                        }
                        disabled={isDisabled}
                        compact={isCompact}
                        showEstimatedDelivery={
                          showEstimatedDelivery
                        }
                        showDeliveryCharges={
                          showDeliveryCharges
                        }
                        onSelect={
                          handleMethodChange
                        }
                      />
                    ),
                  )}
                </fieldset>
              )}

              {/* ==========================
                  DELIVERY ERROR
              ========================== */}

              {!isLoading &&
                errorMessage && (
                  <DeliveryNotice
                    type="error"
                    title="Unable to confirm delivery"
                    message={errorMessage}
                  />
                )}

              {/* ==========================
                  NOT SERVICEABLE
              ========================== */}

              {!isLoading &&
                quote &&
                !hasAvailableMethod &&
                !errorMessage && (
                  <DeliveryNotice
                    type="error"
                    title="Delivery unavailable"
                    message="No delivery methods are available for this pincode. Please select another shipping address."
                  />
                )}

              {/* ==========================
                  DELIVERY NOT CONFIRMED
              ========================== */}

              {!isLoading &&
                !isConfirmed &&
                !errorMessage &&
                (
                  !quote ||
                  hasAvailableMethod
                ) && (
                  <DeliveryNotice
                    type="info"
                    title="Delivery confirmation pending"
                    message="Confirm an available delivery method before placing your order."
                  />
                )}

              {/* ==========================
                  CONFIRMED DELIVERY
              ========================== */}

              {isConfirmed && quote && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                  <div className="flex items-start gap-3">
                    <Package
                      size={22}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-green-700"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-semibold text-green-800">
                        <CheckCircle2
                          size={15}
                          aria-hidden="true"
                        />

                        Delivery Confirmed
                      </p>

                      <p className="mt-1 text-xs text-green-700">
                        {quote.methodName}
                      </p>

                      {showEstimatedDelivery &&
                        quote.estimatedDelivery && (
                          <div className="mt-3">
                            <p className="text-xs text-green-700">
                              Estimated delivery
                            </p>

                            <p className="mt-0.5 text-sm font-semibold text-green-900">
                              {
                                quote
                                  .estimatedDelivery
                                  .label
                              }
                            </p>
                          </div>
                        )}

                      {showDeliveryCharges && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-green-200 pt-3">
                          <span className="text-xs text-green-800">
                            Delivery charge
                          </span>

                          <span className="text-sm font-semibold text-green-900">
                            {formatDeliveryCharge(
                              quote.deliveryCharge,
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==========================
                  RETRY BUTTON
              ========================== */}

              {canRetry && (
                <button
                  type="button"
                  onClick={() => {
                    void handleRetry();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#800020] px-4 py-2.5 text-xs font-medium text-[#800020] transition-colors hover:bg-[#800020] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2"
                >
                  <RefreshCw
                    size={15}
                    aria-hidden="true"
                  />

                  Check Delivery Again
                </button>
              )}

              {/* ==========================
                  FREE DELIVERY PROGRESS
              ========================== */}

              {showFreeDeliveryProgress &&
                isConfirmed &&
                quote?.freeDelivery && (
                  <FreeDeliveryProgress
                    freeDelivery={
                      quote.freeDelivery
                    }
                    estimated={false}
                    compact={isCompact}
                    animated={
                      enableAnimation
                    }
                    showSavings={
                      !isCompact
                    }
                  />
                )}

              {/* ==========================
                  CASH ON DELIVERY
              ========================== */}

              {showCodAvailability &&
                isConfirmed &&
                quote && (
                  <div className="rounded-lg border border-[#DED9D3] p-4">
                    <div className="flex items-start gap-3">
                      <Wallet
                        size={19}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[#800020]"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#171717]">
                          Cash on Delivery
                        </p>

                        {quote.cashOnDeliveryAvailable ? (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-green-700">
                            <CheckCircle2
                              size={13}
                              aria-hidden="true"
                            />

                            Available for this delivery selection.
                          </p>
                        ) : (
                          <p className="mt-1 text-xs leading-relaxed text-gray-500">
                            Cash on Delivery is currently unavailable.
                          </p>
                        )}

                        {paymentMethod ===
                          "cod" &&
                          quote.cashOnDeliveryAvailable &&
                          quote.codCharge > 0 && (
                            <p className="mt-2 text-xs text-gray-600">
                              Additional COD charge:{" "}
                              <span className="font-semibold text-[#800020]">
                                {formatCartPrice(
                                  quote.codCharge,
                                )}
                              </span>
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                )}
            </>
          )}

          {/* ==============================
              SECURITY INFORMATION
          ============================== */}

          {showSecurity && (
            <div className="flex items-center justify-center gap-2 border-t border-[#DED9D3] pt-4 text-center text-xs text-gray-500">
              <ShieldCheck
                size={16}
                aria-hidden="true"
                className="shrink-0 text-[#800020]"
              />

              Delivery availability is checked before order confirmation.
            </div>
          )}
        </div>
      )}
    </motion.section>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { DeliveryOptions };