"use client";

import {
  useMemo,
  useRef,
  useState,
} from "react";

import {
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
} from "lucide-react";

import ProductGrid from "@/components/products/ProductGrid";

import FilterSidebar from "@/components/filters/FilterSidebar";

import ProductSort, {
  sortProductList,
  type ProductSortValue,
} from "@/components/filters/ProductSort";

import { allProducts } from "@/data/products";

import { filterProducts } from "@/utils/filterProducts";

import type { Category } from "@/types/category";
import type { Subcategory } from "@/types/subcategory";
import type { ProductFilters } from "@/types/filter";

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface SubcategoryProductsProps {
  category: Category;
  subcategory: Subcategory;

  pageSize?: number;

  showFilters?: boolean;
  showSorting?: boolean;
  showPagination?: boolean;

  className?: string;
}

// ==========================================
// FILTER VISIBILITY
// ==========================================

const FILTER_VISIBILITY = {
  category: false,
  subcategory: false,

  price: true,
  brand: true,
  gender: true,
  color: true,
  size: true,
  material: true,
  availability: true,
  rating: true,
  discount: true,
  attributes: true,
};

// ==========================================
// DEFAULT FILTERS
// ==========================================

function getDefaultFilters(
  category: Category,
  subcategory: Subcategory,
): ProductFilters {
  return {
    category: category.slug,
    subcategory: subcategory.slug,

    availability: "all",

    page: 1,
  };
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SubcategoryProducts(
  props: SubcategoryProductsProps,
) {
  return (
    <SubcategoryProductsContent
      key={`${props.category.id}/${props.subcategory.id}`}
      {...props}
    />
  );
}

// ==========================================
// PRODUCTS CONTENT
// ==========================================

function SubcategoryProductsContent({
  category,
  subcategory,

  pageSize = 12,

  showFilters = true,
  showSorting = true,
  showPagination = true,

  className = "",
}: SubcategoryProductsProps) {
  // ========================================
  // STATE
  // ========================================

  const [filters, setFilters] =
    useState<ProductFilters>(() =>
      getDefaultFilters(
        category,
        subcategory,
      ),
    );

  const [sort, setSort] =
    useState<ProductSortValue>(
      "recommended",
    );

  const [page, setPage] = useState(1);

  const [mobileFilterOpen, setMobileFilterOpen] =
    useState(false);

  const drawerRef =
    useRef<HTMLDialogElement>(null);

  // ========================================
  // SELECT SUBCATEGORY PRODUCTS
  // ========================================

  const products = useMemo(() => {
    return allProducts.filter(
      (product) =>
        product.isActive &&
        product.categoryId === category.id &&
        product.subcategoryId === subcategory.id,
    );
  }, [category.id, subcategory.id]);

  // ========================================
  // FILTER PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    return filterProducts(products, {
      ...filters,

      // Products are already scoped.
      category: undefined,
      subcategory: undefined,

      // Sorting and pagination handled separately.
      sort: undefined,
      page: undefined,
      limit: undefined,
    });
  }, [products, filters]);

  // ========================================
  // SORT PRODUCTS
  // ========================================

  const sortedProducts = useMemo(() => {
    return sortProductList(
      filteredProducts,
      sort,
    );
  }, [filteredProducts, sort]);

  // ========================================
  // PAGINATION
  // ========================================

  const safePageSize =
    Number.isFinite(pageSize)
      ? Math.min(
          100,
          Math.max(1, Math.floor(pageSize)),
        )
      : 12;

  const totalProducts =
    sortedProducts.length;

  const totalPages = Math.max(
    1,
    Math.ceil(
      totalProducts / safePageSize,
    ),
  );

  const currentPage = Math.min(
    Math.max(1, page),
    totalPages,
  );

  const startIndex =
    (currentPage - 1) * safePageSize;

  const visibleProducts = showPagination
    ? sortedProducts.slice(
        startIndex,
        startIndex + safePageSize,
      )
    : sortedProducts;

  // ========================================
  // FILTER CHANGE
  // ========================================

  function handleFilterChange(
    nextFilters: ProductFilters,
  ) {
    setFilters({
      ...nextFilters,

      category: category.slug,
      subcategory: subcategory.slug,

      page: 1,
    });

    setPage(1);
  }

  // ========================================
  // SORT CHANGE
  // ========================================

  function handleSortChange(
    nextSort: ProductSortValue,
  ) {
    setSort(nextSort);
    setPage(1);
  }

  // ========================================
  // CLEAR FILTERS
  // ========================================

  function handleClearFilters() {
    setFilters(
      getDefaultFilters(
        category,
        subcategory,
      ),
    );

    setSort("recommended");
    setPage(1);
  }

  // ========================================
  // PAGE CHANGE
  // ========================================

  function handlePageChange(
    nextPage: number,
  ) {
    setPage(
      Math.min(
        Math.max(1, nextPage),
        totalPages,
      ),
    );

    document
      .getElementById("subcategory-products")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  // ========================================
  // MOBILE FILTER DRAWER
  // ========================================

  function openMobileFilters() {
    const dialog = drawerRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();

    setMobileFilterOpen(true);
  }

  function closeMobileFilters() {
    drawerRef.current?.close();

    setMobileFilterOpen(false);
  }

  // ========================================
  // FILTER PROPS
  // ========================================

  const filterProps = {
    products,

    filters,

    onChange: handleFilterChange,

    categoryId: category.id,

    subcategoryId: subcategory.id,

    visibility: FILTER_VISIBILITY,

    resultCount: totalProducts,

    showClearButton: true,

    sticky: false,
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={`w-full min-w-0 ${className}`}>

      {/* ==================================
          PRODUCT TOOLBAR
      ================================== */}

      <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DED9D3] bg-white p-2.5 sm:mb-4 sm:p-3">

        <div className="min-w-0">

          <p
            aria-live="polite"
            className="text-xs font-medium text-gray-500 sm:text-sm"
          >
            <span className="font-semibold text-[#800020]">
              {totalProducts}
            </span>{" "}

            {totalProducts === 1
              ? "Product"
              : "Products"}{" "}

            Found
          </p>

        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">

          {/* MOBILE FILTER BUTTON */}

          {showFilters && (
            <button
              type="button"
              onClick={openMobileFilters}
              aria-expanded={mobileFilterOpen}
              aria-controls="subcategory-filter-drawer"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#DED9D3] px-3 py-2 text-xs font-semibold text-[#800020] transition hover:bg-[#F5F1EC] lg:hidden"
            >

              <SlidersHorizontal size={15} />

              Filters

            </button>
          )}

          {/* SORTING */}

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

      {/* ==================================
          MAIN PRODUCT LAYOUT
      ================================== */}

      <div
        className={`grid min-w-0 items-start gap-3 sm:gap-4 ${
          showFilters
            ? "lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]"
            : "grid-cols-1"
        }`}
      >

        {/* DESKTOP FILTER SIDEBAR */}

        {showFilters && (
          <aside
            aria-label="Product filters"
            className="hidden min-w-0 lg:block"
          >

            <FilterSidebar
              {...filterProps}
              title="Filters"
              description={`Find your favourite ${subcategory.name.toLowerCase()}.`}
              showHeader={true}
              showFooter={true}
            />

          </aside>
        )}

        {/* ==================================
            PRODUCT GRID
        ================================== */}

        <div className="min-w-0">

          <ProductGrid
            products={visibleProducts}
            mobileColumns={2}
            tabletColumns={3}
            desktopColumns={4}
            gap="small"
            animated={true}
            emptyTitle="No Products Found"
            emptyDescription={
              products.length === 0
                ? "Products will appear here when this collection is updated."
                : "Try changing your selected filters."
            }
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

          {/* ==================================
              PAGINATION
          ================================== */}

          {showPagination && totalPages > 1 && (
            <div className="mt-4 flex flex-col items-center gap-3 border-t border-[#DED9D3] pt-4">

              <p className="text-xs text-gray-500">
                Showing {startIndex + 1}–

                {Math.min(
                  startIndex + safePageSize,
                  totalProducts,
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
                      currentPage - 1,
                    )
                  }
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-40"
                >

                  <ChevronLeft size={16} />

                </button>

                {/* PAGE NUMBER */}

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                )
                  .filter(
                    (pageNumber) =>
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      Math.abs(
                        pageNumber - currentPage,
                      ) <= 2,
                  )
                  .map((pageNumber, index, pages) => (
                    <div
                      key={pageNumber}
                      className="flex items-center gap-2"
                    >

                      {index > 0 &&
                        pageNumber - pages[index - 1] > 1 && (
                          <span className="text-xs text-gray-400">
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
                        className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${
                          currentPage === pageNumber
                            ? "border-[#800020] bg-[#800020] text-white"
                            : "border-[#DED9D3] bg-white text-gray-600 hover:border-[#800020]"
                        }`}
                      >

                        {pageNumber}

                      </button>

                    </div>
                  ))}

                {/* NEXT PAGE */}

                <button
                  type="button"
                  disabled={
                    currentPage === totalPages
                  }
                  onClick={() =>
                    handlePageChange(
                      currentPage + 1,
                    )
                  }
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-40"
                >

                  <ChevronRight size={16} />

                </button>

              </nav>

            </div>
          )}

        </div>

      </div>

      {/* ==================================
          MOBILE FILTER DRAWER
      ================================== */}

      {showFilters && (
        <dialog
          id="subcategory-filter-drawer"
          ref={drawerRef}
          aria-label="Product filters"
          onClose={() =>
            setMobileFilterOpen(false)
          }
          onClick={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeMobileFilters();
            }
          }}
          className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[90%] max-w-[340px] overflow-hidden bg-white p-0 shadow-2xl backdrop:bg-black/50 lg:hidden"
        >

          <div className="flex h-full min-h-0 w-full flex-col">

            {/* DRAWER HEADER */}

            <div className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-[#590016] to-[#800020] px-3 py-3 text-white">

              <div className="flex min-w-0 items-center gap-2">

                <SlidersHorizontal
                  size={17}
                  className="shrink-0"
                />

                <h2 className="break-words text-sm font-semibold">
                  Filter {subcategory.name}
                </h2>

              </div>

              <button
                type="button"
                autoFocus
                onClick={closeMobileFilters}
                aria-label="Close filters"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
              >

                <X size={19} />

              </button>

            </div>

            {/* FILTER CONTENT */}

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">

              {mobileFilterOpen && (
                <FilterSidebar
                  {...filterProps}
                  showHeader={false}
                  showFooter={false}
                  showClearButton={false}
                />
              )}

            </div>

            {/* DRAWER FOOTER */}

            <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#DED9D3] bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">

              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-[#800020] px-2 py-2 text-xs font-semibold text-[#800020]"
              >

                <RotateCcw size={14} />

                Clear All

              </button>

              <button
                type="button"
                onClick={closeMobileFilters}
                className="min-h-11 rounded-lg bg-[#800020] px-2 py-2 text-xs font-semibold text-white hover:bg-[#590016]"
              >

                Show {totalProducts} Products

              </button>

            </div>

          </div>

        </dialog>
      )}

    </div>
  );
}