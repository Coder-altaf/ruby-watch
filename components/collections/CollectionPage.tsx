"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";

import {
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ArrowLeft,
  Layers3,
  Package,
  Search,
  X,
  LayoutGrid,
  List,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

// ==========================================
// SERVICES
// ==========================================

import {
  getCollectionBySlug,
  getCollectionProducts,
  getCollections,
  subscribeCollections,
} from "@/services/collection.service";

// ==========================================
// PRODUCT COMPONENTS
// ==========================================

import ProductGrid from "@/components/products/ProductGrid";
import ProductCard from "@/components/products/ProductCard";

// ==========================================
// FILTER COMPONENTS
// ==========================================

import FilterSidebar from "@/components/filters/FilterSidebar";
import MobileFilter from "@/components/filters/MobileFilter";

// ==========================================
// COLLECTION COMPONENTS
// ==========================================

import CollectionBanner from "./CollectionBanner";

import CollectionGrid, { type CollectionGridItem } from "./CollectionGrid";

// ==========================================
// TYPES
// ==========================================

import type { Collection } from "@/types/collection";
import type { Product } from "@/types/product";

import type { ProductFilters, ProductSort } from "@/types/filter";

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface CollectionPageProps {
  slug: string;

  pageSize?: number;

  showFilters?: boolean;
  showSorting?: boolean;
  showSearch?: boolean;
  showRelatedCollections?: boolean;

  animated?: boolean;
}

type ViewMode = "grid" | "list";

type PageStatus = "loading" | "ready" | "not-found" | "error";

interface CollectionPageState {
  status: PageStatus;

  collection: Collection | null;

  products: Product[];

  relatedCollections: CollectionGridItem[];

  error: string | null;
}

// ==========================================
// CONSTANTS
// ==========================================

const SORT_OPTIONS: {
  label: string;
  value: ProductSort;
}[] = [
  {
    label: "Featured",
    value: "featured",
  },
  {
    label: "Newest Arrivals",
    value: "newest",
  },
  {
    label: "Price: Low to High",
    value: "price-low",
  },
  {
    label: "Price: High to Low",
    value: "price-high",
  },
  {
    label: "Highest Rated",
    value: "rating",
  },
  {
    label: "Best Selling",
    value: "best-selling",
  },
  {
    label: "Name: A–Z",
    value: "name-asc",
  },
  {
    label: "Name: Z–A",
    value: "name-desc",
  },
];

const PAGE_SIZE_OPTIONS = [12, 24, 36, 48];

const INITIAL_STATE: CollectionPageState = {
  status: "loading",

  collection: null,

  products: [],

  relatedCollections: [],

  error: null,
};

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function normalizeSlug(value: string): string {
  return normalizeText(value);
}

// ==========================================
// GET ACTIVE UNIQUE PRODUCTS
// ==========================================

function getUniqueProducts(products: Product[]): Product[] {
  const unique = new Map<string, Product>();

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    if (!unique.has(product.id)) {
      unique.set(product.id, product);
    }
  }

  return Array.from(unique.values());
}

// ==========================================
// PAGINATION HELPER
// ==========================================

type PaginationItem = number | "ellipsis";

function getPaginationItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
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
// COLLECTION PAGE SKELETON
// ==========================================

export function CollectionPageSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading collection"
      className="min-h-screen bg-[#F5F1EC]"
    >
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6 lg:px-10">
        {/* BREADCRUMB SKELETON */}

        <div className="h-4 w-52 rounded bg-[#DED9D3] motion-safe:animate-pulse" />

        {/* BANNER SKELETON */}

        <div className="flex min-h-[360px] flex-col justify-end space-y-4 rounded-3xl bg-[#DED9D3] p-6 motion-safe:animate-pulse sm:min-h-[440px] sm:p-8 lg:min-h-[500px]">
          <div className="h-4 w-32 rounded bg-white/60" />

          <div className="h-12 w-2/3 rounded-xl bg-white/70" />

          <div className="h-4 w-3/4 rounded bg-white/60" />

          <div className="h-12 w-40 rounded-xl bg-white/70" />
        </div>

        {/* PRODUCTS SKELETON */}

        <ProductGrid
          products={[]}
          loading={true}
          skeletonCount={8}
          mobileColumns={2}
          tabletColumns={3}
          desktopColumns={4}
        />
      </div>
    </main>
  );
}

// ==========================================
// ERROR AND NOT FOUND STATE
// ==========================================

interface CollectionMessageProps {
  type: "error" | "not-found";

  message?: string;

  onRetry?: () => void;
}

function CollectionMessage({ type, message, onRetry }: CollectionMessageProps) {
  const isError = type === "error";

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F1EC] px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-[#DED9D3] bg-white p-6 text-center sm:p-12">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#F5F1EC]">
          {isError ? (
            <AlertCircle
              size={42}
              strokeWidth={1.4}
              className="text-[#800020]"
            />
          ) : (
            <Layers3 size={42} strokeWidth={1.4} className="text-[#A67C32]" />
          )}
        </div>

        <h1 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
          {isError ? "Something Went Wrong" : "Collection Not Found"}
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#77716B]">
          {message ||
            (isError
              ? "Unable to load this collection. Please try again."
              : "This collection is unavailable or may no longer be active.")}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {isError && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-xl bg-[#800020] px-5 py-3 text-sm font-semibold text-white hover:bg-[#650019]"
            >
              <RotateCcw size={17} />
              Try Again
            </button>
          )}

          <Link
            href="/collections"
            className="inline-flex items-center gap-2 rounded-xl border border-[#DED9D3] px-5 py-3 text-sm font-semibold text-[#800020] transition-colors hover:bg-[#F5F1EC]"
          >
            <ArrowLeft size={17} />
            All Collections
          </Link>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// MAIN COLLECTION PAGE
// ==========================================

export default function CollectionPage(props: CollectionPageProps) {
  return <CollectionPageContent key={props.slug} {...props} />;
}

// ==========================================
// COLLECTION PAGE CONTENT
// ==========================================

function CollectionPageContent({
  slug,

  pageSize = 12,

  showFilters = true,

  showSorting = true,

  showSearch = true,

  showRelatedCollections = true,

  animated = true,
}: CollectionPageProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // ========================================
  // STATE MANAGEMENT
  // ========================================

  const [state, setState] = useState<CollectionPageState>(INITIAL_STATE);

  const [filters, setFilters] = useState<ProductFilters>({});

  const [sort, setSort] = useState<ProductSort | "default">("default");

  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [page, setPage] = useState(1);

  const [productsPerPage, setProductsPerPage] = useState(pageSize);

  const [retryCount, setRetryCount] = useState(0);

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  const [filterLoading, setFilterLoading] = useState(false);

  const [filterError, setFilterError] = useState<string | null>(null);

  const [filterRetry, setFilterRetry] = useState(0);

  const collectionSlug = normalizeSlug(slug);

  const safePageSize = Number.isFinite(productsPerPage)
    ? Math.min(100, Math.max(1, Math.floor(productsPerPage)))
    : 12;

  // ========================================
  // LOAD COLLECTION DATA
  // ========================================

  useEffect(() => {
    let cancelled = false;

    let requestId = 0;

    const loadCollection = async (showLoader = false) => {
      const currentRequest = ++requestId;

      if (showLoader) {
        setState({
          ...INITIAL_STATE,
        });
      }

      try {
        const collection = await getCollectionBySlug(collectionSlug);

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        // COLLECTION NOT FOUND

        if (!collection) {
          setState({
            ...INITIAL_STATE,

            status: "not-found",
          });

          return;
        }

        // LOAD PRODUCTS AND COLLECTIONS

        const [products, collections] = await Promise.all([
          getCollectionProducts(collectionSlug),

          showRelatedCollections ? getCollections() : Promise.resolve([]),
        ]);

        const activeProducts = getUniqueProducts(products);

        // RELATED COLLECTIONS

        const relatedCollections = collections
          .filter((item) => item.isActive && item.id !== collection.id)
          .sort(
            (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
          )
          .slice(0, 3);

        const relatedItems: CollectionGridItem[] = await Promise.all(
          relatedCollections.map(async (item) => {
            try {
              const relatedProducts = await getCollectionProducts(item.slug);

              return {
                collection: item,

                productCount: getUniqueProducts(relatedProducts).length,
              };
            } catch {
              return {
                collection: item,
              };
            }
          }),
        );

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        if (showLoader) {
          setFilteredProducts(activeProducts);

          setFilterError(null);
        }

        setState({
          status: "ready",

          collection,

          products: activeProducts,

          relatedCollections: relatedItems,

          error: null,
        });
      } catch (error) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setState({
          ...INITIAL_STATE,

          status: "error",

          error:
            error instanceof Error
              ? error.message
              : "Unable to load collection.",
        });
      }
    };

    void loadCollection(true);

    // LIVE DATABASE UPDATES

    const unsubscribe = subscribeCollections(() => {
      void loadCollection(false);
    });

    // SCHEDULED COLLECTION VISIBILITY

    const timer = window.setInterval(() => {
      void loadCollection(false);
    }, 60000);

    return () => {
      cancelled = true;

      unsubscribe();

      window.clearInterval(timer);
    };
  }, [collectionSlug, retryCount, showRelatedCollections]);

  // ========================================
  // FILTER AND SORT PRODUCTS
  // ========================================

  useEffect(() => {
    if (state.status !== "ready") {
      return;
    }

    let cancelled = false;

    const loadFilteredProducts = async () => {
      setFilterLoading(true);

      setFilterError(null);

      try {
        const requestFilters: ProductFilters = {
          ...filters,

          sort: sort === "default" ? undefined : sort,

          page: undefined,

          limit: undefined,
        };

        const products = await getCollectionProducts(
          collectionSlug,
          requestFilters,
        );

        if (cancelled) {
          return;
        }

        setFilteredProducts(getUniqueProducts(products));
      } catch (error) {
        if (cancelled) {
          return;
        }

        setFilteredProducts([]);

        setFilterError(
          error instanceof Error ? error.message : "Unable to filter products.",
        );
      } finally {
        if (!cancelled) {
          setFilterLoading(false);
        }
      }
    };

    // DEBOUNCE SEARCH AND FILTER REQUESTS

    const timer = window.setTimeout(() => {
      void loadFilteredProducts();
    }, 200);

    return () => {
      cancelled = true;

      window.clearTimeout(timer);
    };
  }, [
    collectionSlug,
    state.status,
    state.products,
    filters,
    sort,
    filterRetry,
  ]);

  // ========================================
  // DYNAMIC CATEGORY OPTIONS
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

    for (const product of state.products) {
      const existing = map.get(product.categoryId);

      if (existing) {
        existing.count++;
      } else {
        map.set(product.categoryId, {
          id: product.categoryId,

          name: product.category,

          count: 1,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [state.products]);

  // ========================================
  // ACTIVE FILTER COUNT
  // ========================================

  const activeFilterCount = useMemo(() => {
    let count = 0;

    if (filters.search?.trim()) {
      count++;
    }

    if (filters.category) {
      count++;
    }

    if (filters.subcategory) {
      count++;
    }

    count += filters.brands?.length ?? 0;

    count += filters.genders?.length ?? 0;

    count += filters.colors?.length ?? 0;

    count += filters.sizes?.length ?? 0;

    count += filters.materials?.length ?? 0;

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      count++;
    }

    if (filters.minRating !== undefined) {
      count++;
    }

    if (filters.minDiscount !== undefined) {
      count++;
    }

    if (filters.availability && filters.availability !== "all") {
      count++;
    }

    for (const value of Object.values(filters.attributes ?? {})) {
      if (Array.isArray(value)) {
        count += value.length;
      } else if (typeof value === "object" && value !== null) {
        if (value.min !== undefined || value.max !== undefined) {
          count++;
        }
      } else {
        count++;
      }
    }

    return count;
  }, [filters]);

  // ========================================
  // PAGINATION
  // ========================================

  const totalProducts = filteredProducts.length;

  const totalPages = Math.max(
    1,

    Math.ceil(totalProducts / safePageSize),
  );

  const currentPage = Math.max(
    1,

    Math.min(page, totalPages),
  );

  const startIndex = (currentPage - 1) * safePageSize;

  const visibleProducts = useMemo(
    () => filteredProducts.slice(startIndex, startIndex + safePageSize),

    [filteredProducts, startIndex, safePageSize],
  );

  const paginationItems = getPaginationItems(currentPage, totalPages);

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleFiltersChange = (nextFilters: ProductFilters) => {
    setFilters(nextFilters);

    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    handleFiltersChange({
      ...filters,

      search: value || undefined,
    });
  };

  const handleCategoryChange = (categoryId: string) => {
    const nextFilters = {
      ...filters,

      category: categoryId || undefined,

      subcategory: undefined,

      categories: undefined,

      subcategories: undefined,

      attributes: undefined,
    };

    handleFiltersChange(nextFilters);
  };

  const handleSortChange = (value: ProductSort | "default") => {
    setSort(value);

    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});

    setSort("default");

    setPage(1);
  };

  // ========================================
  // PAGE SIZE HANDLER
  // ========================================

  const handlePageSizeChange = (value: number) => {
    if (!PAGE_SIZE_OPTIONS.includes(value)) {
      return;
    }

    setProductsPerPage(value);

    setPage(1);
  };

  // ========================================
  // PAGE CHANGE HANDLER
  // ========================================

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }

    setPage(nextPage);

    sectionRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",

      block: "start",
    });
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (state.status === "loading") {
    return <CollectionPageSkeleton />;
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (state.status === "error") {
    return (
      <CollectionMessage
        type="error"
        message={state.error ?? undefined}
        onRetry={() => setRetryCount((previous) => previous + 1)}
      />
    );
  }

  // ========================================
  // NOT FOUND STATE
  // ========================================

  if (state.status === "not-found" || !state.collection) {
    return <CollectionMessage type="not-found" />;
  }

  const collection = state.collection;

  // ========================================
  // FILTER SIDEBAR PROPS
  // ========================================

  const sidebarProps = {
    products: state.products,

    filters,

    onChange: handleFiltersChange,

    categoryId: filters.category,

    resultCount: totalProducts,

    title: "Filters",

    description: `Refine your ${collection.name} collection.`,
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-[#F5F1EC]">
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-5 sm:px-6 lg:px-10">
        {/* =================================
            REUSABLE COLLECTION BANNER
        ================================= */}

        <CollectionBanner
          collection={collection}
          productCount={state.products.length}
          showBreadcrumb={true}
          showDescription={true}
          showProductCount={true}
          showShopButton={true}
          showBackButton={true}
          productsSectionId="collection-products"
          animated={animated}
        />

        {/* =================================
            COLLECTION PRODUCTS SECTION
        ================================= */}

        <section
          ref={sectionRef}
          id="collection-products"
          className="scroll-mt-32 space-y-6 py-5 sm:py-8"
        >
          {/* SECTION HEADER */}

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
              Explore Your Style
            </p>

            <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl lg:text-4xl">
              {collection.name} Products
            </h2>

            <p className="text-sm leading-6 text-[#77716B]">
              Discover products from our exclusive collection.
            </p>
          </div>

          {/* =================================
              DYNAMIC CATEGORY FILTERS
          ================================= */}

          {categories.length > 1 && (
            <div className="space-y-4 rounded-2xl border border-[#DED9D3] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-[#0D0D0D]">
                Shop by Category
              </h3>

              <div className="flex flex-wrap gap-2">
                {/* ALL PRODUCTS */}

                <button
                  type="button"
                  aria-pressed={!filters.category}
                  onClick={() => handleCategoryChange("")}
                  className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                    !filters.category
                      ? "border-[#800020] bg-[#800020] text-white"
                      : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                  }`}
                >
                  All Products ({state.products.length})
                </button>

                {/* CATEGORY BUTTONS */}

                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={filters.category === category.id}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                      filters.category === category.id
                        ? "border-[#800020] bg-[#800020] text-white"
                        : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                    }`}
                  >
                    {category.name} ({category.count})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* =================================
              SHOPPING LAYOUT
          ================================= */}

          <div
            className={`grid items-start gap-6 ${
              showFilters
                ? "lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)]"
                : "grid-cols-1"
            }`}
          >
            {/* DESKTOP FILTER SIDEBAR */}

            {showFilters && (
              <aside className="hidden min-w-0 lg:block">
                <FilterSidebar {...sidebarProps} />
              </aside>
            )}

            {/* PRODUCTS CONTENT */}

            <div className="min-w-0 space-y-5">
              {/* =================================
                  PRODUCT TOOLBAR
              ================================= */}

              <div className="space-y-4 rounded-2xl border border-[#DED9D3] bg-white p-4">
                {/* PRODUCT SEARCH */}

                {showSearch && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/50 px-4 focus-within:border-[#800020]">
                    <Search size={19} className="shrink-0 text-[#A67C32]" />

                    <input
                      type="search"
                      aria-label="Search collection products"
                      placeholder="Search collection products..."
                      value={filters.search ?? ""}
                      onChange={(event) =>
                        handleSearchChange(event.target.value)
                      }
                      className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#0D0D0D] outline-none [&::-webkit-search-cancel-button]:hidden"
                    />

                    {filters.search && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => handleSearchChange("")}
                        className="text-[#77716B] hover:text-[#800020]"
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>
                )}

                {/* =================================
                    TOOLBAR CONTROLS
                ================================= */}

                <div className="flex flex-wrap items-center gap-3">
                  {/* MOBILE FILTER */}

                  {showFilters && (
                    <div className="lg:hidden">
                      <MobileFilter {...sidebarProps} />
                    </div>
                  )}

                  {/* PRODUCT SORTING */}

                  {showSorting && (
                    <div className="flex min-w-0 flex-1 basis-40 items-center gap-2">
                      <label
                        htmlFor="collection-sort"
                        className="shrink-0 text-xs text-[#77716B]"
                      >
                        Sort by:
                      </label>

                      <select
                        id="collection-sort"
                        value={sort}
                        onChange={(event) =>
                          handleSortChange(
                            event.target.value as ProductSort | "default",
                          )
                        }
                        className="min-w-0 flex-1 rounded-xl border border-[#DED9D3] bg-white px-3 py-3 text-xs text-[#0D0D0D] outline-none focus:border-[#800020] sm:text-sm"
                      >
                        <option value="default">Default Order</option>

                        {SORT_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* PRODUCTS PER PAGE */}

                  <div className="flex shrink-0 items-center gap-2">
                    <label
                      htmlFor="collection-page-size"
                      className="text-xs text-[#77716B]"
                    >
                      Show:
                    </label>

                    <select
                      id="collection-page-size"
                      value={safePageSize}
                      onChange={(event) =>
                        handlePageSizeChange(Number(event.target.value))
                      }
                      className="rounded-xl border border-[#DED9D3] bg-white px-3 py-3 text-sm outline-none focus:border-[#800020]"
                    >
                      {!PAGE_SIZE_OPTIONS.includes(safePageSize) && (
                        <option value={safePageSize}>{safePageSize}</option>
                      )}

                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* GRID AND LIST VIEW */}

                  <div className="flex shrink-0 gap-1 rounded-xl border border-[#DED9D3] p-1">
                    <button
                      type="button"
                      aria-label="Grid view"
                      aria-pressed={viewMode === "grid"}
                      onClick={() => setViewMode("grid")}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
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
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        viewMode === "list"
                          ? "bg-[#800020] text-white"
                          : "text-[#77716B] hover:bg-[#F5F1EC]"
                      }`}
                    >
                      <List size={19} />
                    </button>
                  </div>
                </div>

                {/* =================================
                    PRODUCT RESULT COUNT
                ================================= */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED9D3] pt-4">
                  <div
                    aria-live="polite"
                    className="flex items-center gap-2 text-xs text-[#77716B] sm:text-sm"
                  >
                    <Package size={17} className="text-[#A67C32]" />

                    {filterLoading ? (
                      <span>Loading products...</span>
                    ) : filterError ? (
                      <span>Unable to load products</span>
                    ) : totalProducts > 0 ? (
                      <span>
                        Showing{" "}
                        <strong className="text-[#800020]">
                          {startIndex + 1}–{startIndex + visibleProducts.length}
                        </strong>{" "}
                        of {totalProducts} products
                      </span>
                    ) : (
                      <span>No products found</span>
                    )}
                  </div>

                  {/* CLEAR ALL FILTERS */}

                  {(activeFilterCount > 0 || sort !== "default") && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#800020] hover:bg-[#F5F1EC]"
                    >
                      <RotateCcw size={14} />
                      Clear All
                      {activeFilterCount > 0 && ` (${activeFilterCount})`}
                    </button>
                  )}
                </div>
              </div>

              {/* =================================
                  ACTIVE FILTER SUMMARY
              ================================= */}

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DED9D3] bg-white p-3">
                  <span className="text-xs font-semibold text-[#800020]">
                    {activeFilterCount} Active Filters
                  </span>

                  {/* SEARCH FILTER CHIP */}

                  {filters.search && (
                    <button
                      type="button"
                      aria-label="Remove search filter"
                      onClick={() => handleSearchChange("")}
                      className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#F5F1EC] px-3 py-2 text-xs text-[#800020]"
                    >
                      <span className="max-w-40 truncate">
                        {filters.search}
                      </span>

                      <X size={13} />
                    </button>
                  )}

                  {/* CATEGORY FILTER CHIP */}

                  {filters.category && (
                    <button
                      type="button"
                      aria-label="Remove category filter"
                      onClick={() => handleCategoryChange("")}
                      className="inline-flex items-center gap-2 rounded-full bg-[#F5F1EC] px-3 py-2 text-xs text-[#800020]"
                    >
                      {categories.find(
                        (category) => category.id === filters.category,
                      )?.name || filters.category}

                      <X size={13} />
                    </button>
                  )}
                </div>
              )}

              {/* =================================
                  PRODUCTS GRID AND LIST VIEW
              ================================= */}

              {viewMode === "list" &&
              !filterLoading &&
              !filterError &&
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
                  loading={filterLoading}
                  error={filterError}
                  onRetry={() => setFilterRetry((previous) => previous + 1)}
                  skeletonCount={6}
                  mobileColumns={2}
                  tabletColumns={3}
                  desktopColumns={showFilters ? 3 : 4}
                  gap="medium"
                  animated={animated}
                  emptyTitle="No Products Found"
                  emptyDescription={
                    state.products.length > 0
                      ? "Try changing your selected filters."
                      : "No products are currently available in this collection."
                  }
                  emptyActionLabel="Clear Filters"
                  onEmptyAction={
                    activeFilterCount > 0 || sort !== "default"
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

              {/* =================================
                  DYNAMIC PAGINATION
              ================================= */}

              {!filterLoading && !filterError && totalProducts > 0 && (
                <div className="space-y-4 border-t border-[#DED9D3] pt-6">
                  {totalPages > 1 && (
                    <nav
                      aria-label="Collection product pagination"
                      className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
                    >
                      {/* PREVIOUS PAGE */}

                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft size={19} />
                      </button>

                      {/* PAGE NUMBERS */}

                      {paginationItems.map((item, index) => {
                        if (item === "ellipsis") {
                          return (
                            <span
                              key={`ellipsis-${index}`}
                              aria-hidden="true"
                              className="px-1 text-sm text-[#77716B]"
                            >
                              ...
                            </span>
                          );
                        }

                        return (
                          <button
                            key={item}
                            type="button"
                            aria-label={`Page ${item}`}
                            aria-current={
                              item === currentPage ? "page" : undefined
                            }
                            onClick={() => handlePageChange(item)}
                            className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors ${
                              item === currentPage
                                ? "border-[#800020] bg-[#800020] text-white"
                                : "border-[#DED9D3] bg-white text-[#77716B] hover:border-[#800020]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}

                      {/* NEXT PAGE */}

                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:border-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight size={19} />
                      </button>
                    </nav>
                  )}

                  <p
                    aria-live="polite"
                    className="text-center text-xs text-[#77716B] sm:text-sm"
                  >
                    Page {currentPage} of {totalPages}
                    {" · "}
                    {totalProducts} Products
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* =================================
            RELATED COLLECTIONS
        ================================= */}

        {showRelatedCollections && state.relatedCollections.length > 0 && (
          <section className="space-y-6 border-t border-[#DED9D3] py-10 sm:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
                  Discover More
                </p>

                <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
                  Explore Other Collections
                </h2>

                <p className="text-sm text-[#77716B]">
                  Find more styles you&apos;ll love.
                </p>
              </div>

              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#800020] hover:underline"
              >
                View All Collections
                <ArrowRight size={17} />
              </Link>
            </div>

            <CollectionGrid
              items={state.relatedCollections}
              mobileColumns={1}
              tabletColumns={2}
              desktopColumns={3}
              gap="medium"
              animated={animated}
              priorityCount={0}
              cardProps={{
                variant: "compact",

                showDescription: false,

                showProductCount: true,

                showButton: true,
              }}
            />
          </section>
        )}

        {/* =================================
            CONTINUE SHOPPING
        ================================= */}

        <section className="pb-10">
          <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-[#DED9D3] bg-white p-6 text-center sm:p-8 md:flex-row md:text-left">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-[#0D0D0D]">
                Find Your Perfect Style
              </h2>

              <p className="text-sm leading-6 text-[#77716B]">
                Discover more products across all our categories.
              </p>
            </div>

            <Link
              href="/categories"
              className="inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-[#800020] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#650019] sm:w-auto"
            >
              Continue Shopping
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export { CollectionPage };
