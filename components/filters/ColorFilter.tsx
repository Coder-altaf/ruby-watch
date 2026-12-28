"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.05 - COLOR FILTER
// ==========================================

// ==========================================
// COLOR CONFIGURATION TYPE
// ==========================================

export interface ColorFilterItem {
  name: string;
  value?: string;
  hex?: string;
  isActive?: boolean;
  sortOrder?: number;
}

// ==========================================
// COLOR FILTER PROPS
// ==========================================

export interface ColorFilterProps {
  products: Product[];

  colors?: ColorFilterItem[];

  selectedColors?: string[];

  onChange: (colors: string[]) => void;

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

  variant?: "color" | "checkbox" | "chip";

  sortBy?: "name" | "count" | "default";

  className?: string;
}

// ==========================================
// DEFAULT COLOR HEX MAPPING
// ==========================================

export const colorHexMap: Record<string, string> = {
  black: "#111111",
  white: "#FFFFFF",
  gold: "#D4AF37",
  silver: "#C0C0C0",
  brown: "#795548",
  blue: "#2563EB",
  green: "#388E3C",
  red: "#DC2626",
  pink: "#F4A6C1",
  grey: "#808080",
  beige: "#DFCCB5",
  purple: "#9333EA",
  yellow: "#FACC15",
  orange: "#F97316",
  navy: "#172554",
  maroon: "#800000",
  burgundy: "#800020",
  cream: "#FFFDD0",
  ivory: "#FFFFF0",
  tan: "#D2B48C",
  bronze: "#CD7F32",
  copper: "#B87333",
  "rose gold": "#B76E79",
  "sky blue": "#87CEEB",
  "light blue": "#ADD8E6",
  "dark blue": "#00008B",
  "dark brown": "#4E342E",
  "light brown": "#A1887F",
  "olive green": "#808000",
  "mint green": "#98FF98",
  "forest green": "#228B22",
  "dark green": "#006400",
  "light grey": "#D3D3D3",
  "dark grey": "#505050",
  charcoal: "#36454F",
  champagne: "#F7E7CE",
  turquoise: "#40E0D0",
  teal: "#008080",
  lavender: "#E6E6FA",
  peach: "#FFE5B4",
  coral: "#FF7F50",
  mustard: "#E1AD01",
  khaki: "#C3B091",
  transparent: "#F5F5F5",
  multicolor: "#A78BFA",
};

// ==========================================
// COLOR ALIASES
// ==========================================

const colorAliases: Record<string, string> = {
  gray: "grey",
  "light gray": "light grey",
  "dark gray": "dark grey",

  golden: "gold",
  silvery: "silver",

  "rose-gold": "rose gold",
  rosegold: "rose gold",

  "navy blue": "navy",

  "multi color": "multicolor",
  "multi colour": "multicolor",
  "multi colored": "multicolor",
  "multi coloured": "multicolor",
  multicolour: "multicolor",

  "off white": "ivory",
};

// ==========================================
// NORMALIZE COLOR
// ==========================================

export function normalizeFilterColor(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

  return colorAliases[normalized] ?? normalized;
}

// ==========================================
// VALIDATE HEX COLOR
// ==========================================

export function isValidColorHex(value: string): boolean {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);
}

// ==========================================
// GET COLOR HEX VALUE
// ==========================================

export function getFilterColorHex(color: string, customHex?: string): string {
  if (customHex && isValidColorHex(customHex)) {
    return customHex;
  }

  if (isValidColorHex(color)) {
    return color;
  }

  const normalized = normalizeFilterColor(color);

  return colorHexMap[normalized] ?? "#E5E7EB";
}

// ==========================================
// FORMAT COLOR LABEL
// ==========================================

export function formatColorLabel(color: string): string {
  const normalized = normalizeFilterColor(color);

  if (isValidColorHex(normalized)) {
    return normalized.toUpperCase();
  }

  return normalized
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ==========================================
// EXTRACT COLOR VALUES
// ==========================================

function extractColorValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(extractColorValues);
  }

  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/[,/|;&]+|\s+and\s+/i)
    .map(normalizeFilterColor)
    .filter(Boolean);
}

// ==========================================
// GET PRODUCT COLORS
// ==========================================

export function getProductFilterColors(product: Product): string[] {
  const colors = new Set<string>();

  // Primary product color

  for (const color of extractColorValues(product.color)) {
    colors.add(color);
  }

  // Dynamic product attributes

  const attributes = product.attributes ?? {};

  const colorAttributeKeys = new Set([
    "color",
    "colors",
    "colour",
    "colours",
    "productcolor",
    "productcolour",
    "dialcolor",
    "dialcolour",
    "strapcolor",
    "strapcolour",
    "framecolor",
    "framecolour",
    "lenscolor",
    "lenscolour",
    "casecolor",
    "casecolour",
    "bodycolor",
    "bodycolour",
    "bandcolor",
    "bandcolour",
  ]);

  for (const [key, value] of Object.entries(attributes)) {
    const normalizedKey = key
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, "");

    if (!colorAttributeKeys.has(normalizedKey)) {
      continue;
    }

    for (const color of extractColorValues(value)) {
      colors.add(color);
    }
  }

  return Array.from(colors);
}

// ==========================================
// GET COLOR PRODUCT COUNTS
// ==========================================

export function getColorProductCounts(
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

    // Extract unique colors

    const colors = getProductFilterColors(product);

    for (const color of colors) {
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
  }

  return counts;
}

// ==========================================
// GET COLOR OPTIONS PARAMS
// ==========================================

export interface GetColorOptionsParams {
  products: Product[];

  colors?: ColorFilterItem[];

  selectedColors?: string[];

  categoryId?: string;

  subcategoryId?: string;

  hideEmpty?: boolean;

  sortBy?: "name" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC COLOR OPTIONS
// ==========================================

export function getColorFilterOptions({
  products,

  colors = [],

  selectedColors = [],

  categoryId,

  subcategoryId,

  hideEmpty = true,

  sortBy = "default",
}: GetColorOptionsParams): AttributeFilterOption[] {
  const colorCounts = getColorProductCounts(
    products,
    categoryId,
    subcategoryId,
  );

  const selectedKeys = new Set(
    selectedColors.map(normalizeFilterColor).filter(Boolean),
  );

  const options = new Map<string, AttributeFilterOption>();

  // ========================================
  // INACTIVE CONFIGURED COLORS
  // ========================================

  const inactiveKeys = new Set(
    colors
      .filter((color) => color.isActive === false)
      .map((color) => normalizeFilterColor(color.value || color.name)),
  );

  // ========================================
  // CONFIGURED COLORS
  // ========================================

  const configuredColors = [...colors]
    .filter((color) => color.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  for (const color of configuredColors) {
    const key = normalizeFilterColor(color.value || color.name);

    if (!key) {
      continue;
    }

    const count = colorCounts.get(key) ?? 0;

    if (hideEmpty && count === 0 && !selectedKeys.has(key)) {
      continue;
    }

    options.set(key, {
      label: color.name.trim() || formatColorLabel(key),

      value: key,

      color: getFilterColorHex(key, color.hex),

      count,
    });
  }

  // ========================================
  // COLORS FROM PRODUCT DATA
  // ========================================

  for (const [color, count] of colorCounts) {
    if (inactiveKeys.has(color) || options.has(color)) {
      continue;
    }

    options.set(color, {
      label: formatColorLabel(color),

      value: color,

      color: getFilterColorHex(color),

      count,
    });
  }

  // ========================================
  // PRESERVE SELECTED COLORS
  // ========================================

  for (const color of selectedKeys) {
    if (options.has(color)) {
      continue;
    }

    options.set(color, {
      label: formatColorLabel(color),

      value: color,

      color: getFilterColorHex(color),

      count: colorCounts.get(color) ?? 0,
    });
  }

  // ========================================
  // SORT COLOR OPTIONS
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
// FILTER PRODUCTS BY COLORS
// ==========================================

export function filterProductsByColors(
  products: Product[],

  selectedColors: string[],
): Product[] {
  const selected = new Set(
    selectedColors.map(normalizeFilterColor).filter(Boolean),
  );

  if (selected.size === 0) {
    return products;
  }

  return products.filter((product) => {
    const productColors = getProductFilterColors(product);

    return productColors.some((color) => selected.has(color));
  });
}

// ==========================================
// MAIN COLOR FILTER COMPONENT
// ==========================================

export default function ColorFilter({
  products,

  colors,

  selectedColors = [],

  onChange,

  title = "Color",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  searchable = true,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 12,

  disabled = false,

  variant = "color",

  sortBy = "default",

  className = "",
}: ColorFilterProps) {
  // ========================================
  // PREPARE DYNAMIC COLOR OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getColorFilterOptions({
        products,

        colors,

        selectedColors,

        categoryId,

        subcategoryId,

        hideEmpty,

        sortBy,
      }),

    [
      products,
      colors,
      selectedColors,
      categoryId,
      subcategoryId,
      hideEmpty,
      sortBy,
    ],
  );

  // ========================================
  // NORMALIZE SELECTED COLORS
  // ========================================

  const selectedValues = useMemo(
    () =>
      Array.from(
        new Set(selectedColors.map(normalizeFilterColor).filter(Boolean)),
      ),

    [selectedColors],
  );

  // ========================================
  // HANDLE COLOR CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const uniqueColors = Array.from(
      new Set(values.map(normalizeFilterColor).filter(Boolean)),
    );

    onChange(uniqueColors);
  };

  // ========================================
  // HIDE EMPTY COLOR FILTER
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
      searchPlaceholder="Search colors..."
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
