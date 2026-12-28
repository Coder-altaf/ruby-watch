"use client";

import SubcategoryList from "@/components/categories/shared/SubcategoryList";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// RUBY WATCH - WALLETS CATEGORIES
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface WalletsCategoriesProps {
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
// WALLETS CATEGORIES COMPONENT
// ==========================================

export default function WalletsCategories({
  categoryId,

  subcategories,

  title = "Shop Wallets By Collection",
  subtitle = "CARRY YOUR ESSENTIALS IN STYLE",
  description = "Discover premium wallets designed for everyday convenience, elegance and functionality.",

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
}: WalletsCategoriesProps) {
  // ========================================
  // VALIDATE CATEGORY ID
  // ========================================

  if (!categoryId.trim()) {
    return null;
  }

  // ========================================
  // RENDER WALLETS SUBCATEGORIES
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