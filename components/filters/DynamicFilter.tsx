"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import PriceFilter from "./PriceFilter";

import type { Product } from "@/types/product";

import type { AttributeFilterValue, NumericRange } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.13 - DYNAMIC FILTER
// ==========================================

// ==========================================
// DYNAMIC FILTER TYPES
// ==========================================

export type DynamicFilterType =
  | "checkbox"
  | "radio"
  | "chip"
  | "color"
  | "boolean"
  | "range";

export type DynamicFilterValues = Record<string, AttributeFilterValue>;

// ==========================================
// ATTRIBUTE OPTION CONFIGURATION
// ==========================================

export interface DynamicAttributeOption {
  label: string;

  value: string;

  color?: string;

  disabled?: boolean;
}

// ==========================================
// ATTRIBUTE CONFIGURATION
// ==========================================

export interface DynamicAttributeConfig {
  key: string;

  label?: string;

  type?: DynamicFilterType;

  options?: DynamicAttributeOption[];

  unit?: string;

  min?: number;

  max?: number;

  step?: number;

  isActive?: boolean;

  searchable?: boolean;

  defaultOpen?: boolean;

  sortOrder?: number;

  categoryIds?: string[];

  subcategoryIds?: string[];
}

// ==========================================
// GENERATED FILTER GROUP
// ==========================================

export interface DynamicFilterGroup {
  key: string;

  label: string;

  type: DynamicFilterType;

  options: AttributeFilterOption[];

  min?: number;

  max?: number;

  unit?: string;

  step?: number;

  searchable: boolean;

  defaultOpen: boolean;

  sortOrder: number;
}

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface DynamicFilterProps {
  products: Product[];

  configurations?: DynamicAttributeConfig[];

  values?: DynamicFilterValues;

  onChange: (values: DynamicFilterValues) => void;

  categoryId?: string;

  subcategoryId?: string;

  excludedAttributes?: string[];

  autoDiscover?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// DEFAULT EXCLUDED ATTRIBUTES
// ==========================================

// These attributes already have
// dedicated filter components.

export const DEFAULT_EXCLUDED_ATTRIBUTES = [
  "brand",
  "category",
  "subcategory",
  "gender",
  "color",
  "colour",
  "size",
  "material",
  "price",
  "originalPrice",
  "discount",
  "rating",
  "reviewCount",
  "stock",
  "inStock",
  "availability",
  "sku",
  "id",
  "name",
  "description",
  "image",
  "images",
  "warranty",
];

// ==========================================
// NORMALIZE ATTRIBUTE KEY
// ==========================================

export function normalizeDynamicAttributeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

// ==========================================
// FORMAT ATTRIBUTE LABEL
// ==========================================

export function formatDynamicAttributeLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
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
        "lcd",
        "ip",
        "gps",
        "nfc",
      ];

      if (uppercaseWords.includes(word.toLowerCase())) {
        return word.toUpperCase();
      }

      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

// ==========================================
// NORMALIZE ATTRIBUTE VALUE
// ==========================================

export function normalizeDynamicAttributeValue(value: unknown): string {
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  if (typeof value !== "string") {
    return "";
  }

  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

// ==========================================
// FORMAT ATTRIBUTE OPTION LABEL
// ==========================================

export function formatDynamicOptionLabel(value: string): string {
  if (value === "true") {
    return "Yes";
  }

  if (value === "false") {
    return "No";
  }

  return formatDynamicAttributeLabel(value);
}

// ==========================================
// EXTRACT ATTRIBUTE VALUES
// ==========================================

export function extractDynamicAttributeValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(new Set(value.flatMap(extractDynamicAttributeValues)));
  }

  const normalized = normalizeDynamicAttributeValue(value);

  return normalized ? [normalized] : [];
}

// ==========================================
// GET RAW PRODUCT ATTRIBUTE
// ==========================================

export function getProductDynamicAttribute(
  product: Product,

  attributeKey: string,
): unknown {
  const attributes = product.attributes ?? {};

  // Exact key matching first

  if (Object.prototype.hasOwnProperty.call(attributes, attributeKey)) {
    return attributes[attributeKey];
  }

  // Normalized key matching

  const normalizedKey = normalizeDynamicAttributeKey(attributeKey);

  const matchedEntry = Object.entries(attributes).find(
    ([key]) => normalizeDynamicAttributeKey(key) === normalizedKey,
  );

  return matchedEntry?.[1];
}

// ==========================================
// GET SCOPED PRODUCTS
// ==========================================

export function getDynamicFilterProducts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): Product[] {
  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    if (categoryId && product.categoryId !== categoryId) {
      return false;
    }

    if (subcategoryId && product.subcategoryId !== subcategoryId) {
      return false;
    }

    return true;
  });
}

// ==========================================
// DISCOVER PRODUCT ATTRIBUTES
// ==========================================

export function discoverDynamicAttributes(
  products: Product[],

  excludedAttributes: string[] = DEFAULT_EXCLUDED_ATTRIBUTES,
): string[] {
  const excluded = new Set(
    excludedAttributes.map(normalizeDynamicAttributeKey),
  );

  const discovered = new Map<string, string>();

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    const attributes = product.attributes ?? {};

    for (const [key, value] of Object.entries(attributes)) {
      const normalizedKey = normalizeDynamicAttributeKey(key);

      if (!normalizedKey || excluded.has(normalizedKey)) {
        continue;
      }

      const values = extractDynamicAttributeValues(value);

      if (values.length === 0) {
        continue;
      }

      if (!discovered.has(normalizedKey)) {
        discovered.set(normalizedKey, key);
      }
    }
  }

  return Array.from(discovered.values());
}

// ==========================================
// DETECT ATTRIBUTE FILTER TYPE
// ==========================================

export function detectDynamicFilterType(
  products: Product[],

  attributeKey: string,
): DynamicFilterType {
  const values = products
    .map((product) => getProductDynamicAttribute(product, attributeKey))
    .filter((value) => value !== undefined && value !== null);

  if (values.length === 0) {
    return "checkbox";
  }

  // Boolean attributes

  if (values.every((value) => typeof value === "boolean")) {
    return "boolean";
  }

  // Numeric attributes

  const isNumeric = values.every(
    (value) => typeof value === "number" && Number.isFinite(value),
  );

  if (isNumeric) {
    const uniqueValues = new Set(values);

    // Use range for attributes with
    // many distinct numeric values.

    if (uniqueValues.size > 8) {
      return "range";
    }
  }

  return "checkbox";
}

// ==========================================
// GET ATTRIBUTE PRODUCT COUNTS
// ==========================================

export function getDynamicAttributeCounts(
  products: Product[],

  attributeKey: string,
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    const rawValue = getProductDynamicAttribute(product, attributeKey);

    const values = new Set(extractDynamicAttributeValues(rawValue));

    for (const value of values) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }

  return counts;
}

// ==========================================
// GET SELECTED OPTION VALUES
// ==========================================

export function getDynamicSelectedValues(
  value: AttributeFilterValue | undefined,
): string[] {
  if (value === undefined) {
    return [];
  }

  return extractDynamicAttributeValues(value);
}

// ==========================================
// GET ATTRIBUTE OPTIONS
// ==========================================

export function getDynamicAttributeOptions(
  products: Product[],

  attributeKey: string,

  configuredOptions: DynamicAttributeOption[] = [],

  selectedValues: string[] = [],

  hideEmpty = true,
): AttributeFilterOption[] {
  const counts = getDynamicAttributeCounts(products, attributeKey);

  const selected = new Set(selectedValues);

  const options = new Map<string, AttributeFilterOption>();

  // Configured options

  for (const option of configuredOptions) {
    const value = normalizeDynamicAttributeValue(option.value);

    if (!value) {
      continue;
    }

    const count = counts.get(value) ?? 0;

    if (hideEmpty && count === 0 && !selected.has(value)) {
      continue;
    }

    options.set(value, {
      label: option.label,

      value,

      count,

      color: option.color,

      disabled: option.disabled,
    });
  }

  // Dynamic options from products

  for (const [value, count] of counts) {
    if (options.has(value)) {
      continue;
    }

    options.set(value, {
      label: formatDynamicOptionLabel(value),

      value,

      count,
    });
  }

  // Preserve selected options

  for (const value of selected) {
    if (options.has(value)) {
      continue;
    }

    options.set(value, {
      label: formatDynamicOptionLabel(value),

      value,

      count: counts.get(value) ?? 0,
    });
  }

  return Array.from(options.values()).sort((a, b) =>
    a.label.localeCompare(b.label, undefined, {
      numeric: true,
      sensitivity: "base",
    }),
  );
}

// ==========================================
// GET NUMERIC ATTRIBUTE VALUES
// ==========================================

function getNumericAttributeValues(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.flatMap(getNumericAttributeValues);
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return [value];
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return [parsed];
    }
  }

  return [];
}

// ==========================================
// GET NUMERIC ATTRIBUTE RANGE
// ==========================================

export function getDynamicAttributeRange(
  products: Product[],

  attributeKey: string,
): {
  min: number;
  max: number;
} | null {
  const values = products
    .filter((product) => product.isActive)
    .flatMap((product) =>
      getNumericAttributeValues(
        getProductDynamicAttribute(product, attributeKey),
      ),
    );

  if (values.length === 0) {
    return null;
  }

  return values.reduce(
    (range, value) => ({
      min: Math.min(range.min, value),

      max: Math.max(range.max, value),
    }),

    {
      min: values[0],
      max: values[0],
    },
  );
}

// ==========================================
// CHECK NUMERIC RANGE VALUE
// ==========================================

export function isDynamicNumericRange(value: unknown): value is NumericRange {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const range = value as NumericRange;

  const validMin =
    range.min === undefined ||
    (typeof range.min === "number" && Number.isFinite(range.min));

  const validMax =
    range.max === undefined ||
    (typeof range.max === "number" && Number.isFinite(range.max));

  return (
    validMin && validMax && (range.min !== undefined || range.max !== undefined)
  );
}

// ==========================================
// CHECK ATTRIBUTE CONFIGURATION SCOPE
// ==========================================

function matchesConfigurationScope(
  config: DynamicAttributeConfig,

  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): boolean {
  if (config.isActive === false) {
    return false;
  }

  if (config.categoryIds?.length) {
    const matchesCategory = categoryId
      ? config.categoryIds.includes(categoryId)
      : products.some((product) =>
          config.categoryIds!.includes(product.categoryId),
        );

    if (!matchesCategory) {
      return false;
    }
  }

  if (config.subcategoryIds?.length) {
    const matchesSubcategory = subcategoryId
      ? config.subcategoryIds.includes(subcategoryId)
      : products.some(
          (product) =>
            product.subcategoryId &&
            config.subcategoryIds!.includes(product.subcategoryId),
        );

    if (!matchesSubcategory) {
      return false;
    }
  }

  return true;
}

// ==========================================
// GET FILTER GROUPS PARAMS
// ==========================================

export interface GetDynamicFilterGroupsParams {
  products: Product[];

  configurations?: DynamicAttributeConfig[];

  values?: DynamicFilterValues;

  categoryId?: string;

  subcategoryId?: string;

  excludedAttributes?: string[];

  autoDiscover?: boolean;

  hideEmpty?: boolean;
}

// ==========================================
// GENERATE DYNAMIC FILTER GROUPS
// ==========================================

export function getDynamicFilterGroups({
  products,

  configurations = [],

  values = {},

  categoryId,

  subcategoryId,

  excludedAttributes = DEFAULT_EXCLUDED_ATTRIBUTES,

  autoDiscover = true,

  hideEmpty = true,
}: GetDynamicFilterGroupsParams): DynamicFilterGroup[] {
  const scopedProducts = getDynamicFilterProducts(
    products,
    categoryId,
    subcategoryId,
  );

  const configMap = new Map<string, DynamicAttributeConfig>();

  const excluded = new Set(
    excludedAttributes.map(normalizeDynamicAttributeKey),
  );

  const configuredKeys = new Set(
    configurations.map((config) => normalizeDynamicAttributeKey(config.key)),
  );

  // ========================================
  // LOAD CONFIGURED ATTRIBUTES
  // ========================================

  for (const config of configurations) {
    const normalizedKey = normalizeDynamicAttributeKey(config.key);

    if (!normalizedKey || excluded.has(normalizedKey)) {
      continue;
    }

    if (
      !matchesConfigurationScope(
        config,
        scopedProducts,
        categoryId,
        subcategoryId,
      )
    ) {
      continue;
    }

    configMap.set(normalizedKey, config);
  }

  // ========================================
  // AUTO DISCOVER ATTRIBUTES
  // ========================================

  if (autoDiscover) {
    const discovered = discoverDynamicAttributes(
      scopedProducts,
      excludedAttributes,
    );

    for (const key of discovered) {
      const normalizedKey = normalizeDynamicAttributeKey(key);

      // Do not rediscover attributes
      // explicitly controlled by config.

      if (configuredKeys.has(normalizedKey) || configMap.has(normalizedKey)) {
        continue;
      }

      configMap.set(normalizedKey, {
        key,

        label: formatDynamicAttributeLabel(key),

        type: detectDynamicFilterType(scopedProducts, key),

        isActive: true,
      });
    }
  }

  const groups: DynamicFilterGroup[] = [];

  // ========================================
  // GENERATE EACH FILTER GROUP
  // ========================================

  for (const config of configMap.values()) {
    const type =
      config.type ?? detectDynamicFilterType(scopedProducts, config.key);

    const selectedValues = getDynamicSelectedValues(values[config.key]);

    const group: DynamicFilterGroup = {
      key: config.key,

      label: config.label ?? formatDynamicAttributeLabel(config.key),

      type,

      options: [],

      unit: config.unit,

      step: config.step,

      searchable: config.searchable ?? true,

      defaultOpen: config.defaultOpen ?? true,

      sortOrder: config.sortOrder ?? 999,
    };

    // ======================================
    // NUMERIC RANGE FILTER
    // ======================================

    if (type === "range") {
      const range = getDynamicAttributeRange(scopedProducts, config.key);

      const min = config.min ?? range?.min;

      const max = config.max ?? range?.max;

      if (
        min === undefined ||
        max === undefined ||
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min > max
      ) {
        continue;
      }

      group.min = min;

      group.max = max;

      groups.push(group);

      continue;
    }

    // ======================================
    // BOOLEAN FILTER
    // ======================================

    const configuredOptions =
      config.options ??
      (type === "boolean"
        ? [
            {
              label: "Yes",
              value: "true",
            },
            {
              label: "No",
              value: "false",
            },
          ]
        : []);

    // ======================================
    // OPTION-BASED FILTERS
    // ======================================

    group.options = getDynamicAttributeOptions(
      scopedProducts,

      config.key,

      configuredOptions,

      selectedValues,

      hideEmpty,
    );

    if (hideEmpty && group.options.length === 0) {
      continue;
    }

    groups.push(group);
  }

  // ========================================
  // SORT FILTER GROUPS
  // ========================================

  return groups.sort(
    (a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label),
  );
}

// ==========================================
// CHECK EMPTY FILTER VALUE
// ==========================================

export function isEmptyDynamicFilterValue(
  value: AttributeFilterValue | undefined,
): boolean {
  if (value === undefined) {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (isDynamicNumericRange(value)) {
    return false;
  }

  if (typeof value === "object") {
    return true;
  }

  return false;
}

// ==========================================
// MATCH PRODUCT ATTRIBUTE
// ==========================================

export function matchesDynamicAttribute(
  product: Product,

  attributeKey: string,

  selectedValue: AttributeFilterValue,
): boolean {
  if (isEmptyDynamicFilterValue(selectedValue)) {
    return true;
  }

  const rawValue = getProductDynamicAttribute(product, attributeKey);

  // ========================================
  // NUMERIC RANGE MATCHING
  // ========================================

  if (isDynamicNumericRange(selectedValue)) {
    const min = selectedValue.min ?? Number.NEGATIVE_INFINITY;

    const max = selectedValue.max ?? Number.POSITIVE_INFINITY;

    if (min > max) {
      return false;
    }

    const numericValues = getNumericAttributeValues(rawValue);

    return numericValues.some((value) => value >= min && value <= max);
  }

  // ========================================
  // OPTION AND BOOLEAN MATCHING
  // ========================================

  const productValues = extractDynamicAttributeValues(rawValue);

  const selectedValues = extractDynamicAttributeValues(selectedValue);

  if (selectedValues.length === 0) {
    return true;
  }

  return selectedValues.some((value) => productValues.includes(value));
}

// ==========================================
// FILTER PRODUCTS BY DYNAMIC ATTRIBUTES
// ==========================================

export function filterProductsByDynamicAttributes(
  products: Product[],

  values: DynamicFilterValues,
): Product[] {
  const activeFilters = Object.entries(values).filter(
    ([, value]) => !isEmptyDynamicFilterValue(value),
  );

  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    // AND between attribute groups

    return activeFilters.every(([key, value]) =>
      matchesDynamicAttribute(product, key, value),
    );
  });
}

// ==========================================
// SANITIZE DYNAMIC FILTER VALUES
// ==========================================

export function sanitizeDynamicFilterValues(
  values: DynamicFilterValues,

  groups: DynamicFilterGroup[],
): DynamicFilterValues {
  const result: DynamicFilterValues = {};

  for (const group of groups) {
    const value = values[group.key];

    if (isEmptyDynamicFilterValue(value)) {
      continue;
    }

    // Numeric range validation

    if (group.type === "range") {
      if (!isDynamicNumericRange(value)) {
        continue;
      }

      const min = Math.max(
        group.min ?? Number.NEGATIVE_INFINITY,

        value.min ?? group.min ?? Number.NEGATIVE_INFINITY,
      );

      const max = Math.min(
        group.max ?? Number.POSITIVE_INFINITY,

        value.max ?? group.max ?? Number.POSITIVE_INFINITY,
      );

      if (Number.isFinite(min) && Number.isFinite(max) && min <= max) {
        result[group.key] = {
          min,
          max,
        };
      }

      continue;
    }

    // Validate option values

    const validOptions = new Set(group.options.map((option) => option.value));

    const selected = getDynamicSelectedValues(value).filter((item) =>
      validOptions.has(item),
    );

    if (selected.length === 0) {
      continue;
    }

    if (group.type === "boolean") {
      result[group.key] = selected[0] === "true";

      continue;
    }

    result[group.key] =
      group.type === "radio" ? selected.slice(0, 1) : selected;
  }

  return result;
}

// ==========================================
// MAIN DYNAMIC FILTER COMPONENT
// ==========================================

export default function DynamicFilter({
  products,

  configurations,

  values = {},

  onChange,

  categoryId,

  subcategoryId,

  excludedAttributes = DEFAULT_EXCLUDED_ATTRIBUTES,

  autoDiscover = true,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 6,

  disabled = false,

  className = "",
}: DynamicFilterProps) {
  // ========================================
  // GENERATE FILTER GROUPS
  // ========================================

  const groups = useMemo(
    () =>
      getDynamicFilterGroups({
        products,

        configurations,

        values,

        categoryId,

        subcategoryId,

        excludedAttributes,

        autoDiscover,

        hideEmpty,
      }),

    [
      products,
      configurations,
      values,
      categoryId,
      subcategoryId,
      excludedAttributes,
      autoDiscover,
      hideEmpty,
    ],
  );

  // ========================================
  // UPDATE ATTRIBUTE VALUE
  // ========================================

  const updateAttribute = (
    key: string,

    value?: AttributeFilterValue,
  ) => {
    if (disabled) {
      return;
    }

    const nextValues = {
      ...values,
    };

    if (value === undefined || isEmptyDynamicFilterValue(value)) {
      delete nextValues[key];
    } else {
      nextValues[key] = value;
    }

    onChange(nextValues);
  };

  // ========================================
  // HANDLE OPTION CHANGE
  // ========================================

  const handleOptionChange = (
    group: DynamicFilterGroup,

    selected: string[],
  ) => {
    if (selected.length === 0) {
      updateAttribute(group.key);

      return;
    }

    if (group.type === "boolean") {
      const value = selected[selected.length - 1];

      updateAttribute(group.key, value === "true");

      return;
    }

    if (group.type === "radio") {
      updateAttribute(group.key, [selected[selected.length - 1]]);

      return;
    }

    updateAttribute(
      group.key,

      Array.from(new Set(selected)),
    );
  };

  // ========================================
  // HIDE EMPTY DYNAMIC FILTER
  // ========================================

  if (groups.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        w-full
        ${className}
      `}
    >
      {groups.map((group) => {
        // ==================================
        // NUMERIC RANGE FILTER
        // ==================================

        if (
          group.type === "range" &&
          group.min !== undefined &&
          group.max !== undefined
        ) {
          const min = group.min;

          const max = group.max;

          const selected = values[group.key];

          const selectedRange = isDynamicNumericRange(selected)
            ? selected
            : undefined;

          const rangeValue = {
            min: Math.min(max, Math.max(min, selectedRange?.min ?? min)),

            max: Math.max(min, Math.min(max, selectedRange?.max ?? max)),
          };

          // Reuse PriceFilter for
          // numeric range selection.

          return (
            <PriceFilter
              key={group.key}
              title={
                group.unit ? `${group.label} (${group.unit})` : group.label
              }
              minPrice={min}
              maxPrice={max}
              value={{
                min: Math.min(rangeValue.min, rangeValue.max),

                max: Math.max(rangeValue.min, rangeValue.max),
              }}
              onChange={(range) => {
                if (range.min === min && range.max === max) {
                  updateAttribute(group.key);

                  return;
                }

                updateAttribute(group.key, range);
              }}
              onReset={() => updateAttribute(group.key)}
              step={group.step ?? 1}
              defaultOpen={group.defaultOpen}
              showPresets={false}
              showPriceLabels={false}
              showInputs={true}
              showSlider={true}
              showReset={showClear}
              disabled={disabled}
            />
          );
        }

        // ==================================
        // OPTION-BASED FILTER
        // ==================================

        const variant =
          group.type === "boolean"
            ? "radio"
            : group.type === "range"
              ? "checkbox"
              : group.type;

        return (
          <AttributeFilter
            key={group.key}
            title={group.label}
            options={group.options}
            selectedValues={getDynamicSelectedValues(values[group.key])}
            onChange={(selected) => handleOptionChange(group, selected)}
            variant={variant}
            defaultOpen={group.defaultOpen}
            searchable={group.searchable && group.type !== "boolean"}
            searchPlaceholder={`Search ${group.label.toLowerCase()}...`}
            showCount={showCount}
            showSelectedCount
            showClear={showClear}
            showMore={showMore}
            initialLimit={initialLimit}
            hideEmpty={hideEmpty}
            disabled={disabled}
          />
        );
      })}
    </div>
  );
}
