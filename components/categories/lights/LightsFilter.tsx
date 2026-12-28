"use client";

import FilterSidebar, {
  type FilterSidebarProps,
} from "@/components/filters/FilterSidebar";

// ==========================================
// RUBY WATCH - LIGHTS FILTER
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface LightsFilterProps
  extends Omit<FilterSidebarProps, "categoryId"> {
  categoryId: string;
}

// ==========================================
// DEFAULT LIGHTS FILTER VISIBILITY
// ==========================================

export const LIGHTS_FILTER_VISIBILITY = {
  category: false,
  subcategory: true,
  price: true,
  brand: true,
  gender: false,
  color: true,
  size: true,
  material: true,
  availability: true,
  rating: true,
  discount: true,
  attributes: true,
};

// ==========================================
// LIGHTS FILTER COMPONENT
// ==========================================

export default function LightsFilter({
  products,

  filters,
  onChange,

  categoryId,
  subcategoryId,

  categories,
  subcategories,

  attributeConfigurations,

  visibility,
  filterOptions,

  title = "Filter Lights",

  description = "Find the perfect lighting solution for your home, workspace and everyday needs.",

  resultCount,

  showHeader = true,
  showCount = true,
  showClearButton = true,
  showFooter = true,
  showResultCount = true,

  confirmBeforeClear = false,

  sticky = false,

  disabled = false,
  loading = false,

  className = "",
}: LightsFilterProps) {
  // ========================================
  // VALIDATE CATEGORY
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // CATEGORY-SPECIFIC PRODUCTS
  // ========================================

  const lightsProducts = products.filter(
    (product) =>
      product.isActive &&
      product.categoryId === categoryId &&
      (
        !subcategoryId ||
        product.subcategoryId === subcategoryId
      )
  );

  // ========================================
  // RESOLVE FILTER VISIBILITY
  // ========================================

  const resolvedVisibility = {
    ...LIGHTS_FILTER_VISIBILITY,
    ...visibility,

    // Category is already selected.
    category: false,
  };

  // ========================================
  // HANDLE FILTER CHANGES
  // ========================================

  const handleFilterChange = (
    nextFilters: FilterSidebarProps["filters"]
  ) => {
    onChange({
      ...nextFilters,

      category: "lights",

      // Reset pagination after filter changes.
      page: 1,
    });
  };

  // ========================================
  // RENDER SHARED FILTER SIDEBAR
  // ========================================

  return (
    <FilterSidebar
      products={lightsProducts}
      filters={filters}
      onChange={handleFilterChange}
      categoryId={categoryId}
      subcategoryId={subcategoryId}
      categories={categories}
      subcategories={subcategories}
      attributeConfigurations={
        attributeConfigurations
      }
      visibility={resolvedVisibility}
      filterOptions={filterOptions}
      title={title}
      description={description}
      resultCount={resultCount}
      showHeader={showHeader}
      showCount={showCount}
      showClearButton={showClearButton}
      showFooter={showFooter}
      showResultCount={showResultCount}
      confirmBeforeClear={confirmBeforeClear}
      sticky={sticky}
      disabled={disabled}
      loading={loading}
      className={className}
    />
  );
}