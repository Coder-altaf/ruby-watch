"use client";

import CategoryBanner from "@/components/categories/shared/CategoryBanner";

import type { Category } from "@/types/category";

// ==========================================
// RUBY WATCH - CLOCKS BANNER
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface ClocksBannerProps {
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
// CLOCKS BANNER COMPONENT
// ==========================================

export default function ClocksBanner({
  category,

  productCount,

  fallbackImage,

  showBreadcrumb = true,
  showDescription = true,
  showButton = true,
  showProductCount = true,

  buttonText = "Explore Clocks",
  buttonHref = "#category-products",

  height = "compact",

  className = "",
}: ClocksBannerProps) {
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