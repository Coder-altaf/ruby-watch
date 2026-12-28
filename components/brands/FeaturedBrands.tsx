"use client";

import { useMemo } from "react";
import Link from "next/link";

import { ArrowRight, Award } from "lucide-react";

import BrandGrid, { type BrandGridItem } from "./BrandGrid";

// ==========================================
// TYPES
// ==========================================

export interface FeaturedBrandsProps {
  items: BrandGridItem[];

  title?: string;
  subtitle?: string;
  description?: string;

  limit?: number;

  showTitle?: boolean;
  showDescription?: boolean;
  showViewAll?: boolean;
  showProductCount?: boolean;
  showCategories?: boolean;

  loading?: boolean;
  error?: string | null;

  onRetry?: () => void;

  animated?: boolean;
  className?: string;
}

// ==========================================
// FEATURED BRANDS
// ==========================================

export default function FeaturedBrands({
  items,

  title = "Featured Brands",

  subtitle = "Premium Selection",

  description = "Discover exceptional brands and explore their premium collections.",

  limit = 8,

  showTitle = true,
  showDescription = true,
  showViewAll = true,
  showProductCount = true,
  showCategories = true,

  loading = false,
  error = null,

  onRetry,

  animated = true,
  className = "",
}: FeaturedBrandsProps) {
  // ========================================
  // FILTER FEATURED BRANDS
  // ========================================

  const featuredBrands = useMemo(() => {
    const unique = new Map<string, BrandGridItem>();

    for (const item of items) {
      if (
        item.brand.isActive &&
        item.brand.isFeatured &&
        !unique.has(item.brand.id)
      ) {
        unique.set(item.brand.id, item);
      }
    }

    const safeLimit = Number.isFinite(limit)
      ? Math.max(0, Math.floor(limit))
      : 8;

    return Array.from(unique.values())
      .sort(
        (a, b) =>
          a.brand.sortOrder - b.brand.sortOrder ||
          a.brand.name.localeCompare(b.brand.name),
      )
      .slice(0, safeLimit);
  }, [items, limit]);

  // ========================================
  // EMPTY CHECK
  // ========================================

  if (!loading && !error && featuredBrands.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`w-full space-y-6 py-8 sm:space-y-8 sm:py-10 ${className}`}
    >
      {/* SECTION HEADER */}

      {(showTitle || showDescription || showViewAll) && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            {showTitle && (
              <>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32]">
                  <Award size={16} />

                  {subtitle}
                </div>

                <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl lg:text-4xl">
                  {title}
                </h2>
              </>
            )}

            {showDescription && (
              <p className="text-sm leading-6 text-[#77716B]">{description}</p>
            )}
          </div>

          {/* VIEW ALL BUTTON */}

          {showViewAll && (
            <Link
              href="/brands"
              className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#800020] px-4 py-3 text-xs font-semibold text-[#800020] transition-all duration-300 hover:bg-[#800020] hover:text-white sm:px-5 sm:text-sm"
            >
              View All Brands
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          )}
        </div>
      )}

      {/* FEATURED BRANDS GRID */}

      <BrandGrid
        items={featuredBrands}
        mobileColumns={2}
        tabletColumns={3}
        desktopColumns={4}
        gap="medium"
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeletonCount={Math.min(
          8,
          Math.max(1, Number.isFinite(limit) ? Math.floor(limit) : 8),
        )}
        animated={animated}
        cardProps={{
          variant: "featured",

          showDescription: true,

          showProductCount,

          showCategories,

          showFeaturedBadge: true,
        }}
      />
    </section>
  );
}

export { FeaturedBrands };
