"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  Home,
  ChevronRight,
  ChevronLeft,
  X,
  RefreshCw,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import SearchSuggestions from "./SearchSuggestions";
import EmptySearch from "./EmptySearch";
import ProductGrid from "@/components/products/ProductGrid";

import {
  getProducts,
  subscribeProducts,
} from "@/services/product.service";

import { useAppDispatch } from "@/store/hooks";
import { addRecentSearch } from "@/store/slices/searchSlice";

import type { Product } from "@/types/product";

import type {
  ProductFilters,
  ProductSort,
  AttributeFilterValue,
} from "@/types/filter";

// ==========================================
// RUBY WATCH
// DYNAMIC SEARCH RESULTS PAGE
// ==========================================

type SearchSort = ProductSort | "relevance";

interface SearchPageState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

interface SearchPreferences {
  query: string;
  filters: ProductFilters;
  sort: SearchSort;
  page: number;
}

const PAGE_SIZE = 12;

// ==========================================
// SORT OPTIONS
// ==========================================

const SORT_OPTIONS: {
  label: string;
  value: SearchSort;
}[] = [
  { label: "Relevance", value: "relevance" },
  { label: "Featured", value: "featured" },
  { label: "Newest Arrivals", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Highest Rated", value: "rating" },
  { label: "Best Selling", value: "best-selling" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
];

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ==========================================
// PRODUCT SEARCH TEXT
// ==========================================

function getProductSearchText(product: Product): string {
  return normalizeText(
    [
      product.name,
      product.slug,
      product.sku,
      product.brand,
      product.category,
      product.subcategory,
      product.description,
      product.shortDescription,
      product.gender,
      product.color,
      product.size,
      product.material,

      ...(product.tags ?? []),

      ...Object.entries(product.attributes ?? {}).flatMap(
        ([key, value]) => [key, String(value)],
      ),

      ...(product.variants ?? []).flatMap((variant) => [
        variant.name,
        variant.sku,

        ...Object.entries(variant.attributes ?? {}).flatMap(
          ([key, value]) => [key, String(value)],
        ),
      ]),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

// ==========================================
// PRODUCT STOCK
// ==========================================

function getProductStock(product: Product): number {
  if (product.variants?.length) {
    return product.variants.reduce(
      (total, variant) =>
        total + Math.max(0, variant.stock),
      0,
    );
  }

  return product.inStock
    ? Math.max(0, product.stock)
    : 0;
}

// ==========================================
// PRODUCT PRICES
// ==========================================

function getProductPrices(product: Product): number[] {
  const prices = product.variants?.length
    ? product.variants.map((variant) => variant.price)
    : [product.price];

  return prices.filter(
    (price) => Number.isFinite(price) && price >= 0,
  );
}

function getProductPrice(product: Product): number {
  const prices = getProductPrices(product);

  return prices.length
    ? Math.min(...prices)
    : product.price;
}

// ==========================================
// PRODUCT DISCOUNT
// ==========================================

function calculateDiscount(
  price: number,
  originalPrice?: number,
): number {
  if (
    !originalPrice ||
    originalPrice <= price ||
    price < 0
  ) {
    return 0;
  }

  return Math.floor(
    ((originalPrice - price) / originalPrice) * 100,
  );
}

function getProductDiscount(product: Product): number {
  if (product.variants?.length) {
    return Math.max(
      0,
      ...product.variants.map((variant) =>
        calculateDiscount(
          variant.price,
          variant.originalPrice,
        ),
      ),
    );
  }

  return calculateDiscount(
    product.price,
    product.originalPrice,
  );
}

// ==========================================
// SEARCH RELEVANCE
// ==========================================

export function getSearchRelevance(
  product: Product,
  query: string,
): number {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) return 0;

  const words = normalizedQuery.split(" ");

  const searchText = getProductSearchText(product);

  const name = normalizeText(product.name);
  const brand = normalizeText(product.brand);
  const category = normalizeText(product.category);

  if (!words.every((word) => searchText.includes(word))) {
    return 0;
  }

  let score = 10;

  if (name === normalizedQuery) {
    score += 100;
  }

  if (name.startsWith(normalizedQuery)) {
    score += 60;
  }

  if (name.includes(normalizedQuery)) {
    score += 40;
  }

  if (brand.includes(normalizedQuery)) {
    score += 25;
  }

  if (category.includes(normalizedQuery)) {
    score += 25;
  }

  for (const word of words) {
    if (name.includes(word)) {
      score += 15;
    }

    if (brand.includes(word)) {
      score += 8;
    }

    if (category.includes(word)) {
      score += 8;
    }
  }

  if (getProductStock(product) > 0) {
    score += 5;
  }

  if (product.isBestSeller) {
    score += 3;
  }

  return score;
}

// ==========================================
// SEARCH CATALOG PRODUCTS
// ==========================================

export function searchCatalogProducts(
  products: Product[],
  query: string,
): Product[] {
  if (!normalizeText(query)) {
    return [];
  }

  const uniqueProducts = new Map<string, Product>();

  for (const product of products) {
    if (
      product.isActive &&
      !uniqueProducts.has(product.id)
    ) {
      uniqueProducts.set(product.id, product);
    }
  }

  return Array.from(uniqueProducts.values())
    .map((product) => ({
      product,
      score: getSearchRelevance(product, query),
    }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.product.rating - a.product.rating ||
        a.product.id.localeCompare(b.product.id),
    )
    .map((item) => item.product);
}

// ==========================================
// ATTRIBUTE VALUES
// ==========================================

function getAttributeValues(
  product: Product,
  attribute: string,
): unknown[] {
  const key = normalizeText(attribute);

  const values: unknown[] = [];

  const attributes = [
    product.attributes ?? {},

    ...(product.variants ?? []).map(
      (variant) => variant.attributes ?? {},
    ),
  ];

  for (const group of attributes) {
    for (const [name, value] of Object.entries(group)) {
      if (normalizeText(name) === key) {
        values.push(
          ...(Array.isArray(value) ? value : [value]),
        );
      }
    }
  }

  return values;
}

// ==========================================
// MATCH FILTER VALUES
// ==========================================

function matchesValues(
  selected: string[] | undefined,
  values: unknown[],
): boolean {
  if (!selected?.length) {
    return true;
  }

  return selected.some((item) =>
    values.some(
      (value) =>
        normalizeText(value) === normalizeText(item),
    ),
  );
}

// ==========================================
// MATCH DYNAMIC ATTRIBUTE
// ==========================================

function matchesAttribute(
  values: unknown[],
  selected: AttributeFilterValue,
): boolean {
  if (Array.isArray(selected)) {
    return matchesValues(selected, values);
  }

  if (
    typeof selected === "object" &&
    selected !== null
  ) {
    return values.some((value) => {
      if (
        typeof value !== "number" &&
        typeof value !== "string"
      ) {
        return false;
      }

      if (
        typeof value === "string" &&
        !value.trim()
      ) {
        return false;
      }

      const numericValue = Number(value);

      if (!Number.isFinite(numericValue)) {
        return false;
      }

      return (
        (selected.min === undefined ||
          numericValue >= selected.min) &&
        (selected.max === undefined ||
          numericValue <= selected.max)
      );
    });
  }

  return values.some(
    (value) =>
      normalizeText(value) === normalizeText(selected),
  );
}

// ==========================================
// APPLY SEARCH FILTERS
// ==========================================

export function applySearchFilters(
  products: Product[],
  filters: ProductFilters,
): Product[] {
  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    // CATEGORY

    if (
      filters.category &&
      !matchesValues(
        [filters.category],
        [product.category, product.categoryId],
      )
    ) {
      return false;
    }

    // SUBCATEGORY

    if (
      filters.subcategory &&
      !matchesValues(
        [filters.subcategory],
        [
          product.subcategory,
          product.subcategoryId,
        ],
      )
    ) {
      return false;
    }

    // BRAND

    if (
      !matchesValues(filters.brands, [
        product.brand,
        product.brandId,
      ])
    ) {
      return false;
    }

    // GENDER

    if (
      !matchesValues(filters.genders, [
        product.gender,
        ...getAttributeValues(product, "gender"),
      ])
    ) {
      return false;
    }

    // COLOR

    if (
      !matchesValues(filters.colors, [
        product.color,
        ...getAttributeValues(product, "color"),
      ])
    ) {
      return false;
    }

    // SIZE

    if (
      !matchesValues(filters.sizes, [
        product.size,
        ...getAttributeValues(product, "size"),
      ])
    ) {
      return false;
    }

    // MATERIAL

    if (
      !matchesValues(filters.materials, [
        product.material,
        ...getAttributeValues(product, "material"),
      ])
    ) {
      return false;
    }

    // PRICE RANGE

    if (
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined
    ) {
      const matchesPrice = getProductPrices(product).some(
        (price) =>
          (filters.minPrice === undefined ||
            price >= filters.minPrice) &&
          (filters.maxPrice === undefined ||
            price <= filters.maxPrice),
      );

      if (!matchesPrice) {
        return false;
      }
    }

    // RATING

    if (
      filters.minRating !== undefined &&
      filters.minRating > 0 &&
      (product.rating < filters.minRating ||
        product.reviewCount < 1)
    ) {
      return false;
    }

    // DISCOUNT

    if (
      filters.minDiscount !== undefined &&
      getProductDiscount(product) < filters.minDiscount
    ) {
      return false;
    }

    // AVAILABILITY

    const stock = getProductStock(product);

    if (
      filters.availability === "in-stock" &&
      stock <= 0
    ) {
      return false;
    }

    if (
      filters.availability === "out-of-stock" &&
      stock > 0
    ) {
      return false;
    }

    // DYNAMIC ATTRIBUTES

    for (const [key, selected] of Object.entries(
      filters.attributes ?? {},
    )) {
      if (
        !matchesAttribute(
          getAttributeValues(product, key),
          selected,
        )
      ) {
        return false;
      }
    }

    return true;
  });
}

// ==========================================
// SORT SEARCH PRODUCTS
// ==========================================

export function sortSearchProducts(
  products: Product[],
  sort: SearchSort,
): Product[] {
  const sorted = [...products];

  const getDate = (product: Product) => {
    const date = Date.parse(product.createdAt ?? "");

    return Number.isFinite(date) ? date : 0;
  };

  switch (sort) {
    case "featured":
      return sorted.sort(
        (a, b) =>
          Number(b.isFeatured) -
          Number(a.isFeatured),
      );

    case "newest":
      return sorted.sort(
        (a, b) =>
          Number(b.isNewArrival) -
            Number(a.isNewArrival) ||
          getDate(b) - getDate(a),
      );

    case "price-low":
      return sorted.sort(
        (a, b) =>
          getProductPrice(a) - getProductPrice(b),
      );

    case "price-high":
      return sorted.sort(
        (a, b) =>
          getProductPrice(b) - getProductPrice(a),
      );

    case "rating":
      return sorted.sort(
        (a, b) =>
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount,
      );

    case "best-selling":
      return sorted.sort(
        (a, b) =>
          Number(b.isBestSeller) -
          Number(a.isBestSeller),
      );

    case "name-asc":
      return sorted.sort(
        (a, b) => a.name.localeCompare(b.name),
      );

    case "name-desc":
      return sorted.sort(
        (a, b) => b.name.localeCompare(a.name),
      );

    default:
      return sorted;
  }
}

// ==========================================
// UNIQUE FILTER OPTIONS
// ==========================================

function getUniqueOptions(
  values: unknown[],
): string[] {
  const options = new Map<string, string>();

  for (const value of values.flatMap((item) =>
    Array.isArray(item) ? item : [item],
  )) {
    const label = String(value ?? "").trim();

    const key = normalizeText(label);

    if (label && key) {
      options.set(key, label);
    }
  }

  return Array.from(options.values()).sort(
    (a, b) => a.localeCompare(b),
  );
}

// ==========================================
// DYNAMIC CUSTOM ATTRIBUTE OPTIONS
// ESLINT MEMOIZATION FIX
// ==========================================

interface DynamicAttributeOption {
  key: string;
  title: string;
  options: string[];
}

function getDynamicAttributeOptions(
  products: readonly Product[],
): DynamicAttributeOption[] {
  const excludedKeys = new Set([
    "gender",
    "color",
    "size",
    "material",
    "brand",
    "category",
    "subcategory",
  ]);

  const groups = new Map<
    string,
    {
      title: string;
      values: unknown[];
    }
  >();

  for (const product of products) {
    const attributes = [
      product.attributes ?? {},

      ...(product.variants ?? []).map(
        (variant) => variant.attributes ?? {},
      ),
    ];

    for (const attribute of attributes) {
      for (const [name, value] of Object.entries(
        attribute,
      )) {
        const key = normalizeText(name);

        if (!key || excludedKeys.has(key)) {
          continue;
        }

        const existingGroup = groups.get(key);

        const title =
          existingGroup?.title ??
          name
            .replace(/([a-z])([A-Z])/g, "$1 $2")
            .replace(/[_-]/g, " ");

        const values = [
          ...(existingGroup?.values ?? []),

          ...(Array.isArray(value)
            ? value
            : [value]),
        ];

        groups.set(key, {
          title,
          values,
        });
      }
    }
  }

  return Array.from(groups.entries())
    .map(([key, group]) => ({
      key,
      title: group.title,
      options: getUniqueOptions(group.values),
    }))
    .filter((group) => group.options.length > 1);
}

// ==========================================
// FILTER CHECKBOX GROUP
// ==========================================

interface FilterGroupProps {
  title: string;
  options: string[];
  selected?: string[];
  onChange: (values: string[]) => void;
}

function FilterGroup({
  title,
  options,
  selected = [],
  onChange,
}: FilterGroupProps) {
  if (!options.length) {
    return null;
  }

  return (
    <fieldset className="space-y-3 border-b border-[#DED9D3] pb-5">
      <legend className="mb-3 text-sm font-semibold text-[#0D0D0D]">
        {title}
      </legend>

      <div className="max-h-48 space-y-3 overflow-y-auto">
        {options.map((option) => {
          const checked = selected.some(
            (item) =>
              normalizeText(item) ===
              normalizeText(option),
          );

          return (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-3 text-sm text-[#77716B]"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => {
                  onChange(
                    event.target.checked
                      ? [...selected, option]
                      : selected.filter(
                          (item) =>
                            normalizeText(item) !==
                            normalizeText(option),
                        ),
                  );
                }}
                className="h-4 w-4 shrink-0 accent-[#800020]"
              />

              <span className="break-words capitalize">
                {option}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// ==========================================
// SEARCH FILTER PANEL
// ==========================================

interface SearchFilterPanelProps {
  products: Product[];
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
}

function SearchFilterPanel({
  products,
  filters,
  onChange,
}: SearchFilterPanelProps) {
  const categories = getUniqueOptions(
    products.map((product) => product.category),
  );

  const categoryProducts = products.filter(
    (product) =>
      !filters.category ||
      normalizeText(product.category) ===
        normalizeText(filters.category),
  );

  const subcategories = getUniqueOptions(
    categoryProducts.map(
      (product) => product.subcategory,
    ),
  );

  const brands = getUniqueOptions(
    categoryProducts.map((product) => product.brand),
  );

  const genders = getUniqueOptions(
    categoryProducts.flatMap((product) => [
      product.gender,
      ...getAttributeValues(product, "gender"),
    ]),
  );

  const colors = getUniqueOptions(
    categoryProducts.flatMap((product) => [
      product.color,
      ...getAttributeValues(product, "color"),
    ]),
  );

  const sizes = getUniqueOptions(
    categoryProducts.flatMap((product) => [
      product.size,
      ...getAttributeValues(product, "size"),
    ]),
  );

  const materials = getUniqueOptions(
    categoryProducts.flatMap((product) => [
      product.material,
      ...getAttributeValues(product, "material"),
    ]),
  );

  // ========================================
  // DYNAMIC CUSTOM ATTRIBUTES
  // No unnecessary useMemo
  // ========================================

  const dynamicAttributes =
    getDynamicAttributeOptions(categoryProducts);

  // ========================================
  // UPDATE FILTERS
  // ========================================

  const updateFilters = (
    values: Partial<ProductFilters>,
  ) => {
    onChange({
      ...filters,
      ...values,
    });
  };

  const updateAttribute = (
    key: string,
    values: string[],
  ) => {
    const attributes = {
      ...filters.attributes,
    };

    if (values.length) {
      attributes[key] = values;
    } else {
      delete attributes[key];
    }

    updateFilters({
      attributes,
    });
  };

  const selectClass =
    "w-full rounded-lg border border-[#DED9D3] bg-white px-3 py-3 text-sm text-[#0D0D0D] outline-none focus:border-[#800020]";

  return (
    <div className="space-y-6 p-5 text-[#0D0D0D]">
      {/* CATEGORY */}

      <label className="block space-y-3">
        <span className="text-sm font-semibold">
          Category
        </span>

        <select
          value={filters.category ?? ""}
          onChange={(event) =>
            onChange({
              category:
                event.target.value || undefined,
            })
          }
          className={selectClass}
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option
              key={category}
              value={category}
            >
              {category}
            </option>
          ))}
        </select>
      </label>

      {/* SUBCATEGORY */}

      {subcategories.length > 0 && (
        <label className="block space-y-3">
          <span className="text-sm font-semibold">
            Subcategory
          </span>

          <select
            value={filters.subcategory ?? ""}
            onChange={(event) =>
              updateFilters({
                subcategory:
                  event.target.value || undefined,
              })
            }
            className={selectClass}
          >
            <option value="">
              All Subcategories
            </option>

            {subcategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* PRICE RANGE */}

      <div className="space-y-3 border-b border-[#DED9D3] pb-5">
        <h3 className="text-sm font-semibold">
          Price Range
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min={0}
            aria-label="Minimum price"
            placeholder="Min ₹"
            value={filters.minPrice ?? ""}
            onChange={(event) =>
              updateFilters({
                minPrice:
                  event.target.value === ""
                    ? undefined
                    : Math.max(
                        0,
                        Number(event.target.value),
                      ),
              })
            }
            className="min-w-0 rounded-lg border border-[#DED9D3] p-3 text-sm outline-none focus:border-[#800020]"
          />

          <input
            type="number"
            min={0}
            aria-label="Maximum price"
            placeholder="Max ₹"
            value={filters.maxPrice ?? ""}
            onChange={(event) =>
              updateFilters({
                maxPrice:
                  event.target.value === ""
                    ? undefined
                    : Math.max(
                        0,
                        Number(event.target.value),
                      ),
              })
            }
            className="min-w-0 rounded-lg border border-[#DED9D3] p-3 text-sm outline-none focus:border-[#800020]"
          />
        </div>

        {filters.minPrice !== undefined &&
          filters.maxPrice !== undefined &&
          filters.minPrice > filters.maxPrice && (
            <p className="text-xs leading-5 text-red-600">
              Maximum price must be greater than
              or equal to minimum price.
            </p>
          )}
      </div>

      {/* BRAND */}

      <FilterGroup
        title="Brand"
        options={brands}
        selected={filters.brands}
        onChange={(brands) =>
          updateFilters({ brands })
        }
      />

      {/* GENDER */}

      <FilterGroup
        title="Gender"
        options={genders}
        selected={filters.genders}
        onChange={(genders) =>
          updateFilters({ genders })
        }
      />

      {/* COLOR */}

      <FilterGroup
        title="Color"
        options={colors}
        selected={filters.colors}
        onChange={(colors) =>
          updateFilters({ colors })
        }
      />

      {/* SIZE */}

      <FilterGroup
        title="Size"
        options={sizes}
        selected={filters.sizes}
        onChange={(sizes) =>
          updateFilters({ sizes })
        }
      />

      {/* MATERIAL */}

      <FilterGroup
        title="Material"
        options={materials}
        selected={filters.materials}
        onChange={(materials) =>
          updateFilters({ materials })
        }
      />

      {/* DYNAMIC ATTRIBUTES */}

      {dynamicAttributes.map((attribute) => {
        const selected =
          filters.attributes?.[attribute.key];

        return (
          <FilterGroup
            key={attribute.key}
            title={attribute.title}
            options={attribute.options}
            selected={
              Array.isArray(selected)
                ? selected
                : []
            }
            onChange={(values) =>
              updateAttribute(
                attribute.key,
                values,
              )
            }
          />
        );
      })}

      {/* CUSTOMER RATING */}

      <label className="block space-y-3">
        <span className="text-sm font-semibold">
          Customer Rating
        </span>

        <select
          value={filters.minRating ?? 0}
          onChange={(event) =>
            updateFilters({
              minRating:
                Number(event.target.value) ||
                undefined,
            })
          }
          className={selectClass}
        >
          <option value={0}>All Ratings</option>

          <option value={3}>
            3 Stars & Above
          </option>

          <option value={4}>
            4 Stars & Above
          </option>

          <option value={4.5}>
            4.5 Stars & Above
          </option>
        </select>
      </label>

      {/* DISCOUNT */}

      <label className="block space-y-3">
        <span className="text-sm font-semibold">
          Discount
        </span>

        <select
          value={filters.minDiscount ?? 0}
          onChange={(event) =>
            updateFilters({
              minDiscount:
                Number(event.target.value) ||
                undefined,
            })
          }
          className={selectClass}
        >
          <option value={0}>
            All Discounts
          </option>

          <option value={10}>
            10% and Above
          </option>

          <option value={20}>
            20% and Above
          </option>

          <option value={30}>
            30% and Above
          </option>

          <option value={50}>
            50% and Above
          </option>
        </select>
      </label>

      {/* AVAILABILITY */}

      <label className="block space-y-3">
        <span className="text-sm font-semibold">
          Availability
        </span>

        <select
          value={filters.availability ?? "all"}
          onChange={(event) =>
            updateFilters({
              availability: event.target
                .value as ProductFilters["availability"],
            })
          }
          className={selectClass}
        >
          <option value="all">
            All Products
          </option>

          <option value="in-stock">
            In Stock
          </option>

          <option value="out-of-stock">
            Out of Stock
          </option>
        </select>
      </label>

      {/* CLEAR ALL FILTERS */}

      <button
        type="button"
        onClick={() => onChange({})}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#800020] py-3 text-sm font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white"
      >
        <RotateCcw size={16} />

        Clear All Filters
      </button>
    </div>
  );
}

// ==========================================
// MAIN SEARCH RESULTS COMPONENT
// ==========================================

export default function SearchResults() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const dispatch = useAppDispatch();

  const query = (
    searchParams.get("q") ?? ""
  ).trim();

  // ========================================
  // STATE
  // ========================================

  const [state, setState] =
    useState<SearchPageState>({
      products: [],
      loading: true,
      error: null,
    });

  const [retryCount, setRetryCount] =
    useState(0);

  const [preferences, setPreferences] =
    useState<SearchPreferences>({
      query,
      filters: {},
      sort: "relevance",
      page: 1,
    });

  const [
    mobileFiltersOpen,
    setMobileFiltersOpen,
  ] = useState(false);

  const lastRecordedQuery =
    useRef<string | null>(null);

  const resultsRef =
    useRef<HTMLElement>(null);

  const mobileDialogRef =
    useRef<HTMLDialogElement>(null);

  // ========================================
  // CURRENT SEARCH PREFERENCES
  // ========================================

  const currentPreferences =
    useMemo<SearchPreferences>(
      () =>
        preferences.query === query
          ? preferences
          : {
              query,
              filters: {},
              sort: "relevance",
              page: 1,
            },
      [preferences, query],
    );

  const { filters, sort, page } =
    currentPreferences;

  // ========================================
  // LOAD PRODUCTS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    let requestId = 0;

    const loadProducts = async () => {
      const currentRequest = ++requestId;

      try {
        const products = await getProducts();

        if (
          cancelled ||
          currentRequest !== requestId
        ) {
          return;
        }

        setState({
          products,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          cancelled ||
          currentRequest !== requestId
        ) {
          return;
        }

        setState({
          products: [],
          loading: false,

          error:
            error instanceof Error
              ? error.message
              : "Unable to load products.",
        });
      }
    };

    void loadProducts();

    const unsubscribe = subscribeProducts(
      () => {
        void loadProducts();
      },
    );

    return () => {
      cancelled = true;

      unsubscribe();
    };
  }, [retryCount]);

  // ========================================
  // RECENT SEARCH HISTORY
  // ========================================

  useEffect(() => {
    if (!query) {
      lastRecordedQuery.current = null;

      return;
    }

    if (lastRecordedQuery.current === query) {
      return;
    }

    dispatch(addRecentSearch(query));

    lastRecordedQuery.current = query;
  }, [query, dispatch]);

  // ========================================
  // MOBILE FILTER DIALOG
  // ========================================

  useEffect(() => {
    const dialog = mobileDialogRef.current;

    if (!dialog) {
      return;
    }

    if (
      mobileFiltersOpen &&
      !dialog.open
    ) {
      dialog.showModal();
    } else if (
      !mobileFiltersOpen &&
      dialog.open
    ) {
      dialog.close();
    }
  }, [mobileFiltersOpen]);

  // ========================================
  // MOBILE BODY SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (!mobileFiltersOpen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [mobileFiltersOpen]);

  // ========================================
  // SEARCH RESULTS
  // ========================================

  const results = useMemo(
    () =>
      searchCatalogProducts(
        state.products,
        query,
      ),
    [state.products, query],
  );

  // ========================================
  // RECOMMENDED PRODUCTS
  // ========================================

  const recommendedProducts = useMemo(() => {
    const activeProducts =
      state.products.filter(
        (product) =>
          product.isActive &&
          getProductStock(product) > 0,
      );

    return activeProducts
      .sort(
        (a, b) =>
          Number(
            b.isFeatured ||
              b.isBestSeller ||
              b.isTrending,
          ) -
            Number(
              a.isFeatured ||
                a.isBestSeller ||
                a.isTrending,
            ) ||
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount,
      )
      .slice(0, 8);
  }, [state.products]);

  // ========================================
  // FILTERED RESULTS
  // ========================================

  const filteredResults = useMemo(
    () =>
      applySearchFilters(
        results,
        filters,
      ),
    [results, filters],
  );

  // ========================================
  // SORTED RESULTS
  // ========================================

  const sortedResults = useMemo(
    () =>
      sortSearchProducts(
        filteredResults,
        sort,
      ),
    [filteredResults, sort],
  );

  // ========================================
  // PAGINATION
  // ========================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      sortedResults.length / PAGE_SIZE,
    ),
  );

  const currentPage = Math.min(
    Math.max(1, page),
    totalPages,
  );

  const startIndex =
    (currentPage - 1) * PAGE_SIZE;

  const paginatedProducts =
    sortedResults.slice(
      startIndex,
      startIndex + PAGE_SIZE,
    );

  const visiblePages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (item) =>
      item === 1 ||
      item === totalPages ||
      Math.abs(item - currentPage) <= 1,
  );

  // ========================================
  // SEARCH HANDLER
  // ========================================

  const handleSearch = (value: string) => {
    const cleanQuery = value.trim();

    setMobileFiltersOpen(false);

    router.push(
      cleanQuery
        ? `/search?q=${encodeURIComponent(
            cleanQuery,
          )}`
        : "/search",
    );
  };

  // ========================================
  // FILTER HANDLER
  // ========================================

  const handleFilterChange = (
    nextFilters: ProductFilters,
  ) => {
    setPreferences({
      ...currentPreferences,
      filters: nextFilters,
      page: 1,
    });
  };

  // ========================================
  // SORT HANDLER
  // ========================================

  const handleSortChange = (
    nextSort: SearchSort,
  ) => {
    setPreferences({
      ...currentPreferences,
      sort: nextSort,
      page: 1,
    });
  };

  // ========================================
  // PAGE HANDLER
  // ========================================

  const handlePageChange = (
    nextPage: number,
  ) => {
    if (
      nextPage < 1 ||
      nextPage > totalPages
    ) {
      return;
    }

    setPreferences({
      ...currentPreferences,
      page: nextPage,
    });

    resultsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ========================================
  // RETRY HANDLER
  // ========================================

  const handleRetry = () => {
    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    setRetryCount(
      (previous) => previous + 1,
    );
  };

  // ========================================
  // ACTIVE FILTER COUNT
  // ========================================

  const activeFilterCount =
    Number(Boolean(filters.category)) +
    Number(Boolean(filters.subcategory)) +
    (filters.brands?.length ?? 0) +
    (filters.genders?.length ?? 0) +
    (filters.colors?.length ?? 0) +
    (filters.sizes?.length ?? 0) +
    (filters.materials?.length ?? 0) +
    Number(
      filters.minPrice !== undefined ||
        filters.maxPrice !== undefined,
    ) +
    Number(Boolean(filters.minRating)) +
    Number(Boolean(filters.minDiscount)) +
    Number(
      Boolean(
        filters.availability &&
          filters.availability !== "all",
      ),
    ) +
    Object.keys(
      filters.attributes ?? {},
    ).length;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-[#F5F1EC] py-5 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">

        {/* =================================
            BREADCRUMB
        ================================= */}

        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#77716B] sm:text-sm"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#800020]"
          >
            <Home size={15} />

            Home
          </Link>

          <ChevronRight size={14} />

          <span
            aria-current="page"
            className="font-medium text-[#800020]"
          >
            Search
          </span>
        </nav>

        {/* =================================
            SEARCH HERO
        ================================= */}

        <section className="relative z-20 rounded-2xl bg-[#0D0D0D] px-5 py-10 text-center sm:px-10 sm:py-14 lg:py-16">

          {/* DECORATION */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          >
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D4A64E]/10 blur-3xl" />

            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#800020]/30 blur-3xl" />
          </div>

          <div className="relative space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#D4A64E]">
              Discover Your Style
            </p>

            <h1 className="text-3xl font-semibold text-white sm:text-4xl lg:text-5xl">
              Find Something Exceptional
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-6 text-white/60">
              Explore our premium watches,
              accessories and lifestyle
              collections.
            </p>

            {/* LIVE SEARCH SUGGESTIONS */}

            <div className="mx-auto w-full max-w-2xl text-left">
              <SearchSuggestions
                key={query}
                initialQuery={query}
                placeholder="Search watches, brands, accessories..."
                maxProducts={5}
                debounceDelay={300}
                showRecentSearches={true}
                showPopularSearches={true}
                showCategories={true}
                showBrands={true}
                className="w-full"
              />
            </div>
          </div>
        </section>

        {/* =================================
            INITIAL SEARCH STATE
        ================================= */}

        {!query && (
          <EmptySearch
            variant="initial"
            showRecentSearches={true}
            showPopularSearches={true}
            showRecommendations={false}
            showContinueShopping={false}
            onSearch={handleSearch}
            className="py-8"
          />
        )}

        {/* =================================
            SEARCH RESULTS
        ================================= */}

        {query && (
          <section
            ref={resultsRef}
            className="scroll-mt-28 space-y-6 py-8"
          >

            {/* RESULTS HEADER */}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DED9D3] pb-5">
              <div className="min-w-0 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32]">
                  Search Results
                </p>

                <h2 className="break-words text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
                  Results for &quot;{query}&quot;
                </h2>

                <p
                  aria-live="polite"
                  className="text-sm text-[#77716B]"
                >
                  {state.loading
                    ? "Searching products..."
                    : state.error
                      ? "Search unavailable"
                      : `${filteredResults.length} products found`}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleSearch("")
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#DED9D3] bg-white px-4 py-3 text-xs font-semibold text-[#77716B] transition-colors hover:text-[#800020]"
              >
                <X size={15} />

                Clear Search
              </button>
            </div>

            {/* =============================
                ERROR STATE
            ============================= */}

            {state.error ? (
              <div
                role="alert"
                className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#DED9D3] bg-white p-8 text-center"
              >
                <RefreshCw
                  size={38}
                  className="text-[#A67C32]"
                />

                <h3 className="text-lg font-semibold text-[#0D0D0D]">
                  Unable to Load Products
                </h3>

                <p className="text-sm text-[#77716B]">
                  {state.error}
                </p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="rounded-lg bg-[#800020] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#650019]"
                >
                  Try Again
                </button>
              </div>
            ) : state.loading ||
              results.length > 0 ? (
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">

                {/* =========================
                    DESKTOP FILTERS
                ========================= */}

                <aside className="hidden overflow-hidden rounded-2xl border border-[#DED9D3] bg-white lg:block">
                  <div className="flex items-center justify-between bg-[#0D0D0D] px-5 py-5">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal
                        size={18}
                        className="text-[#D4A64E]"
                      />

                      <h3 className="text-sm font-semibold text-white">
                        Filters
                      </h3>
                    </div>

                    {activeFilterCount > 0 && (
                      <span className="rounded-full bg-[#800020] px-2.5 py-1 text-xs text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>

                  <SearchFilterPanel
                    products={results}
                    filters={filters}
                    onChange={
                      handleFilterChange
                    }
                  />
                </aside>

                {/* =========================
                    RESULTS CONTENT
                ========================= */}

                <div className="min-w-0 space-y-5">

                  {/* SORT AND FILTER TOOLBAR */}

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DED9D3] bg-white p-4">
                    <p className="text-sm text-[#77716B]">
                      Showing{" "}

                      <span className="font-semibold text-[#800020]">
                        {sortedResults.length
                          ? startIndex + 1
                          : 0}
                        –
                        {Math.min(
                          startIndex +
                            PAGE_SIZE,
                          sortedResults.length,
                        )}
                      </span>{" "}

                      of {sortedResults.length}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">

                      {/* MOBILE FILTER BUTTON */}

                      <button
                        type="button"
                        onClick={() =>
                          setMobileFiltersOpen(
                            true,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-[#DED9D3] px-3 py-3 text-xs font-semibold text-[#0D0D0D] lg:hidden"
                      >
                        <SlidersHorizontal
                          size={16}
                        />

                        Filters

                        {activeFilterCount >
                          0 &&
                          ` (${activeFilterCount})`}
                      </button>

                      {/* SORT DROPDOWN */}

                      <select
                        aria-label="Sort search results"
                        value={sort}
                        onChange={(event) =>
                          handleSortChange(
                            event.target
                              .value as SearchSort,
                          )
                        }
                        className="max-w-full rounded-lg border border-[#DED9D3] bg-white px-3 py-3 text-xs text-[#0D0D0D] outline-none focus:border-[#800020] sm:text-sm"
                      >
                        {SORT_OPTIONS.map(
                          (option) => (
                            <option
                              key={
                                option.value
                              }
                              value={
                                option.value
                              }
                            >
                              {option.label}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  </div>

                  {/* =======================
                      ACTIVE FILTER SUMMARY
                  ======================= */}

                  {activeFilterCount > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DED9D3] bg-white px-4 py-3">
                      <p className="text-xs text-[#77716B]">
                        <span className="font-semibold text-[#800020]">
                          {activeFilterCount}
                        </span>{" "}

                        active filters
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          handleFilterChange(
                            {},
                          )
                        }
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#800020]"
                      >
                        <RotateCcw size={14} />

                        Clear All
                      </button>
                    </div>
                  )}

                  {/* =======================
                      PRODUCT GRID
                  ======================= */}

                  {!state.loading &&
                  filteredResults.length ===
                    0 ? (
                    <EmptySearch
                      variant="filtered"
                      query={query}
                      showPopularSearches={
                        false
                      }
                      showRecentSearches={
                        false
                      }
                      showRecommendations={
                        false
                      }
                      showContinueShopping={
                        false
                      }
                      onClearFilters={() =>
                        handleFilterChange(
                          {},
                        )
                      }
                      onClearSearch={() =>
                        handleSearch("")
                      }
                    />
                  ) : (
                    <ProductGrid
                      products={
                        paginatedProducts
                      }
                      loading={state.loading}
                      skeletonCount={6}
                      mobileColumns={2}
                      tabletColumns={3}
                      desktopColumns={3}
                      gap="medium"
                      animated={true}
                      priorityCount={3}
                      cardProps={{
                        showWishlist: true,
                        showAddToCart: true,
                        showQuickView: false,
                        showStock: false,
                        showDescription: false,
                      }}
                    />
                  )}

                  {/* =======================
                      PAGINATION
                  ======================= */}

                  {!state.loading &&
                    totalPages > 1 && (
                      <nav
                        aria-label="Search pagination"
                        className="flex flex-wrap items-center justify-center gap-2 py-6"
                      >

                        {/* PREVIOUS PAGE */}

                        <button
                          type="button"
                          aria-label="Previous page"
                          disabled={
                            currentPage === 1
                          }
                          onClick={() =>
                            handlePageChange(
                              currentPage - 1,
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#0D0D0D] transition-colors hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft
                            size={18}
                          />
                        </button>

                        {/* PAGE NUMBERS */}

                        {visiblePages.map(
                          (item, index) => (
                            <div
                              key={item}
                              className="flex items-center gap-2"
                            >
                              {index > 0 &&
                                item -
                                  visiblePages[
                                    index - 1
                                  ] >
                                  1 && (
                                  <span className="text-sm text-[#77716B]">
                                    ...
                                  </span>
                                )}

                              <button
                                type="button"
                                aria-current={
                                  currentPage ===
                                  item
                                    ? "page"
                                    : undefined
                                }
                                onClick={() =>
                                  handlePageChange(
                                    item,
                                  )
                                }
                                className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-semibold transition-colors ${
                                  currentPage ===
                                  item
                                    ? "border-[#800020] bg-[#800020] text-white"
                                    : "border-[#DED9D3] bg-white text-[#77716B] hover:border-[#800020]"
                                }`}
                              >
                                {item}
                              </button>
                            </div>
                          ),
                        )}

                        {/* NEXT PAGE */}

                        <button
                          type="button"
                          aria-label="Next page"
                          disabled={
                            currentPage ===
                            totalPages
                          }
                          onClick={() =>
                            handlePageChange(
                              currentPage + 1,
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#0D0D0D] transition-colors hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight
                            size={18}
                          />
                        </button>
                      </nav>
                    )}
                </div>
              </div>
            ) : (

              /* =============================
                  NO SEARCH RESULTS
              ============================= */

              <EmptySearch
                variant="no-results"
                query={query}
                recommendedProducts={
                  recommendedProducts
                }
                recommendationLimit={8}
                showRecentSearches={true}
                showPopularSearches={true}
                showRecommendations={true}
                showContinueShopping={true}
                onSearch={handleSearch}
                onClearSearch={() =>
                  handleSearch("")
                }
              />
            )}
          </section>
        )}
      </div>

      {/* =====================================
          MOBILE FILTER DRAWER
      ===================================== */}

      <dialog
        ref={mobileDialogRef}
        aria-label="Search filters"
        onCancel={(event) => {
          event.preventDefault();

          setMobileFiltersOpen(false);
        }}
        onClose={() =>
          setMobileFiltersOpen(false)
        }
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-[380px] overflow-hidden bg-white p-0 backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">

          {/* DRAWER HEADER */}

          <div className="flex shrink-0 items-center justify-between bg-[#0D0D0D] p-5 text-white">
            <div className="flex items-center gap-3">
              <SlidersHorizontal
                size={20}
                className="text-[#D4A64E]"
              />

              <h2 className="font-semibold">
                Search Filters
              </h2>

              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#800020] px-2 py-1 text-xs">
                  {activeFilterCount}
                </span>
              )}
            </div>

            <button
              type="button"
              aria-label="Close filters"
              onClick={() =>
                setMobileFiltersOpen(false)
              }
              className="rounded-full p-2 transition-colors hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          {/* DRAWER CONTENT */}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <SearchFilterPanel
              products={results}
              filters={filters}
              onChange={handleFilterChange}
            />
          </div>

          {/* DRAWER FOOTER */}

          <div className="shrink-0 space-y-3 border-t border-[#DED9D3] bg-white p-4">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleFilterChange({})
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DED9D3] py-3 text-sm font-semibold text-[#800020]"
              >
                <RotateCcw size={15} />

                Clear All Filters
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setMobileFiltersOpen(false)
              }
              className="w-full rounded-xl bg-[#800020] py-4 text-sm font-semibold text-white transition-colors hover:bg-[#650019]"
            >
              Show {filteredResults.length} Products
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}