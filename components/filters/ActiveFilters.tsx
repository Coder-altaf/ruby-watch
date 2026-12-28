"use client";

import { useMemo } from "react";

import { X, ListFilter, RotateCcw } from "lucide-react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import type { AttributeFilterValue, ProductFilters } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.14 - ACTIVE FILTERS
// ==========================================

// ==========================================
// ACTIVE FILTER TYPES
// ==========================================

export type ActiveFilterKey = keyof ProductFilters | string;

export interface ActiveFilterItem {
  id: string;

  key: ActiveFilterKey;

  label: string;

  group: string;

  value?: string | number | boolean;

  attributeKey?: string;

  removable?: boolean;
}

// ==========================================
// ACTIVE FILTER COMPONENT PROPS
// ==========================================

export interface ActiveFiltersProps {
  items: ActiveFilterItem[];

  onRemove: (item: ActiveFilterItem) => void;

  onClearAll?: () => void;

  title?: string;

  showTitle?: boolean;

  showCount?: boolean;

  showClearAll?: boolean;

  showGroupName?: boolean;

  showEmptyState?: boolean;

  animated?: boolean;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// FILTER LABEL CONFIGURATION
// ==========================================

const FILTER_LABELS: Record<string, string> = {
  category: "Category",
  categories: "Category",

  subcategory: "Subcategory",
  subcategories: "Subcategory",

  brand: "Brand",
  brands: "Brand",

  gender: "Gender",
  genders: "Gender",

  color: "Color",
  colors: "Color",

  size: "Size",
  sizes: "Size",

  material: "Material",
  materials: "Material",

  price: "Price",
  minPrice: "Price",
  maxPrice: "Price",

  rating: "Rating",
  minRating: "Rating",

  discount: "Discount",
  minDiscount: "Discount",

  availability: "Availability",
  inStock: "Availability",

  search: "Search",
  query: "Search",

  collection: "Collection",
  collections: "Collection",

  isFeatured: "Featured",
  isTrending: "Trending",
  isNewArrival: "New Arrivals",
  isBestSeller: "Best Sellers",

  returnAvailable: "Return Available",
};

// ==========================================
// NON-VISIBLE FILTER KEYS
// ==========================================

const EXCLUDED_FILTER_KEYS = new Set([
  "sort",
  "page",
  "currentPage",
  "pageSize",
  "limit",
  "offset",
  "attributes",
  "minPrice",
  "maxPrice",
]);

// ==========================================
// FORMAT FILTER LABEL
// ==========================================

export function formatActiveFilterLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const uppercaseWords = [
        "uv",
        "led",
        "usb",
        "rfid",
        "rgb",
        "pu",
        "abs",
        "xl",
        "xxl",
      ];

      if (uppercaseWords.includes(word.toLowerCase())) {
        return word.toUpperCase();
      }

      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

// ==========================================
// GET FILTER GROUP LABEL
// ==========================================

export function getActiveFilterGroupLabel(key: string): string {
  return FILTER_LABELS[key] ?? formatActiveFilterLabel(key);
}

// ==========================================
// FORMAT FILTER PRICE
// ==========================================

export function formatActiveFilterPrice(
  value: number,

  currency = "INR",

  locale = "en-IN",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",

    currency,

    maximumFractionDigits: 2,
  }).format(value);
}

// ==========================================
// CHECK FINITE NUMBER
// ==========================================

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// ==========================================
// CHECK RANGE VALUE
// ==========================================

function isFilterRange(value: unknown): value is {
  min?: number;
  max?: number;
} {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const range = value as {
    min?: unknown;
    max?: unknown;
  };

  return (
    (range.min === undefined || isFiniteNumber(range.min)) &&
    (range.max === undefined || isFiniteNumber(range.max)) &&
    (isFiniteNumber(range.min) || isFiniteNumber(range.max))
  );
}

// ==========================================
// FORMAT RANGE LABEL
// ==========================================

function formatRangeLabel(
  min?: number,

  max?: number,

  formatter: (value: number) => string = String,
): string {
  if (min !== undefined && max !== undefined) {
    return `${formatter(min)} – ` + formatter(max);
  }

  if (min !== undefined) {
    return `${formatter(min)} & Above`;
  }

  if (max !== undefined) {
    return `Up to ${formatter(max)}`;
  }

  return "";
}

// ==========================================
// LABEL RESOLVER TYPE
// ==========================================

// Useful for category IDs,
// subcategory IDs and brand IDs.

export type ActiveFilterLabelResolver = (
  key: string,

  value: string | number | boolean,
) => string | undefined;

// ==========================================
// BUILD ACTIVE FILTER OPTIONS
// ==========================================

export interface BuildActiveFiltersOptions {
  currency?: string;

  locale?: string;

  excludedKeys?: string[];

  lockedKeys?: string[];

  resolveLabel?: ActiveFilterLabelResolver;
}

// ==========================================
// FORMAT SINGLE FILTER VALUE
// ==========================================

function formatFilterValue(
  key: string,

  value: string | number | boolean,

  resolveLabel?: ActiveFilterLabelResolver,
): string {
  const customLabel = resolveLabel?.(key, value);

  if (customLabel) {
    return customLabel;
  }

  // Rating filters

  if (key === "rating" || key === "minRating") {
    return `${value}★ & Above`;
  }

  // Discount filters

  if (key === "discount" || key === "minDiscount") {
    return `${value}% & Above`;
  }

  // Stock availability

  if (key === "inStock") {
    return value === true ? "In Stock" : "Out of Stock";
  }

  // Boolean values

  if (typeof value === "boolean") {
    return `${getActiveFilterGroupLabel(key)}: ` + (value ? "Yes" : "No");
  }

  // Preserve customer search text

  if (key === "search" || key === "query") {
    return `Search: "${value}"`;
  }

  return formatActiveFilterLabel(String(value));
}

// ==========================================
// GENERATE ACTIVE FILTER ITEMS
// ==========================================

export function buildActiveFilterItems(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): ActiveFilterItem[] {
  const {
    currency = "INR",

    locale = "en-IN",

    excludedKeys = [],

    lockedKeys = [],

    resolveLabel,
  } = options;

  const items: ActiveFilterItem[] = [];

  const excluded = new Set([...EXCLUDED_FILTER_KEYS, ...excludedKeys]);

  const locked = new Set(lockedKeys);

  const filterRecord = filters as unknown as Record<string, unknown>;

  // ========================================
  // PRICE RANGE FILTER
  // ========================================

  const minPrice = isFiniteNumber(filterRecord.minPrice)
    ? filterRecord.minPrice
    : undefined;

  const maxPrice = isFiniteNumber(filterRecord.maxPrice)
    ? filterRecord.maxPrice
    : undefined;

  if (
    !excludedKeys.includes("price") &&
    (minPrice !== undefined || maxPrice !== undefined)
  ) {
    const label = formatRangeLabel(
      minPrice,

      maxPrice,

      (value) => formatActiveFilterPrice(value, currency, locale),
    );

    items.push({
      id: "price:range",

      key: "price",

      group: "Price",

      label,

      removable:
        !locked.has("price") &&
        !locked.has("minPrice") &&
        !locked.has("maxPrice"),
    });
  }

  // ========================================
  // STANDARD PRODUCT FILTERS
  // ========================================

  for (const [key, value] of Object.entries(filterRecord)) {
    if (excluded.has(key)) {
      continue;
    }

    if (value === undefined || value === null || value === "") {
      continue;
    }

    const group = getActiveFilterGroupLabel(key);

    // Ignore default minimum values

    if (
      (key === "rating" ||
        key === "minRating" ||
        key === "discount" ||
        key === "minDiscount") &&
      value === 0
    ) {
      continue;
    }

    // Ignore default availability

    if (key === "availability" && value === "all") {
      continue;
    }

    // ======================================
    // MULTIPLE SELECTION FILTERS
    // ======================================

    if (Array.isArray(value)) {
      const uniqueValues = Array.from(new Set(value));

      for (const selected of uniqueValues) {
        if (
          typeof selected !== "string" &&
          typeof selected !== "number" &&
          typeof selected !== "boolean"
        ) {
          continue;
        }

        if (selected === "") {
          continue;
        }

        items.push({
          id: JSON.stringify([key, selected]),

          key,

          group,

          label: formatFilterValue(key, selected, resolveLabel),

          value: selected,

          removable: !locked.has(key),
        });
      }

      continue;
    }

    // ======================================
    // NUMERIC RANGE FILTERS
    // ======================================

    if (isFilterRange(value)) {
      items.push({
        id: `${key}:range`,

        key,

        group,

        label: formatRangeLabel(
          value.min,
          value.max,

          key === "price"
            ? (amount) => formatActiveFilterPrice(amount, currency, locale)
            : String,
        ),

        removable: !locked.has(key),
      });

      continue;
    }

    // ======================================
    // SINGLE VALUE FILTERS
    // ======================================

    if (
      typeof value === "string" ||
      typeof value === "boolean" ||
      isFiniteNumber(value)
    ) {
      items.push({
        id: JSON.stringify([key, value]),

        key,

        group,

        label: formatFilterValue(key, value, resolveLabel),

        value,

        removable: !locked.has(key),
      });
    }
  }

  // ========================================
  // DYNAMIC ATTRIBUTE FILTERS
  // ========================================

  if (!excludedKeys.includes("attributes")) {
    const attributes = filters.attributes ?? {};

    for (const [attributeKey, value] of Object.entries(attributes)) {
      const group = formatActiveFilterLabel(attributeKey);

      const removable = !locked.has("attributes") && !locked.has(attributeKey);

      // Multiple attribute values

      if (Array.isArray(value)) {
        for (const selected of new Set(value)) {
          if (!selected.trim()) {
            continue;
          }

          items.push({
            id: JSON.stringify(["attributes", attributeKey, selected]),

            key: "attributes",

            attributeKey,

            group,

            label:
              resolveLabel?.(attributeKey, selected) ??
              formatActiveFilterLabel(selected),

            value: selected,

            removable,
          });
        }

        continue;
      }

      // Numeric attribute range

      if (isFilterRange(value)) {
        items.push({
          id: JSON.stringify(["attributes", attributeKey, "range"]),

          key: "attributes",

          attributeKey,

          group,

          label: `${group}: ` + formatRangeLabel(value.min, value.max),

          removable,
        });

        continue;
      }

      // Boolean or numeric attribute

      if (typeof value === "boolean" || isFiniteNumber(value)) {
        items.push({
          id: JSON.stringify(["attributes", attributeKey, value]),

          key: "attributes",

          attributeKey,

          group,

          label:
            resolveLabel?.(attributeKey, value) ??
            `${group}: ` +
              (typeof value === "boolean"
                ? value
                  ? "Yes"
                  : "No"
                : String(value)),

          value,

          removable,
        });
      }
    }
  }

  // Remove duplicate items

  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}

// ==========================================
// REMOVE INDIVIDUAL ACTIVE FILTER
// ==========================================

export function removeActiveFilter(
  filters: ProductFilters,

  item: ActiveFilterItem,
): ProductFilters {
  if (item.removable === false) {
    return filters;
  }

  const nextFilters: Record<string, unknown> = {
    ...filters,
  };

  // ========================================
  // REMOVE PRICE RANGE
  // ========================================

  if (item.key === "price") {
    delete nextFilters.price;

    delete nextFilters.minPrice;

    delete nextFilters.maxPrice;

    return nextFilters as unknown as ProductFilters;
  }

  // ========================================
  // REMOVE DYNAMIC ATTRIBUTE
  // ========================================

  if (item.key === "attributes" && item.attributeKey) {
    const attributes: Record<string, AttributeFilterValue> = {
      ...filters.attributes,
    };

    const currentValue = attributes[item.attributeKey];

    // Remove only selected option

    if (Array.isArray(currentValue) && item.value !== undefined) {
      const remaining = currentValue.filter((value) => value !== item.value);

      if (remaining.length > 0) {
        attributes[item.attributeKey] = remaining;
      } else {
        delete attributes[item.attributeKey];
      }
    } else {
      delete attributes[item.attributeKey];
    }

    if (Object.keys(attributes).length > 0) {
      nextFilters.attributes = attributes;
    } else {
      delete nextFilters.attributes;
    }

    return nextFilters as unknown as ProductFilters;
  }

  // ========================================
  // REMOVE STANDARD FILTER
  // ========================================

  const currentValue = nextFilters[item.key];

  if (Array.isArray(currentValue) && item.value !== undefined) {
    const remaining = currentValue.filter((value) => value !== item.value);

    if (remaining.length > 0) {
      nextFilters[item.key] = remaining;
    } else {
      delete nextFilters[item.key];
    }
  } else {
    delete nextFilters[item.key];
  }

  return nextFilters as unknown as ProductFilters;
}

// ==========================================
// CLEAR ALL REMOVABLE FILTERS
// ==========================================

export function clearActiveFilters(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): ProductFilters {
  const items = buildActiveFilterItems(filters, options);

  return items.reduce(
    (currentFilters, item) => removeActiveFilter(currentFilters, item),

    filters,
  );
}

// ==========================================
// GET ACTIVE FILTER COUNT
// ==========================================

export function getActiveFilterCount(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): number {
  return buildActiveFilterItems(filters, options).length;
}

// ==========================================
// MAIN ACTIVE FILTERS COMPONENT
// ==========================================

export default function ActiveFilters({
  items,

  onRemove,

  onClearAll,

  title = "Active Filters",

  showTitle = true,

  showCount = true,

  showClearAll = true,

  showGroupName = false,

  showEmptyState = false,

  animated = true,

  disabled = false,

  className = "",
}: ActiveFiltersProps) {
  const reduceMotion = useReducedMotion();

  const activeItems = useMemo(
    () => Array.from(new Map(items.map((item) => [item.id, item])).values()),

    [items],
  );

  const removableCount = activeItems.filter(
    (item) => item.removable !== false,
  ).length;

  const shouldAnimate = animated && !reduceMotion;

  // ========================================
  // EMPTY STATE
  // ========================================

  if (activeItems.length === 0) {
    if (!showEmptyState) {
      return null;
    }

    return (
      <div
        className={`
          flex items-center gap-2
          rounded-xl border
          border-[#DED9D3]
          bg-[#F5F1EC]
          px-4 py-3
          ${className}
        `}
      >
        <ListFilter size={17} className="text-[#A67C32]" />

        <span
          className="
            text-sm
            text-[#77716B]
          "
        >
          No active filters
        </span>
      </div>
    );
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label="Active product filters"
      className={`
        w-full rounded-xl
        border border-[#DED9D3]
        bg-white p-3 sm:p-4
        ${className}
      `}
    >
      {/* FILTER HEADER */}

      {(showTitle || showClearAll) && (
        <div
          className="
            mb-3 flex flex-wrap
            items-center
            justify-between gap-3
          "
        >
          {showTitle && (
            <div
              className="
                flex items-center
                gap-2
              "
            >
              <ListFilter size={18} className="text-[#A67C32]" />

              <h3
                className="
                  text-sm font-semibold
                  text-[#0D0D0D]
                "
              >
                {title}

                {showCount && (
                  <span
                    className="
                      ml-1
                      text-[#800020]
                    "
                  >
                    ({activeItems.length})
                  </span>
                )}
              </h3>
            </div>
          )}

          {/* CLEAR ALL BUTTON */}

          {showClearAll && onClearAll && removableCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              disabled={disabled}
              className="
                  ml-auto inline-flex
                  items-center gap-1.5
                  text-xs font-semibold
                  text-[#800020]
                  transition-colors
                  hover:text-[#A00028]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
            >
              <RotateCcw size={13} />
              Clear All
            </button>
          )}
        </div>
      )}

      {/* ACTIVE FILTER CHIPS */}

      <div
        className="
          flex flex-wrap
          items-center gap-2
        "
      >
        <AnimatePresence initial={false}>
          {activeItems.map((item) => (
            <motion.div
              key={item.id}
              layout={shouldAnimate}
              initial={
                shouldAnimate
                  ? {
                      opacity: 0,
                      scale: 0.9,
                    }
                  : false
              }
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={
                shouldAnimate
                  ? {
                      opacity: 0,
                      scale: 0.85,
                    }
                  : {
                      opacity: 0,
                    }
              }
              transition={{
                duration: shouldAnimate ? 0.2 : 0,
              }}
              className="
                group inline-flex
                max-w-full
                items-center gap-1.5
                rounded-full border
                border-[#800020]/15
                bg-[#F5F1EC]
                py-1.5 pl-3 pr-2
                transition-colors
                hover:border-[#800020]/40
              "
            >
              {/* FILTER GROUP */}

              {showGroupName && (
                <span
                  className="
                    text-[11px]
                    text-[#77716B]
                  "
                >
                  {item.group}:
                </span>
              )}

              {/* FILTER LABEL */}

              <span
                className="
                  min-w-0 break-words
                  text-xs font-medium
                  text-[#800020]
                "
              >
                {item.label}
              </span>

              {/* REMOVE FILTER */}

              {item.removable !== false && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemove(item)}
                  aria-label={`Remove ${item.group}: ${item.label}`}
                  title={`Remove ${item.label}`}
                  className="
                    flex h-6 w-6
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    text-[#800020]
                    transition-all
                    hover:bg-[#800020]
                    hover:text-white
                    focus-visible:outline
                    focus-visible:outline-2
                    focus-visible:outline-[#800020]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <X size={13} />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
