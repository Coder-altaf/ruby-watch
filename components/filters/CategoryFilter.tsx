"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.11 - CATEGORY FILTER
// ==========================================

// ==========================================
// CATEGORY CONFIGURATION TYPE
// ==========================================

export interface CategoryFilterItem {
  id: string;

  name: string;

  slug: string;

  image?: string;

  icon?: string;

  isActive?: boolean;

  sortOrder?: number;
}

// ==========================================
// CATEGORY FILTER PROPS
// ==========================================

export interface CategoryFilterProps {
  products: Product[];

  categories?: CategoryFilterItem[];

  selectedCategories?: string[];

  onChange: (categories: string[]) => void;

  title?: string;

  defaultOpen?: boolean;

  searchable?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  variant?: "checkbox" | "chip";

  sortBy?: "name" | "count" | "default";

  className?: string;
}

// ==========================================
// DEFAULT CATEGORY ORDER
// ==========================================

export const DEFAULT_CATEGORY_ORDER = [
  "watches",
  "clocks",
  "goggles",
  "caps",
  "belts",
  "wallets",
  "bags",
  "lights",
];

// ==========================================
// CATEGORY ALIASES
// ==========================================

const categoryAliases: Record<string, string> = {
  watch: "watches",

  clock: "clocks",

  goggle: "goggles",

  cap: "caps",

  belt: "belts",

  wallet: "wallets",

  bag: "bags",

  light: "lights",
};

// ==========================================
// NORMALIZE CATEGORY
// ==========================================

export function normalizeFilterCategory(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");

  return categoryAliases[normalized] ?? normalized;
}

// ==========================================
// FORMAT CATEGORY LABEL
// ==========================================

export function formatCategoryLabel(value: string): string {
  return normalizeFilterCategory(value)
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ==========================================
// GET PRODUCT CATEGORY
// ==========================================

export function getProductFilterCategory(
  product: Product,

  categories: CategoryFilterItem[] = [],
): string {
  // Match configured category ID

  const matchedCategory = categories.find(
    (category) => category.id === product.categoryId,
  );

  if (matchedCategory) {
    return normalizeFilterCategory(
      matchedCategory.slug || matchedCategory.name,
    );
  }

  // Fallback to product category

  return normalizeFilterCategory(product.category);
}

// ==========================================
// CATEGORY COUNT ITEM
// ==========================================

export interface CategoryProductCount {
  name: string;

  slug: string;

  count: number;
}

// ==========================================
// GET CATEGORY PRODUCT COUNTS
// ==========================================

export function getCategoryProductCounts(
  products: Product[],

  categories: CategoryFilterItem[] = [],
): Map<string, CategoryProductCount> {
  const counts = new Map<string, CategoryProductCount>();

  for (const product of products) {
    // Ignore inactive products

    if (!product.isActive) {
      continue;
    }

    // Get product category

    const slug = getProductFilterCategory(product, categories);

    if (!slug) {
      continue;
    }

    const existing = counts.get(slug);

    const configuredCategory = categories.find(
      (category) => normalizeFilterCategory(category.slug) === slug,
    );

    // Update category count

    if (existing) {
      existing.count += 1;
    } else {
      counts.set(slug, {
        name: configuredCategory?.name || formatCategoryLabel(slug),

        slug,

        count: 1,
      });
    }
  }

  return counts;
}

// ==========================================
// COMPARE CATEGORY ORDER
// ==========================================

export function compareCategoryOrder(
  first: string,

  second: string,
): number {
  const a = normalizeFilterCategory(first);

  const b = normalizeFilterCategory(second);

  const firstIndex = DEFAULT_CATEGORY_ORDER.indexOf(a);

  const secondIndex = DEFAULT_CATEGORY_ORDER.indexOf(b);

  if (firstIndex !== -1 && secondIndex !== -1) {
    return firstIndex - secondIndex;
  }

  if (firstIndex !== -1) {
    return -1;
  }

  if (secondIndex !== -1) {
    return 1;
  }

  return a.localeCompare(b);
}

// ==========================================
// GET CATEGORY OPTIONS PARAMS
// ==========================================

export interface GetCategoryOptionsParams {
  products: Product[];

  categories?: CategoryFilterItem[];

  selectedCategories?: string[];

  hideEmpty?: boolean;

  sortBy?: "name" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC CATEGORY OPTIONS
// ==========================================

export function getCategoryFilterOptions({
  products,

  categories = [],

  selectedCategories = [],

  hideEmpty = true,

  sortBy = "default",
}: GetCategoryOptionsParams): AttributeFilterOption[] {
  const categoryCounts = getCategoryProductCounts(products, categories);

  const selectedKeys = new Set(
    selectedCategories.map(normalizeFilterCategory).filter(Boolean),
  );

  const options = new Map<string, AttributeFilterOption>();

  // ========================================
  // INACTIVE CONFIGURED CATEGORIES
  // ========================================

  const inactiveKeys = new Set(
    categories
      .filter((category) => category.isActive === false)
      .map((category) =>
        normalizeFilterCategory(category.slug || category.name),
      ),
  );

  // ========================================
  // CONFIGURED CATEGORIES
  // ========================================

  const configuredCategories = [...categories]
    .filter((category) => category.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  for (const category of configuredCategories) {
    const key = normalizeFilterCategory(category.slug || category.name);

    if (!key) {
      continue;
    }

    const count = categoryCounts.get(key)?.count ?? 0;

    if (hideEmpty && count === 0 && !selectedKeys.has(key)) {
      continue;
    }

    options.set(key, {
      label: category.name.trim() || formatCategoryLabel(key),

      value: key,

      count,
    });
  }

  // ========================================
  // CATEGORIES FROM PRODUCT DATA
  // ========================================

  for (const [slug, category] of categoryCounts) {
    if (inactiveKeys.has(slug) || options.has(slug)) {
      continue;
    }

    options.set(slug, {
      label: category.name,

      value: slug,

      count: category.count,
    });
  }

  // ========================================
  // PRESERVE SELECTED CATEGORIES
  // ========================================

  for (const slug of selectedKeys) {
    if (options.has(slug)) {
      continue;
    }

    const configuredCategory = categories.find(
      (category) => normalizeFilterCategory(category.slug) === slug,
    );

    options.set(slug, {
      label: configuredCategory?.name || formatCategoryLabel(slug),

      value: slug,

      count: categoryCounts.get(slug)?.count ?? 0,
    });
  }

  // ========================================
  // SORT CATEGORY OPTIONS
  // ========================================

  const result = Array.from(options.values());

  // Alphabetical sorting

  if (sortBy === "name") {
    return result.sort((a, b) => a.label.localeCompare(b.label));
  }

  // Product count sorting

  if (sortBy === "count") {
    return result.sort(
      (a, b) =>
        (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label),
    );
  }

  // Configured category order

  const configuredOrder = new Map(
    configuredCategories.map((category, index) => [
      normalizeFilterCategory(category.slug || category.name),
      index,
    ]),
  );

  return result.sort((a, b) => {
    const firstOrder = configuredOrder.get(a.value) ?? Number.MAX_SAFE_INTEGER;

    const secondOrder = configuredOrder.get(b.value) ?? Number.MAX_SAFE_INTEGER;

    if (firstOrder !== secondOrder) {
      return firstOrder - secondOrder;
    }

    return compareCategoryOrder(a.value, b.value);
  });
}

// ==========================================
// FILTER PRODUCTS BY CATEGORIES
// ==========================================

export function filterProductsByCategories(
  products: Product[],

  selectedCategories: string[],

  categories: CategoryFilterItem[] = [],
): Product[] {
  const selected = new Set(
    selectedCategories.map(normalizeFilterCategory).filter(Boolean),
  );

  const inactiveCategories = new Set(
    categories
      .filter((category) => category.isActive === false)
      .map((category) =>
        normalizeFilterCategory(category.slug || category.name),
      ),
  );

  return products.filter((product) => {
    // Ignore inactive products

    if (!product.isActive) {
      return false;
    }

    const category = getProductFilterCategory(product, categories);

    // Ignore inactive categories

    if (inactiveCategories.has(category)) {
      return false;
    }

    // No selected categories

    if (selected.size === 0) {
      return true;
    }

    // Match selected categories

    return selected.has(category);
  });
}

// ==========================================
// GET PRODUCTS BY SINGLE CATEGORY
// ==========================================

export function filterProductsByCategory(
  products: Product[],

  category: string,

  categories: CategoryFilterItem[] = [],
): Product[] {
  return filterProductsByCategories(products, [category], categories);
}

// ==========================================
// MAIN CATEGORY FILTER COMPONENT
// ==========================================

export default function CategoryFilter({
  products,

  categories,

  selectedCategories = [],

  onChange,

  title = "Shop By Category",

  defaultOpen = true,

  searchable = true,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 8,

  disabled = false,

  variant = "checkbox",

  sortBy = "default",

  className = "",
}: CategoryFilterProps) {
  // ========================================
  // PREPARE DYNAMIC CATEGORY OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getCategoryFilterOptions({
        products,

        categories,

        selectedCategories,

        hideEmpty,

        sortBy,
      }),

    [products, categories, selectedCategories, hideEmpty, sortBy],
  );

  // ========================================
  // NORMALIZE SELECTED CATEGORIES
  // ========================================

  const selectedValues = useMemo(
    () =>
      Array.from(
        new Set(
          selectedCategories.map(normalizeFilterCategory).filter(Boolean),
        ),
      ),

    [selectedCategories],
  );

  // ========================================
  // HANDLE CATEGORY CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const uniqueCategories = Array.from(
      new Set(values.map(normalizeFilterCategory).filter(Boolean)),
    );

    onChange(uniqueCategories);
  };

  // ========================================
  // HIDE EMPTY CATEGORY FILTER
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
      searchPlaceholder="Search categories..."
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
    