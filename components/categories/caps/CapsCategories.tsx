"use client";

import SubcategoryList from "@/components/categories/shared/SubcategoryList";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// RUBY WATCH - CAPS CATEGORIES
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface CapsCategoriesProps {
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
// CAPS CATEGORIES COMPONENT
// ==========================================

export default function CapsCategories({
  categoryId,

  subcategories,

  title = "Shop Caps By Collection",
  subtitle = "COMPLETE YOUR LOOK",
  description = "Explore stylish and comfortable caps for every occasion.",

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
}: CapsCategoriesProps) {
  // ========================================
  // VALIDATE CATEGORY ID
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // RENDER CAPS SUBCATEGORIES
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