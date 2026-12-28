"use client";

import {
  Truck,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";

import type {
  FreeDeliveryInfo,
} from "@/types/delivery";

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface FreeDeliveryProgressProps {
  freeDelivery: FreeDeliveryInfo | null;

  estimated?: boolean;

  compact?: boolean;

  animated?: boolean;

  showIcon?: boolean;

  showProgress?: boolean;

  showSavings?: boolean;

  currency?: string;

  locale?: string;

  className?: string;
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function normalizeAmount(
  amount: number | null | undefined,
): number {
  if (
    amount === undefined ||
    amount === null ||
    !Number.isFinite(amount)
  ) {
    return 0;
  }

  return Math.max(0, amount);
}

function normalizeProgress(
  progress: number | null,
): number {
  return Math.min(
    100,

    normalizeAmount(progress),
  );
}

function formatCurrency(
  amount: number,

  currency: string,

  locale: string,
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",

      currency,

      minimumFractionDigits: 0,

      maximumFractionDigits: 2,
    }).format(normalizeAmount(amount));
  } catch {
    return `${currency} ${normalizeAmount(amount).toFixed(2)}`;
  }
}

// ==========================================
// FREE DELIVERY PROGRESS COMPONENT
// ==========================================

export default function FreeDeliveryProgress({
  freeDelivery,

  estimated = true,

  compact = false,

  animated = true,

  showIcon = true,

  showProgress = true,

  showSavings = false,

  currency = "INR",

  locale = "en-IN",

  className = "",
}: FreeDeliveryProgressProps) {
  // ========================================
  // DELIVERY AVAILABILITY
  // ========================================

  if (
    !freeDelivery ||
    !freeDelivery.isEnabled ||
    freeDelivery.minimumAmount === null
  ) {
    return null;
  }

  // ========================================
  // DERIVED VALUES
  // ========================================

  const isEligible = freeDelivery.isEligible;

  const minimumAmount = normalizeAmount(
    freeDelivery.minimumAmount,
  );

  const remainingAmount = normalizeAmount(
    freeDelivery.remainingAmount,
  );

  const savings = normalizeAmount(
    freeDelivery.savings,
  );

  const progress = isEligible
    ? 100
    : normalizeProgress(
        freeDelivery.progress,
      );

  // ========================================
  // CURRENCY FORMATTING
  // ========================================

  const formattedMinimum = formatCurrency(
    minimumAmount,

    currency,

    locale,
  );

  const formattedRemaining = formatCurrency(
    remainingAmount,

    currency,

    locale,
  );

  const formattedSavings = formatCurrency(
    savings,

    currency,

    locale,
  );

  // ========================================
  // CONTAINER STYLES
  // ========================================

  const containerStyles = [
    "w-full overflow-hidden rounded-lg border",

    compact ? "p-3" : "p-4 sm:p-5",

    isEligible
      ? "border-emerald-200 bg-emerald-50"
      : "border-[#DED9D3] bg-[#F8F5F0]",

    animated
      ? "transition-colors duration-300 motion-reduce:transition-none"
      : "",

    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // ICON STYLES
  // ========================================

  const iconStyles = [
    "flex shrink-0 items-center justify-center rounded-full",

    compact
      ? "h-9 w-9"
      : "h-11 w-11",

    isEligible
      ? "bg-emerald-100 text-emerald-700"
      : "bg-[#800020]/10 text-[#800020]",
  ].join(" ");

  // ========================================
  // PROGRESS BAR STYLES
  // ========================================

  const progressStyles = [
    "h-full rounded-full",

    isEligible
      ? "bg-emerald-600"
      : "bg-gradient-to-r from-[#800020] to-[#D4A64E]",

    animated
      ? "transition-[width] duration-500 ease-out motion-reduce:transition-none"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      aria-label="Free delivery progress"
      className={containerStyles}
    >
      {/* ==================================
          DELIVERY INFORMATION
      ================================== */}

      <div className="flex items-start gap-3">
        {/* Delivery icon */}

        {showIcon && (
          <div
            aria-hidden="true"
            className={iconStyles}
          >
            {isEligible ? (
              <PackageCheck
                size={compact ? 18 : 22}
                strokeWidth={1.8}
              />
            ) : (
              <Truck
                size={compact ? 18 : 22}
                strokeWidth={1.8}
              />
            )}
          </div>
        )}

        {/* Delivery message */}

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="min-w-0 flex-1"
        >
          {isEligible ? (
            <>
              <p
                className={[
                  "font-semibold text-emerald-800",

                  compact
                    ? "text-xs"
                    : "text-sm",
                ].join(" ")}
              >
                Free delivery unlocked!
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                {estimated
                  ? "Your order qualifies for estimated free delivery."
                  : "Your order qualifies for free delivery."}
              </p>
            </>
          ) : (
            <>
              <p
                className={[
                  "font-medium leading-relaxed text-[#171717]",

                  compact
                    ? "text-xs"
                    : "text-sm",
                ].join(" ")}
              >
                {remainingAmount > 0 ? (
                  <>
                    You are{" "}

                    <span className="font-bold text-[#800020]">
                      {formattedRemaining}
                    </span>

                    {" "}away from{" "}

                    <span className="font-semibold text-[#800020]">
                      FREE Delivery!
                    </span>
                  </>
                ) : (
                  "Add products to qualify for free delivery."
                )}
              </p>

              {!compact && (
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  Enjoy free delivery on eligible
                  orders of {formattedMinimum} or more.
                </p>
              )}
            </>
          )}

          {/* Delivery savings */}

          {showSavings &&
            isEligible &&
            savings > 0 && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2
                  size={13}
                  aria-hidden="true"
                />

                You save {formattedSavings} on delivery
              </p>
            )}
        </div>

        {/* Completion indicator */}

        {isEligible && showIcon && (
          <CheckCircle2
            size={19}
            aria-hidden="true"
            className="mt-1 shrink-0 text-emerald-600"
          />
        )}
      </div>

      {/* ==================================
          DELIVERY PROGRESS BAR
      ================================== */}

      {showProgress && (
        <div
          className={
            compact ? "mt-3" : "mt-4"
          }
        >
          <div
            role="progressbar"
            aria-label="Free delivery progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-valuetext={
              isEligible
                ? "Free delivery unlocked"
                : `${Math.round(progress)} percent complete`
            }
            className={[
              "w-full overflow-hidden rounded-full",

              compact
                ? "h-1.5"
                : "h-2",

              isEligible
                ? "bg-emerald-200"
                : "bg-[#DED9D3]",
            ].join(" ")}
          >
            <div
              className={progressStyles}
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          {/* Progress labels */}

          {!compact && (
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium text-gray-600">
                {Math.round(progress)}% complete
              </span>

              <span
                className={[
                  "text-[11px] font-semibold",

                  isEligible
                    ? "text-emerald-700"
                    : "text-[#800020]",
                ].join(" ")}
              >
                {isEligible
                  ? "FREE DELIVERY"
                  : `${formattedMinimum} goal`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ==================================
          ESTIMATED DELIVERY NOTE
      ================================== */}

      {estimated && (
        <p
          className={[
            compact
              ? "mt-2 text-[10px]"
              : "mt-3 text-[11px]",

            isEligible
              ? "text-emerald-700"
              : "text-gray-500",
          ].join(" ")}
        >
          Confirm your pincode to verify delivery
          availability.
        </p>
      )}
    </section>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { FreeDeliveryProgress };