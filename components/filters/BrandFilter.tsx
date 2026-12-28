"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// BRAND FILTER ITEM
// ==========================================

export interface BrandFilterItem {
  id?: string;

  name: string;

  slug?: string;

  image?: string;

  isActive?: boolean;

  sortOrder?: number;
}

// ==========================================
// BRAND FILTER PROPS
// ==========================================

export interface BrandFilterProps {
  products: Product[];

  brands?: BrandFilterItem[];

  selectedBrands?: string[];

  onChange: (brands: string[]) => void;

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

  sortBy?: "name" | "count" | "default";

  className?: string;
}

// ==========================================
// NORMALIZE BRAND NAME
// ==========================================

export function normalizeBrandName(value: string): string {
  return value.trim().toLowerCase();
}

// ==========================================
// BRAND PRODUCT COUNT
// ==========================================

interface BrandProductCount {
  name: string;

  count: number;
}

// ==========================================
// GET BRAND PRODUCT COUNTS
// ==========================================

export function getBrandProductCounts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): Map<string, BrandProductCount> {
  const brandCounts = new Map<string, BrandProductCount>();

  for (const product of products) {
    // Ignore inactive products

    if (!product.isActive) {
      continue;
    }

    // Filter by category

    if (categoryId && product.categoryId !== categoryId) {
      continue;
    }

    // Filter by subcategory

    if (subcategoryId && product.subcategoryId !== subcategoryId) {
      continue;
    }

    // Validate brand name

    if (typeof product.brand !== "string" || !product.brand.trim()) {
      continue;
    }

    const brandName = product.brand.trim();

    const brandKey = normalizeBrandName(brandName);

    const existingBrand = brandCounts.get(brandKey);

    if (existingBrand) {
      existingBrand.count += 1;
    } else {
      brandCounts.set(brandKey, {
        name: brandName,
        count: 1,
      });
    }
  }

  return brandCounts;
}

// ==========================================
// BRAND FILTER OPTIONS
// ==========================================

export interface GetBrandOptionsParams {
  products: Product[];

  brands?: BrandFilterItem[];

  selectedBrands?: string[];

  categoryId?: string;

  subcategoryId?: string;

  hideEmpty?: boolean;

  sortBy?: "name" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC BRAND OPTIONS
// ==========================================

export function getBrandFilterOptions({
  products,

  brands = [],

  selectedBrands = [],

  categoryId,

  subcategoryId,

  hideEmpty = true,

  sortBy = "name",
}: GetBrandOptionsParams): AttributeFilterOption[] {
  const brandCounts = getBrandProductCounts(
    products,
    categoryId,
    subcategoryId,
  );

  const options = new Map<string, AttributeFilterOption>();

  const selectedKeys = new Set(selectedBrands.map(normalizeBrandName));

  const inactiveKeys = new Set(
    brands
      .filter((brand) => brand.isActive === false)
      .map((brand) => normalizeBrandName(brand.name)),
  );

  // ========================================
  // ADD CONFIGURED BRANDS
  // ========================================

  const configuredBrands = [...brands]
    .filter((brand) => brand.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  for (const brand of configuredBrands) {
    if (typeof brand.name !== "string" || !brand.name.trim()) {
      continue;
    }

    const brandKey = normalizeBrandName(brand.name);

    const productCount = brandCounts.get(brandKey);

    const count = productCount?.count ?? 0;

    if (hideEmpty && count === 0 && !selectedKeys.has(brandKey)) {
      continue;
    }

    options.set(brandKey, {
      label: brand.name.trim(),

      value: productCount?.name ?? brand.name.trim(),

      count,
    });
  }

  // ========================================
  // ADD BRANDS FROM PRODUCT DATA
  // ========================================

  for (const [brandKey, brandData] of brandCounts) {
    if (inactiveKeys.has(brandKey)) {
      continue;
    }

    if (options.has(brandKey)) {
      continue;
    }

    options.set(brandKey, {
      label: brandData.name,

      value: brandData.name,

      count: brandData.count,
    });
  }

  // ========================================
  // PRESERVE SELECTED BRANDS
  // ========================================

  for (const brand of selectedBrands) {
    if (!brand.trim()) {
      continue;
    }

    const brandKey = normalizeBrandName(brand);

    if (!options.has(brandKey)) {
      options.set(brandKey, {
        label: brand.trim(),

        value: brand.trim(),

        count: brandCounts.get(brandKey)?.count ?? 0,
      });
    }
  }

  // ========================================
  // SORT BRAND OPTIONS
  // ========================================

  const result = Array.from(options.values());

  if (sortBy === "count") {
    return result.sort(
      (a, b) =>
        (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label),
    );
  }

  if (sortBy === "name") {
    return result.sort((a, b) => a.label.localeCompare(b.label));
  }

  return result;
}

// ==========================================
// FILTER PRODUCTS BY BRANDS
// ==========================================

export function filterProductsByBrands(
  products: Product[],

  selectedBrands: string[],
): Product[] {
  if (selectedBrands.length === 0) {
    return products;
  }

  const selectedKeys = new Set(selectedBrands.map(normalizeBrandName));

  return products.filter(
    (product) =>
      typeof product.brand === "string" &&
      selectedKeys.has(normalizeBrandName(product.brand)),
  );
}

// ==========================================
// MAIN BRAND FILTER
// ==========================================

export default function BrandFilter({
  products,

  brands,

  selectedBrands = [],

  onChange,

  title = "Brands",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  searchable = true,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 6,

  disabled = false,

  sortBy = "name",

  className = "",
}: BrandFilterProps) {
  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getBrandFilterOptions({
        products,

        brands,

        selectedBrands,

        categoryId,

        subcategoryId,

        hideEmpty,

        sortBy,
      }),

    [
      products,
      brands,
      selectedBrands,
      categoryId,
      subcategoryId,
      hideEmpty,
      sortBy,
    ],
  );

  // ========================================
  // NORMALIZE SELECTED VALUES
  // ========================================

  const selectedValues = useMemo(() => {
    const selectedKeys = new Set(selectedBrands.map(normalizeBrandName));

    return options
      .filter((option) => selectedKeys.has(normalizeBrandName(option.value)))
      .map((option) => option.value);
  }, [options, selectedBrands]);

  // ========================================
  // HANDLE BRAND CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const uniqueBrands = new Map<string, string>();

    for (const value of values) {
      const brandName = value.trim();

      if (!brandName) {
        continue;
      }

      uniqueBrands.set(
        normalizeBrandName(brandName),

        brandName,
      );
    }

    onChange(Array.from(uniqueBrands.values()));
  };

  // ========================================
  // HIDE EMPTY BRAND FILTER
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
      variant="checkbox"
      defaultOpen={defaultOpen}
      searchable={searchable}
      searchPlaceholder="Search brands..."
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
