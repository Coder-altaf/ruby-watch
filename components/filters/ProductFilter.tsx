"use client";

import { useMemo } from "react";

import FilterSidebar, { type FilterSidebarProps } from "./FilterSidebar";

import MobileFilter from "./MobileFilter";

import ActiveFilters, {
  buildActiveFilterItems,
  removeActiveFilter,
  clearActiveFilters,
  type ActiveFilterItem,
  type BuildActiveFiltersOptions,
} from "./ActiveFilters";

import type { ProductFilters } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.18 - PRODUCT FILTER
// ==========================================

export interface ProductFilterProps extends Omit<
  FilterSidebarProps,
  "className" | "onChange"
> {
  onChange: (filters: ProductFilters) => void;

  onPageReset?: () => void;

  getResultCount?: (filters: ProductFilters) => number;

  showDesktop?: boolean;

  showMobile?: boolean;

  showActiveFilters?: boolean;

  showGroupName?: boolean;

  sidebarClassName?: string;

  mobileClassName?: string;

  activeFiltersClassName?: string;

  className?: string;
}

// ==========================================
// RESOLVE LOCKED FILTERS
// ==========================================

export function resolveProductFilterOptions(
  options?: BuildActiveFiltersOptions,
  categoryId?: string,
  subcategoryId?: string,
): BuildActiveFiltersOptions {
  return {
    ...options,

    lockedKeys: Array.from(
      new Set([
        ...(options?.lockedKeys ?? []),

        ...(categoryId ? ["category", "categories"] : []),

        ...(subcategoryId ? ["subcategory", "subcategories"] : []),
      ]),
    ),
  };
}

// ==========================================
// MAIN PRODUCT FILTER COMPONENT
// ==========================================

export default function ProductFilter({
  products,

  filters,

  onChange,

  onPageReset,

  getResultCount,

  categoryId,

  subcategoryId,

  categories = [],

  subcategories = [],

  filterOptions,

  resultCount,

  showDesktop = true,

  showMobile = true,

  showActiveFilters = true,

  showGroupName = false,

  sidebarClassName = "",

  mobileClassName = "",

  activeFiltersClassName = "",

  className = "",

  disabled = false,

  loading = false,

  ...sidebarProps
}: ProductFilterProps) {
  // ========================================
  // LOCKED FILTER CONFIGURATION
  // ========================================

  const resolvedOptions = useMemo(
    () => resolveProductFilterOptions(filterOptions, categoryId, subcategoryId),
    [filterOptions, categoryId, subcategoryId],
  );

  // ========================================
  // ACTIVE FILTER ITEMS
  // ========================================

  const activeItems = useMemo(
    () => buildActiveFilterItems(filters, resolvedOptions),
    [filters, resolvedOptions],
  );

  const isDisabled = disabled || loading;

  // ========================================
  // HANDLE FILTER CHANGE
  // ========================================

  const handleFilterChange = (nextFilters: ProductFilters) => {
    if (isDisabled) {
      return;
    }

    onChange(nextFilters);

    onPageReset?.();
  };

  // ========================================
  // REMOVE INDIVIDUAL FILTER
  // ========================================

  const handleRemoveFilter = (item: ActiveFilterItem) => {
    if (isDisabled || item.removable === false) {
      return;
    }

    let nextFilters = removeActiveFilter(filters, item);

    // Preserve category context and remove
    // dependent selections when necessary.

    if (item.key === "category" || item.key === "categories") {
      const nextRecord: Record<string, unknown> = {
        ...nextFilters,
      };

      if (!subcategoryId) {
        delete nextRecord.subcategory;
        delete nextRecord.subcategories;
      }

      delete nextRecord.attributes;

      nextFilters = nextRecord as unknown as ProductFilters;
    }

    if (item.key === "subcategory" || item.key === "subcategories") {
      const nextRecord: Record<string, unknown> = {
        ...nextFilters,
      };

      delete nextRecord.attributes;

      nextFilters = nextRecord as unknown as ProductFilters;
    }

    handleFilterChange(nextFilters);
  };

  // ========================================
  // CLEAR ALL FILTERS
  // ========================================

  const handleClearAll = () => {
    if (isDisabled) {
      return;
    }

    const nextFilters = clearActiveFilters(filters, resolvedOptions);

    handleFilterChange(nextFilters);
  };

  // ========================================
  // COMMON FILTER PROPS
  // ========================================

  const commonProps = {
    ...sidebarProps,

    products,

    filters,

    categories,

    subcategories,

    categoryId,

    subcategoryId,

    filterOptions: resolvedOptions,

    resultCount,

    disabled,

    loading,
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        w-full min-w-0
        space-y-4
        ${className}
      `}
    >
      {/* MOBILE FILTER */}

      {showMobile && (
        <div
          className={`
            lg:hidden
            ${mobileClassName}
          `}
        >
          <MobileFilter
            {...commonProps}
            onChange={handleFilterChange}
            getResultCount={getResultCount}
            position="right"
            showActiveCount
            closeOnApply
            mobileOnly
            fullWidth
          />
        </div>
      )}

      {/* ACTIVE FILTERS */}

      {showActiveFilters && activeItems.length > 0 && (
        <ActiveFilters
          items={activeItems}
          onRemove={handleRemoveFilter}
          onClearAll={handleClearAll}
          showGroupName={showGroupName}
          showTitle
          showCount
          showClearAll
          animated
          disabled={isDisabled}
          className={activeFiltersClassName}
        />
      )}

      {/* DESKTOP FILTER SIDEBAR */}

      {showDesktop && (
        <div
          className={`
            hidden lg:block
            ${sidebarClassName}
          `}
        >
          <FilterSidebar
            {...commonProps}
            onChange={handleFilterChange}
            sticky
          />
        </div>
      )}
    </div>
  );
}
