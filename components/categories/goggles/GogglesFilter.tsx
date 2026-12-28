"use client";

import FilterSidebar, {
  type FilterSidebarProps,
} from "@/components/filters/FilterSidebar";

// ==========================================
// RUBY WATCH - GOGGLES FILTER
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface GogglesFilterProps
  extends Omit<FilterSidebarProps, "categoryId"> {
  categoryId: string;
}

// ==========================================
// DEFAULT GOGGLES FILTER VISIBILITY
// ==========================================

export const GOGGLES_FILTER_VISIBILITY = {
  category: false,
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
// GOGGLES FILTER COMPONENT
// ==========================================

export default function GogglesFilter({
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

  title = "Filter Goggles",

  description = "Find the perfect eyewear for your style.",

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
}: GogglesFilterProps) {
  // ========================================
  // VALIDATE CATEGORY
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // CATEGORY-SPECIFIC PRODUCTS
  // ========================================

  const gogglesProducts = products.filter(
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
    ...GOGGLES_FILTER_VISIBILITY,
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

      category: "goggles",

      // Reset pagination after filter changes.
      page: 1,
    });
  };

  // ========================================
  // RENDER SHARED FILTER SIDEBAR
  // ========================================

  return (
    <FilterSidebar
      products={gogglesProducts}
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