"use client";

import { useMemo, useState } from "react";

import {
  Search,
  X,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Package,
} from "lucide-react";

import ProductGrid from "@/components/products/ProductGrid";
import ProductCard from "@/components/products/ProductCard";

import FilterSidebar from "@/components/filters/FilterSidebar";
import MobileFilter from "@/components/filters/MobileFilter";

import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";

import type {
  ProductFilters,
  ProductSort,
} from "@/types/filter";

// ==========================================
// TYPES
// ==========================================

export interface BrandProductsProps {
  brand: Brand;
  products: Product[];

  title?: string;
  description?: string;

  pageSize?: number;

  showTitle?: boolean;
  showSearch?: boolean;
  showCategoryFilter?: boolean;
  showFilters?: boolean;
  showSorting?: boolean;
  showViewToggle?: boolean;
  showPagination?: boolean;

  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;

  animated?: boolean;
  className?: string;
}

type ViewMode = "grid" | "list";

type PaginationItem = number | "ellipsis";

// ==========================================
// CONSTANTS
// ==========================================

const SORT_OPTIONS: {
  label: string;
  value: ProductSort;
}[] = [
  { label: "Featured", value: "featured" },
  { label: "Newest Arrivals", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Highest Rated", value: "rating" },
  { label: "Best Selling", value: "best-selling" },
  { label: "Name: A–Z", value: "name-asc" },
  { label: "Name: Z–A", value: "name-desc" },
];

const PAGE_SIZE_OPTIONS = [12, 24, 36, 48];

// ==========================================
// NORMALIZE VALUE
// ==========================================

function normalize(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function normalizeSlug(value: unknown): string {
  return normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function matchesValue(
  actual: unknown,
  expected: unknown
): boolean {
  return (
    normalize(actual) === normalize(expected) ||
    normalizeSlug(actual) === normalizeSlug(expected)
  );
}

function toValues(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [value];
}

// ==========================================
// GET BRAND PRODUCTS
// ==========================================

export function getBrandProducts(
  products: Product[],
  brand: Brand
): Product[] {
  const unique = new Map<string, Product>();

  for (const product of products) {
    if (!product.isActive || !brand.isActive) {
      continue;
    }

    const matchesBrand = product.brandId
      ? product.brandId === brand.id
      : matchesValue(product.brand, brand.name);

    if (matchesBrand && !unique.has(product.id)) {
      unique.set(product.id, product);
    }
  }

  return Array.from(unique.values());
}

// ==========================================
// PRODUCT PRICE AND STOCK
// ==========================================

function getProductPrices(product: Product): number[] {
  const prices = product.variants?.length
    ? product.variants.map((variant) => variant.price)
    : [product.price];

  return prices.filter(
    (price) => Number.isFinite(price) && price >= 0
  );
}

function getProductPrice(product: Product): number {
  const prices = getProductPrices(product);

  return prices.length
    ? Math.min(...prices)
    : product.price;
}

function getProductStock(product: Product): number {
  if (product.variants?.length) {
    return product.variants.reduce(
      (total, variant) =>
        total + Math.max(0, variant.stock),
      0
    );
  }

  return Math.max(0, product.stock);
}

// ==========================================
// GET ATTRIBUTE VALUES
// ==========================================

function getAttributeValues(
  product: Product,
  key: string
): unknown[] {
  const values: unknown[] = [];

  const directValues: Record<string, unknown> = {
    gender: product.gender,
    color: product.color,
    size: product.size,
    material: product.material,
  };

  if (directValues[key] !== undefined) {
    values.push(...toValues(directValues[key]));
  }

  for (const [attributeKey, value] of Object.entries(
    product.attributes ?? {}
  )) {
    if (matchesValue(attributeKey, key)) {
      values.push(...toValues(value));
    }
  }

  for (const variant of product.variants ?? []) {
    for (const [attributeKey, value] of Object.entries(
      variant.attributes ?? {}
    )) {
      if (matchesValue(attributeKey, key)) {
        values.push(...toValues(value));
      }
    }
  }

  return values;
}

function matchesSelectedValues(
  actual: unknown[],
  selected?: string[]
): boolean {
  if (!selected?.length) {
    return true;
  }

  return selected.some((expected) =>
    actual.some((value) =>
      matchesValue(value, expected)
    )
  );
}

// ==========================================
// DYNAMIC PRODUCT FILTERING
// ==========================================

export function applyBrandProductFilters(
  products: Product[],
  filters: ProductFilters
): Product[] {
  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    // SEARCH

    if (filters.search?.trim()) {
      const query = normalize(filters.search);

      const searchableText = [
        product.name,
        product.brand,
        product.category,
        product.subcategory,
        product.sku,
        product.description,
        product.shortDescription,
        ...(product.tags ?? []),
      ]
        .map(normalize)
        .join(" ");

      const words = query.split(/\s+/);

      if (
        !words.every((word) =>
          searchableText.includes(word)
        )
      ) {
        return false;
      }
    }

    // CATEGORY

    if (
      filters.category &&
      !matchesValue(product.categoryId, filters.category) &&
      !matchesValue(product.category, filters.category)
    ) {
      return false;
    }

    // SUBCATEGORY

    if (
      filters.subcategory &&
      !matchesValue(
        product.subcategoryId,
        filters.subcategory
      ) &&
      !matchesValue(
        product.subcategory,
        filters.subcategory
      )
    ) {
      return false;
    }

    // BRAND

    if (
      !matchesSelectedValues(
        [product.brand, product.brandId],
        filters.brands
      )
    ) {
      return false;
    }

    // PRICE

    const prices = getProductPrices(product);

    if (
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined
    ) {
      const matchesPrice = prices.some((price) => {
        if (
          filters.minPrice !== undefined &&
          price < filters.minPrice
        ) {
          return false;
        }

        if (
          filters.maxPrice !== undefined &&
          price > filters.maxPrice
        ) {
          return false;
        }

        return true;
      });

      if (!matchesPrice) {
        return false;
      }
    }

    // GENDER

    if (
      !matchesSelectedValues(
        getAttributeValues(product, "gender"),
        filters.genders
      )
    ) {
      return false;
    }

    // COLOR

    if (
      !matchesSelectedValues(
        getAttributeValues(product, "color"),
        filters.colors
      )
    ) {
      return false;
    }

    // SIZE

    if (
      !matchesSelectedValues(
        getAttributeValues(product, "size"),
        filters.sizes
      )
    ) {
      return false;
    }

    // MATERIAL

    if (
      !matchesSelectedValues(
        getAttributeValues(product, "material"),
        filters.materials
      )
    ) {
      return false;
    }

    // RATING

    if (
      filters.minRating !== undefined &&
      product.rating < filters.minRating
    ) {
      return false;
    }

    // DISCOUNT

    if (
      filters.minDiscount !== undefined &&
      product.discount < filters.minDiscount
    ) {
      return false;
    }

    // AVAILABILITY

    const stock = getProductStock(product);

    const inStock =
      product.inStock && stock > 0;

    if (
      filters.availability === "in-stock" &&
      !inStock
    ) {
      return false;
    }

    if (
      filters.availability === "out-of-stock" &&
      inStock
    ) {
      return false;
    }

    // DYNAMIC ATTRIBUTES

    for (const [key, expected] of Object.entries(
      filters.attributes ?? {}
    )) {
      const values = getAttributeValues(
        product,
        key
      );

      if (Array.isArray(expected)) {
        if (
          !matchesSelectedValues(values, expected)
        ) {
          return false;
        }
      } else if (
        typeof expected === "number"
      ) {
        if (
          !values.some(
            (value) =>
              value !== null &&
              value !== "" &&
              Number(value) === expected
          )
        ) {
          return false;
        }
      } else if (
        typeof expected === "boolean"
      ) {
        if (
          !values.some(
            (value) => value === expected
          )
        ) {
          return false;
        }
      } else if (
        typeof expected === "object" &&
        expected !== null
      ) {
        if (
          expected.min === undefined &&
          expected.max === undefined
        ) {
          continue;
        }

        const matchesRange = values.some(
          (value) => {
            if (
              value === null ||
              value === undefined ||
              value === "" ||
              typeof value === "boolean"
            ) {
              return false;
            }

            const numericValue = Number(value);

            if (!Number.isFinite(numericValue)) {
              return false;
            }

            if (
              expected.min !== undefined &&
              numericValue < expected.min
            ) {
              return false;
            }

            if (
              expected.max !== undefined &&
              numericValue > expected.max
            ) {
              return false;
            }

            return true;
          }
        );

        if (!matchesRange) {
          return false;
        }
      }
    }

    return true;
  });
}

// ==========================================
// PRODUCT SORTING
// ==========================================

export function sortBrandProducts(
  products: Product[],
  sort: ProductSort = "featured"
): Product[] {
  return [...products].sort((a, b) => {
    let result = 0;

    switch (sort) {
      case "price-low":
        result =
          getProductPrice(a) - getProductPrice(b);
        break;

      case "price-high":
        result =
          getProductPrice(b) - getProductPrice(a);
        break;

      case "rating":
        result =
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount;
        break;

      case "newest":
        result =
          (Date.parse(b.createdAt ?? "") || 0) -
            (Date.parse(a.createdAt ?? "") || 0) ||
          Number(b.isNewArrival) -
            Number(a.isNewArrival);
        break;

      case "best-selling":
        result =
          Number(b.isBestSeller) -
            Number(a.isBestSeller) ||
          b.reviewCount - a.reviewCount;
        break;

      case "name-asc":
        result = a.name.localeCompare(
          b.name,
          undefined,
          { numeric: true }
        );
        break;

      case "name-desc":
        result = b.name.localeCompare(
          a.name,
          undefined,
          { numeric: true }
        );
        break;

      case "featured":
      default:
        result =
          Number(b.isFeatured) -
            Number(a.isFeatured) ||
          Number(b.inStock) -
            Number(a.inStock) ||
          b.rating - a.rating;
        break;
    }

    return (
      result ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id)
    );
  });
}

// ==========================================
// PAGINATION HELPER
// ==========================================

export function getBrandPaginationItems(
  currentPage: number,
  totalPages: number
): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  if (currentPage <= 4) {
    return [
      1, 2, 3, 4, 5,
      "ellipsis",
      totalPages,
    ];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages,
  ];
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function BrandProducts(
  props: BrandProductsProps
) {
  return (
    <BrandProductsContent
      key={props.brand.id}
      {...props}
    />
  );
}

function BrandProductsContent({
  brand,
  products,

  title,
  description,

  pageSize = 12,

  showTitle = true,
  showSearch = true,
  showCategoryFilter = true,
  showFilters = true,
  showSorting = true,
  showViewToggle = true,
  showPagination = true,

  loading = false,
  error = null,
  onRetry,

  animated = true,
  className = "",
}: BrandProductsProps) {

  // ========================================
  // STATE
  // ========================================

  const [filters, setFilters] =
    useState<ProductFilters>({});

  const [sort, setSort] =
    useState<ProductSort>("featured");

  const [viewMode, setViewMode] =
    useState<ViewMode>("grid");

  const [page, setPage] = useState(1);

  const [productsPerPage, setProductsPerPage] =
    useState(pageSize);

  // ========================================
  // BRAND PRODUCTS
  // ========================================

  const brandProducts = useMemo(
    () => getBrandProducts(products, brand),
    [products, brand]
  );

  // ========================================
  // DYNAMIC CATEGORIES
  // ========================================

  const categories = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        count: number;
      }
    >();

    for (const product of brandProducts) {
      const existing = map.get(
        product.categoryId
      );

      if (existing) {
        existing.count += 1;
      } else {
        map.set(product.categoryId, {
          id: product.categoryId,
          name: product.category,
          count: 1,
        });
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [brandProducts]);

  // ========================================
  // FILTERED AND SORTED PRODUCTS
  // ========================================

  const filteredProducts = useMemo(
    () =>
      sortBrandProducts(
        applyBrandProductFilters(
          brandProducts,
          filters
        ),
        sort
      ),
    [brandProducts, filters, sort]
  );

  // ========================================
  // PAGINATION
  // ========================================

  const totalProducts = filteredProducts.length;

  const safePageSize = Number.isFinite(
    productsPerPage
  )
    ? Math.max(
        1,
        Math.min(100, Math.floor(productsPerPage))
      )
    : 12;

  const totalPages = showPagination
    ? Math.max(
        1,
        Math.ceil(totalProducts / safePageSize)
      )
    : 1;

  const currentPage = Math.max(
    1,
    Math.min(page, totalPages)
  );

  const startIndex = showPagination
    ? (currentPage - 1) * safePageSize
    : 0;

  const visibleProducts = showPagination
    ? filteredProducts.slice(
        startIndex,
        startIndex + safePageSize
      )
    : filteredProducts;

  const paginationItems =
    getBrandPaginationItems(
      currentPage,
      totalPages
    );

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleFiltersChange = (
    nextFilters: ProductFilters
  ) => {
    setFilters({
      ...nextFilters,
      brands: undefined,
    });

    setPage(1);
  };

  const handleSearch = (value: string) => {
    handleFiltersChange({
      ...filters,
      search: value || undefined,
    });
  };

  const handleCategory = (categoryId: string) => {
    handleFiltersChange({
      ...filters,
      category: categoryId || undefined,
      subcategory: undefined,
      attributes: undefined,
    });
  };

  const handleSort = (value: ProductSort) => {
    setSort(value);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setSort("featured");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === currentPage
    ) {
      return;
    }

    setPage(nextPage);

    document
      .getElementById("brand-products")
      ?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "auto"
          : "smooth",
        block: "start",
      });
  };

  const hasFilters = Object.values(filters).some(
    (value) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }

      if (
        typeof value === "object" &&
        value !== null
      ) {
        return Object.keys(value).length > 0;
      }

      return (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        value !== "all"
      );
    }
  );

  // ========================================
  // FILTER COMPONENT PROPS
  // ========================================

  const sidebarProps = {
    products: brandProducts,

    filters,

    onChange: handleFiltersChange,

    categoryId: filters.category,

    resultCount: totalProducts,

    title: "Filters",

    description: `Refine your ${brand.name} products.`,
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      id="brand-products"
      className={`scroll-mt-32 space-y-6 py-8 sm:py-12 ${className}`}
    >
      {/* SECTION HEADER */}

      {showTitle && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
            Explore The Collection
          </p>

          <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl lg:text-4xl">
            {title || `${brand.name} Products`}
          </h2>

          <p className="text-sm leading-7 text-[#77716B]">
            {description ||
              `Discover premium products from ${brand.name}.`}
          </p>
        </div>
      )}

      {/* CATEGORY FILTER BUTTONS */}

      {showCategoryFilter &&
        categories.length > 1 && (
          <div className="space-y-4 rounded-2xl border border-[#DED9D3] bg-white p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-[#0D0D0D]">
              Shop by Category
            </h3>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!filters.category}
                onClick={() => handleCategory("")}
                className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                  !filters.category
                    ? "border-[#800020] bg-[#800020] text-white"
                    : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                }`}
              >
                All Products ({brandProducts.length})
              </button>

              {categories.map((category) => {
                const selected =
                  matchesValue(
                    filters.category,
                    category.id
                  ) ||
                  matchesValue(
                    filters.category,
                    category.name
                  );

                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      handleCategory(category.id)
                    }
                    className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-[#800020] bg-[#800020] text-white"
                        : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                    }`}
                  >
                    {category.name} ({category.count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {/* MAIN SHOPPING LAYOUT */}

      <div
        className={`grid items-start gap-6 ${
          showFilters
            ? "lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)]"
            : "grid-cols-1"
        }`}
      >
        {/* DESKTOP FILTERS */}

        {showFilters && (
          <aside className="hidden min-w-0 lg:block">
            <FilterSidebar {...sidebarProps} />
          </aside>
        )}

        {/* PRODUCTS CONTENT */}

        <div className="min-w-0 space-y-5">
          {/* TOOLBAR */}

          <div className="space-y-4 rounded-2xl border border-[#DED9D3] bg-white p-4 sm:p-5">
            {/* SEARCH */}

            {showSearch && (
              <div className="flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/50 px-4 focus-within:border-[#800020]">
                <Search
                  size={19}
                  className="shrink-0 text-[#A67C32]"
                />

                <input
                  type="search"
                  aria-label={`Search ${brand.name} products`}
                  value={filters.search ?? ""}
                  placeholder={`Search ${brand.name} products...`}
                  onChange={(event) =>
                    handleSearch(event.target.value)
                  }
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#0D0D0D] outline-none [&::-webkit-search-cancel-button]:hidden"
                />

                {filters.search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleSearch("")}
                    className="text-[#77716B] hover:text-[#800020]"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}

            {/* TOOLBAR CONTROLS */}

            <div className="flex flex-wrap items-center gap-3">
              {/* MOBILE FILTER */}

              {showFilters && (
                <div className="lg:hidden">
                  <MobileFilter {...sidebarProps} />
                </div>
              )}

              {/* SORTING */}

              {showSorting && (
                <div className="flex min-w-0 flex-1 basis-40 items-center gap-2">
                  <label
                    htmlFor="brand-product-sort"
                    className="shrink-0 text-xs text-[#77716B]"
                  >
                    Sort by:
                  </label>

                  <select
                    id="brand-product-sort"
                    value={sort}
                    onChange={(event) =>
                      handleSort(
                        event.target.value as ProductSort
                      )
                    }
                    className="min-w-0 flex-1 rounded-xl border border-[#DED9D3] bg-white px-3 py-3 text-xs outline-none focus:border-[#800020] sm:text-sm"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* PRODUCTS PER PAGE */}

              {showPagination && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="brand-page-size"
                    className="text-xs text-[#77716B]"
                  >
                    Show:
                  </label>

                  <select
                    id="brand-page-size"
                    value={safePageSize}
                    onChange={(event) => {
                      setProductsPerPage(
                        Number(event.target.value)
                      );
                      setPage(1);
                    }}
                    className="rounded-xl border border-[#DED9D3] bg-white px-3 py-3 text-sm outline-none focus:border-[#800020]"
                  >
                    {!PAGE_SIZE_OPTIONS.includes(
                      safePageSize
                    ) && (
                      <option value={safePageSize}>
                        {safePageSize}
                      </option>
                    )}

                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* GRID AND LIST VIEW */}

              {showViewToggle && (
                <div className="flex gap-1 rounded-xl border border-[#DED9D3] p-1">
                  <button
                    type="button"
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    onClick={() => setViewMode("grid")}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      viewMode === "grid"
                        ? "bg-[#800020] text-white"
                        : "text-[#77716B] hover:bg-[#F5F1EC]"
                    }`}
                  >
                    <LayoutGrid size={18} />
                  </button>

                  <button
                    type="button"
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    onClick={() => setViewMode("list")}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      viewMode === "list"
                        ? "bg-[#800020] text-white"
                        : "text-[#77716B] hover:bg-[#F5F1EC]"
                    }`}
                  >
                    <List size={19} />
                  </button>
                </div>
              )}
            </div>

            {/* PRODUCT COUNT */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED9D3] pt-4">
              <div
                aria-live="polite"
                className="flex items-center gap-2 text-xs text-[#77716B] sm:text-sm"
              >
                <Package
                  size={17}
                  className="text-[#A67C32]"
                />

                {loading ? (
                  <span>Loading products...</span>
                ) : error ? (
                  <span>Unable to load products</span>
                ) : totalProducts > 0 ? (
                  <span>
                    Showing{" "}
                    <strong className="text-[#800020]">
                      {startIndex + 1}–
                      {startIndex + visibleProducts.length}
                    </strong>{" "}
                    of {totalProducts} products
                  </span>
                ) : (
                  <span>No products found</span>
                )}
              </div>

              {(hasFilters || sort !== "featured") && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#800020] hover:bg-[#F5F1EC]"
                >
                  <RotateCcw size={15} />

                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* ACTIVE FILTER CHIPS */}

          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DED9D3] bg-white p-3">
              <span className="text-xs font-semibold text-[#800020]">
                Active Filters
              </span>

              {filters.search && (
                <button
                  type="button"
                  aria-label="Remove search filter"
                  onClick={() => handleSearch("")}
                  className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#F5F1EC] px-3 py-2 text-xs text-[#800020]"
                >
                  <span className="max-w-40 truncate">
                    {filters.search}
                  </span>

                  <X size={13} />
                </button>
              )}

              {filters.category && (
                <button
                  type="button"
                  aria-label="Remove category filter"
                  onClick={() => handleCategory("")}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F5F1EC] px-3 py-2 text-xs text-[#800020]"
                >
                  {categories.find(
                    (category) =>
                      matchesValue(
                        category.id,
                        filters.category
                      ) ||
                      matchesValue(
                        category.name,
                        filters.category
                      )
                  )?.name || filters.category}

                  <X size={13} />
                </button>
              )}
            </div>
          )}

          {/* PRODUCT GRID AND LIST */}

          {showViewToggle &&
          viewMode === "list" &&
          !loading &&
          !error &&
          visibleProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {visibleProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  variant="horizontal"
                  animated={animated}
                  showDescription={true}
                  showStock={true}
                  showWishlist={true}
                  showAddToCart={true}
                />
              ))}
            </div>
          ) : (
            <ProductGrid
              products={visibleProducts}
              loading={loading}
              error={error}
              onRetry={onRetry}
              mobileColumns={2}
              tabletColumns={3}
              desktopColumns={showFilters ? 3 : 4}
              gap="medium"
              skeletonCount={6}
              animated={animated}
              emptyTitle="No Products Found"
              emptyDescription={
                brandProducts.length > 0
                  ? "Try changing your selected filters."
                  : `No products are currently available from ${brand.name}.`
              }
              emptyActionLabel="Clear Filters"
              onEmptyAction={
                hasFilters || sort !== "featured"
                  ? clearFilters
                  : undefined
              }
              cardProps={{
                showWishlist: true,
                showAddToCart: true,
                showStock: true,
              }}
            />
          )}

          {/* PAGINATION */}

          {showPagination &&
            !loading &&
            !error &&
            totalProducts > 0 && (
              <div className="space-y-4 border-t border-[#DED9D3] pt-6">
                {totalPages > 1 && (
                  <nav
                    aria-label="Brand product pagination"
                    className="flex flex-wrap items-center justify-center gap-2"
                  >
                    {/* PREVIOUS */}

                    <button
                      type="button"
                      aria-label="Previous page"
                      disabled={currentPage === 1}
                      onClick={() =>
                        handlePageChange(currentPage - 1)
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={19} />
                    </button>

                    {/* PAGE NUMBERS */}

                    {paginationItems.map(
                      (item, index) =>
                        item === "ellipsis" ? (
                          <span
                            key={`ellipsis-${index}`}
                            aria-hidden="true"
                            className="px-1 text-sm text-[#77716B]"
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            aria-label={`Page ${item}`}
                            aria-current={
                              currentPage === item
                                ? "page"
                                : undefined
                            }
                            onClick={() =>
                              handlePageChange(item)
                            }
                            className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors ${
                              currentPage === item
                                ? "border-[#800020] bg-[#800020] text-white"
                                : "border-[#DED9D3] bg-white text-[#77716B] hover:border-[#800020]"
                            }`}
                          >
                            {item}
                          </button>
                        )
                    )}

                    {/* NEXT */}

                    <button
                      type="button"
                      aria-label="Next page"
                      disabled={currentPage === totalPages}
                      onClick={() =>
                        handlePageChange(currentPage + 1)
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight size={19} />
                    </button>
                  </nav>
                )}

                <p className="text-center text-xs text-[#77716B] sm:text-sm">
                  Page {currentPage} of {totalPages}
                  {" · "}
                  {totalProducts} Products
                </p>
              </div>
            )}
        </div>
      </div>
    </section>
  );
}

export { BrandProducts };