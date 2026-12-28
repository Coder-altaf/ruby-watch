"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  Tag,
  TicketPercent,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
  Gift,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

// ==========================================
// COUPON TYPES
// ==========================================

export type CouponInputVariant =
  | "default"
  | "compact";

export type CouponDiscountType =
  | "percentage"
  | "fixed";

export interface AvailableCoupon {
  id: string;

  code: string;

  title?: string;

  description?: string;

  discountType: CouponDiscountType;

  discountValue: number;

  minimumOrderAmount?: number;

  maximumDiscount?: number;

  isActive?: boolean;

  expiresAt?: string;
}

export interface AppliedCartCoupon {
  code: string;

  discountType: CouponDiscountType;

  discountValue: number;

  discountAmount: number;

  minimumOrderAmount?: number;

  maximumDiscount?: number;
}

export interface CouponActionResult {
  success: boolean;

  message?: string;
}

export interface CouponInputProps {
  subtotal?: number;

  appliedCoupon?: AppliedCartCoupon | null;

  availableCoupons?: AvailableCoupon[];

  onApply: (
    code: string,
  ) =>
    | CouponActionResult
    | Promise<CouponActionResult>;

  onRemove?: () =>
    | CouponActionResult
    | Promise<CouponActionResult>;

  title?: string;

  description?: string;

  placeholder?: string;

  buttonText?: string;

  variant?: CouponInputVariant;

  showHeader?: boolean;

  showAvailableCoupons?: boolean;

  showDiscount?: boolean;

  showDescription?: boolean;

  defaultOffersOpen?: boolean;

  disabled?: boolean;

  loading?: boolean;

  animated?: boolean;

  error?: string | null;

  className?: string;
}

// ==========================================
// COUPON HELPERS
// ==========================================

export function normalizeCouponCode(
  code: string,
): string {
  return code
    .trim()
    .toUpperCase();
}

export function isValidCouponCode(
  code: string,
): boolean {
  const normalized =
    normalizeCouponCode(code);

  return /^[A-Z0-9_-]{1,50}$/.test(
    normalized,
  );
}

// ==========================================
// COUPON DISCOUNT LABEL
// ==========================================

export function getCouponDiscountLabel(
  coupon: Pick<
    AvailableCoupon,
    "discountType" | "discountValue"
  >,
): string {
  if (
    coupon.discountType === "percentage"
  ) {
    return `${coupon.discountValue}% OFF`;
  }

  return `${formatCartPrice(
    coupon.discountValue,
  )} OFF`;
}

// ==========================================
// MINIMUM ORDER VALIDATION
// ==========================================

export function getCouponMinimumOrder(
  coupon: AvailableCoupon,
): number {
  const amount =
    coupon.minimumOrderAmount ?? 0;

  return Number.isFinite(amount)
    ? Math.max(0, amount)
    : 0;
}

export function isCouponEligible(
  coupon: AvailableCoupon,

  subtotal: number,
): boolean {
  return (
    coupon.isActive !== false &&
    subtotal >=
      getCouponMinimumOrder(coupon)
  );
}

// ==========================================
// MAIN COUPON COMPONENT
// ==========================================

export function CouponInput({
  subtotal = 0,

  appliedCoupon = null,

  availableCoupons = [],

  onApply,

  onRemove,

  title = "Apply Coupon",

  description = "Unlock extra savings on your order.",

  placeholder = "Enter coupon code",

  buttonText = "Apply",

  variant = "default",

  showHeader = true,

  showAvailableCoupons = true,

  showDiscount = true,

  showDescription = true,

  defaultOffersOpen = false,

  disabled = false,

  loading = false,

  animated = true,

  error: externalError = null,

  className = "",
}: CouponInputProps) {
  // ========================================
  // IDENTIFIERS
  // ========================================

  const generatedId = useId();

  const inputId =
    `${generatedId}-coupon-input`;

  const errorId =
    `${generatedId}-coupon-error`;

  const offersId =
    `${generatedId}-coupon-offers`;

  // ========================================
  // LOCAL STATE
  // ========================================

  const [couponCode, setCouponCode] =
    useState("");

  const [isApplying, setIsApplying] =
    useState(false);

  const [isRemoving, setIsRemoving] =
    useState(false);

  const [localError, setLocalError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [showOffers, setShowOffers] =
    useState(defaultOffersOpen);

  const requestInProgress = useRef(false);

  // ========================================
  // ANIMATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  const isCompact =
    variant === "compact";

  // ========================================
  // DERIVED STATE
  // ========================================

  const isBusy =
    loading ||
    isApplying ||
    isRemoving;

  const isDisabled =
    disabled || isBusy;

  const normalizedCode =
    normalizeCouponCode(couponCode);

  const errorMessage =
    localError || externalError || "";

  const activeCoupons =
    availableCoupons.filter(
      (coupon) =>
        coupon.isActive !== false,
    );

  const canApply =
    !isDisabled &&
    !appliedCoupon &&
    normalizedCode.length > 0;

  // ========================================
  // INPUT CHANGE
  // ========================================

  const handleInputChange = (
    value: string,
  ) => {
    setCouponCode(
      value.toUpperCase().slice(0, 50),
    );

    setLocalError("");

    setSuccessMessage("");
  };

  // ========================================
  // APPLY COUPON
  // ========================================

  const handleApplyCoupon = async (
    code: string,
  ) => {
    if (
      isDisabled ||
      appliedCoupon ||
      requestInProgress.current
    ) {
      return;
    }

    const normalized =
      normalizeCouponCode(code);

    setLocalError("");

    setSuccessMessage("");

    if (!normalized) {
      setLocalError(
        "Please enter a coupon code.",
      );

      return;
    }

    if (!isValidCouponCode(normalized)) {
      setLocalError(
        "Please enter a valid coupon code.",
      );

      return;
    }

    const matchingCoupon =
      activeCoupons.find(
        (coupon) =>
          normalizeCouponCode(
            coupon.code,
          ) === normalized,
      );

    // Minimum order amount validation

    if (matchingCoupon) {
      const minimumOrderAmount =
        getCouponMinimumOrder(
          matchingCoupon,
        );

      if (
        subtotal < minimumOrderAmount
      ) {
        setLocalError(
          `Minimum order amount is ${formatCartPrice(
            minimumOrderAmount,
          )} for this coupon.`,
        );

        return;
      }
    }

    requestInProgress.current = true;

    setIsApplying(true);

    setCouponCode(normalized);

    try {
      // Actual coupon validation is
      // handled by the parent component.

      const result =
        await onApply(normalized);

      if (!result.success) {
        setLocalError(
          result.message ||
            "This coupon could not be applied.",
        );

        return;
      }

      setSuccessMessage(
        result.message ||
          "Coupon applied successfully.",
      );

      setCouponCode("");

      setShowOffers(false);
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "Unable to apply coupon. Please try again.",
      );
    } finally {
      requestInProgress.current = false;

      setIsApplying(false);
    }
  };

  // ========================================
  // FORM SUBMISSION
  // ========================================

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    void handleApplyCoupon(couponCode);
  };

  // ========================================
  // REMOVE COUPON
  // ========================================

  const handleRemoveCoupon =
    async () => {
      if (
        !appliedCoupon ||
        !onRemove ||
        isDisabled ||
        requestInProgress.current
      ) {
        return;
      }

      requestInProgress.current = true;

      setIsRemoving(true);

      setLocalError("");

      setSuccessMessage("");

      try {
        const result =
          await onRemove();

        if (!result.success) {
          setLocalError(
            result.message ||
              "Unable to remove coupon.",
          );

          return;
        }

        setCouponCode("");

        setSuccessMessage(
          result.message ||
            "Coupon removed successfully.",
        );
      } catch (err) {
        setLocalError(
          err instanceof Error
            ? err.message
            : "Unable to remove coupon. Please try again.",
        );
      } finally {
        requestInProgress.current =
          false;

        setIsRemoving(false);
      }
    };

  // ========================================
  // AVAILABLE COUPON SELECTION
  // ========================================

  const handleSelectCoupon = (
    coupon: AvailableCoupon,
  ) => {
    if (
      isDisabled ||
      appliedCoupon ||
      !isCouponEligible(
        coupon,
        subtotal,
      )
    ) {
      return;
    }

    const code =
      normalizeCouponCode(
        coupon.code,
      );

    setCouponCode(code);

    void handleApplyCoupon(code);
  };

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <section
      aria-label="Shopping coupons"
      aria-busy={isBusy}
      className={[
        "w-full min-w-0",

        "rounded-xl border",

        "border-[#DED9D3] bg-white",

        isCompact
          ? "p-3"
          : "p-4 sm:p-5",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          COUPON HEADER
      ================================== */}

      {showHeader && (
        <div
          className="
            mb-4 flex items-center
            gap-3
          "
        >
          <div
            className={[
              "flex shrink-0",
              "items-center justify-center",
              "rounded-xl",
              "bg-[#800020]/5",
              "text-[#800020]",

              isCompact
                ? "h-9 w-9"
                : "h-11 w-11",
            ].join(" ")}
          >
            <TicketPercent
              size={isCompact ? 19 : 23}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="
                text-sm font-semibold
                text-[#0D0D0D]
                sm:text-base
              "
            >
              {title}
            </h3>

            {showDescription &&
              description && (
                <p
                  className="
                    mt-1 text-xs
                    leading-relaxed
                    text-gray-500
                  "
                >
                  {description}
                </p>
              )}
          </div>
        </div>
      )}

      {/* ==================================
          APPLIED COUPON
      ================================== */}

      <AnimatePresence
        initial={false}
        mode="wait"
      >
        {appliedCoupon ? (
          <motion.div
            key="applied-coupon"
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 5,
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
              duration: enableAnimation
                ? 0.2
                : 0,
            }}
            className="
              rounded-xl border
              border-green-200
              bg-green-50 p-3
              sm:p-4
            "
          >
            <div
              className="
                flex items-start
                gap-3
              "
            >
              <div
                className="
                  flex h-9 w-9
                  shrink-0 items-center
                  justify-center
                  rounded-full
                  bg-green-100
                  text-green-700
                "
              >
                <CheckCircle2
                  size={20}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="
                    break-all text-sm
                    font-bold tracking-wide
                    text-green-800
                  "
                >
                  {appliedCoupon.code}
                </p>

                <p
                  className="
                    mt-1 text-xs
                    text-green-700
                  "
                >
                  Coupon applied successfully
                </p>

                {showDiscount && (
                  <p
                    className="
                      mt-2 text-sm
                      font-semibold
                      text-green-800
                    "
                  >
                    You saved{" "}
                    {formatCartPrice(
                      appliedCoupon.discountAmount,
                    )}
                  </p>
                )}
              </div>

              {onRemove && (
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() =>
                    void handleRemoveCoupon()
                  }
                  aria-label={`Remove coupon ${appliedCoupon.code}`}
                  className="
                    inline-flex shrink-0
                    items-center gap-1
                    rounded-md
                    px-2 py-1.5
                    text-xs font-semibold
                    text-red-600
                    transition-colors
                    hover:bg-red-100
                    hover:text-red-700
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-red-400
                  "
                >
                  {isRemoving ? (
                    <Loader2
                      size={14}
                      className="
                        animate-spin
                        motion-reduce:animate-none
                      "
                    />
                  ) : (
                    <X size={14} />
                  )}

                  Remove
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          // ================================
          // COUPON INPUT FORM
          // ================================

          <motion.div
            key="coupon-form"
            initial={
              enableAnimation
                ? { opacity: 0 }
                : false
            }
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: enableAnimation
                ? 0.2
                : 0,
            }}
          >
            <form
              onSubmit={handleSubmit}
              className="w-full"
            >
              <label
                htmlFor={inputId}
                className="sr-only"
              >
                Coupon code
              </label>

              <div
                className={[
                  "flex min-w-0",
                  "items-stretch",
                  "overflow-hidden",
                  "rounded-lg border",
                  "bg-white",
                  "transition-colors",

                  "focus-within:ring-2",
                  "focus-within:ring-[#D4A64E]/30",

                  errorMessage
                    ? "border-red-400"
                    : `
                      border-[#DED9D3]
                      focus-within:border-[#800020]
                    `,
                ].join(" ")}
              >
                {/* Input icon */}

                <div
                  className="
                    flex shrink-0
                    items-center
                    justify-center
                    pl-3
                    text-[#800020]
                  "
                >
                  <Tag
                    size={17}
                    aria-hidden="true"
                  />
                </div>

                {/* Coupon input */}

                <input
                  id={inputId}
                  type="text"
                  name="couponCode"
                  value={couponCode}
                  placeholder={placeholder}
                  disabled={isDisabled}
                  maxLength={50}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-invalid={
                    Boolean(errorMessage)
                  }
                  aria-describedby={
                    errorMessage
                      ? errorId
                      : undefined
                  }
                  onChange={(event) =>
                    handleInputChange(
                      event.target.value,
                    )
                  }
                  className={[
                    "min-w-0 flex-1",
                    "bg-transparent",
                    "px-3",
                    "text-sm font-medium",
                    "text-[#0D0D0D]",
                    "placeholder:font-normal",
                    "placeholder:text-gray-400",
                    "outline-none",
                    "disabled:cursor-not-allowed",
                    "disabled:opacity-60",

                    isCompact
                      ? "py-2.5"
                      : "py-3",
                  ].join(" ")}
                />

                {/* Apply button */}

                <button
                  type="submit"
                  disabled={!canApply}
                  className={[
                    "inline-flex shrink-0",
                    "items-center justify-center",
                    "gap-2",
                    "bg-[#800020]",
                    "text-xs font-semibold",
                    "text-white",
                    "transition-colors",
                    "hover:bg-[#600018]",
                    "disabled:cursor-not-allowed",
                    "disabled:bg-gray-200",
                    "disabled:text-gray-400",
                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-inset",
                    "focus-visible:ring-[#D4A64E]",

                    isCompact
                      ? "px-3"
                      : "px-4 sm:px-5",
                  ].join(" ")}
                >
                  {isApplying && (
                    <Loader2
                      size={15}
                      className="
                        animate-spin
                        motion-reduce:animate-none
                      "
                      aria-hidden="true"
                    />
                  )}

                  {isApplying
                    ? "Applying..."
                    : buttonText}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================================
          ERROR MESSAGE
      ================================== */}

      <AnimatePresence initial={false}>
        {errorMessage && (
          <motion.div
            id={errorId}
            role="alert"
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: -3,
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
              duration: enableAnimation
                ? 0.2
                : 0,
            }}
            className="
              mt-3 flex items-start
              gap-2 rounded-lg
              border border-red-200
              bg-red-50 p-3
              text-xs text-red-700
            "
          >
            <AlertCircle
              size={16}
              aria-hidden="true"
              className="shrink-0"
            />

            <span className="flex-1">
              {errorMessage}
            </span>

            {localError && (
              <button
                type="button"
                aria-label="Dismiss coupon error"
                onClick={() =>
                  setLocalError("")
                }
                className="
                  shrink-0 rounded
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-red-400
                "
              >
                <X size={15} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================================
          SUCCESS MESSAGE
      ================================== */}

      <AnimatePresence initial={false}>
        {successMessage &&
          !appliedCoupon &&
          !errorMessage && (
            <motion.div
              role="status"
              initial={
                enableAnimation
                  ? { opacity: 0 }
                  : false
              }
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              className="
                mt-3 flex items-start
                gap-2 rounded-lg
                border border-green-200
                bg-green-50 p-3
                text-xs text-green-700
              "
            >
              <CheckCircle2
                size={16}
                className="shrink-0"
                aria-hidden="true"
              />

              <span className="flex-1">
                {successMessage}
              </span>

              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() =>
                  setSuccessMessage("")
                }
              >
                <X size={15} />
              </button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* ==================================
          AVAILABLE COUPONS
      ================================== */}

      {showAvailableCoupons &&
        !appliedCoupon &&
        activeCoupons.length > 0 && (
          <div
            className="
              mt-4 border-t
              border-[#DED9D3]
              pt-4
            "
          >
            {/* Available offers toggle */}

            <button
              type="button"
              aria-expanded={showOffers}
              aria-controls={
                showOffers
                  ? offersId
                  : undefined
              }
              onClick={() =>
                setShowOffers(
                  (previous) => !previous,
                )
              }
              className="
                flex w-full
                items-center
                justify-between gap-3
                rounded-md
                text-left
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
              "
            >
              <span
                className="
                  flex items-center gap-2
                  text-sm font-semibold
                  text-[#800020]
                "
              >
                <Gift
                  size={18}
                  aria-hidden="true"
                />

                Available Offers

                <span
                  className="
                    rounded-full
                    bg-[#800020]/5
                    px-2 py-0.5
                    text-[10px]
                    font-semibold
                  "
                >
                  {activeCoupons.length}
                </span>
              </span>

              {showOffers ? (
                <ChevronUp
                  size={18}
                  className="text-[#800020]"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  size={18}
                  className="text-[#800020]"
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Available coupons list */}

            <AnimatePresence initial={false}>
              {showOffers && (
                <motion.div
                  id={offersId}
                  initial={
                    enableAnimation
                      ? {
                          height: 0,
                          opacity: 0,
                        }
                      : false
                  }
                  animate={{
                    height: "auto",
                    opacity: 1,
                  }}
                  exit={{
                    height: 0,
                    opacity: 0,
                  }}
                  transition={{
                    duration: enableAnimation
                      ? 0.25
                      : 0,
                  }}
                  className="overflow-hidden"
                >
                  <div
                    className="
                      space-y-3 pt-4
                    "
                  >
                    {activeCoupons.map(
                      (coupon) => {
                        const minimumOrder =
                          getCouponMinimumOrder(
                            coupon,
                          );

                        const eligible =
                          isCouponEligible(
                            coupon,
                            subtotal,
                          );

                        const remainingAmount =
                          Math.max(
                            0,
                            minimumOrder -
                              subtotal,
                          );

                        return (
                          <article
                            key={coupon.id}
                            className={[
                              "relative",
                              "overflow-hidden",
                              "rounded-lg border",
                              "border-dashed",
                              "p-3",

                              eligible
                                ? `
                                  border-[#D4A64E]
                                  bg-[#F5F1EC]/50
                                `
                                : `
                                  border-[#DED9D3]
                                  bg-gray-50
                                `,
                            ].join(" ")}
                          >
                            {/* Coupon header */}

                            <div
                              className="
                                flex flex-wrap
                                items-center
                                justify-between
                                gap-2
                              "
                            >
                              <span
                                className="
                                  rounded-md
                                  bg-[#800020]
                                  px-2.5 py-1
                                  text-xs
                                  font-bold
                                  text-white
                                "
                              >
                                {getCouponDiscountLabel(
                                  coupon,
                                )}
                              </span>

                              <button
                                type="button"
                                disabled={
                                  isDisabled ||
                                  !eligible
                                }
                                onClick={() =>
                                  handleSelectCoupon(
                                    coupon,
                                  )
                                }
                                className="
                                  rounded-md
                                  border
                                  border-[#800020]
                                  bg-white
                                  px-3 py-1.5
                                  text-xs
                                  font-semibold
                                  text-[#800020]
                                  transition-colors
                                  hover:bg-[#800020]
                                  hover:text-white
                                  disabled:cursor-not-allowed
                                  disabled:border-gray-200
                                  disabled:bg-gray-100
                                  disabled:text-gray-400
                                  focus-visible:outline-none
                                  focus-visible:ring-2
                                  focus-visible:ring-[#D4A64E]
                                "
                              >
                                Apply
                              </button>
                            </div>

                            {/* Coupon code */}

                            <h4
                              className="
                                mt-3 break-all
                                text-sm font-bold
                                tracking-wider
                                text-[#0D0D0D]
                              "
                            >
                              {coupon.code}
                            </h4>

                            {/* Coupon title */}

                            {coupon.title && (
                              <p
                                className="
                                  mt-1 text-xs
                                  font-medium
                                  text-gray-700
                                "
                              >
                                {coupon.title}
                              </p>
                            )}

                            {/* Description */}

                            {coupon.description && (
                              <p
                                className="
                                  mt-1 text-xs
                                  leading-relaxed
                                  text-gray-500
                                "
                              >
                                {
                                  coupon.description
                                }
                              </p>
                            )}

                            {/* Coupon conditions */}

                            {(minimumOrder > 0 ||
                              (
                                coupon.maximumDiscount ??
                                0
                              ) > 0) && (
                              <div
                                className="
                                  mt-3 space-y-1
                                  border-t
                                  border-[#DED9D3]
                                  pt-2 text-[11px]
                                  text-gray-500
                                "
                              >
                                {minimumOrder > 0 && (
                                  <p>
                                    Minimum order:{" "}
                                    {formatCartPrice(
                                      minimumOrder,
                                    )}
                                  </p>
                                )}

                                {(
                                  coupon.maximumDiscount ??
                                  0
                                ) > 0 && (
                                  <p>
                                    Maximum discount:{" "}
                                    {formatCartPrice(
                                      coupon.maximumDiscount ??
                                        0,
                                    )}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Eligibility */}

                            {!eligible &&
                              remainingAmount > 0 && (
                                <p
                                  className="
                                    mt-3 rounded-md
                                    bg-amber-50
                                    px-2.5 py-2
                                    text-[11px]
                                    font-medium
                                    text-amber-700
                                  "
                                >
                                  Add{" "}
                                  {formatCartPrice(
                                    remainingAmount,
                                  )}{" "}
                                  more to unlock
                                  this offer.
                                </p>
                              )}
                          </article>
                        );
                      },
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

      {/* ==================================
          COUPON INFORMATION
      ================================== */}

      {!isCompact && !appliedCoupon && (
        <div
          className="
            mt-4 flex items-start
            gap-2 rounded-lg
            bg-[#F5F1EC]/70
            px-3 py-2.5
          "
        >
          <AlertCircle
            size={14}
            aria-hidden="true"
            className="
              mt-0.5 shrink-0
              text-[#800020]
            "
          />

          <p
            className="
              text-[11px]
              leading-relaxed
              text-gray-600
            "
          >
            Only one coupon can be
            applied to an order at a time.
            Coupon terms and eligibility
            conditions apply.
          </p>
        </div>
      )}
    </section>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CouponInput;