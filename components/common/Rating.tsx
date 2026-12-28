"use client";

import { useId, useState } from "react";

import { Star, X } from "lucide-react";

// ==========================================
// RATING TYPES
// ==========================================

export type RatingSize = "xs" | "sm" | "md" | "lg" | "xl";

export type RatingColor = "gold" | "yellow" | "primary" | "white";

export type RatingTheme = "light" | "dark";

export interface RatingProps {
  value: number;

  max?: number;

  size?: RatingSize;

  color?: RatingColor;

  theme?: RatingTheme;

  reviewCount?: number;

  showValue?: boolean;

  showCount?: boolean;

  showLabel?: boolean;

  allowHalf?: boolean;

  interactive?: boolean;

  disabled?: boolean;

  allowClear?: boolean;

  precision?: 0.5 | 1;

  onChange?: (value: number) => void;

  onReviewClick?: () => void;

  ariaLabel?: string;

  className?: string;
}

// ==========================================
// RATING DISTRIBUTION TYPES
// ==========================================

export interface RatingDistributionItem {
  rating: number;

  count: number;
}

export interface RatingDistributionProps {
  distribution: RatingDistributionItem[];

  averageRating?: number;

  showSummary?: boolean;

  showPercentage?: boolean;

  showCount?: boolean;

  selectedRating?: number | null;

  onRatingClick?: (rating: number) => void;

  theme?: RatingTheme;

  className?: string;
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  RatingSize,
  {
    star: number;

    text: string;

    gap: string;
  }
> = {
  xs: {
    star: 12,

    text: "text-[10px]",

    gap: "gap-0.5",
  },

  sm: {
    star: 15,

    text: "text-xs",

    gap: "gap-0.5",
  },

  md: {
    star: 18,

    text: "text-sm",

    gap: "gap-1",
  },

  lg: {
    star: 24,

    text: "text-base",

    gap: "gap-1.5",
  },

  xl: {
    star: 32,

    text: "text-lg",

    gap: "gap-2",
  },
};

// ==========================================
// COLOR CONFIGURATION
// ==========================================

const colorConfig: Record<RatingColor, string> = {
  gold: "text-[#D4A64E]",

  yellow: "text-amber-400",

  primary: "text-[#800020]",

  white: "text-white",
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    empty: "text-[#DED9D3]",

    value: "text-[#0D0D0D]",

    count: "text-gray-500",

    label: "text-[#800020]",

    track: "bg-[#E5E0DA]",

    border: "border-[#DED9D3]",

    background: "bg-white",
  },

  dark: {
    empty: "text-white/20",

    value: "text-white",

    count: "text-gray-400",

    label: "text-[#D4A64E]",

    track: "bg-white/10",

    border: "border-white/10",

    background: "bg-[#171717]",
  },
};

// ==========================================
// NORMALIZE RATING
// ==========================================

export function normalizeRating(
  value: number,

  max = 5,
): number {
  const safeMax = Number.isFinite(max)
    ? Math.max(1, Math.min(10, Math.floor(max)))
    : 5;

  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(
    0,

    Math.min(value, safeMax),
  );
}

// ==========================================
// NORMALIZE REVIEW COUNT
// ==========================================

function normalizeReviewCount(count: number): number {
  if (!Number.isFinite(count)) {
    return 0;
  }

  return Math.min(
    Number.MAX_SAFE_INTEGER,

    Math.max(0, Math.floor(count)),
  );
}

// ==========================================
// GET RATING LABEL
// ==========================================

export function getRatingLabel(
  rating: number,

  max = 5,
): string {
  const safeMax = Number.isFinite(max)
    ? Math.max(1, Math.min(10, Math.floor(max)))
    : 5;

  const safeRating = normalizeRating(rating, safeMax);

  const normalized = (safeRating / safeMax) * 5;

  if (normalized === 0) {
    return "Not Rated";
  }

  if (normalized <= 1) {
    return "Very Poor";
  }

  if (normalized <= 2) {
    return "Poor";
  }

  if (normalized <= 3) {
    return "Average";
  }

  if (normalized <= 4) {
    return "Good";
  }

  return "Excellent";
}

// ==========================================
// INDIVIDUAL RATING STAR
// ==========================================

interface RatingStarProps {
  fill: number;

  size: number;

  color: RatingColor;

  theme: RatingTheme;
}

function RatingStar({
  fill,

  size,

  color,

  theme,
}: RatingStarProps) {
  const fillPercentage =
    Math.max(
      0,

      Math.min(fill, 1),
    ) * 100;

  return (
    <span
      aria-hidden="true"
      className="
        relative inline-block
        shrink-0
      "
      style={{
        width: size,

        height: size,
      }}
    >
      {/* Empty star */}

      <Star
        size={size}
        strokeWidth={1.5}
        fill="currentColor"
        className={themeConfig[theme].empty}
      />

      {/* Filled star */}

      <span
        className="
          pointer-events-none
          absolute inset-0
          overflow-hidden
        "
        style={{
          width: `${fillPercentage}%`,
        }}
      >
        <Star
          size={size}
          strokeWidth={1.5}
          fill="currentColor"
          className={["max-w-none shrink-0", colorConfig[color]].join(" ")}
        />
      </span>
    </span>
  );
}

// ==========================================
// MAIN RATING COMPONENT
// ==========================================

export function Rating({
  value,

  max = 5,

  size = "md",

  color = "gold",

  theme = "light",

  reviewCount,

  showValue = true,

  showCount = true,

  showLabel = false,

  allowHalf = true,

  interactive = false,

  disabled = false,

  allowClear = false,

  precision = 1,

  onChange,

  onReviewClick,

  ariaLabel = "Product rating",

  className = "",
}: RatingProps) {
  // ========================================
  // STATE
  // ========================================

  const inputName = useId();

  const [hoverValue, setHoverValue] = useState<number | null>(null);

  // ========================================
  // SAFE CONFIGURATION
  // ========================================

  const safeMax = Number.isFinite(max)
    ? Math.max(1, Math.min(10, Math.floor(max)))
    : 5;

  const safeValue = normalizeRating(
    value,

    safeMax,
  );

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const isInteractive = interactive && typeof onChange === "function";

  const step = precision === 0.5 && allowHalf ? 0.5 : 1;

  const displayValue =
    isInteractive && !disabled && hoverValue !== null ? hoverValue : safeValue;

  const starValue = allowHalf ? displayValue : Math.round(displayValue);

  const selectedValue = Math.min(
    safeMax,

    Math.round(safeValue / step) * step,
  );

  const safeReviewCount =
    reviewCount === undefined ? undefined : normalizeReviewCount(reviewCount);

  const reviewText =
    safeReviewCount === undefined
      ? ""
      : `${safeReviewCount.toLocaleString("en-IN")} ${
          safeReviewCount === 1 ? "Review" : "Reviews"
        }`;

  // ========================================
  // RATING CHANGE HANDLER
  // ========================================

  const handleChange = (nextValue: number) => {
    if (disabled || !isInteractive) {
      return;
    }

    setHoverValue(null);

    onChange?.(
      normalizeRating(
        nextValue,

        safeMax,
      ),
    );
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      className={[
        "inline-flex max-w-full",

        "flex-wrap items-center gap-2",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          STAR RATING
      ================================ */}

      {isInteractive ? (
        <div
          role="radiogroup"
          aria-label={ariaLabel}
          aria-disabled={disabled}
          onMouseLeave={() => setHoverValue(null)}
          className={[
            "inline-flex items-center",

            styles.gap,

            disabled ? "opacity-50" : "",
          ].join(" ")}
        >
          {Array.from(
            {
              length: safeMax,
            },

            (_, index) => {
              const starNumber = index + 1;

              const options =
                step === 0.5 ? [starNumber - 0.5, starNumber] : [starNumber];

              return (
                <div
                  key={starNumber}
                  className="
                    relative flex
                    shrink-0 items-center
                    justify-center
                    rounded-sm
                    focus-within:ring-2
                    focus-within:ring-[#D4A64E]
                    focus-within:ring-offset-2
                  "
                >
                  <RatingStar
                    fill={starValue - index}
                    size={styles.star}
                    color={color}
                    theme={theme}
                  />

                  {/* Native radio inputs */}

                  <div
                    className="
                      absolute inset-0
                      flex
                    "
                  >
                    {options.map((option) => (
                      <label
                        key={option}
                        onMouseEnter={() => {
                          if (!disabled) {
                            setHoverValue(option);
                          }
                        }}
                        className={[
                          "relative h-full flex-1",

                          disabled ? "cursor-not-allowed" : "cursor-pointer",
                        ].join(" ")}
                      >
                        <input
                          type="radio"
                          name={inputName}
                          value={option}
                          checked={selectedValue === option}
                          disabled={disabled}
                          aria-label={`${option} out of ${safeMax} stars`}
                          onChange={() => handleChange(option)}
                          onFocus={() => setHoverValue(null)}
                          className="
                              absolute inset-0
                              m-0 h-full w-full
                              cursor-inherit
                              opacity-0
                            "
                        />
                      </label>
                    ))}
                  </div>
                </div>
              );
            },
          )}
        </div>
      ) : (
        /* Read-only rating */

        <span
          role="img"
          aria-label={`${safeValue.toFixed(1)} out of ${safeMax} stars`}
          className={["inline-flex items-center", styles.gap].join(" ")}
        >
          {Array.from(
            {
              length: safeMax,
            },

            (_, index) => (
              <RatingStar
                key={index}
                fill={starValue - index}
                size={styles.star}
                color={color}
                theme={theme}
              />
            ),
          )}
        </span>
      )}

      {/* ================================
          NUMERIC RATING
      ================================ */}

      {showValue && (
        <span
          className={[
            "font-semibold",

            "tabular-nums",

            styles.text,

            colors.value,
          ].join(" ")}
        >
          {displayValue.toFixed(1)}

          {isInteractive ? `/${safeMax}` : ""}
        </span>
      )}

      {/* ================================
          REVIEW COUNT
      ================================ */}

      {showCount &&
        safeReviewCount !== undefined &&
        (onReviewClick ? (
          <button
            type="button"
            onClick={onReviewClick}
            disabled={disabled}
            className={[
              "rounded-sm",

              "transition-colors",

              "hover:text-[#800020]",

              "hover:underline",

              "focus-visible:outline-none",

              "focus-visible:ring-2",

              "focus-visible:ring-[#D4A64E]",

              "disabled:cursor-not-allowed",

              styles.text,

              colors.count,
            ].join(" ")}
          >
            ({reviewText})
          </button>
        ) : (
          <span className={[styles.text, colors.count].join(" ")}>
            ({reviewText})
          </span>
        ))}

      {/* ================================
          RATING LABEL
      ================================ */}

      {showLabel && (
        <span className={["font-medium", styles.text, colors.label].join(" ")}>
          {getRatingLabel(
            displayValue,

            safeMax,
          )}
        </span>
      )}

      {/* ================================
          CLEAR RATING
      ================================ */}

      {isInteractive && allowClear && safeValue > 0 && (
        <button
          type="button"
          aria-label="Clear rating"
          title="Clear rating"
          disabled={disabled}
          onClick={() => handleChange(0)}
          className={[
            "inline-flex items-center",

            "justify-center rounded-md",

            "p-1 transition-colors",

            "hover:bg-gray-500/10",

            "focus-visible:outline-none",

            "focus-visible:ring-2",

            "focus-visible:ring-[#D4A64E]",

            "disabled:cursor-not-allowed",

            "disabled:opacity-50",

            colors.count,
          ].join(" ")}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// ==========================================
// CALCULATE AVERAGE RATING
// ==========================================

export function calculateAverageRating(
  distribution: RatingDistributionItem[],
): number {
  const validItems = distribution.filter(
    (item) =>
      Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5,
  );

  const totalReviews = validItems.reduce(
    (total, item) => total + normalizeReviewCount(item.count),

    0,
  );

  if (totalReviews === 0) {
    return 0;
  }

  const weightedTotal = validItems.reduce(
    (total, item) => total + item.rating * normalizeReviewCount(item.count),

    0,
  );

  return normalizeRating(weightedTotal / totalReviews);
}

// ==========================================
// RATING DISTRIBUTION COMPONENT
// ==========================================

export function RatingDistribution({
  distribution,

  averageRating,

  showSummary = true,

  showPercentage = true,

  showCount = true,

  selectedRating = null,

  onRatingClick,

  theme = "light",

  className = "",
}: RatingDistributionProps) {
  const colors = themeConfig[theme];

  // Normalize all five rating levels.

  const normalizedDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,

    count: distribution
      .filter((item) => item.rating === rating)
      .reduce(
        (total, item) => total + normalizeReviewCount(item.count),

        0,
      ),
  }));

  // Total number of reviews.

  const totalReviews = normalizedDistribution.reduce(
    (total, item) => total + item.count,

    0,
  );

  // Calculate average when not provided.

  const average =
    averageRating === undefined
      ? calculateAverageRating(normalizedDistribution)
      : normalizeRating(averageRating);

  return (
    <div
      className={[
        "w-full rounded-xl",

        "border p-5 sm:p-6",

        colors.border,

        colors.background,

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          RATING SUMMARY
      ================================ */}

      {showSummary && (
        <div
          className="
            mb-6 flex flex-col
            items-center text-center
          "
        >
          <div
            className={[
              "font-serif text-5xl",

              "font-semibold",

              colors.value,
            ].join(" ")}
          >
            {average.toFixed(1)}

            <span className={["ml-1 text-xl", colors.count].join(" ")}>/5</span>
          </div>

          <div className="mt-3">
            <Rating
              value={average}
              size="lg"
              theme={theme}
              showValue={false}
              showCount={false}
            />
          </div>

          <p className={["mt-2 text-sm", colors.count].join(" ")}>
            Based on {totalReviews.toLocaleString("en-IN")}{" "}
            {totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>
      )}

      {/* ================================
          RATING DISTRIBUTION BARS
      ================================ */}

      <div className="space-y-2">
        {normalizedDistribution.map((item) => {
          const percentage =
            totalReviews > 0 ? (item.count / totalReviews) * 100 : 0;

          const isSelected = selectedRating === item.rating;

          const rowClasses = [
            "flex w-full items-center",

            "gap-3 rounded-md px-2 py-2",

            "text-sm",

            isSelected
              ? theme === "dark"
                ? "bg-[#D4A64E]/10"
                : "bg-[#800020]/5"
              : "",

            colors.value,
          ].join(" ");

          const content = (
            <>
              {/* Star number */}

              <span
                className="
                    flex w-8 shrink-0
                    items-center gap-1
                  "
              >
                {item.rating}

                <Star
                  size={14}
                  fill="currentColor"
                  aria-hidden="true"
                  className="text-[#D4A64E]"
                />
              </span>

              {/* Distribution bar */}

              <span
                aria-hidden="true"
                className={[
                  "h-2 flex-1",

                  "overflow-hidden",

                  "rounded-full",

                  colors.track,
                ].join(" ")}
              >
                <span
                  className="
                      block h-full
                      rounded-full
                      bg-[#D4A64E]
                      transition-[width]
                      duration-500
                      motion-reduce:transition-none
                    "
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </span>

              {/* Percentage */}

              {showPercentage && (
                <span
                  className={[
                    "w-10 shrink-0",

                    "text-right text-xs",

                    "tabular-nums",

                    colors.count,
                  ].join(" ")}
                >
                  {Math.round(percentage)}%
                </span>
              )}

              {/* Review count */}

              {showCount && (
                <span
                  className={[
                    "min-w-8 shrink-0",

                    "text-right text-xs",

                    "tabular-nums",

                    colors.count,
                  ].join(" ")}
                >
                  {item.count.toLocaleString("en-IN")}
                </span>
              )}
            </>
          );

          const label =
            `${item.rating} stars: ` +
            `${item.count} reviews, ` +
            `${Math.round(percentage)} percent`;

          if (onRatingClick) {
            return (
              <button
                key={item.rating}
                type="button"
                aria-label={label}
                aria-pressed={isSelected}
                onClick={() => onRatingClick(item.rating)}
                className={[
                  rowClasses,

                  "cursor-pointer",

                  "transition-colors",

                  "hover:bg-gray-500/5",

                  "focus-visible:outline-none",

                  "focus-visible:ring-2",

                  "focus-visible:ring-[#D4A64E]",
                ].join(" ")}
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={item.rating}
              role="img"
              aria-label={label}
              className={rowClasses}
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// PRODUCT CARD RATING
// ==========================================

export function ProductRating(props: RatingProps) {
  return <Rating size="sm" showValue showCount {...props} />;
}

// ==========================================
// INTERACTIVE REVIEW RATING
// ==========================================

export interface ReviewRatingProps extends Omit<
  RatingProps,
  "interactive" | "onChange"
> {
  onChange: (value: number) => void;
}

export function ReviewRating(props: ReviewRatingProps) {
  return (
    <Rating
      size="xl"
      showLabel
      showValue
      showCount={false}
      allowClear
      {...props}
      interactive
    />
  );
}

// ==========================================
// COMPACT RATING
// ==========================================

export function CompactRating(props: RatingProps) {
  return <Rating size="xs" showValue showCount={false} {...props} />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Rating;
