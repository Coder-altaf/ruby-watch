"use client";

import CategoryBanner from "@/components/categories/shared/CategoryBanner";

import type { Category } from "@/types/category";

// ==========================================
// RUBY WATCH - CAPS BANNER
// ==========================================

// ==========================================
// COMPONENT TYPES
// ==========================================

export interface CapsBannerProps {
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
// CAPS BANNER COMPONENT
// ==========================================

export default function CapsBanner({
  category,

  productCount,

  fallbackImage,

  showBreadcrumb = true,
  showDescription = true,
  showButton = true,
  showProductCount = true,

  buttonText = "Explore Caps",
  buttonHref = "#category-products",

  height = "compact",

  className = "",
}: CapsBannerProps) {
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