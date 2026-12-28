"use client";

import SubcategoryList from "@/components/categories/shared/SubcategoryList";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// RUBY WATCH - WATCHES CATEGORIES
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface WatchesCategoriesProps {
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
// WATCHES CATEGORIES COMPONENT
// ==========================================

export default function WatchesCategories({
  categoryId,

  subcategories,

  title = "Shop Watches By Collection",
  subtitle = "FIND YOUR PERFECT WATCH",
  description = "Explore our exclusive watch collections.",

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
}: WatchesCategoriesProps) {
  // ========================================
  // VALIDATE CATEGORY ID
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // RENDER WATCH SUBCATEGORIES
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