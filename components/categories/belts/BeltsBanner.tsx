"use client";

import CategoryBanner from "@/components/categories/shared/CategoryBanner";

import type { Category } from "@/types/category";

// ==========================================
// RUBY WATCH - BELTS BANNER
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface BeltsBannerProps {
  category: Category;

  productCount?: number;

  fallbackImage?: string;

  showBreadcrumb?: boolean;
  showDescription?: boolean;
  showButton?: boolean;
  showProductCount?: boolean;

  buttonText?: string;
  buttonHref?: string;

  height?: "compact" | "standard" | "large";

  className?: string;
}

// ==========================================
// BELTS BANNER COMPONENT
// ==========================================

export default function BeltsBanner({
  category,

  productCount,

  fallbackImage,

  showBreadcrumb = true,
  showDescription = true,
  showButton = true,
  showProductCount = true,

  buttonText = "Explore Belts",
  buttonHref = "#category-products",

  height = "compact",

  className = "",
}: BeltsBannerProps) {
  // ========================================
  // VALIDATE CATEGORY
  // ========================================

  if (!category.isActive) {
    return null;
  }

  // ========================================
  // RENDER SHARED CATEGORY BANNER
  // ========================================

  return (
    <CategoryBanner
      category={category}
      fallbackImage={fallbackImage}
      productCount={productCount}
      showBreadcrumb={showBreadcrumb}
      showDescription={showDescription}
      showButton={showButton}
      showProductCount={showProductCount}
      buttonText={buttonText}
      buttonHref={buttonHref}
      height={height}
      className={className}
    />
  );
}