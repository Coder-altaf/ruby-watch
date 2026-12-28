"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.04 - GENDER FILTER
// ==========================================

// ==========================================
// GENDER TYPE
// ==========================================

export type ProductGender = "men" | "women" | "kids" | "unisex";

// ==========================================
// GENDER FILTER PROPS
// ==========================================

export interface GenderFilterProps {
  products: Product[];

  selectedGenders?: string[];

  onChange: (genders: string[]) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  defaultOpen?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  hideEmpty?: boolean;

  disabled?: boolean;

  variant?: "checkbox" | "chip";

  className?: string;
}

// ==========================================
// GENDER CONFIGURATION
// ==========================================

const genderConfig: {
  label: string;
  value: ProductGender;
}[] = [
  {
    label: "Men",
    value: "men",
  },
  {
    label: "Women",
    value: "women",
  },
  {
    label: "Kids",
    value: "kids",
  },
  {
    label: "Unisex",
    value: "unisex",
  },
];

// ==========================================
// GENDER ALIASES
// ==========================================

const genderAliases: Record<string, ProductGender> = {
  men: "men",
  man: "men",
  male: "men",
  mens: "men",
  gents: "men",
  gentleman: "men",

  women: "women",
  woman: "women",
  female: "women",
  womens: "women",
  ladies: "women",
  lady: "women",

  kids: "kids",
  kid: "kids",
  child: "kids",
  children: "kids",
  boy: "kids",
  boys: "kids",
  girl: "kids",
  girls: "kids",

  unisex: "unisex",
  universal: "unisex",
  "all genders": "unisex",
  "both genders": "unisex",
};

// ==========================================
// NORMALIZE GENDER
// ==========================================

export function normalizeFilterGender(value: unknown): ProductGender | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

  return genderAliases[normalized] ?? null;
}

// ==========================================
// EXTRACT GENDER VALUES
// ==========================================

function extractGenderValues(value: unknown): ProductGender[] {
  if (Array.isArray(value)) {
    return value.flatMap(extractGenderValues);
  }

  if (typeof value !== "string") {
    return [];
  }

  const directGender = normalizeFilterGender(value);

  if (directGender) {
    return [directGender];
  }

  return value
    .split(/[,/|;&]+|\s+and\s+/i)
    .map(normalizeFilterGender)
    .filter((gender): gender is ProductGender => gender !== null);
}

// ==========================================
// GET PRODUCT GENDERS
// ==========================================

export function getProductFilterGenders(product: Product): ProductGender[] {
  const genders = new Set<ProductGender>();

  // ========================================
  // PRIMARY PRODUCT GENDER
  // ========================================

  for (const gender of extractGenderValues(product.gender)) {
    genders.add(gender);
  }

  // ========================================
  // DYNAMIC PRODUCT ATTRIBUTES
  // ========================================

  const attributes = product.attributes ?? {};

  const genderAttributeKeys = [
    "gender",
    "targetgender",
    "suitablefor",
    "targetaudience",
  ];

  for (const [key, value] of Object.entries(attributes)) {
    const normalizedKey = key
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, "");

    if (!genderAttributeKeys.includes(normalizedKey)) {
      continue;
    }

    for (const gender of extractGenderValues(value)) {
      genders.add(gender);
    }
  }

  return Array.from(genders);
}

// ==========================================
// GENDER PRODUCT COUNTS
// ==========================================

export function getGenderProductCounts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): Record<ProductGender, number> {
  const counts: Record<ProductGender, number> = {
    men: 0,
    women: 0,
    kids: 0,
    unisex: 0,
  };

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

    // Get unique product genders

    const genders = getProductFilterGenders(product);

    for (const gender of genders) {
      counts[gender] += 1;
    }
  }

  return counts;
}

// ==========================================
// GENDER FILTER OPTIONS PARAMS
// ==========================================

export interface GetGenderOptionsParams {
  products: Product[];

  selectedGenders?: string[];

  categoryId?: string;

  subcategoryId?: string;

  hideEmpty?: boolean;
}

// ==========================================
// GENERATE DYNAMIC GENDER OPTIONS
// ==========================================

export function getGenderFilterOptions({
  products,

  selectedGenders = [],

  categoryId,

  subcategoryId,

  hideEmpty = true,
}: GetGenderOptionsParams): AttributeFilterOption[] {
  const counts = getGenderProductCounts(products, categoryId, subcategoryId);

  const selected = new Set(
    selectedGenders
      .map(normalizeFilterGender)
      .filter((gender): gender is ProductGender => gender !== null),
  );

  return genderConfig
    .map((gender) => ({
      label: gender.label,

      value: gender.value,

      count: counts[gender.value],
    }))
    .filter(
      (option) => !hideEmpty || option.count > 0 || selected.has(option.value),
    );
}

// ==========================================
// FILTER PRODUCTS BY GENDER
// ==========================================

export function filterProductsByGender(
  products: Product[],

  selectedGenders: string[],

  includeUnisex = false,
): Product[] {
  if (selectedGenders.length === 0) {
    return products;
  }

  const selected = new Set(
    selectedGenders
      .map(normalizeFilterGender)
      .filter((gender): gender is ProductGender => gender !== null),
  );

  if (selected.size === 0) {
    return products;
  }

  return products.filter((product) => {
    const genders = getProductFilterGenders(product);

    // Direct gender matching

    const hasMatchingGender = genders.some((gender) => selected.has(gender));

    if (hasMatchingGender) {
      return true;
    }

    // Optional unisex support

    if (
      includeUnisex &&
      genders.includes("unisex") &&
      (selected.has("men") || selected.has("women"))
    ) {
      return true;
    }

    return false;
  });
}

// ==========================================
// MAIN GENDER FILTER
// ==========================================

export default function GenderFilter({
  products,

  selectedGenders = [],

  onChange,

  title = "Gender",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  showCount = true,

  showClear = true,

  hideEmpty = true,

  disabled = false,

  variant = "checkbox",

  className = "",
}: GenderFilterProps) {
  // ========================================
  // PREPARE DYNAMIC OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getGenderFilterOptions({
        products,

        selectedGenders,

        categoryId,

        subcategoryId,

        hideEmpty,
      }),

    [products, selectedGenders, categoryId, subcategoryId, hideEmpty],
  );

  // ========================================
  // NORMALIZE SELECTED GENDERS
  // ========================================

  const selectedValues = useMemo(
    () =>
      Array.from(
        new Set(
          selectedGenders
            .map(normalizeFilterGender)
            .filter((gender): gender is ProductGender => gender !== null),
        ),
      ),

    [selectedGenders],
  );

  // ========================================
  // HANDLE GENDER CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const normalizedValues = Array.from(
      new Set(
        values
          .map(normalizeFilterGender)
          .filter((gender): gender is ProductGender => gender !== null),
      ),
    );

    onChange(normalizedValues);
  };

  // ========================================
  // HIDE EMPTY FILTER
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
      searchable={false}
      showCount={showCount}
      showSelectedCount
      showClear={showClear}
      showMore={false}
      hideEmpty={hideEmpty}
      disabled={disabled}
      className={className}
    />
  );
}
