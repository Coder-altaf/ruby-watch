"use client";

import { LayoutGrid } from "lucide-react";

import CategoryCard from "@/components/categories/shared/CategoryCard";

import type { Category } from "@/types/category";

// ==========================================
// TYPES
// ==========================================

interface CategoryGridProps {
  categories: Category[];

  productCounts?: Record<string, number>;
  fallbackImages?: Record<string, string>;

  showProductCount?: boolean;
  showInactive?: boolean;

  layout?: "compact" | "standard";

  limit?: number;
  loading?: boolean;
  skeletonCount?: number;

  emptyTitle?: string;
  emptyDescription?: string;

  className?: string;
}

// ==========================================
// GRID STYLES
// ==========================================

const gridStyles = {
  compact: `
    grid grid-cols-2
    gap-3
    sm:grid-cols-4 sm:gap-4
    xl:grid-cols-8 xl:gap-5
  `,

  standard: `
    grid grid-cols-2
    gap-4
    sm:grid-cols-3
    lg:grid-cols-4 lg:gap-6
  `,
};

// ==========================================
// CATEGORY GRID
// ==========================================

export default function CategoryGrid({
  categories,
  productCounts = {},
  fallbackImages = {},

  showProductCount = false,
  showInactive = false,

  layout = "compact",

  limit,
  loading = false,
  skeletonCount = 8,

  emptyTitle = "No Categories Found",
  emptyDescription = "New collections will be available soon.",

  className = "",
}: CategoryGridProps) {
  // ========================================
  // FILTER AND SORT CATEGORIES
  // ========================================

  const sortedCategories = [...categories]
    .filter(
      (category) =>
        showInactive || category.isActive
    )
    .sort(
      (a, b) => a.sortOrder - b.sortOrder
    );

  const visibleCategories =
    typeof limit === "number"
      ? sortedCategories.slice(0, Math.max(0, limit))
      : sortedCategories;

  const gridClassName = `
    ${gridStyles[layout]}
    w-full min-w-0
    ${className}
  `;

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div
        className={gridClassName}
        aria-busy="true"
        aria-label="Loading categories"
      >
        {Array.from({
          length: Math.max(0, skeletonCount),
        }).map((_, index) => (
          <div
            key={`category-skeleton-${index}`}
            className="min-w-0 motion-safe:animate-pulse"
            aria-hidden="true"
          >
            <div
              className="
                aspect-square w-full
                rounded-xl
                border border-[#850A20]/5
                bg-[#F0E8DE]
              "
            />

            <div className="flex justify-center pt-3">
              <div
                className="
                  h-4 w-2/3
                  rounded-full
                  bg-[#E8DED3]
                "
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ========================================
  // EMPTY STATE
  // ========================================

  if (visibleCategories.length === 0) {
    return (
      <div
        className={`
          flex w-full flex-col
          items-center justify-center
          rounded-2xl
          border border-dashed border-[#850A20]/20
          bg-[#FAF7F2]
          px-5 py-12
          text-center
          sm:py-16
          ${className}
        `}
        role="status"
      >
        <div
          className="
            mb-4 flex h-16 w-16
            items-center justify-center
            rounded-full
            bg-[#850A20]/5
            text-[#850A20]
          "
        >
          <LayoutGrid
            size={28}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <h3
          className="
            text-lg font-semibold
            text-[#171717]
            sm:text-xl
          "
        >
          {emptyTitle}
        </h3>

        <p
          className="
            mt-2 max-w-sm
            text-sm leading-relaxed
            text-gray-500
          "
        >
          {emptyDescription}
        </p>
      </div>
    );
  }

  // ========================================
  // CATEGORY GRID
  // ========================================

  return (
    <div
      className={gridClassName}
      role="list"
      aria-label="Shop by category"
    >
      {visibleCategories.map((category) => (
        <div
          key={category.id}
          role="listitem"
          className="min-w-0"
        >
          <CategoryCard
            category={category}
            productCount={
              productCounts[category.id] ??
              productCounts[category.slug]
            }
            fallbackImage={
              fallbackImages[category.id] ??
              fallbackImages[category.slug]
            }
            showProductCount={showProductCount}
          />
        </div>
      ))}
    </div>
  );
}   