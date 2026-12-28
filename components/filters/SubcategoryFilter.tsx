"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import {
  normalizeFilterCategory,
  type CategoryFilterItem,
} from "./CategoryFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.12 - SUBCATEGORY FILTER
// ==========================================

// ==========================================
// SUBCATEGORY CONFIGURATION TYPE
// ==========================================

export interface SubcategoryFilterItem {
  id: string;

  categoryId: string;

  name: string;

  slug: string;

  image?: string;

  isActive?: boolean;

  sortOrder?: number;
}

// ==========================================
// SUBCATEGORY FILTER PROPS
// ==========================================

export interface SubcategoryFilterProps {
  products: Product[];

  subcategories: SubcategoryFilterItem[];

  categories?: CategoryFilterItem[];

  selectedCategories?: string[];

  selectedSubcategories?: string[];

  categoryId?: string;

  onChange: (subcategories: string[]) => void;

  title?: string;

  defaultOpen?: boolean;

  searchable?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  showCategoryName?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  variant?: "checkbox" | "chip";

  sortBy?: "name" | "count" | "default";

  className?: string;
}

// ==========================================
// NORMALIZE SUBCATEGORY
// ==========================================

export function normalizeFilterSubcategory(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}

// ==========================================
// FORMAT SUBCATEGORY LABEL
// ==========================================

export function formatSubcategoryLabel(value: string): string {
  return normalizeFilterSubcategory(value)
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ==========================================
// RESOLVE PARENT CATEGORY IDS
// ==========================================

export function resolveParentCategoryIds(
  selectedCategories: string[],

  categories: CategoryFilterItem[],
): Set<string> {
  const selected = new Set(
    selectedCategories.map(normalizeFilterCategory).filter(Boolean),
  );

  const categoryIds = new Set<string>();

  for (const category of categories) {
    if (category.isActive === false) {
      continue;
    }

    const matches =
      selected.has(normalizeFilterCategory(category.id)) ||
      selected.has(normalizeFilterCategory(category.slug)) ||
      selected.has(normalizeFilterCategory(category.name));

    if (matches) {
      categoryIds.add(category.id);
    }
  }

  return categoryIds;
}

// ==========================================
// GET AVAILABLE SUBCATEGORIES
// ==========================================

export function getAvailableSubcategories(
  subcategories: SubcategoryFilterItem[],

  categories: CategoryFilterItem[] = [],

  selectedCategories: string[] = [],

  categoryId?: string,

  products: Product[] = [],
): SubcategoryFilterItem[] {
  const selectedCategoryKeys = new Set(
    selectedCategories.map(normalizeFilterCategory).filter(Boolean),
  );

  const parentIds = resolveParentCategoryIds(selectedCategories, categories);

  // Resolve category IDs from products
  // when category metadata is unavailable.

  for (const product of products) {
    if (
      product.isActive &&
      (selectedCategoryKeys.has(normalizeFilterCategory(product.category)) ||
        selectedCategoryKeys.has(normalizeFilterCategory(product.categoryId)))
    ) {
      parentIds.add(product.categoryId);
    }
  }

  const inactiveParentIds = new Set(
    categories
      .filter((category) => category.isActive === false)
      .map((category) => category.id),
  );

  return subcategories
    .filter((subcategory) => {
      // Ignore inactive subcategories

      if (subcategory.isActive === false) {
        return false;
      }

      // Ignore inactive parent categories

      if (inactiveParentIds.has(subcategory.categoryId)) {
        return false;
      }

      // Fixed parent category

      if (categoryId && subcategory.categoryId !== categoryId) {
        return false;
      }

      // Selected parent categories

      if (
        selectedCategoryKeys.size > 0 &&
        !parentIds.has(subcategory.categoryId) &&
        !selectedCategoryKeys.has(
          normalizeFilterCategory(subcategory.categoryId),
        )
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        (a.sortOrder ?? 999) - (b.sortOrder ?? 999) ||
        a.name.localeCompare(b.name),
    );
}

// ==========================================
// GET PRODUCT SUBCATEGORY ID
// ==========================================

export function getProductFilterSubcategory(product: Product): string {
  return product.subcategoryId?.trim() ?? "";
}

// ==========================================
// GET SUBCATEGORY PRODUCT COUNTS
// ==========================================

export function getSubcategoryProductCounts(
  products: Product[],

  categoryId?: string,
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const product of products) {
    // Ignore inactive products

    if (!product.isActive) {
      continue;
    }

    // Parent category filtering

    if (categoryId && product.categoryId !== categoryId) {
      continue;
    }

    const subcategoryId = getProductFilterSubcategory(product);

    if (!subcategoryId) {
      continue;
    }

    counts.set(subcategoryId, (counts.get(subcategoryId) ?? 0) + 1);
  }

  return counts;
}

// ==========================================
// GET SUBCATEGORY OPTIONS PARAMS
// ==========================================

export interface GetSubcategoryOptionsParams {
  products: Product[];

  subcategories: SubcategoryFilterItem[];

  categories?: CategoryFilterItem[];

  selectedCategories?: string[];

  selectedSubcategories?: string[];

  categoryId?: string;

  showCategoryName?: boolean;

  hideEmpty?: boolean;

  sortBy?: "name" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC SUBCATEGORY OPTIONS
// ==========================================

export function getSubcategoryFilterOptions({
  products,

  subcategories,

  categories = [],

  selectedCategories = [],

  selectedSubcategories = [],

  categoryId,

  showCategoryName = false,

  hideEmpty = true,

  sortBy = "default",
}: GetSubcategoryOptionsParams): AttributeFilterOption[] {
  const availableSubcategories = getAvailableSubcategories(
    subcategories,
    categories,
    selectedCategories,
    categoryId,
    products,
  );

  const productCounts = getSubcategoryProductCounts(products, categoryId);

  const selectedIds = new Set(
    selectedSubcategories.map((value) => value.trim()).filter(Boolean),
  );

  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  );

  const options = new Map<string, AttributeFilterOption>();

  // ========================================
  // GENERATE AVAILABLE OPTIONS
  // ========================================

  for (const subcategory of availableSubcategories) {
    const count = productCounts.get(subcategory.id) ?? 0;

    if (hideEmpty && count === 0 && !selectedIds.has(subcategory.id)) {
      continue;
    }

    const parentCategory = categoryMap.get(subcategory.categoryId);

    const name =
      subcategory.name.trim() || formatSubcategoryLabel(subcategory.slug);

    const label =
      showCategoryName && parentCategory
        ? `${name} (${parentCategory.name})`
        : name;

    options.set(subcategory.id, {
      label,

      value: subcategory.id,

      count,
    });
  }

  // ========================================
  // PRESERVE VALID SELECTED OPTIONS
  // ========================================

  for (const id of selectedIds) {
    if (options.has(id)) {
      continue;
    }

    const subcategory = availableSubcategories.find((item) => item.id === id);

    if (!subcategory) {
      continue;
    }

    options.set(id, {
      label: subcategory.name,

      value: id,

      count: productCounts.get(id) ?? 0,
    });
  }

  // ========================================
  // SORT SUBCATEGORY OPTIONS
  // ========================================

  const result = Array.from(options.values());

  if (sortBy === "name") {
    return result.sort((a, b) => a.label.localeCompare(b.label));
  }

  if (sortBy === "count") {
    return result.sort(
      (a, b) =>
        (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label),
    );
  }

  return result;
}

// ==========================================
// REMOVE INVALID SUBCATEGORY SELECTIONS
// ==========================================

export function sanitizeSelectedSubcategories(
  selectedSubcategories: string[],

  availableSubcategories: SubcategoryFilterItem[],
): string[] {
  const validIds = new Set(
    availableSubcategories.map((subcategory) => subcategory.id),
  );

  return Array.from(
    new Set(
      selectedSubcategories
        .map((id) => id.trim())
        .filter((id) => validIds.has(id)),
    ),
  );
}

// ==========================================
// FILTER PRODUCTS BY SUBCATEGORY IDS
// ==========================================

export function filterProductsBySubcategories(
  products: Product[],

  selectedSubcategories: string[],

  subcategories: SubcategoryFilterItem[] = [],
): Product[] {
  const selected = new Set(
    selectedSubcategories.map((value) => value.trim()).filter(Boolean),
  );

  const inactiveIds = new Set(
    subcategories
      .filter((subcategory) => subcategory.isActive === false)
      .map((subcategory) => subcategory.id),
  );

  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    const subcategoryId = getProductFilterSubcategory(product);

    if (inactiveIds.has(subcategoryId)) {
      return false;
    }

    if (selected.size === 0) {
      return true;
    }

    return selected.has(subcategoryId);
  });
}

// ==========================================
// FILTER PRODUCTS BY SUBCATEGORY SLUG
// ==========================================

export function filterProductsBySubcategorySlug(
  products: Product[],

  subcategories: SubcategoryFilterItem[],

  slug: string,

  categoryId?: string,
): Product[] {
  const normalizedSlug = normalizeFilterSubcategory(slug);

  const matchedIds = subcategories
    .filter(
      (subcategory) =>
        subcategory.isActive !== false &&
        normalizeFilterSubcategory(subcategory.slug) === normalizedSlug &&
        (!categoryId || subcategory.categoryId === categoryId),
    )
    .map((subcategory) => subcategory.id);

  if (matchedIds.length === 0) {
    return [];
  }

  return filterProductsBySubcategories(products, matchedIds, subcategories);
}

// ==========================================
// MAIN SUBCATEGORY FILTER COMPONENT
// ==========================================

export default function SubcategoryFilter({
  products,

  subcategories,

  categories = [],

  selectedCategories = [],

  selectedSubcategories = [],

  categoryId,

  onChange,

  title = "Shop By Subcategory",

  defaultOpen = true,

  searchable = true,

  showCount = true,

  showClear = true,

  showMore = true,

  showCategoryName = false,

  hideEmpty = true,

  initialLimit = 8,

  disabled = false,

  variant = "checkbox",

  sortBy = "default",

  className = "",
}: SubcategoryFilterProps) {
  // ========================================
  // GET AVAILABLE SUBCATEGORIES
  // ========================================

  const availableSubcategories = useMemo(
    () =>
      getAvailableSubcategories(
        subcategories,

        categories,

        selectedCategories,

        categoryId,

        products,
      ),

    [subcategories, categories, selectedCategories, categoryId, products],
  );

  // ========================================
  // VALIDATE SELECTED SUBCATEGORIES
  // ========================================

  const selectedValues = useMemo(
    () =>
      sanitizeSelectedSubcategories(
        selectedSubcategories,

        availableSubcategories,
      ),

    [selectedSubcategories, availableSubcategories],
  );

  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getSubcategoryFilterOptions({
        products,

        subcategories,

        categories,

        selectedCategories,

        selectedSubcategories: selectedValues,

        categoryId,

        showCategoryName,

        hideEmpty,

        sortBy,
      }),

    [
      products,
      subcategories,
      categories,
      selectedCategories,
      selectedValues,
      categoryId,
      showCategoryName,
      hideEmpty,
      sortBy,
    ],
  );

  // ========================================
  // HANDLE SUBCATEGORY CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const validValues = sanitizeSelectedSubcategories(
      values,

      availableSubcategories,
    );

    onChange(validValues);
  };

  // ========================================
  // HIDE EMPTY SUBCATEGORY FILTER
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
      variant={variant}
      defaultOpen={defaultOpen}
      searchable={searchable}
      searchPlaceholder="Search subcategories..."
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
