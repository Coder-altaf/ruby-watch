"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  Lightbulb,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import LightsBanner from "./LightsBanner";
import LightsCategories from "./LightsCategories";
import LightsFilter from "./LightsFilter";

import ProductGrid from "@/components/products/ProductGrid";

import ProductSort, {
  sortProductList,
  type ProductSortValue,
} from "@/components/filters/ProductSort";

import { allProducts } from "@/data/products";

import {
  getCategoryBySlug,
  subscribeCategories,
} from "@/services/category.service";

import { filterProducts } from "@/utils/filterProducts";

import type { Category } from "@/types/category";
import type { ProductFilters } from "@/types/filter";

// ==========================================
// PAGE CONFIGURATION
// ==========================================

const CATEGORY_SLUG = "lights";

const DEFAULT_PAGE_SIZE = 12;

// ==========================================
// PAGE PROPS
// ==========================================

export interface LightsPageProps {
  pageSize?: number;

  showBanner?: boolean;
  showCategories?: boolean;
  showFilters?: boolean;
  showSorting?: boolean;
  showPagination?: boolean;

  className?: string;
}

// ==========================================
// DEFAULT FILTERS
// ==========================================

const DEFAULT_FILTERS: ProductFilters = {
  category: CATEGORY_SLUG,
  availability: "all",
  page: 1,
};

// ==========================================
// LIGHTS PAGE COMPONENT
// ==========================================

export default function LightsPage({
  pageSize = DEFAULT_PAGE_SIZE,

  showBanner = true,
  showCategories = true,
  showFilters = true,
  showSorting = true,
  showPagination = true,

  className = "",
}: LightsPageProps) {
  // ========================================
  // STATE
  // ========================================

  const [category, setCategory] =
    useState<Category | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [retryKey, setRetryKey] =
    useState(0);

  const [filters, setFilters] =
    useState<ProductFilters>({
      ...DEFAULT_FILTERS,
    });

  const [sort, setSort] =
    useState<ProductSortValue>("recommended");

  const [page, setPage] =
    useState(1);

  const [mobileFilterOpen, setMobileFilterOpen] =
    useState(false);

  // ========================================
  // LOAD CATEGORY
  // ========================================

  useEffect(() => {
    let mounted = true;
    let requestId = 0;

    const loadCategory = async () => {
      const currentRequest = ++requestId;

      setLoading(true);
      setError(null);

      try {
        const result =
          await getCategoryBySlug(CATEGORY_SLUG);

        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        setCategory(result);
      } catch (err) {
        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load lights."
        );
      } finally {
        if (
          mounted &&
          currentRequest === requestId
        ) {
          setLoading(false);
        }
      }
    };

    void loadCategory();

    const unsubscribe =
      subscribeCategories(() => {
        void loadCategory();
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [retryKey]);

  // ========================================
  // CATEGORY PRODUCTS
  // ========================================

  const lightsProducts = useMemo(() => {
    if (!category) {
      return [];
    }

    return allProducts.filter(
      (product) =>
        product.isActive &&
        product.categoryId === category.id
    );
  }, [category]);

  // ========================================
  // SUBCATEGORY PRODUCT COUNTS
  // ========================================

  const productCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    lightsProducts.forEach((product) => {
      if (!product.subcategoryId) {
        return;
      }

      counts[product.subcategoryId] =
        (counts[product.subcategoryId] ?? 0) + 1;
    });

    return counts;
  }, [lightsProducts]);

  // ========================================
  // FILTER PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    return filterProducts(lightsProducts, {
      ...filters,

      // Products are already category scoped.
      category: undefined,

      // Sorting and pagination handled separately.
      sort: undefined,
      page: undefined,
      limit: undefined,
    });
  }, [lightsProducts, filters]);

  // ========================================
  // SORT PRODUCTS
  // ========================================

  const sortedProducts = useMemo(() => {
    return sortProductList(
      filteredProducts,
      sort
    );
  }, [filteredProducts, sort]);

  // ========================================
  // PAGINATION
  // ========================================

  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : DEFAULT_PAGE_SIZE;

  const totalProducts = sortedProducts.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalProducts / safePageSize)
  );

  const currentPage = Math.min(
    Math.max(1, page),
    totalPages
  );

  const startIndex =
    (currentPage - 1) * safePageSize;

  const visibleProducts = showPagination
    ? sortedProducts.slice(
        startIndex,
        startIndex + safePageSize
      )
    : sortedProducts;

  // ========================================
  // PAGINATION NUMBERS
  // ========================================

  const paginationNumbers = useMemo(() => {
    const numbers = new Set<number>();

    numbers.add(1);
    numbers.add(totalPages);

    for (
      let index = currentPage - 2;
      index <= currentPage + 2;
      index++
    ) {
      if (index >= 1 && index <= totalPages) {
        numbers.add(index);
      }
    }

    return Array.from(numbers).sort(
      (a, b) => a - b
    );
  }, [currentPage, totalPages]);

  // ========================================
  // FILTER HANDLER
  // ========================================

  const handleFilterChange = (
    nextFilters: ProductFilters
  ) => {
    setFilters({
      ...nextFilters,
      category: CATEGORY_SLUG,
      page: 1,
    });

    setPage(1);
  };

  // ========================================
  // SORT HANDLER
  // ========================================

  const handleSortChange = (
    nextSort: ProductSortValue
  ) => {
    setSort(nextSort);
    setPage(1);
  };

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const handleClearFilters = () => {
    setFilters({
      ...DEFAULT_FILTERS,
    });

    setSort("recommended");
    setPage(1);
  };

  // ========================================
  // PAGE CHANGE
  // ========================================

  const handlePageChange = (
    nextPage: number
  ) => {
    const validPage = Math.min(
      Math.max(1, nextPage),
      totalPages
    );

    setPage(validPage);

    document
      .getElementById("category-products")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // ========================================
  // MOBILE FILTER SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (
      !mobileFilterOpen ||
      !showFilters ||
      loading ||
      error ||
      !category?.isActive
    ) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setMobileFilterOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileFilterOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleEscape
      );

      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, [
    mobileFilterOpen,
    showFilters,
    loading,
    error,
    category,
  ]);

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">

        {showBanner && (
          <div className="mb-6 h-[260px] animate-pulse rounded-2xl bg-[#F5ECE5]" />
        )}

        {showCategories && (
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">

            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-xl bg-gray-100"
                />
              )
            )}

          </div>
        )}

        <ProductGrid
          products={[]}
          loading={true}
          skeletonCount={8}
          mobileColumns={2}
          tabletColumns={3}
          desktopColumns={4}
        />

      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">

        <Lightbulb
          size={44}
          className="mb-4 text-[#850A20]"
        />

        <h2 className="text-xl font-semibold text-[#171717]">
          Unable to Load Lights
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetryKey((previous) => previous + 1)
          }
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#850A20] px-5 py-3 text-sm text-white hover:bg-[#650817]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

      </div>
    );
  }

  // ========================================
  // CATEGORY NOT AVAILABLE
  // ========================================

  if (!category || !category.isActive) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">

        <Lightbulb
          size={48}
          className="mb-4 text-[#850A20]"
        />

        <h1 className="text-2xl font-semibold">
          Collection Not Available
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          This collection is currently unavailable.
        </p>

        <Link
          href="/"
          className="mt-5 rounded-lg bg-[#850A20] px-5 py-3 text-sm text-white hover:bg-[#650817]"
        >
          Continue Shopping
        </Link>

      </div>
    );
  }

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <main
      className={`w-full bg-white ${className}`}
    >
      <div className="mx-auto max-w-[1440px] px-3 py-4 sm:px-5 lg:px-8 lg:py-6">

        {/* =================================
            LIGHTS BANNER
        ================================= */}

        {showBanner && (
          <LightsBanner
            category={category}
            productCount={lightsProducts.length}
            height="compact"
            showBreadcrumb={true}
            showDescription={true}
            showProductCount={true}
            showButton={true}
          />
        )}

        {/* =================================
            LIGHTS SUBCATEGORIES
        ================================= */}

        {showCategories && (
          <LightsCategories
            categoryId={category.id}
            productCounts={productCounts}
            showProductCount={true}
            showDescription={false}
            showEmptyState={false}
            layout="compact"
          />
        )}

        {/* =================================
            PRODUCT SECTION
        ================================= */}

        <section
          id="category-products"
          className="scroll-mt-40 py-4 lg:py-6"
        >

          {/* SECTION HEADER */}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">

            <div>
              <h2 className="font-serif text-xl font-bold text-[#171717] sm:text-2xl">
                All Lights
              </h2>

              <p
                aria-live="polite"
                className="mt-1 text-xs text-gray-500 sm:text-sm"
              >
                {totalProducts}{" "}
                {totalProducts === 1
                  ? "Product"
                  : "Products"}{" "}
                Found
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              {/* MOBILE FILTER BUTTON */}

              {showFilters && (
                <button
                  type="button"
                  onClick={() =>
                    setMobileFilterOpen(true)
                  }
                  aria-expanded={mobileFilterOpen}
                  aria-controls={
                    mobileFilterOpen
                      ? "mobile-lights-filters"
                      : undefined
                  }
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-200 px-3 text-xs font-medium hover:border-[#850A20] hover:text-[#850A20] lg:hidden"
                >
                  <SlidersHorizontal size={16} />
                  Filters
                </button>
              )}

              {/* PRODUCT SORTING */}

              {showSorting && (
                <ProductSort
                  value={sort}
                  onChange={handleSortChange}
                  showProductCount={false}
                  showLabel={true}
                />
              )}

            </div>

          </div>

          {/* =================================
              FILTER AND PRODUCT LAYOUT
          ================================= */}

          <div
            className={`grid items-start gap-4 lg:gap-5 ${
              showFilters
                ? "lg:grid-cols-[240px_minmax(0,1fr)]"
                : "grid-cols-1"
            }`}
          >

            {/* DESKTOP FILTER SIDEBAR */}

            {showFilters && (
              <aside className="hidden min-w-0 lg:block">

                <LightsFilter
                  categoryId={category.id}
                  products={lightsProducts}
                  filters={filters}
                  onChange={handleFilterChange}
                  resultCount={totalProducts}
                  showHeader={true}
                  showClearButton={true}
                  showFooter={true}
                  sticky={false}
                />

              </aside>
            )}

            {/* PRODUCT GRID */}

            <div className="min-w-0">

              <ProductGrid
                products={visibleProducts}
                mobileColumns={2}
                tabletColumns={3}
                desktopColumns={4}
                gap="small"
                animated={true}
                emptyTitle="No Lights Found"
                emptyDescription="Try changing your filters to discover more lighting products."
                emptyActionLabel="Clear Filters"
                onEmptyAction={handleClearFilters}
                cardProps={{
                  variant: "compact",
                  showBadge: true,
                  showBrand: true,
                  showPrice: true,
                  showRating: true,
                  showStock: true,
                  showWishlist: true,
                  showAddToCart: true,
                  showQuickView: true,
                  showDescription: false,
                }}
              />

              {/* =================================
                  PAGINATION
              ================================= */}

              {showPagination && totalPages > 1 && (
                <div className="mt-6 flex flex-col items-center gap-3 border-t border-gray-100 pt-5">

                  <p className="text-xs text-gray-500">
                    Showing {startIndex + 1}–
                    {Math.min(
                      startIndex + safePageSize,
                      totalProducts
                    )}{" "}
                    of {totalProducts} products
                  </p>

                  <nav
                    aria-label="Product pagination"
                    className="flex flex-wrap items-center justify-center gap-2"
                  >

                    {/* PREVIOUS PAGE */}

                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() =>
                        handlePageChange(
                          currentPage - 1
                        )
                      }
                      aria-label="Previous page"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:border-[#850A20] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    {/* PAGE NUMBERS */}

                    {paginationNumbers.map(
                      (pageNumber, index) => (
                        <div
                          key={pageNumber}
                          className="flex items-center gap-2"
                        >

                          {index > 0 &&
                            pageNumber -
                              paginationNumbers[index - 1] >
                              1 && (
                              <span className="px-1 text-sm text-gray-400">
                                ...
                              </span>
                            )}

                          <button
                            type="button"
                            onClick={() =>
                              handlePageChange(pageNumber)
                            }
                            aria-label={`Page ${pageNumber}`}
                            aria-current={
                              currentPage === pageNumber
                                ? "page"
                                : undefined
                            }
                            className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium transition-colors ${
                              currentPage === pageNumber
                                ? "border-[#850A20] bg-[#850A20] text-white"
                                : "border-gray-200 bg-white text-gray-700 hover:border-[#850A20] hover:text-[#850A20]"
                            }`}
                          >
                            {pageNumber}
                          </button>

                        </div>
                      )
                    )}

                    {/* NEXT PAGE */}

                    <button
                      type="button"
                      disabled={
                        currentPage === totalPages
                      }
                      onClick={() =>
                        handlePageChange(
                          currentPage + 1
                        )
                      }
                      aria-label="Next page"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:border-[#850A20] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight size={17} />
                    </button>

                  </nav>

                </div>
              )}

            </div>

          </div>

        </section>

      </div>

      {/* =================================
          MOBILE FILTER DRAWER
      ================================= */}

      {showFilters && mobileFilterOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">

          {/* BACKDROP */}

          <button
            type="button"
            aria-label="Close filters"
            tabIndex={-1}
            onClick={() =>
              setMobileFilterOpen(false)
            }
            className="absolute inset-0 bg-black/50"
          />

          {/* FILTER PANEL */}

          <div
            id="mobile-lights-filters"
            role="dialog"
            aria-modal="true"
            aria-label="Filter lights"
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-[340px] flex-col bg-white shadow-2xl"
          >

            {/* DRAWER HEADER */}

            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">

              <h2 className="font-semibold text-[#171717]">
                Filter Lights
              </h2>

              <button
                type="button"
                autoFocus
                onClick={() =>
                  setMobileFilterOpen(false)
                }
                aria-label="Close filter drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <X size={19} />
              </button>

            </div>

            {/* DRAWER CONTENT */}

            <div className="flex-1 overflow-y-auto overscroll-contain p-3">

              <LightsFilter
                categoryId={category.id}
                products={lightsProducts}
                filters={filters}
                onChange={handleFilterChange}
                resultCount={totalProducts}
                showHeader={false}
                showFooter={false}
                sticky={false}
              />

            </div>

            {/* DRAWER FOOTER */}

            <div className="grid grid-cols-2 gap-3 border-t border-gray-200 bg-white p-4">

              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-11 rounded-lg border border-[#850A20] text-sm font-medium text-[#850A20]"
              >
                Clear All
              </button>

              <button
                type="button"
                onClick={() =>
                  setMobileFilterOpen(false)
                }
                className="min-h-11 rounded-lg bg-[#850A20] px-2 text-sm font-medium text-white hover:bg-[#650817]"
              >
                Show {totalProducts} Products
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}