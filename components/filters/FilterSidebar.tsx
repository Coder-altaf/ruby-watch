"use client";

import { useMemo } from "react";

import { SlidersHorizontal, Package } from "lucide-react";

import PriceFilter, { getProductPriceBounds } from "./PriceFilter";

import BrandFilter from "./BrandFilter";
import GenderFilter from "./GenderFilter";
import ColorFilter from "./ColorFilter";
import SizeFilter from "./SizeFilter";
import MaterialFilter from "./MaterialFilter";

import AvailabilityFilter, {
  normalizeAvailabilityValue,
} from "./AvailabilityFilter";

import RatingFilter from "./RatingFilter";
import DiscountFilter from "./DiscountFilter";

import CategoryFilter, { type CategoryFilterItem } from "./CategoryFilter";

import SubcategoryFilter, {
  getAvailableSubcategories,
  sanitizeSelectedSubcategories,
  type SubcategoryFilterItem,
} from "./SubcategoryFilter";

import DynamicFilter, { type DynamicAttributeConfig } from "./DynamicFilter";

import ClearFilters from "./ClearFilters";

import {
  buildActiveFilterItems,
  type BuildActiveFiltersOptions,
} from "./ActiveFilters";

import type { Product } from "@/types/product";

import type { ProductFilters } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.16 - FILTER SIDEBAR
// ==========================================

// ==========================================
// FILTER VISIBILITY CONFIGURATION
// ==========================================

export interface FilterSidebarVisibility {
  category?: boolean;
  subcategory?: boolean;
  price?: boolean;
  brand?: boolean;
  gender?: boolean;
  color?: boolean;
  size?: boolean;
  material?: boolean;
  availability?: boolean;
  rating?: boolean;
  discount?: boolean;
  attributes?: boolean;
}

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface FilterSidebarProps {
  products: Product[];

  filters: ProductFilters;

  onChange: (filters: ProductFilters) => void;

  categories?: CategoryFilterItem[];

  subcategories?: SubcategoryFilterItem[];

  attributeConfigurations?: DynamicAttributeConfig[];

  categoryId?: string;

  subcategoryId?: string;

  visibility?: FilterSidebarVisibility;

  filterOptions?: BuildActiveFiltersOptions;

  title?: string;

  description?: string;

  resultCount?: number;

  showHeader?: boolean;

  showCount?: boolean;

  showClearButton?: boolean;

  showFooter?: boolean;

  showResultCount?: boolean;

  confirmBeforeClear?: boolean;

  sticky?: boolean;

  disabled?: boolean;

  loading?: boolean;

  className?: string;
}

// ==========================================
// DEFAULT FILTER VISIBILITY
// ==========================================

export const DEFAULT_FILTER_VISIBILITY: Required<FilterSidebarVisibility> = {
  category: true,
  subcategory: true,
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
// NORMALIZE STRING SELECTIONS
// ==========================================

function getStringSelections(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(
      new Set(
        value.filter(
          (item): item is string =>
            typeof item === "string" && item.trim() !== "",
        ),
      ),
    );
  }

  if (typeof value === "string" && value.trim()) {
    return [value];
  }

  return [];
}

// ==========================================
// NORMALIZE NUMERIC FILTER
// ==========================================

function getNumericValue(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

// ==========================================
// CHECK EMPTY FILTER VALUE
// ==========================================

function isEmptyFilterValue(value: unknown): boolean {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }

  return false;
}

// ==========================================
// UPDATE PRODUCT FILTER STATE
// ==========================================

export function updateSidebarFilter(
  filters: ProductFilters,

  key: string,

  value: unknown,
): ProductFilters {
  const nextFilters: Record<string, unknown> = {
    ...filters,
  };

  if (isEmptyFilterValue(value)) {
    delete nextFilters[key];
  } else {
    nextFilters[key] = value;
  }

  // Reset pagination after filter changes

  nextFilters.page = 1;

  return nextFilters as unknown as ProductFilters;
}

// ==========================================
// UPDATE MULTIPLE FILTER VALUES
// ==========================================

export function updateSidebarFilters(
  filters: ProductFilters,

  updates: Record<string, unknown>,
): ProductFilters {
  let nextFilters = {
    ...filters,
  };

  for (const [key, value] of Object.entries(updates)) {
    nextFilters = updateSidebarFilter(nextFilters, key, value);
  }

  return nextFilters;
}

// ==========================================
// GET CATEGORY-SCOPED PRODUCTS
// ==========================================

export function getSidebarProducts(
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
// MAIN FILTER SIDEBAR
// ==========================================

export default function FilterSidebar({
  products,

  filters,

  onChange,

  categories = [],

  subcategories = [],

  attributeConfigurations = [],

  categoryId,

  subcategoryId,

  visibility,

  filterOptions,

  title = "Filters",

  description = "Refine your shopping experience",

  resultCount,

  showHeader = true,

  showCount = true,

  showClearButton = true,

  showFooter = true,

  showResultCount = true,

  confirmBeforeClear = false,

  sticky = true,

  disabled = false,

  loading = false,

  className = "",
}: FilterSidebarProps) {
  // ========================================
  // FILTER VISIBILITY
  // ========================================

  const visibleFilters = {
    ...DEFAULT_FILTER_VISIBILITY,
    ...visibility,
  };

  const isDisabled = disabled || loading;

  // ========================================
  // NORMALIZED FILTER RECORD
  // ========================================

  const filterRecord = filters as unknown as Record<string, unknown>;

  // ========================================
  // CATEGORY-SCOPED PRODUCTS
  // ========================================

  const scopedProducts = useMemo(
    () => getSidebarProducts(products, categoryId, subcategoryId),

    [products, categoryId, subcategoryId],
  );

  // ========================================
  // SELECTED CATEGORIES
  // ========================================

  const selectedCategories = getStringSelections(
    filterRecord.categories ?? filterRecord.category,
  );

  // ========================================
  // SELECTED SUBCATEGORIES
  // ========================================

  const selectedSubcategories = getStringSelections(
    filterRecord.subcategories ?? filterRecord.subcategory,
  ).map((value) => {
    const matched = subcategories.find(
      (item) => item.id === value || item.slug === value,
    );

    return matched?.id ?? value;
  });

  // ========================================
  // PRODUCTS FOR FILTER OPTIONS
  // ========================================

  const filterProducts = useMemo(() => {
    if (selectedCategories.length === 0) {
      return scopedProducts;
    }

    const selected = new Set(
      selectedCategories.map((value) => value.trim().toLowerCase()),
    );

    return scopedProducts.filter((product) => {
      const category = categories.find(
        (item) => item.id === product.categoryId,
      );

      return [
        product.categoryId,
        product.category,
        category?.slug,
        category?.name,
      ].some(
        (value) =>
          typeof value === "string" && selected.has(value.trim().toLowerCase()),
      );
    });
  }, [scopedProducts, selectedCategories, categories]);

  // ========================================
  // PRICE BOUNDS
  // ========================================

  const priceBounds = useMemo(
    () => getProductPriceBounds(filterProducts),

    [filterProducts],
  );

  const selectedPrice = {
    min: getNumericValue(filterRecord.minPrice, priceBounds.min),

    max: getNumericValue(filterRecord.maxPrice, priceBounds.max),
  };

  // ========================================
  // LOCKED FILTER CONFIGURATION
  // ========================================

  const resolvedFilterOptions: BuildActiveFiltersOptions = {
    ...filterOptions,

    lockedKeys: Array.from(
      new Set([
        ...(filterOptions?.lockedKeys ?? []),

        ...(categoryId ? ["category", "categories"] : []),

        ...(subcategoryId ? ["subcategory", "subcategories"] : []),
      ]),
    ),
  };

  // ========================================
  // ACTIVE FILTER COUNT
  // ========================================

  const activeFilterCount = buildActiveFilterItems(
    filters,
    resolvedFilterOptions,
  ).filter((item) => item.removable !== false).length;

  // ========================================
  // HANDLE FILTER CHANGE
  // ========================================

  const handleFilterChange = (key: string, value: unknown) => {
    if (isDisabled) {
      return;
    }

    onChange(updateSidebarFilter(filters, key, value));
  };

  // ========================================
  // HANDLE CATEGORY CHANGE
  // ========================================

  const handleCategoryChange = (values: string[]) => {
    if (isDisabled || categoryId) {
      return;
    }

    const availableSubcategories = getAvailableSubcategories(
      subcategories,
      categories,
      values,
      undefined,
      scopedProducts,
    );

    const validSubcategories = sanitizeSelectedSubcategories(
      selectedSubcategories,
      availableSubcategories,
    );

    // Clear category-dependent selections
    // to prevent stale filters.

    onChange(
      updateSidebarFilters(filters, {
        category: undefined,

        categories: values,

        subcategory: undefined,

        subcategories: validSubcategories,

        attributes: undefined,

        brands: undefined,

        genders: undefined,

        colors: undefined,

        sizes: undefined,

        materials: undefined,

        minPrice: undefined,

        maxPrice: undefined,
      }),
    );
  };

  // ========================================
  // HANDLE SUBCATEGORY CHANGE
  // ========================================

  const handleSubcategoryChange = (values: string[]) => {
    if (isDisabled || subcategoryId) {
      return;
    }

    onChange(
      updateSidebarFilters(filters, {
        subcategory: undefined,

        subcategories: values,

        attributes: undefined,
      }),
    );
  };

  // ========================================
  // HANDLE PRICE CHANGE
  // ========================================

  const handlePriceChange = (range: { min: number; max: number }) => {
    if (isDisabled) {
      return;
    }

    onChange(
      updateSidebarFilters(filters, {
        minPrice: range.min <= priceBounds.min ? undefined : range.min,

        maxPrice: range.max >= priceBounds.max ? undefined : range.max,
      }),
    );
  };

  // ========================================
  // HANDLE CLEAR ALL
  // ========================================

  const handleClearFilters = (nextFilters: ProductFilters) => {
    if (isDisabled) {
      return;
    }

    onChange({
      ...nextFilters,
      page: 1,
    });
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <aside
      aria-label="Product filters"
      aria-busy={loading}
      className={`
        w-full min-w-0
        overflow-hidden
        rounded-2xl
        border border-[#DED9D3]
        bg-white
        shadow-sm

        ${sticky ? "lg:sticky lg:top-28 lg:self-start" : ""}

        ${className}
      `}
    >
      {/* ===================================
          FILTER HEADER
      =================================== */}

      {showHeader && (
        <div
          className="
            bg-gradient-to-br
            from-[#800020]
            via-[#70001C]
            to-[#420010]
            px-4 py-5
            text-white
          "
        >
          <div
            className="
              flex items-center gap-3
            "
          >
            <div
              className="
                flex h-11 w-11
                shrink-0
                items-center
                justify-center
                rounded-xl
                border border-white/20
                bg-white/10
                text-[#F2D184]
              "
            >
              <SlidersHorizontal size={22} />
            </div>

            <div className="min-w-0">
              <h2
                className="
                  text-lg
                  font-semibold
                  tracking-wide
                "
              >
                {title}
              </h2>

              <p
                className="
                  mt-0.5
                  text-xs
                  leading-relaxed
                  text-white/75
                "
              >
                {description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ===================================
          ACTIVE FILTER SUMMARY
      =================================== */}

      <div
        className="
          flex flex-wrap
          items-center
          justify-between
          gap-2
          border-b border-[#DED9D3]
          bg-[#F5F1EC]
          px-4 py-3
        "
      >
        <span
          className="
            text-xs font-medium
            text-[#77716B]
          "
        >
          <span
            className="
              font-semibold
              text-[#800020]
            "
          >
            {activeFilterCount}
          </span>

          {" filters selected"}
        </span>

        {showClearButton && (
          <ClearFilters
            filters={filters}
            onChange={handleClearFilters}
            filterOptions={resolvedFilterOptions}
            label="Clear All"
            variant="link"
            size="sm"
            showIcon={false}
            showCount={false}
            disabled={isDisabled}
            confirmBeforeClear={confirmBeforeClear}
          />
        )}
      </div>

      {/* ===================================
          SCROLLABLE FILTER CONTENT
      =================================== */}

      <div
        className={`
          min-w-0 px-4

          ${sticky ? "lg:max-h-[calc(100dvh-340px)] lg:overflow-y-auto" : ""}

          [scrollbar-width:thin]
          [scrollbar-color:#D4A64E_transparent]
        `}
      >
        {/* LOADING STATE */}

        {loading ? (
          <div
            className="
              animate-pulse
              space-y-5 py-5
            "
          >
            {Array.from({
              length: 6,
            }).map((_, index) => (
              <div
                key={index}
                className="
                  space-y-3
                  border-b
                  border-[#DED9D3]
                  pb-5
                "
              >
                <div
                  className="
                    h-4 w-28
                    rounded
                    bg-[#E8E2DB]
                  "
                />

                <div
                  className="
                    h-3 w-full
                    rounded
                    bg-[#F5F1EC]
                  "
                />

                <div
                  className="
                    h-3 w-3/4
                    rounded
                    bg-[#F5F1EC]
                  "
                />

                <div
                  className="
                    h-3 w-1/2
                    rounded
                    bg-[#F5F1EC]
                  "
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* =============================
                CATEGORY FILTER
            ============================= */}

            {visibleFilters.category &&
              !categoryId &&
              categories.length > 0 && (
                <CategoryFilter
                  products={scopedProducts}
                  categories={categories}
                  selectedCategories={selectedCategories}
                  onChange={handleCategoryChange}
                  showCount={showCount}
                  disabled={isDisabled}
                />
              )}

            {/* =============================
                SUBCATEGORY FILTER
            ============================= */}

            {visibleFilters.subcategory &&
              !subcategoryId &&
              subcategories.length > 0 && (
                <SubcategoryFilter
                  products={scopedProducts}
                  categories={categories}
                  subcategories={subcategories}
                  categoryId={categoryId}
                  selectedCategories={selectedCategories}
                  selectedSubcategories={selectedSubcategories}
                  onChange={handleSubcategoryChange}
                  showCount={showCount}
                  showCategoryName={!categoryId}
                  disabled={isDisabled}
                />
              )}

            {/* =============================
                PRICE FILTER
            ============================= */}

            {visibleFilters.price &&
              filterProducts.length > 0 &&
              priceBounds.max > priceBounds.min && (
                <PriceFilter
                  minPrice={priceBounds.min}
                  maxPrice={priceBounds.max}
                  value={selectedPrice}
                  onChange={handlePriceChange}
                  currency="INR"
                  locale="en-IN"
                  showSlider
                  showInputs
                  showPresets
                  disabled={isDisabled}
                />
              )}

            {/* =============================
                BRAND FILTER
            ============================= */}

            {visibleFilters.brand && (
              <BrandFilter
                products={filterProducts}
                selectedBrands={getStringSelections(filterRecord.brands)}
                onChange={(values) => handleFilterChange("brands", values)}
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                GENDER FILTER
            ============================= */}

            {visibleFilters.gender && (
              <GenderFilter
                products={filterProducts}
                selectedGenders={getStringSelections(
                  filterRecord.genders ?? filterRecord.gender,
                )}
                onChange={(values) =>
                  onChange(
                    updateSidebarFilters(filters, {
                      gender: undefined,
                      genders: values,
                    }),
                  )
                }
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                COLOR FILTER
            ============================= */}

            {visibleFilters.color && (
              <ColorFilter
                products={filterProducts}
                selectedColors={getStringSelections(filterRecord.colors)}
                onChange={(values) => handleFilterChange("colors", values)}
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                SIZE FILTER
            ============================= */}

            {visibleFilters.size && (
              <SizeFilter
                products={filterProducts}
                selectedSizes={getStringSelections(filterRecord.sizes)}
                onChange={(values) => handleFilterChange("sizes", values)}
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                MATERIAL FILTER
            ============================= */}

            {visibleFilters.material && (
              <MaterialFilter
                products={filterProducts}
                selectedMaterials={getStringSelections(filterRecord.materials)}
                onChange={(values) => handleFilterChange("materials", values)}
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                AVAILABILITY FILTER
            ============================= */}

            {visibleFilters.availability && (
              <AvailabilityFilter
                products={filterProducts}
                value={normalizeAvailabilityValue(filterRecord.availability)}
                onChange={(value) =>
                  handleFilterChange(
                    "availability",
                    value === "all" ? undefined : value,
                  )
                }
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                RATING FILTER
            ============================= */}

            {visibleFilters.rating && (
              <RatingFilter
                products={filterProducts}
                value={getNumericValue(filterRecord.minRating)}
                onChange={(value) =>
                  handleFilterChange("minRating", value > 0 ? value : undefined)
                }
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                DISCOUNT FILTER
            ============================= */}

            {visibleFilters.discount && (
              <DiscountFilter
                products={filterProducts}
                value={getNumericValue(filterRecord.minDiscount)}
                onChange={(value) =>
                  handleFilterChange(
                    "minDiscount",
                    value > 0 ? value : undefined,
                  )
                }
                showCount={showCount}
                disabled={isDisabled}
              />
            )}

            {/* =============================
                DYNAMIC ATTRIBUTE FILTER
            ============================= */}

            {visibleFilters.attributes && (
              <DynamicFilter
                products={filterProducts}
                configurations={attributeConfigurations}
                values={filters.attributes ?? {}}
                categoryId={categoryId}
                subcategoryId={subcategoryId}
                onChange={(values) => handleFilterChange("attributes", values)}
                autoDiscover
                showCount={showCount}
                showClear
                showMore
                hideEmpty
                disabled={isDisabled}
              />
            )}
          </>
        )}
      </div>

      {/* ===================================
          FILTER FOOTER
      =================================== */}

      {showFooter && (
        <div
          className="
            space-y-3
            border-t border-[#DED9D3]
            bg-white
            p-4
          "
        >
          {showResultCount && (
            <div
              className="
                flex items-center
                justify-center gap-2
                rounded-lg
                bg-[#F5F1EC]
                px-3 py-3
              "
            >
              <Package size={17} className="text-[#A67C32]" />

              <span
                className="
                  text-xs font-medium
                  text-[#77716B]
                "
              >
                {loading
                  ? "Loading products..."
                  : resultCount !== undefined
                    ? `${resultCount} ${
                        resultCount === 1 ? "Product" : "Products"
                      } Found`
                    : `${filterProducts.length} Products Available`}
              </span>
            </div>
          )}

          {showClearButton && (
            <ClearFilters
              filters={filters}
              onChange={handleClearFilters}
              filterOptions={resolvedFilterOptions}
              variant="outline"
              size="md"
              fullWidth
              showCount
              showIcon
              disabled={isDisabled}
              confirmBeforeClear={confirmBeforeClear}
            />
          )}
        </div>
      )}
    </aside>
  );
}
