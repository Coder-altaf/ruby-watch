"use client";

import Link from "next/link";

import { Layers3, AlertCircle, RefreshCw, ArrowRight } from "lucide-react";

import CollectionCard from "./CollectionCard";

import type { CollectionCardProps } from "./CollectionCard";

import type { Collection } from "@/types/collection";

// ==========================================
// TYPES
// ==========================================

export type CollectionGridColumns = 1 | 2 | 3 | 4 | 5 | 6;

export type CollectionGridGap = "small" | "medium" | "large";

export interface CollectionGridItem {
  collection: Collection;
  productCount?: number;
}

export interface CollectionGridProps {
  items: CollectionGridItem[];

  mobileColumns?: CollectionGridColumns;
  tabletColumns?: CollectionGridColumns;
  desktopColumns?: CollectionGridColumns;

  gap?: CollectionGridGap;

  loading?: boolean;
  error?: string | null;

  skeletonCount?: number;

  emptyTitle?: string;
  emptyDescription?: string;

  emptyActionLabel?: string;
  emptyActionHref?: string;

  onEmptyAction?: () => void;
  onRetry?: () => void;

  cardProps?: Omit<
    CollectionCardProps,
    "collection" | "productCount" | "index"
  >;

  animated?: boolean;

  priorityCount?: number;

  className?: string;
}

// ==========================================
// RESPONSIVE GRID CLASSES
// ==========================================

const MOBILE_COLUMNS: Record<CollectionGridColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

const TABLET_COLUMNS: Record<CollectionGridColumns, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
};

const DESKTOP_COLUMNS: Record<CollectionGridColumns, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const GRID_GAPS: Record<CollectionGridGap, string> = {
  small: "gap-3 sm:gap-4",
  medium: "gap-4 sm:gap-5 lg:gap-6",
  large: "gap-5 sm:gap-6 lg:gap-8",
};

// ==========================================
// GET GRID CLASSES
// ==========================================

export function getCollectionGridClasses(
  mobileColumns: CollectionGridColumns = 1,
  tabletColumns: CollectionGridColumns = 2,
  desktopColumns: CollectionGridColumns = 3,
  gap: CollectionGridGap = "medium",
): string {
  return [
    "grid",
    "w-full",
    "items-stretch",

    MOBILE_COLUMNS[mobileColumns],
    TABLET_COLUMNS[tabletColumns],
    DESKTOP_COLUMNS[desktopColumns],

    GRID_GAPS[gap],
  ].join(" ");
}

// ==========================================
// FILTER VISIBLE COLLECTIONS
// ==========================================

export function getVisibleCollections(
  items: CollectionGridItem[],
): CollectionGridItem[] {
  const unique = new Map<string, CollectionGridItem>();

  for (const item of items) {
    const collection = item.collection;

    if (!collection.isActive) {
      continue;
    }

    if (!unique.has(collection.id)) {
      unique.set(collection.id, item);
    }
  }

  return Array.from(unique.values()).sort(
    (a, b) =>
      a.collection.sortOrder - b.collection.sortOrder ||
      a.collection.name.localeCompare(b.collection.name),
  );
}

// ==========================================
// COLLECTION SKELETON TYPES
// ==========================================

interface CollectionGridSkeletonProps {
  count?: number;

  mobileColumns?: CollectionGridColumns;
  tabletColumns?: CollectionGridColumns;
  desktopColumns?: CollectionGridColumns;

  gap?: CollectionGridGap;

  variant?: CollectionCardProps["variant"];

  className?: string;
}

// ==========================================
// COLLECTION SKELETON
// ==========================================

export function CollectionGridSkeleton({
  count = 6,

  mobileColumns = 1,
  tabletColumns = 2,
  desktopColumns = 3,

  gap = "medium",

  variant = "default",

  className = "",
}: CollectionGridSkeletonProps) {
  const safeCount = Number.isFinite(count)
    ? Math.min(24, Math.max(1, Math.floor(count)))
    : 6;

  const gridClasses = getCollectionGridClasses(
    mobileColumns,
    tabletColumns,
    desktopColumns,
    gap,
  );

  const heightClasses =
    variant === "compact"
      ? "min-h-[240px] sm:min-h-[280px]"
      : variant === "featured"
        ? "min-h-[380px] sm:min-h-[440px] lg:min-h-[480px]"
        : "min-h-[300px] sm:min-h-[350px] lg:min-h-[380px]";

  return (
    <div
      role="status"
      aria-label="Loading collections"
      aria-busy="true"
      className={`${gridClasses} ${className}`}
    >
      {Array.from({ length: safeCount }, (_, index) => (
        <div
          key={`collection-skeleton-${index}`}
          aria-hidden="true"
          className={`
              relative
              flex
              flex-col
              justify-end
              overflow-hidden
              rounded-2xl
              border
              border-[#DED9D3]
              bg-[#E5DED6]
              motion-safe:animate-pulse
              ${heightClasses}
            `}
        >
          {/* TOP LABEL */}

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
            <div className="h-7 w-24 rounded-full bg-white/60" />

            <div className="h-11 w-11 rounded-full bg-white/60" />
          </div>

          {/* IMAGE PLACEHOLDER */}

          <div className="absolute inset-0 flex items-center justify-center">
            <Layers3 size={48} strokeWidth={1} className="text-white/60" />
          </div>

          {/* CONTENT PLACEHOLDER */}

          <div className="relative space-y-3 bg-gradient-to-t from-[#D2C8BC] to-transparent p-5 sm:p-6">
            <div className="h-1 w-10 rounded-full bg-[#C4A56A]/50" />

            <div className="h-3 w-28 rounded bg-white/70" />

            <div className="h-8 w-3/4 rounded-lg bg-white/80" />

            <div className="h-3 w-full rounded bg-white/60" />

            <div className="h-3 w-2/3 rounded bg-white/60" />

            <div className="mt-4 h-10 w-36 rounded-lg bg-white/80" />
          </div>
        </div>
      ))}

      <span className="sr-only">Loading collections. Please wait.</span>
    </div>
  );
}

// ==========================================
// EMPTY STATE TYPES
// ==========================================

interface CollectionGridEmptyProps {
  title?: string;
  description?: string;

  actionLabel?: string;
  actionHref?: string;

  onAction?: () => void;

  className?: string;
}

// ==========================================
// EMPTY STATE
// ==========================================

export function CollectionGridEmpty({
  title = "No Collections Found",

  description = "We couldn't find any collections matching your selection.",

  actionLabel = "Continue Shopping",

  actionHref = "/categories",

  onAction,

  className = "",
}: CollectionGridEmptyProps) {
  const actionClasses = `
    group
    inline-flex
    items-center
    justify-center
    gap-2
    rounded-xl
    bg-[#800020]
    px-6
    py-3
    text-sm
    font-semibold
    text-white
    transition-colors
    hover:bg-[#650019]
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-[#800020]
  `;

  return (
    <div
      className={`
        flex
        min-h-[320px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-[#DED9D3]
        bg-white
        px-5
        py-12
        text-center
        sm:px-8
        ${className}
      `}
    >
      {/* EMPTY ICON */}

      <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#F5F1EC]">
        <Layers3 size={42} strokeWidth={1.3} className="text-[#A67C32]" />
      </div>

      {/* EMPTY TITLE */}

      <h3 className="text-xl font-semibold text-[#0D0D0D] sm:text-2xl">
        {title}
      </h3>

      {/* EMPTY DESCRIPTION */}

      <p className="mt-3 max-w-md text-sm leading-6 text-[#77716B]">
        {description}
      </p>

      {/* ACTION */}

      <div className="mt-6">
        {onAction ? (
          <button type="button" onClick={onAction} className={actionClasses}>
            {actionLabel}

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        ) : (
          <Link href={actionHref} className={actionClasses}>
            {actionLabel}

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>
    </div>
  );
}

// ==========================================
// ERROR STATE TYPES
// ==========================================

interface CollectionGridErrorProps {
  message?: string;

  onRetry?: () => void;

  className?: string;
}

// ==========================================
// ERROR STATE
// ==========================================

export function CollectionGridError({
  message = "Unable to load collections. Please try again.",

  onRetry,

  className = "",
}: CollectionGridErrorProps) {
  return (
    <div
      role="alert"
      className={`
        flex
        min-h-[320px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-[#DED9D3]
        bg-white
        px-5
        py-12
        text-center
        ${className}
      `}
    >
      {/* ERROR ICON */}

      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#800020]/10">
        <AlertCircle size={36} strokeWidth={1.5} className="text-[#800020]" />
      </div>

      {/* ERROR TITLE */}

      <h3 className="text-xl font-semibold text-[#0D0D0D]">
        Something Went Wrong
      </h3>

      {/* ERROR DESCRIPTION */}

      <p className="mt-3 max-w-md break-words text-sm leading-6 text-[#77716B]">
        {message}
      </p>

      {/* RETRY BUTTON */}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#800020] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#650019]"
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      )}
    </div>
  );
}

// ==========================================
// MAIN COLLECTION GRID
// ==========================================

export default function CollectionGrid({
  items,

  mobileColumns = 1,
  tabletColumns = 2,
  desktopColumns = 3,

  gap = "medium",

  loading = false,
  error = null,

  skeletonCount = 6,

  emptyTitle = "No Collections Found",

  emptyDescription = "Explore our other products and discover your favourite styles.",

  emptyActionLabel = "Continue Shopping",

  emptyActionHref = "/categories",

  onEmptyAction,
  onRetry,

  cardProps,

  animated = true,

  priorityCount = 3,

  className = "",
}: CollectionGridProps) {
  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <CollectionGridSkeleton
        count={skeletonCount}
        mobileColumns={mobileColumns}
        tabletColumns={tabletColumns}
        desktopColumns={desktopColumns}
        gap={gap}
        variant={cardProps?.variant}
        className={className}
      />
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <CollectionGridError
        message={error}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  // ========================================
  // ACTIVE COLLECTIONS
  // ========================================

  const visibleCollections = getVisibleCollections(items);

  // ========================================
  // EMPTY STATE
  // ========================================

  if (!visibleCollections.length) {
    return (
      <CollectionGridEmpty
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        actionHref={emptyActionHref}
        onAction={onEmptyAction}
        className={className}
      />
    );
  }

  // ========================================
  // GRID CLASSES
  // ========================================

  const gridClasses = getCollectionGridClasses(
    mobileColumns,
    tabletColumns,
    desktopColumns,
    gap,
  );

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      role="list"
      aria-label="Collections"
      className={`${gridClasses} ${className}`}
    >
      {visibleCollections.map((item, index) => (
        <div
          key={item.collection.id}
          role="listitem"
          className="h-full min-w-0"
        >
          <CollectionCard
            {...cardProps}
            collection={item.collection}
            productCount={item.productCount}
            index={index}
            animated={cardProps?.animated ?? animated}
            priority={cardProps?.priority ?? index < priorityCount}
          />
        </div>
      ))}
    </div>
  );
}

export { CollectionGrid };
