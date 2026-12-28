"use client";

import type { ReactNode } from "react";

import CategoryPage from "@/components/categories/shared/CategoryPage";

import type { Category } from "@/types/category";
import type { Subcategory } from "@/types/subcategory";

// ==========================================
// TYPES
// ==========================================

export interface CategoryPageResolverProps {
  categorySlug: string;

  category?: Category;
  subcategories?: Subcategory[];

  children?: ReactNode;

  productCount?: number;
  subcategoryProductCounts?: Record<string, number>;

  fallbackImage?: string;
  subcategoryFallbackImages?: Record<string, string>;

  showBanner?: boolean;
  showBreadcrumb?: boolean;
  showSubcategories?: boolean;
  showProductCount?: boolean;
  showProductHeading?: boolean;

  bannerHeight?: "compact" | "standard" | "large";

  productTitle?: string;
  productDescription?: string;

  className?: string;
}

// ==========================================
// CATEGORY SLUG NORMALIZATION
// ==========================================

function normalizeCategorySlug(
  slug: string
): string {
  return slug
    .trim()
    .toLowerCase();
}

// ==========================================
// CATEGORY PAGE RESOLVER
// ==========================================

export default function CategoryPageResolver({
  categorySlug,

  category,
  subcategories,

  children,

  productCount,
  subcategoryProductCounts,

  fallbackImage,
  subcategoryFallbackImages,

  showBanner = true,
  showBreadcrumb = true,
  showSubcategories = true,
  showProductCount = true,
  showProductHeading = true,

  bannerHeight = "standard",

  productTitle,
  productDescription,

  className = "",
}: CategoryPageResolverProps) {
  // ========================================
  // RESOLVE CATEGORY SLUG
  // ========================================

  const resolvedSlug =
    normalizeCategorySlug(categorySlug);

  // ========================================
  // VALIDATE PROVIDED CATEGORY
  // ========================================

  const resolvedCategory =
    category?.slug === resolvedSlug
      ? category
      : undefined;

  // ========================================
  // VALIDATE PROVIDED SUBCATEGORIES
  // ========================================

  const resolvedSubcategories =
    subcategories?.filter(
      (subcategory) =>
        subcategory.isActive &&
        subcategory.categorySlug === resolvedSlug
    );

  // ========================================
  // RENDER DYNAMIC CATEGORY PAGE
  // ========================================

  return (
    <CategoryPage
      key={resolvedSlug}

      categorySlug={resolvedSlug}

      category={resolvedCategory}
      subcategories={resolvedSubcategories}

      productCount={productCount}
      subcategoryProductCounts={
        subcategoryProductCounts
      }

      fallbackImage={fallbackImage}
      subcategoryFallbackImages={
        subcategoryFallbackImages
      }

      showBanner={showBanner}
      showBreadcrumb={showBreadcrumb}
      showSubcategories={showSubcategories}
      showProductCount={showProductCount}
      showProductHeading={showProductHeading}

      bannerHeight={bannerHeight}

      productTitle={productTitle}
      productDescription={productDescription}

      className={className}
    >
      {children}
    </CategoryPage>
  );
}