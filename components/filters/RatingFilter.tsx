"use client";

import { useMemo, useState } from "react";

import { Star, ChevronDown, ChevronUp } from "lucide-react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.09 - RATING FILTER
// ==========================================

// ==========================================
// RATING TYPES
// ==========================================

export type RatingValue = 0 | 1 | 2 | 3 | 4 | 5;

export interface RatingFilterOption {
  label: string;
  value: RatingValue;
  count: number;
}

// ==========================================
// RATING FILTER PROPS
// ==========================================

export interface RatingFilterProps {
  products: Product[];

  value?: number;

  onChange: (rating: RatingValue) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  defaultOpen?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showAllOption?: boolean;

  hideEmpty?: boolean;

  requireReviews?: boolean;

  minimumReviews?: number;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// NORMALIZE PRODUCT RATING
// ==========================================

export function normalizeProductRating(rating: unknown): number {
  if (typeof rating !== "number" || !Number.isFinite(rating)) {
    return 0;
  }

  return Math.min(5, Math.max(0, rating));
}

// ==========================================
// NORMALIZE SELECTED RATING
// ==========================================

export function normalizeRatingValue(value: unknown): RatingValue {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }

  return Math.min(5, Math.max(0, Math.floor(value))) as RatingValue;
}

// ==========================================
// NORMALIZE REVIEW COUNT
// ==========================================

export function normalizeReviewCount(count: unknown): number {
  if (typeof count !== "number" || !Number.isFinite(count)) {
    return 0;
  }

  return Math.max(0, Math.floor(count));
}

// ==========================================
// CHECK PRODUCT RATING
// ==========================================

export function matchesProductRating(
  product: Product,

  minimumRating: number,

  requireReviews = true,

  minimumReviews = 1,
): boolean {
  if (!product.isActive) {
    return false;
  }

  const selected = normalizeRatingValue(minimumRating);

  // All ratings

  if (selected === 0) {
    return true;
  }

  const rating = normalizeProductRating(product.rating);

  const reviewCount = normalizeReviewCount(product.reviewCount);

  const requiredReviews = Math.max(1, normalizeReviewCount(minimumReviews));

  // Ignore unrated products

  if (requireReviews && reviewCount < requiredReviews) {
    return false;
  }

  // Minimum rating matching

  return rating >= selected;
}

// ==========================================
// RATING PRODUCT COUNTS
// ==========================================

export type RatingProductCounts = Record<RatingValue, number>;

// ==========================================
// GET RATING PRODUCT COUNTS
// ==========================================

export function getRatingProductCounts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,

  requireReviews = true,

  minimumReviews = 1,
): RatingProductCounts {
  const counts: RatingProductCounts = {
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  const ratingLevels: RatingValue[] = [1, 2, 3, 4, 5];

  for (const product of products) {
    // Ignore inactive products

    if (!product.isActive) {
      continue;
    }

    // Category filtering

    if (categoryId && product.categoryId !== categoryId) {
      continue;
    }

    // Subcategory filtering

    if (subcategoryId && product.subcategoryId !== subcategoryId) {
      continue;
    }

    // All products count

    counts[0] += 1;

    // Calculate rating counts

    for (const rating of ratingLevels) {
      if (
        matchesProductRating(product, rating, requireReviews, minimumReviews)
      ) {
        counts[rating] += 1;
      }
    }
  }

  return counts;
}

// ==========================================
// GET RATING OPTIONS PARAMS
// ==========================================

export interface GetRatingOptionsParams {
  products: Product[];

  value?: number;

  categoryId?: string;

  subcategoryId?: string;

  showAllOption?: boolean;

  hideEmpty?: boolean;

  requireReviews?: boolean;

  minimumReviews?: number;
}

// ==========================================
// GENERATE DYNAMIC RATING OPTIONS
// ==========================================

export function getRatingFilterOptions({
  products,

  value = 0,

  categoryId,

  subcategoryId,

  showAllOption = true,

  hideEmpty = false,

  requireReviews = true,

  minimumReviews = 1,
}: GetRatingOptionsParams): RatingFilterOption[] {
  const counts = getRatingProductCounts(
    products,
    categoryId,
    subcategoryId,
    requireReviews,
    minimumReviews,
  );

  const selected = normalizeRatingValue(value);

  const ratingLevels: RatingValue[] = [5, 4, 3, 2, 1];

  const options: RatingFilterOption[] = ratingLevels.map((rating) => ({
    label:
      rating === 5
        ? "5 Stars"
        : `${rating} Star${rating === 1 ? "" : "s"} & Above`,

    value: rating,

    count: counts[rating],
  }));

  // All ratings option

  if (showAllOption) {
    options.push({
      label: "All Ratings",

      value: 0,

      count: counts[0],
    });
  }

  // Preserve selected options

  return options.filter(
    (option) =>
      !hideEmpty ||
      option.value === 0 ||
      option.value === selected ||
      option.count > 0,
  );
}

// ==========================================
// FILTER PRODUCTS BY RATING
// ==========================================

export function filterProductsByRating(
  products: Product[],

  minimumRating = 0,

  requireReviews = true,

  minimumReviews = 1,
): Product[] {
  return products.filter((product) =>
    matchesProductRating(
      product,
      minimumRating,
      requireReviews,
      minimumReviews,
    ),
  );
}

// ==========================================
// RATING LABEL HELPER
// ==========================================

export function getRatingFilterLabel(value: number): string {
  const rating = normalizeRatingValue(value);

  if (rating === 0) {
    return "All Ratings";
  }

  if (rating === 5) {
    return "5 Stars";
  }

  return `${rating} Star${rating === 1 ? "" : "s"} & Above`;
}

// ==========================================
// RATING STARS COMPONENT
// ==========================================

interface RatingFilterStarsProps {
  rating: number;
  size?: number;
  className?: string;
}

export function RatingFilterStars({
  rating,

  size = 16,

  className = "",
}: RatingFilterStarsProps) {
  const normalized = normalizeRatingValue(rating);

  return (
    <span
      className={`
        inline-flex items-center
        gap-0.5
        ${className}
      `}
      aria-hidden="true"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={1.5}
          className={
            star <= normalized
              ? "fill-[#D4A64E] text-[#D4A64E]"
              : "fill-transparent text-[#C8C2BB]"
          }
        />
      ))}
    </span>
  );
}

// ==========================================
// MAIN RATING FILTER COMPONENT
// ==========================================

export default function RatingFilter({
  products,

  value = 0,

  onChange,

  title = "Customer Rating",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  showCount = true,

  showClear = true,

  showAllOption = true,

  hideEmpty = false,

  requireReviews = true,

  minimumReviews = 1,

  disabled = false,

  className = "",
}: RatingFilterProps) {
  // ========================================
  // COMPONENT STATE
  // ========================================

  const [isOpen, setIsOpen] = useState(defaultOpen);

  const reduceMotion = useReducedMotion();

  const selected = normalizeRatingValue(value);

  // ========================================
  // GENERATE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getRatingFilterOptions({
        products,

        value: selected,

        categoryId,

        subcategoryId,

        showAllOption,

        hideEmpty,

        requireReviews,

        minimumReviews,
      }),

    [
      products,
      selected,
      categoryId,
      subcategoryId,
      showAllOption,
      hideEmpty,
      requireReviews,
      minimumReviews,
    ],
  );

  // ========================================
  // HANDLE RATING CHANGE
  // ========================================

  const handleRatingChange = (rating: RatingValue) => {
    if (disabled) {
      return;
    }

    onChange(selected === rating ? 0 : rating);
  };

  // ========================================
  // CLEAR RATING
  // ========================================

  const handleClear = () => {
    if (!disabled) {
      onChange(0);
    }
  };

  // ========================================
  // HIDE EMPTY FILTER
  // ========================================

  if (options.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      className={`
        w-full border-b
        border-[#DED9D3]
        py-5
        ${className}
      `}
    >
      {/* FILTER HEADER */}

      <div
        className="
          flex items-center
          justify-between gap-3
        "
      >
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-expanded={isOpen}
          className="
            flex flex-1 items-center
            gap-2 text-left
          "
        >
          <Star size={17} className="text-[#D4A64E]" />

          <span
            className="
              text-sm font-semibold
              text-[#0D0D0D]
            "
          >
            {title}
          </span>

          {isOpen ? (
            <ChevronUp
              size={16}
              className="
                ml-auto
                text-[#77716B]
              "
            />
          ) : (
            <ChevronDown
              size={16}
              className="
                ml-auto
                text-[#77716B]
              "
            />
          )}
        </button>

        {/* CLEAR BUTTON */}

        {showClear && selected > 0 && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="
              text-xs font-medium
              text-[#800020]
              hover:underline
              disabled:opacity-50
            "
          >
            Clear
          </button>
        )}
      </div>

      {/* FILTER CONTENT */}

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="rating-filter-content"
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="overflow-hidden"
          >
            <div
              role="group"
              aria-label={title}
              className="
                mt-4 flex
                flex-col gap-2
              "
            >
              {options.map((option) => {
                const isSelected = selected === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isSelected}
                    aria-label={`${option.label}, ${option.count} products`}
                    onClick={() => handleRatingChange(option.value)}
                    className={`
                      group flex w-full
                      items-center gap-2
                      rounded-lg border
                      px-2.5 py-2.5
                      text-left
                      transition-all
                      duration-200

                      ${
                        isSelected
                          ? `
                            border-[#800020]/30
                            bg-[#800020]/5
                          `
                          : `
                            border-transparent
                            hover:bg-[#F5F1EC]
                          `
                      }

                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    `}
                  >
                    {/* RADIO INDICATOR */}

                    <span
                      aria-hidden="true"
                      className={`
                        flex h-4 w-4
                        shrink-0
                        items-center
                        justify-center
                        rounded-full border

                        ${isSelected ? "border-[#800020]" : "border-[#C8C2BB]"}
                      `}
                    >
                      {isSelected && (
                        <span
                          className="
                            h-2 w-2
                            rounded-full
                            bg-[#800020]
                          "
                        />
                      )}
                    </span>

                    {/* RATING STARS */}

                    {option.value > 0 && (
                      <RatingFilterStars rating={option.value} size={15} />
                    )}

                    {/* RATING LABEL */}

                    <span
                      className={`
                        min-w-0 text-xs

                        ${
                          isSelected
                            ? `
                              font-medium
                              text-[#800020]
                            `
                            : "text-[#55504B]"
                        }
                      `}
                    >
                      {option.value === 0
                        ? "All Ratings"
                        : option.value === 5
                          ? "5 Stars"
                          : "& Above"}
                    </span>

                    {/* PRODUCT COUNT */}

                    {showCount && (
                      <span
                        className="
                          ml-auto shrink-0
                          text-xs
                          text-[#88817A]
                        "
                      >
                        ({option.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
