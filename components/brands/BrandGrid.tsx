"use client";

import { RefreshCw, SearchX } from "lucide-react";

import BrandCard, { type BrandCardProps } from "./BrandCard";

import type { Brand } from "@/types/brand";

// ==========================================
// TYPES
// ==========================================

export type BrandGridColumns = 1 | 2 | 3 | 4 | 5 | 6;

export type BrandGridGap = "small" | "medium" | "large";

export interface BrandGridItem {
  brand: Brand;
  productCount?: number;
  categoryNames?: string[];
}

export interface BrandGridProps {
  items: BrandGridItem[];

  mobileColumns?: BrandGridColumns;
  tabletColumns?: BrandGridColumns;
  desktopColumns?: BrandGridColumns;

  gap?: BrandGridGap;

  loading?: boolean;
  error?: string | null;
  skeletonCount?: number;

  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;

  onEmptyAction?: () => void;
  onRetry?: () => void;

  cardProps?: Omit<
    BrandCardProps,
    "brand" | "productCount" | "categoryNames" | "index"
  >;

  animated?: boolean;
  className?: string;
}

// ==========================================
// RESPONSIVE GRID CLASSES
// ==========================================

const MOBILE_COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

const TABLET_COLUMNS = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
};

const DESKTOP_COLUMNS = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const GAP_CLASSES = {
  small: "gap-2 sm:gap-3",
  medium: "gap-3 sm:gap-5",
  large: "gap-4 sm:gap-6 lg:gap-8",
};

// ==========================================
// GRID CLASS HELPER
// ==========================================

export function getBrandGridClasses(
  mobileColumns: BrandGridColumns = 2,
  tabletColumns: BrandGridColumns = 3,
  desktopColumns: BrandGridColumns = 4,
  gap: BrandGridGap = "medium",
): string {
  return [
    "grid",
    MOBILE_COLUMNS[mobileColumns],
    TABLET_COLUMNS[tabletColumns],
    DESKTOP_COLUMNS[desktopColumns],
    GAP_CLASSES[gap],
  ].join(" ");
}

// ==========================================
// VISIBLE BRANDS
// ==========================================

export function getVisibleBrands(items: BrandGridItem[]): BrandGridItem[] {
  const unique = new Map<string, BrandGridItem>();

  for (const item of items) {
    if (item.brand.isActive && !unique.has(item.brand.id)) {
      unique.set(item.brand.id, item);
    }
  }

  return Array.from(unique.values());
}

// ==========================================
// LOADING SKELETON
// ==========================================

export function BrandGridSkeleton({
  count = 8,
  gridClassName = getBrandGridClasses(),
}: {
  count?: number;
  gridClassName?: string;
}) {
  const safeCount = Math.min(
    48,
    Math.max(1, Number.isFinite(count) ? Math.floor(count) : 8),
  );

  return (
    <div role="status" aria-label="Loading brands" className={gridClassName}>
      {Array.from({
        length: safeCount,
      }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#DED9D3] bg-white"
        >
          <div className="h-40 animate-pulse bg-[#E8E3DD] sm:h-48" />

          <div className="space-y-4 p-4 sm:p-5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-[#DED9D3]" />

            <div className="h-3 w-full animate-pulse rounded bg-[#F5F1EC]" />

            <div className="h-3 w-3/4 animate-pulse rounded bg-[#F5F1EC]" />

            <div className="h-4 w-20 animate-pulse rounded bg-[#DED9D3]" />

            <div className="flex gap-2">
              <div className="h-5 w-12 animate-pulse rounded-full bg-[#F5F1EC]" />

              <div className="h-5 w-14 animate-pulse rounded-full bg-[#F5F1EC]" />
            </div>

            <div className="h-8 animate-pulse rounded-lg bg-[#F5F1EC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// EMPTY STATE
// ==========================================

export function BrandGridEmpty({
  title = "No Brands Found",
  description = "Try a different search keyword or clear your selected filters.",
  actionLabel = "Clear All Filters",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-[#DED9D3] bg-white p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F1EC] text-[#A67C32]">
        <SearchX size={36} />
      </div>

      <h3 className="text-xl font-semibold text-[#0D0D0D]">{title}</h3>

      <p className="max-w-sm text-sm leading-6 text-[#77716B]">{description}</p>

      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-xl bg-[#800020] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#650019]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// ==========================================
// ERROR STATE
// ==========================================

export function BrandGridError({
  error,
  onRetry,
}: {
  error: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-[#DED9D3] bg-white p-6 text-center"
    >
      <RefreshCw size={36} className="text-[#A67C32]" />

      <h3 className="text-xl font-semibold text-[#0D0D0D]">
        Unable to Load Brands
      </h3>

      <p className="max-w-sm text-sm leading-6 text-[#77716B]">{error}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-[#800020] px-6 py-3 text-sm font-semibold text-white hover:bg-[#650019]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      )}
    </div>
  );
}

// ==========================================
// MAIN BRAND GRID
// ==========================================

export default function BrandGrid({
  items,

  mobileColumns = 2,
  tabletColumns = 3,
  desktopColumns = 4,

  gap = "medium",

  loading = false,
  error = null,
  skeletonCount = 8,

  emptyTitle = "No Brands Found",

  emptyDescription = "Try a different search keyword or clear your selected filters.",

  emptyActionLabel = "Clear All Filters",

  onEmptyAction,
  onRetry,

  cardProps = {},

  animated = true,
  className = "",
}: BrandGridProps) {
  const gridClassName = getBrandGridClasses(
    mobileColumns,
    tabletColumns,
    desktopColumns,
    gap,
  );

  const visibleBrands = getVisibleBrands(items);

  // LOADING

  if (loading) {
    return (
      <div className={className}>
        <BrandGridSkeleton
          count={skeletonCount}
          gridClassName={gridClassName}
        />
      </div>
    );
  }

  // ERROR

  if (error) {
    return (
      <div className={className}>
        <BrandGridError error={error} onRetry={onRetry} />
      </div>
    );
  }

  // EMPTY

  if (!visibleBrands.length) {
    return (
      <div className={className}>
        <BrandGridEmpty
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </div>
    );
  }

  // BRANDS GRID

  return (
    <div className={`${gridClassName} ${className}`}>
      {visibleBrands.map((item, index) => (
        <BrandCard
          key={item.brand.id}
          brand={item.brand}
          productCount={item.productCount}
          categoryNames={item.categoryNames}
          index={index}
          animated={animated}
          {...cardProps}
        />
      ))}
    </div>
  );
}

export { BrandGrid };
