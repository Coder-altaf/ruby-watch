"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.08 - AVAILABILITY FILTER
// ==========================================

// ==========================================
// AVAILABILITY TYPES
// ==========================================

export type AvailabilityValue =
  | "all"
  | "in-stock"
  | "low-stock"
  | "out-of-stock";

export type ProductStockStatus = "in-stock" | "low-stock" | "out-of-stock";

// ==========================================
// DEFAULT LOW STOCK THRESHOLD
// ==========================================

export const DEFAULT_LOW_STOCK_THRESHOLD = 5;

// ==========================================
// AVAILABILITY FILTER PROPS
// ==========================================

export interface AvailabilityFilterProps {
  products: Product[];

  value?: AvailabilityValue;

  onChange: (value: AvailabilityValue) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  lowStockThreshold?: number;

  defaultOpen?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showAllOption?: boolean;

  showLowStock?: boolean;

  showOutOfStock?: boolean;

  hideEmpty?: boolean;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// AVAILABILITY COUNTS
// ==========================================

export interface AvailabilityCounts {
  all: number;

  inStock: number;

  lowStock: number;

  outOfStock: number;
}

// ==========================================
// NORMALIZE STOCK QUANTITY
// ==========================================

export function normalizeStockQuantity(stock: unknown): number {
  if (typeof stock !== "number" || !Number.isFinite(stock)) {
    return 0;
  }

  return Math.max(0, Math.floor(stock));
}

// ==========================================
// NORMALIZE LOW STOCK THRESHOLD
// ==========================================

export function normalizeLowStockThreshold(threshold: number): number {
  if (!Number.isFinite(threshold)) {
    return DEFAULT_LOW_STOCK_THRESHOLD;
  }

  return Math.max(1, Math.floor(threshold));
}

// ==========================================
// NORMALIZE AVAILABILITY VALUE
// ==========================================

export function normalizeAvailabilityValue(value: unknown): AvailabilityValue {
  if (typeof value !== "string") {
    return "all";
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");

  switch (normalized) {
    case "in-stock":
    case "instock":
    case "available":
      return "in-stock";

    case "low-stock":
    case "lowstock":
    case "limited-stock":
      return "low-stock";

    case "out-of-stock":
    case "outofstock":
    case "unavailable":
    case "sold-out":
      return "out-of-stock";

    default:
      return "all";
  }
}

// ==========================================
// GET PRODUCT STOCK STATUS
// ==========================================

export function getProductStockStatus(
  product: Product,

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
): ProductStockStatus {
  const stock = normalizeStockQuantity(product.stock);

  const threshold = normalizeLowStockThreshold(lowStockThreshold);

  // Out of stock

  if (!product.inStock || stock === 0) {
    return "out-of-stock";
  }

  // Low stock

  if (stock <= threshold) {
    return "low-stock";
  }

  // Normal stock

  return "in-stock";
}

// ==========================================
// CHECK PRODUCT AVAILABILITY
// ==========================================

export function isProductAvailable(product: Product): boolean {
  return (
    product.isActive &&
    product.inStock &&
    normalizeStockQuantity(product.stock) > 0
  );
}

// ==========================================
// GET AVAILABILITY PRODUCT COUNTS
// ==========================================

export function getAvailabilityProductCounts(
  products: Product[],

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,

  categoryId?: string,

  subcategoryId?: string,
): AvailabilityCounts {
  const counts: AvailabilityCounts = {
    all: 0,

    inStock: 0,

    lowStock: 0,

    outOfStock: 0,
  };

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

    counts.all += 1;

    const status = getProductStockStatus(product, lowStockThreshold);

    // Out of stock count

    if (status === "out-of-stock") {
      counts.outOfStock += 1;

      continue;
    }

    // All available products

    counts.inStock += 1;

    // Low stock is a subset of in-stock

    if (status === "low-stock") {
      counts.lowStock += 1;
    }
  }

  return counts;
}

// ==========================================
// GET AVAILABILITY OPTIONS PARAMS
// ==========================================

export interface GetAvailabilityOptionsParams {
  products: Product[];

  value?: AvailabilityValue;

  categoryId?: string;

  subcategoryId?: string;

  lowStockThreshold?: number;

  showAllOption?: boolean;

  showLowStock?: boolean;

  showOutOfStock?: boolean;

  hideEmpty?: boolean;
}

// ==========================================
// GENERATE AVAILABILITY FILTER OPTIONS
// ==========================================

export function getAvailabilityFilterOptions({
  products,

  value = "all",

  categoryId,

  subcategoryId,

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,

  showAllOption = true,

  showLowStock = true,

  showOutOfStock = true,

  hideEmpty = false,
}: GetAvailabilityOptionsParams): AttributeFilterOption[] {
  const counts = getAvailabilityProductCounts(
    products,
    lowStockThreshold,
    categoryId,
    subcategoryId,
  );

  const selected = normalizeAvailabilityValue(value);

  const options: AttributeFilterOption[] = [];

  // ========================================
  // ALL PRODUCTS
  // ========================================

  if (showAllOption) {
    options.push({
      label: "All Products",

      value: "all",

      count: counts.all,
    });
  }

  // ========================================
  // IN STOCK PRODUCTS
  // ========================================

  options.push({
    label: "In Stock",

    value: "in-stock",

    count: counts.inStock,
  });

  // ========================================
  // LOW STOCK PRODUCTS
  // ========================================

  if (showLowStock || selected === "low-stock") {
    options.push({
      label: "Low Stock",

      value: "low-stock",

      count: counts.lowStock,
    });
  }

  // ========================================
  // OUT OF STOCK PRODUCTS
  // ========================================

  if (showOutOfStock || selected === "out-of-stock") {
    options.push({
      label: "Out of Stock",

      value: "out-of-stock",

      count: counts.outOfStock,
    });
  }

  // ========================================
  // HIDE EMPTY OPTIONS
  // ========================================

  return options.filter(
    (option) =>
      !hideEmpty ||
      option.value === "all" ||
      option.value === selected ||
      (option.count ?? 0) > 0,
  );
}

// ==========================================
// FILTER PRODUCTS BY AVAILABILITY
// ==========================================

export function filterProductsByAvailability(
  products: Product[],

  value: AvailabilityValue = "all",

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
): Product[] {
  const selected = normalizeAvailabilityValue(value);

  return products.filter((product) => {
    // Ignore inactive products

    if (!product.isActive) {
      return false;
    }

    // Return all active products

    if (selected === "all") {
      return true;
    }

    const status = getProductStockStatus(product, lowStockThreshold);

    // In stock includes low-stock products

    if (selected === "in-stock") {
      return status === "in-stock" || status === "low-stock";
    }

    // Only low-stock products

    if (selected === "low-stock") {
      return status === "low-stock";
    }

    // Only out-of-stock products

    if (selected === "out-of-stock") {
      return status === "out-of-stock";
    }

    return true;
  });
}

// ==========================================
// GET PRODUCT STOCK LABEL
// ==========================================

export function getProductStockLabel(
  product: Product,

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
): string {
  const status = getProductStockStatus(product, lowStockThreshold);

  switch (status) {
    case "out-of-stock":
      return "Out of Stock";

    case "low-stock":
      return `Only ${normalizeStockQuantity(product.stock)} Left`;

    default:
      return "In Stock";
  }
}

// ==========================================
// GET STOCK STATUS STYLES
// ==========================================

export function getProductStockStyles(status: ProductStockStatus): string {
  switch (status) {
    case "out-of-stock":
      return "bg-red-50 text-red-700 border-red-200";

    case "low-stock":
      return "bg-amber-50 text-amber-700 border-amber-200";

    default:
      return "bg-green-50 text-green-700 border-green-200";
  }
}

// ==========================================
// MAIN AVAILABILITY FILTER COMPONENT
// ==========================================

export default function AvailabilityFilter({
  products,

  value = "all",

  onChange,

  title = "Availability",

  categoryId,

  subcategoryId,

  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,

  defaultOpen = true,

  showCount = true,

  showClear = true,

  showAllOption = true,

  showLowStock = true,

  showOutOfStock = true,

  hideEmpty = false,

  disabled = false,

  className = "",
}: AvailabilityFilterProps) {
  // ========================================
  // NORMALIZE SELECTED VALUE
  // ========================================

  const selected = normalizeAvailabilityValue(value);

  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getAvailabilityFilterOptions({
        products,

        value: selected,

        categoryId,

        subcategoryId,

        lowStockThreshold,

        showAllOption,

        showLowStock,

        showOutOfStock,

        hideEmpty,
      }),

    [
      products,
      selected,
      categoryId,
      subcategoryId,
      lowStockThreshold,
      showAllOption,
      showLowStock,
      showOutOfStock,
      hideEmpty,
    ],
  );

  // ========================================
  // SELECTED VALUES
  // ========================================

  const selectedValues = selected === "all" && !showAllOption ? [] : [selected];

  // ========================================
  // HANDLE AVAILABILITY CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const nextValue = normalizeAvailabilityValue(values[values.length - 1]);

    onChange(nextValue);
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
    <AttributeFilter
      title={title}
      options={options}
      selectedValues={selectedValues}
      onChange={handleChange}
      variant="radio"
      defaultOpen={defaultOpen}
      searchable={false}
      showCount={showCount}
      showSelectedCount={false}
      showClear={showClear && selected !== "all"}
      showMore={false}
      hideEmpty={false}
      disabled={disabled}
      className={className}
    />
  );
}
    