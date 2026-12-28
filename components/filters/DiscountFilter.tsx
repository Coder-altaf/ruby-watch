"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.10 - DISCOUNT FILTER
// ==========================================

// ==========================================
// DISCOUNT FILTER PROPS
// ==========================================

export interface DiscountFilterProps {
  products: Product[];

  value?: number;

  onChange: (discount: number) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  discountLevels?: number[];

  defaultOpen?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showAllOption?: boolean;

  showMore?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  variant?: "radio" | "chip";

  className?: string;
}

// ==========================================
// DEFAULT DISCOUNT LEVELS
// ==========================================

export const DEFAULT_DISCOUNT_LEVELS = [10, 20, 30, 40, 50, 60, 70, 80, 90];

// ==========================================
// NORMALIZE DISCOUNT VALUE
// ==========================================

export function normalizeDiscountValue(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.floor(value)));
}

// ==========================================
// VALIDATE PRODUCT PRICE
// ==========================================

export function isValidDiscountPrice(price: unknown): price is number {
  return typeof price === "number" && Number.isFinite(price) && price >= 0;
}

// ==========================================
// CALCULATE PRODUCT DISCOUNT
// ==========================================

export function getProductDiscount(product: Product): number {
  const originalPrice = product.originalPrice;

  const sellingPrice = product.price;

  // Validate prices

  if (
    !isValidDiscountPrice(originalPrice) ||
    !isValidDiscountPrice(sellingPrice)
  ) {
    return 0;
  }

  // No discount

  if (originalPrice === 0 || sellingPrice >= originalPrice) {
    return 0;
  }

  // Calculate discount percentage

  const discount = ((originalPrice - sellingPrice) / originalPrice) * 100;

  return normalizeDiscountValue(discount);
}

// ==========================================
// CALCULATE PRODUCT SAVINGS
// ==========================================

export function getProductSavings(product: Product): number {
  if (
    !isValidDiscountPrice(product.originalPrice) ||
    !isValidDiscountPrice(product.price)
  ) {
    return 0;
  }

  const savings = Math.max(0, product.originalPrice - product.price);

  return Math.round(savings * 100) / 100;
}

// ==========================================
// CHECK IF PRODUCT HAS DISCOUNT
// ==========================================

export function hasProductDiscount(product: Product): boolean {
  return getProductSavings(product) > 0;
}

// ==========================================
// GET DISCOUNT LABEL
// ==========================================

export function getProductDiscountLabel(product: Product): string {
  const discount = getProductDiscount(product);

  if (discount === 0) {
    return "";
  }

  return `${discount}% OFF`;
}

// ==========================================
// FORMAT FILTER LABEL
// ==========================================

export function getDiscountFilterLabel(value: number): string {
  const discount = normalizeDiscountValue(value);

  if (discount === 0) {
    return "All Products";
  }

  return `${discount}% and Above`;
}

// ==========================================
// NORMALIZE DISCOUNT LEVELS
// ==========================================

export function normalizeDiscountLevels(levels: number[]): number[] {
  return Array.from(
    new Set(
      levels.map(normalizeDiscountValue).filter((discount) => discount > 0),
    ),
  ).sort((a, b) => a - b);
}

// ==========================================
// CHECK PRODUCT DISCOUNT MATCH
// ==========================================

export function matchesProductDiscount(
  product: Product,

  minimumDiscount: number,
): boolean {
  // Ignore inactive products

  if (!product.isActive) {
    return false;
  }

  const selected = normalizeDiscountValue(minimumDiscount);

  // All active products

  if (selected === 0) {
    return true;
  }

  return getProductDiscount(product) >= selected;
}

// ==========================================
// DISCOUNT PRODUCT COUNTS
// ==========================================

export interface DiscountProductCounts {
  all: number;

  discounted: number;

  maximumDiscount: number;

  counts: Record<number, number>;
}

// ==========================================
// GET DISCOUNT PRODUCT COUNTS
// ==========================================

export function getDiscountProductCounts(
  products: Product[],

  discountLevels = DEFAULT_DISCOUNT_LEVELS,

  categoryId?: string,

  subcategoryId?: string,
): DiscountProductCounts {
  const levels = normalizeDiscountLevels(discountLevels);

  const result: DiscountProductCounts = {
    all: 0,

    discounted: 0,

    maximumDiscount: 0,

    counts: {},
  };

  // Initialize discount counts

  for (const level of levels) {
    result.counts[level] = 0;
  }

  // Calculate product counts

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

    result.all += 1;

    const discount = getProductDiscount(product);

    // Count discounted products

    if (hasProductDiscount(product)) {
      result.discounted += 1;
    }

    // Maximum available discount

    result.maximumDiscount = Math.max(result.maximumDiscount, discount);

    // Minimum discount matching

    for (const level of levels) {
      if (discount >= level) {
        result.counts[level] += 1;
      }
    }
  }

  return result;
}

// ==========================================
// GET DISCOUNT OPTIONS PARAMS
// ==========================================

export interface GetDiscountOptionsParams {
  products: Product[];

  value?: number;

  discountLevels?: number[];

  categoryId?: string;

  subcategoryId?: string;

  showAllOption?: boolean;

  hideEmpty?: boolean;
}

// ==========================================
// GENERATE DYNAMIC DISCOUNT OPTIONS
// ==========================================

export function getDiscountFilterOptions({
  products,

  value = 0,

  discountLevels = DEFAULT_DISCOUNT_LEVELS,

  categoryId,

  subcategoryId,

  showAllOption = true,

  hideEmpty = true,
}: GetDiscountOptionsParams): AttributeFilterOption[] {
  const selected = normalizeDiscountValue(value);

  // Preserve custom selected discount

  const levels = normalizeDiscountLevels([...discountLevels, selected]);

  const productCounts = getDiscountProductCounts(
    products,
    levels,
    categoryId,
    subcategoryId,
  );

  const options: AttributeFilterOption[] = [];

  // ========================================
  // ALL PRODUCTS OPTION
  // ========================================

  if (showAllOption) {
    options.push({
      label: "All Products",

      value: "0",

      count: productCounts.all,
    });
  }

  // ========================================
  // DISCOUNT LEVEL OPTIONS
  // ========================================

  for (const level of levels) {
    const count = productCounts.counts[level] ?? 0;

    if (hideEmpty && count === 0 && selected !== level) {
      continue;
    }

    options.push({
      label: getDiscountFilterLabel(level),

      value: String(level),

      count,
    });
  }

  return options;
}

// ==========================================
// FILTER PRODUCTS BY DISCOUNT
// ==========================================

export function filterProductsByDiscount(
  products: Product[],

  minimumDiscount = 0,
): Product[] {
  return products.filter((product) =>
    matchesProductDiscount(product, minimumDiscount),
  );
}

// ==========================================
// GET DISCOUNTED PRODUCTS
// ==========================================

export function getDiscountedProducts(products: Product[]): Product[] {
  return products.filter(
    (product) => product.isActive && hasProductDiscount(product),
  );
}

// ==========================================
// SORT PRODUCTS BY DISCOUNT
// ==========================================

export function sortProductsByDiscount(
  products: Product[],

  order: "asc" | "desc" = "desc",
): Product[] {
  return [...products].sort((a, b) => {
    const firstDiscount = getProductDiscount(a);

    const secondDiscount = getProductDiscount(b);

    return order === "asc"
      ? firstDiscount - secondDiscount
      : secondDiscount - firstDiscount;
  });
}

// ==========================================
// GET MAXIMUM AVAILABLE DISCOUNT
// ==========================================

export function getMaximumProductDiscount(products: Product[]): number {
  return products.reduce(
    (maximum, product) => {
      if (!product.isActive) {
        return maximum;
      }

      return Math.max(maximum, getProductDiscount(product));
    },

    0,
  );
}

// ==========================================
// MAIN DISCOUNT FILTER COMPONENT
// ==========================================

export default function DiscountFilter({
  products,

  value = 0,

  onChange,

  title = "Discount",

  categoryId,

  subcategoryId,

  discountLevels = DEFAULT_DISCOUNT_LEVELS,

  defaultOpen = true,

  showCount = true,

  showClear = true,

  showAllOption = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 6,

  disabled = false,

  variant = "radio",

  className = "",
}: DiscountFilterProps) {
  // ========================================
  // NORMALIZE SELECTED DISCOUNT
  // ========================================

  const selected = normalizeDiscountValue(value);

  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getDiscountFilterOptions({
        products,

        value: selected,

        discountLevels,

        categoryId,

        subcategoryId,

        showAllOption,

        hideEmpty,
      }),

    [
      products,
      selected,
      discountLevels,
      categoryId,
      subcategoryId,
      showAllOption,
      hideEmpty,
    ],
  );

  // ========================================
  // SELECTED VALUES
  // ========================================

  const selectedValues =
    selected === 0 && !showAllOption ? [] : [String(selected)];

  // ========================================
  // HANDLE DISCOUNT CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const lastValue = values[values.length - 1];

    const nextValue = normalizeDiscountValue(Number(lastValue ?? 0));

    onChange(nextValue);
  };

  // ========================================
  // HIDE EMPTY DISCOUNT FILTER
  // ========================================

  if (
    options.length === 0 ||
    (hideEmpty &&
      selected === 0 &&
      options.every((option) => option.value === "0"))
  ) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <AttributeFilter
      title={title}
      options={options}
      selectedValues={selectedValues}
      onChange={handleChange}
      variant={variant}
      defaultOpen={defaultOpen}
      searchable={false}
      showCount={showCount}
      showSelectedCount={false}
      showClear={showClear && selected > 0}
      showMore={showMore}
      initialLimit={initialLimit}
      hideEmpty={false}
      disabled={disabled}
      className={className}
    />
  );
}
