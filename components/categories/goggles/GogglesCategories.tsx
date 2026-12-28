"use client";

import SubcategoryList from "@/components/categories/shared/SubcategoryList";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// RUBY WATCH - GOGGLES CATEGORIES
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface GogglesCategoriesProps {
  categoryId: string;

  subcategories?: Subcategory[];

  title?: string;
  subtitle?: string;
  description?: string;

  showHeading?: boolean;
  showDescription?: boolean;
  showProductCount?: boolean;
  showArrow?: boolean;
  showEmptyState?: boolean;

  productCounts?: Record<string, number>;
  fallbackImages?: Record<string, string>;

  layout?: "compact" | "standard";

  limit?: number;
  skeletonCount?: number;

  animated?: boolean;
  className?: string;
}

// ==========================================
// GOGGLES CATEGORIES COMPONENT
// ==========================================

export default function GogglesCategories({
  categoryId,

  subcategories,

  title = "Shop Goggles By Collection",
  subtitle = "STYLE MEETS VISION",
  description = "Discover premium eyewear for every occasion.",

  showHeading = true,
  showDescription = false,
  showProductCount = false,
  showArrow = true,
  showEmptyState = false,

  productCounts,
  fallbackImages,

  layout = "compact",

  limit,
  skeletonCount = 6,

  animated = true,
  className = "",
}: GogglesCategoriesProps) {
  // ========================================
  // VALIDATE CATEGORY ID
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // RENDER GOGGLES SUBCATEGORIES
  // ========================================

  return (
    <SubcategoryList
      categoryId={categoryId}
      subcategories={subcategories}
      title={title}
      subtitle={subtitle}
      description={description}
      showHeading={showHeading}
      showDescription={showDescription}
      showProductCount={showProductCount}
      showArrow={showArrow}
      showEmptyState={showEmptyState}
      productCounts={productCounts}
      fallbackImages={fallbackImages}
      layout={layout}
      limit={limit}
      skeletonCount={skeletonCount}
      animated={animated}
      className={className}
    />
  );
}