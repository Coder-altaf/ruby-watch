"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.06 - SIZE FILTER
// ==========================================

// ==========================================
// SIZE CONFIGURATION TYPE
// ==========================================

export interface SizeFilterItem {
  label: string;
  value: string;
  isActive?: boolean;
  sortOrder?: number;
}

// ==========================================
// SIZE FILTER PROPS
// ==========================================

export interface SizeFilterProps {
  products: Product[];

  sizes?: SizeFilterItem[];

  selectedSizes?: string[];

  onChange: (sizes: string[]) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  defaultOpen?: boolean;

  searchable?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  variant?: "chip" | "checkbox";

  sortBy?: "size" | "count" | "default";

  className?: string;
}

// ==========================================
// STANDARD SIZE ORDER
// ==========================================

const standardSizeOrder = [
  "xxxs",
  "xxs",
  "xs",
  "s",
  "m",
  "l",
  "xl",
  "xxl",
  "xxxl",
  "4xl",
  "5xl",
  "6xl",
  "free size",
  "one size",
  "adjustable",
];

// ==========================================
// SIZE ALIASES
// ==========================================

const sizeAliases: Record<string, string> = {
  "extra small": "xs",
  "extra extra small": "xxs",

  small: "s",
  medium: "m",
  large: "l",

  "extra large": "xl",
  "extra extra large": "xxl",

  "2xl": "xxl",
  "3xl": "xxxl",

  freesSize: "free size",
  freesize: "free size",
  "free-size": "free size",

  onesize: "one size",
  "one-size": "one size",

  "one size fits all": "one size",

  "adjustable size": "adjustable",
};

// ==========================================
// NORMALIZE SIZE
// ==========================================

export function normalizeFilterSize(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") {
    return "";
  }

  if (typeof value === "number" && !Number.isFinite(value)) {
    return "";
  }

  const normalized = String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(\d)\s*(mm|cm|inches|inch|in|litres|liters|ml|l)$/i, "$1 $2")
    .replace(/(\d)\s*millimeters?$/i, "$1 mm")
    .replace(/(\d)\s*centimeters?$/i, "$1 cm")
    .replace(/(\d)\s*(inches|inch)$/i, "$1 in")
    .replace(/(\d)\s*(litres|liters)$/i, "$1 l");

  return sizeAliases[normalized] ?? normalized;
}

// ==========================================
// FORMAT SIZE LABEL
// ==========================================

export function formatSizeLabel(size: string): string {
  const normalized = normalizeFilterSize(size);

  if (/^(xxxs|xxs|xs|s|m|l|xl|xxl|xxxl|[4-9]xl)$/.test(normalized)) {
    return normalized.toUpperCase();
  }

  if (/^\d+(\.\d+)?\s*l$/.test(normalized)) {
    return normalized.replace(/l$/, "L");
  }

  if (/^\d/.test(normalized)) {
    return normalized;
  }

  return normalized
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ==========================================
// EXTRACT SIZE VALUES
// ==========================================

function extractSizeValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(extractSizeValues);
  }

  if (typeof value === "number") {
    const normalized = normalizeFilterSize(value);

    return normalized ? [normalized] : [];
  }

  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/[,;|]+/)
    .map(normalizeFilterSize)
    .filter(Boolean);
}

// ==========================================
// GET PRODUCT SIZES
// ==========================================

export function getProductFilterSizes(product: Product): string[] {
  const sizes = new Set<string>();

  // Primary product size

  for (const size of extractSizeValues(product.size)) {
    sizes.add(size);
  }

  // Dynamic product attributes

  const attributes = product.attributes ?? {};

  const sizeAttributeKeys = new Set([
    "size",
    "sizes",
    "productsize",
    "availablesizes",
    "dialsize",
    "casesize",
    "beltsize",
    "waistsize",
    "capsize",
    "framesize",
    "bagsize",
    "strapsize",
    "headsize",
  ]);

  for (const [key, value] of Object.entries(attributes)) {
    const normalizedKey = key
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, "");

    if (!sizeAttributeKeys.has(normalizedKey)) {
      continue;
    }

    for (const size of extractSizeValues(value)) {
      sizes.add(size);
    }
  }

  return Array.from(sizes);
}

// ==========================================
// GET SIZE PRODUCT COUNTS
// ==========================================

export function getSizeProductCounts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): Map<string, number> {
  const counts = new Map<string, number>();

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

    // Count unique sizes

    const sizes = getProductFilterSizes(product);

    for (const size of sizes) {
      counts.set(size, (counts.get(size) ?? 0) + 1);
    }
  }

  return counts;
}

// ==========================================
// COMPARE PRODUCT SIZES
// ==========================================

export function compareFilterSizes(first: string, second: string): number {
  const a = normalizeFilterSize(first);

  const b = normalizeFilterSize(second);

  const firstIndex = standardSizeOrder.indexOf(a);

  const secondIndex = standardSizeOrder.indexOf(b);

  // Standard alphabetical sizes

  if (firstIndex !== -1 && secondIndex !== -1) {
    return firstIndex - secondIndex;
  }

  if (firstIndex !== -1) {
    return -1;
  }

  if (secondIndex !== -1) {
    return 1;
  }

  // Numeric sizes with natural sorting

  return a.localeCompare(b, "en", {
    numeric: true,
    sensitivity: "base",
  });
}

// ==========================================
// GET SIZE OPTIONS PARAMS
// ==========================================

export interface GetSizeOptionsParams {
  products: Product[];

  sizes?: SizeFilterItem[];

  selectedSizes?: string[];

  categoryId?: string;

  subcategoryId?: string;

  hideEmpty?: boolean;

  sortBy?: "size" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC SIZE OPTIONS
// ==========================================

export function getSizeFilterOptions({
  products,

  sizes = [],

  selectedSizes = [],

  categoryId,

  subcategoryId,

  hideEmpty = true,

  sortBy = "size",
}: GetSizeOptionsParams): AttributeFilterOption[] {
  const sizeCounts = getSizeProductCounts(products, categoryId, subcategoryId);

  const selectedKeys = new Set(
    selectedSizes.map(normalizeFilterSize).filter(Boolean),
  );

  const options = new Map<string, AttributeFilterOption>();

  // ========================================
  // INACTIVE CONFIGURED SIZES
  // ========================================

  const inactiveKeys = new Set(
    sizes
      .filter((size) => size.isActive === false)
      .map((size) => normalizeFilterSize(size.value)),
  );

  // ========================================
  // CONFIGURED SIZES
  // ========================================

  const configuredSizes = [...sizes]
    .filter((size) => size.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  for (const size of configuredSizes) {
    const key = normalizeFilterSize(size.value);

    if (!key) {
      continue;
    }

    const count = sizeCounts.get(key) ?? 0;

    if (hideEmpty && count === 0 && !selectedKeys.has(key)) {
      continue;
    }

    options.set(key, {
      label: size.label.trim() || formatSizeLabel(key),

      value: key,

      count,
    });
  }

  // ========================================
  // SIZES FROM PRODUCT DATA
  // ========================================

  for (const [size, count] of sizeCounts) {
    if (inactiveKeys.has(size) || options.has(size)) {
      continue;
    }

    options.set(size, {
      label: formatSizeLabel(size),

      value: size,

      count,
    });
  }

  // ========================================
  // PRESERVE SELECTED SIZES
  // ========================================

  for (const size of selectedKeys) {
    if (options.has(size)) {
      continue;
    }

    options.set(size, {
      label: formatSizeLabel(size),

      value: size,

      count: sizeCounts.get(size) ?? 0,
    });
  }

  // ========================================
  // SORT SIZE OPTIONS
  // ========================================

  const result = Array.from(options.values());

  if (sortBy === "count") {
    return result.sort(
      (a, b) =>
        (b.count ?? 0) - (a.count ?? 0) || compareFilterSizes(a.value, b.value),
    );
  }

  if (sortBy === "size") {
    return result.sort((a, b) => compareFilterSizes(a.value, b.value));
  }

  return result;
}

// ==========================================
// FILTER PRODUCTS BY SIZE
// ==========================================

export function filterProductsBySizes(
  products: Product[],

  selectedSizes: string[],
): Product[] {
  const selected = new Set(
    selectedSizes.map(normalizeFilterSize).filter(Boolean),
  );

  if (selected.size === 0) {
    return products;
  }

  return products.filter((product) => {
    const productSizes = getProductFilterSizes(product);

    return productSizes.some((size) => selected.has(size));
  });
}

// ==========================================
// MAIN SIZE FILTER COMPONENT
// ==========================================

export default function SizeFilter({
  products,

  sizes,

  selectedSizes = [],

  onChange,

  title = "Size",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  searchable = false,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 12,

  disabled = false,

  variant = "chip",

  sortBy = "size",

  className = "",
}: SizeFilterProps) {
  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getSizeFilterOptions({
        products,

        sizes,

        selectedSizes,

        categoryId,

        subcategoryId,

        hideEmpty,

        sortBy,
      }),

    [
      products,
      sizes,
      selectedSizes,
      categoryId,
      subcategoryId,
      hideEmpty,
      sortBy,
    ],
  );

  // ========================================
  // NORMALIZE SELECTED SIZES
  // ========================================

  const selectedValues = useMemo(
    () =>
      Array.from(
        new Set(selectedSizes.map(normalizeFilterSize).filter(Boolean)),
      ),

    [selectedSizes],
  );

  // ========================================
  // HANDLE SIZE CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const uniqueSizes = Array.from(
      new Set(values.map(normalizeFilterSize).filter(Boolean)),
    );

    onChange(uniqueSizes);
  };

  // ========================================
  // HIDE EMPTY SIZE FILTER
  // ========================================

  if (hideEmpty && options.length === 0) {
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
      searchable={searchable}
      searchPlaceholder="Search sizes..."
      showCount={showCount}
      showSelectedCount
      showClear={showClear}
      showMore={showMore}
      initialLimit={initialLimit}
      hideEmpty={hideEmpty}
      disabled={disabled}
      className={className}
    />
  );
}
