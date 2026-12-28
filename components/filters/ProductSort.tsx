"use client";

import { useId } from "react";

import { ArrowDownUp, ChevronDown } from "lucide-react";

import type { Product } from "@/types/product";

import type { ProductSort as StoreProductSort } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.05 - PRODUCT SORTING
// ==========================================

// ==========================================
// SORT TYPES
// ==========================================

export type ProductSortValue =
  | "recommended"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "popular"
  | "best-selling"
  | "rating"
  | "discount"
  | "name-asc"
  | "name-desc";

export interface ProductSortOption {
  value: ProductSortValue;
  label: string;
  description?: string;
}

// ==========================================
// DEFAULT SORT OPTIONS
// ==========================================

export const PRODUCT_SORT_OPTIONS: ProductSortOption[] = [
  {
    value: "recommended",
    label: "Recommended",
    description: "Our recommended products",
  },
  {
    value: "price-asc",
    label: "Price: Low to High",
    description: "Lowest price first",
  },
  {
    value: "price-desc",
    label: "Price: High to Low",
    description: "Highest price first",
  },
  {
    value: "newest",
    label: "Newest Arrivals",
    description: "Recently added products",
  },
  {
    value: "popular",
    label: "Popularity",
    description: "Most reviewed products",
  },
  {
    value: "best-selling",
    label: "Best Sellers",
    description: "Products marked as best sellers",
  },
  {
    value: "rating",
    label: "Highest Rated",
    description: "Highest customer rating first",
  },
  {
    value: "discount",
    label: "Biggest Discount",
    description: "Highest percentage discount first",
  },
  {
    value: "name-asc",
    label: "Name: A to Z",
    description: "Alphabetical ascending",
  },
  {
    value: "name-desc",
    label: "Name: Z to A",
    description: "Alphabetical descending",
  },
];

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface ProductSortProps {
  value?: ProductSortValue | StoreProductSort | null;

  onChange: (value: ProductSortValue) => void;

  onPageReset?: () => void;

  options?: ProductSortOption[];

  totalProducts?: number;

  label?: string;

  showLabel?: boolean;

  showIcon?: boolean;

  showProductCount?: boolean;

  fullWidth?: boolean;

  disabled?: boolean;

  loading?: boolean;

  className?: string;
}

// ==========================================
// NORMALIZE SORT VALUE
// ==========================================

export function normalizeProductSort(value: unknown): ProductSortValue {
  if (typeof value !== "string") {
    return "recommended";
  }

  const normalized = value.trim().toLowerCase();

  const aliases: Record<string, ProductSortValue> = {
    default: "recommended",
    relevance: "recommended",
    featured: "recommended",

    "price-low-high": "price-asc",
    "price-high-low": "price-desc",

    "price-low-to-high": "price-asc",
    "price-high-to-low": "price-desc",

    latest: "newest",
    "new-arrivals": "newest",

    popularity: "popular",

    bestseller: "best-selling",
    "best-sellers": "best-selling",

    "rating-desc": "rating",
    "top-rated": "rating",

    "discount-desc": "discount",

    "name-a-z": "name-asc",
    "name-z-a": "name-desc",
  };

  const resolved = aliases[normalized] ?? normalized;

  const matched = PRODUCT_SORT_OPTIONS.find(
    (option) => option.value === resolved,
  );

  return matched?.value ?? "recommended";
}

// ==========================================
// GET SORT LABEL
// ==========================================

export function getProductSortLabel(value: unknown): string {
  const normalized = normalizeProductSort(value);

  return (
    PRODUCT_SORT_OPTIONS.find((option) => option.value === normalized)?.label ??
    "Recommended"
  );
}

// ==========================================
// SAFE NUMBER
// ==========================================

function safeNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

// ==========================================
// GET PRODUCT DISCOUNT
// ==========================================

function getDiscountPercentage(product: Product): number {
  const price = safeNumber(product.price);

  const originalPrice = safeNumber(product.originalPrice);

  if (originalPrice <= 0 || price < 0 || price >= originalPrice) {
    return 0;
  }

  return ((originalPrice - price) / originalPrice) * 100;
}

// ==========================================
// GET PRODUCT CREATED DATE
// ==========================================

function getProductTimestamp(product: Product): number {
  if (!product.createdAt) {
    return 0;
  }

  const timestamp = Date.parse(product.createdAt);

  return Number.isFinite(timestamp) ? timestamp : 0;
}

// ==========================================
// GET PRODUCT POPULARITY
// ==========================================

function getProductPopularity(product: Product): number {
  return Math.max(0, safeNumber(product.reviewCount));
}

// ==========================================
// LOCAL PRODUCT SORTING HELPER
// ==========================================

export function sortProductList(
  products: Product[],
  sort?: ProductSortValue | StoreProductSort | null,
): Product[] {
  const sortValue = normalizeProductSort(sort);

  // Copy array to prevent mutation
  // of original product data.

  const result = [...products];

  switch (sortValue) {
    // ======================================
    // PRICE: LOW TO HIGH
    // ======================================

    case "price-asc":
      return result.sort(
        (a, b) =>
          safeNumber(a.price, Number.MAX_SAFE_INTEGER) -
          safeNumber(b.price, Number.MAX_SAFE_INTEGER),
      );

    // ======================================
    // PRICE: HIGH TO LOW
    // ======================================

    case "price-desc":
      return result.sort(
        (a, b) => safeNumber(b.price, -1) - safeNumber(a.price, -1),
      );

    // ======================================
    // NEWEST ARRIVALS
    // ======================================

    case "newest":
      return result.sort(
        (a, b) =>
          getProductTimestamp(b) - getProductTimestamp(a) ||
          Number(b.isNewArrival) - Number(a.isNewArrival),
      );

    // ======================================
    // POPULARITY
    // ======================================

    case "popular":
      return result.sort(
        (a, b) =>
          getProductPopularity(b) - getProductPopularity(a) ||
          safeNumber(b.rating) - safeNumber(a.rating),
      );

    // ======================================
    // BEST SELLERS
    // ======================================

    case "best-selling":
      return result.sort(
        (a, b) =>
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          getProductPopularity(b) - getProductPopularity(a),
      );

    // ======================================
    // HIGHEST RATING
    // ======================================

    case "rating":
      return result.sort(
        (a, b) =>
          safeNumber(b.rating) - safeNumber(a.rating) ||
          getProductPopularity(b) - getProductPopularity(a),
      );

    // ======================================
    // BIGGEST DISCOUNT
    // ======================================

    case "discount":
      return result.sort(
        (a, b) => getDiscountPercentage(b) - getDiscountPercentage(a),
      );

    // ======================================
    // NAME: A TO Z
    // ======================================

    case "name-asc":
      return result.sort((a, b) =>
        a.name.localeCompare(b.name, "en-IN", {
          sensitivity: "base",
          numeric: true,
        }),
      );

    // ======================================
    // NAME: Z TO A
    // ======================================

    case "name-desc":
      return result.sort((a, b) =>
        b.name.localeCompare(a.name, "en-IN", {
          sensitivity: "base",
          numeric: true,
        }),
      );

    // ======================================
    // RECOMMENDED
    // ======================================

    case "recommended":
    default:
      return result;
  }
}

// ==========================================
// MAIN PRODUCT SORT COMPONENT
// ==========================================

export default function ProductSort({
  value = "recommended",

  onChange,

  onPageReset,

  options = PRODUCT_SORT_OPTIONS,

  totalProducts,

  label = "Sort By",

  showLabel = true,

  showIcon = true,

  showProductCount = false,

  fullWidth = false,

  disabled = false,

  loading = false,

  className = "",
}: ProductSortProps) {
  const selectId = useId();

  const isDisabled = disabled || loading;

  const availableOptions = Array.from(
    new Map(options.map((option) => [option.value, option])).values(),
  );

  const normalizedValue = normalizeProductSort(value);

  const selectedValue = availableOptions.some(
    (option) => option.value === normalizedValue,
  )
    ? normalizedValue
    : (availableOptions[0]?.value ?? "recommended");

  // ========================================
  // HANDLE SORT CHANGE
  // ========================================

  const handleSortChange = (nextValue: string) => {
    if (isDisabled) {
      return;
    }

    const matched = availableOptions.find(
      (option) => option.value === nextValue,
    );

    if (!matched || matched.value === selectedValue) {
      return;
    }

    onChange(matched.value);

    onPageReset?.();
  };

  // ========================================
  // EMPTY OPTIONS
  // ========================================

  if (availableOptions.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        flex min-w-0 flex-wrap
        items-center gap-3

        ${fullWidth ? "w-full" : ""}

        ${className}
      `}
    >
      {/* PRODUCT COUNT */}

      {showProductCount && totalProducts !== undefined && (
        <div
          aria-live="polite"
          className="
              mr-auto text-xs
              font-medium
              text-[#77716B]
              sm:text-sm
            "
        >
          {loading ? (
            "Loading products..."
          ) : (
            <>
              <span
                className="
                    font-semibold
                    text-[#800020]
                  "
              >
                {totalProducts}
              </span>

              {totalProducts === 1 ? " Product Found" : " Products Found"}
            </>
          )}
        </div>
      )}

      {/* SORT CONTROL */}

      <div
        className={`
          flex min-w-0
          items-center gap-2

          ${fullWidth ? "flex-1" : ""}
        `}
      >
        {/* SORT LABEL */}

        {showLabel && (
          <label
            htmlFor={selectId}
            className="
              hidden shrink-0
              whitespace-nowrap
              text-sm font-medium
              text-[#77716B]
              sm:block
            "
          >
            {label}:
          </label>
        )}

        {/* SELECT WRAPPER */}

        <div
          className={`
            relative min-w-0

            ${fullWidth ? "w-full" : ""}
          `}
        >
          {/* SORT ICON */}

          {showIcon && (
            <ArrowDownUp
              size={17}
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-3
                top-1/2
                -translate-y-1/2
                text-[#800020]
              "
            />
          )}

          {/* SELECT INPUT */}

          <select
            id={selectId}
            value={selectedValue}
            onChange={(event) => handleSortChange(event.target.value)}
            disabled={isDisabled}
            aria-label={label}
            aria-busy={loading}
            className={`
              min-h-11 w-full
              cursor-pointer
              appearance-none
              rounded-xl
              border border-[#DED9D3]
              bg-white
              py-2.5 pr-9

              text-xs font-medium
              text-[#0D0D0D]
              shadow-sm

              transition-all
              duration-200

              hover:border-[#800020]/50

              focus:border-[#800020]
              focus:outline-none
              focus:ring-2
              focus:ring-[#800020]/10

              disabled:cursor-not-allowed
              disabled:opacity-50

              sm:text-sm

              ${showIcon ? "pl-10" : "pl-3"}
            `}
          >
            {availableOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {/* DROPDOWN ARROW */}

          <ChevronDown
            size={16}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute right-3
              top-1/2
              -translate-y-1/2
              text-[#77716B]
            "
          />
        </div>
      </div>
    </div>
  );
}
