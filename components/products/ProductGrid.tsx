"use client";

import {
  PackageSearch,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import ProductCard, {
  type ProductCardProps,
} from "./ProductCard";

import type { Product } from "@/types/product";

// ==========================================
// GRID TYPES
// ==========================================

export type ProductGridColumns =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6;

export type ProductGridGap =
  | "small"
  | "medium"
  | "large";

// ==========================================
// GRID PROPS
// ==========================================

export interface ProductGridProps {
  products: Product[];

  mobileColumns?: ProductGridColumns;
  tabletColumns?: ProductGridColumns;
  desktopColumns?: ProductGridColumns;

  gap?: ProductGridGap;

  loading?: boolean;
  error?: string | null;

  skeletonCount?: number;

  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;

  onEmptyAction?: () => void;
  onRetry?: () => void;

  onQuickView?: (product: Product) => void;

  cardProps?: Omit<
    ProductCardProps,
    "product" | "index"
  >;

  animated?: boolean;
  priorityCount?: number;

  showInactiveProducts?: boolean;

  className?: string;
}

// ==========================================
// RESPONSIVE COLUMN CLASSES
// ==========================================

const MOBILE_COLUMNS: Record<
  ProductGridColumns,
  string
> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

const TABLET_COLUMNS: Record<
  ProductGridColumns,
  string
> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
};

const DESKTOP_COLUMNS: Record<
  ProductGridColumns,
  string
> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

// ==========================================
// COMPACT GRID GAP CLASSES
// ==========================================

const GRID_GAPS: Record<ProductGridGap, string> = {
  small: "gap-2 sm:gap-2.5 lg:gap-3",

  medium: "gap-2.5 sm:gap-3 lg:gap-4",

  large: "gap-3 sm:gap-4 lg:gap-5",
};

// ==========================================
// GET GRID CLASSES
// ==========================================

export function getProductGridClasses(
  mobile: ProductGridColumns = 2,

  tablet: ProductGridColumns = 3,

  desktop: ProductGridColumns = 4,

  gap: ProductGridGap = "medium",
): string {
  return [
    "grid w-full min-w-0 items-stretch",

    MOBILE_COLUMNS[mobile] ??
      MOBILE_COLUMNS[2],

    TABLET_COLUMNS[tablet] ??
      TABLET_COLUMNS[3],

    DESKTOP_COLUMNS[desktop] ??
      DESKTOP_COLUMNS[4],

    GRID_GAPS[gap] ??
      GRID_GAPS.medium,
  ].join(" ");
}

// ==========================================
// PRODUCT GRID LOADING PROPS
// ==========================================

interface ProductGridLoadingProps {
  count?: number;

  mobileColumns?: ProductGridColumns;

  tabletColumns?: ProductGridColumns;

  desktopColumns?: ProductGridColumns;

  gap?: ProductGridGap;
}

// ==========================================
// PRODUCT GRID LOADING SKELETON
// ==========================================

export function ProductGridLoading({
  count = 8,

  mobileColumns = 2,

  tabletColumns = 3,

  desktopColumns = 4,

  gap = "medium",
}: ProductGridLoadingProps) {
  const safeCount = Number.isFinite(count)
    ? Math.min(
        60,
        Math.max(1, Math.floor(count)),
      )
    : 8;

  return (
    <div
      role="status"
      aria-label="Loading products"
      aria-busy="true"
      className={getProductGridClasses(
        mobileColumns,
        tabletColumns,
        desktopColumns,
        gap,
      )}
    >
      {Array.from({
        length: safeCount,
      }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="
            flex h-full min-w-0
            flex-col overflow-hidden
            rounded-xl
            border border-[#DED9D3]/80
            bg-white
            shadow-sm
            motion-safe:animate-pulse
          "
        >
          {/* =============================
              IMAGE SKELETON
          ============================= */}

          <div
            className="
              relative aspect-square
              w-full
              overflow-hidden
              bg-[#F5F1EC]
            "
          >
            {/* BADGE SKELETON */}

            <div
              className="
                absolute left-2 top-2
                h-4 w-14
                rounded
                bg-[#DED9D3]
              "
            />

            {/* WISHLIST SKELETON */}

            <div
              className="
                absolute right-2 top-2
                h-8 w-8
                rounded-full
                bg-[#DED9D3]
              "
            />

            {/* IMAGE PLACEHOLDER */}

            <div
              className="
                absolute inset-0
                flex items-center
                justify-center
              "
            >
              <div
                className="
                  aspect-square
                  w-[45%]
                  rounded-xl
                  bg-[#DED9D3]/50
                "
              />
            </div>
          </div>

          {/* =============================
              CONTENT SKELETON
          ============================= */}

          <div
            className="
              flex flex-1
              flex-col gap-2
              p-2.5
            "
          >
            {/* BRAND */}

            <div
              className="
                h-2 w-1/3
                rounded
                bg-[#DED9D3]
              "
            />

            {/* PRODUCT NAME */}

            <div
              className="
                h-3.5 w-4/5
                rounded
                bg-[#DED9D3]
              "
            />

            {/* RATING */}

            <div
              className="
                h-2.5 w-2/3
                rounded
                bg-[#F5F1EC]
              "
            />

            {/* PRICE */}

            <div className="flex items-center gap-2">
              <div
                className="
                  h-4 w-2/5
                  rounded
                  bg-[#DED9D3]
                "
              />

              <div
                className="
                  h-2.5 w-1/4
                  rounded
                  bg-[#F5F1EC]
                "
              />
            </div>

            {/* STOCK */}

            <div
              className="
                h-2.5 w-1/3
                rounded
                bg-[#F5F1EC]
              "
            />

            {/* ADD TO CART */}

            <div className="mt-auto pt-1">
              <div
                className="
                  h-9 w-full
                  rounded-md
                  bg-[#DED9D3]
                "
              />
            </div>
          </div>
        </div>
      ))}

      <span className="sr-only">
        Loading product collection...
      </span>
    </div>
  );
}

// ==========================================
// EMPTY STATE PROPS
// ==========================================

interface ProductGridEmptyProps {
  title?: string;

  description?: string;

  actionLabel?: string;

  onAction?: () => void;
}

// ==========================================
// EMPTY PRODUCT STATE
// ==========================================

export function ProductGridEmpty({
  title = "No Products Found",

  description =
    "Try changing your filters or search to discover more products.",

  actionLabel = "Clear Filters",

  onAction,
}: ProductGridEmptyProps) {
  return (
    <div
      className="
        flex min-h-[220px]
        w-full min-w-0
        flex-col items-center
        justify-center
        rounded-xl
        border border-dashed
        border-[#DED9D3]
        bg-white
        px-4 py-7
        text-center
        sm:min-h-[260px]
        sm:px-6 sm:py-9
      "
    >
      {/* EMPTY ICON */}

      <div
        className="
          mb-3 flex
          h-14 w-14
          items-center justify-center
          rounded-full
          bg-[#F5F1EC]
          text-[#A67C32]
        "
      >
        <PackageSearch
          size={26}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>

      {/* TITLE */}

      <h3
        className="
          text-base font-semibold
          text-[#0D0D0D]
          sm:text-lg
        "
      >
        {title}
      </h3>

      {/* DESCRIPTION */}

      <p
        className="
          mt-2 max-w-sm
          text-xs leading-relaxed
          text-[#77716B]
          sm:text-sm
        "
      >
        {description}
      </p>

      {/* CLEAR FILTER BUTTON */}

      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="
            mt-4 inline-flex
            min-h-9
            items-center justify-center
            rounded-md
            bg-[#800020]
            px-4 py-2
            text-xs font-semibold
            text-white
            transition-colors
            duration-200
            hover:bg-[#650019]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#D4A64E]
            focus-visible:ring-offset-2
          "
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// ==========================================
// ERROR STATE PROPS
// ==========================================

interface ProductGridErrorProps {
  message: string;

  onRetry?: () => void;
}

// ==========================================
// PRODUCT ERROR STATE
// ==========================================

export function ProductGridError({
  message,

  onRetry,
}: ProductGridErrorProps) {
  return (
    <div
      role="alert"
      className="
        flex min-h-[220px]
        w-full min-w-0
        flex-col items-center
        justify-center
        rounded-xl
        border border-red-100
        bg-white
        px-4 py-7
        text-center
        sm:min-h-[240px]
        sm:px-6
      "
    >
      {/* ERROR ICON */}

      <div
        className="
          mb-3 flex
          h-12 w-12
          items-center justify-center
          rounded-full
          bg-red-50
          text-red-600
        "
      >
        <AlertCircle
          size={24}
          aria-hidden="true"
        />
      </div>

      {/* ERROR TITLE */}

      <h3
        className="
          text-base font-semibold
          text-[#0D0D0D]
          sm:text-lg
        "
      >
        Unable to Load Products
      </h3>

      {/* ERROR MESSAGE */}

      <p
        className="
          mt-2 max-w-sm
          break-words
          text-xs leading-relaxed
          text-[#77716B]
          sm:text-sm
        "
      >
        {message}
      </p>

      {/* RETRY BUTTON */}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="
            mt-4 inline-flex
            min-h-9
            items-center justify-center
            gap-1.5
            rounded-md
            bg-[#800020]
            px-4 py-2
            text-xs font-semibold
            text-white
            transition-colors
            duration-200
            hover:bg-[#650019]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#D4A64E]
            focus-visible:ring-offset-2
          "
        >
          <RefreshCw
            size={14}
            aria-hidden="true"
          />

          Try Again
        </button>
      )}
    </div>
  );
}

// ==========================================
// GET VISIBLE PRODUCTS
// ==========================================

export function getVisibleGridProducts(
  products: Product[],

  showInactiveProducts = false,
): Product[] {
  const uniqueProducts = new Map<
    string,
    Product
  >();

  for (const product of products) {
    // Hide inactive products

    if (
      !showInactiveProducts &&
      !product.isActive
    ) {
      continue;
    }

    // Prevent duplicate products

    if (!uniqueProducts.has(product.id)) {
      uniqueProducts.set(
        product.id,
        product,
      );
    }
  }

  return Array.from(
    uniqueProducts.values(),
  );
}

// ==========================================
// MAIN PRODUCT GRID COMPONENT
// ==========================================

export default function ProductGrid({
  products,

  mobileColumns = 2,

  tabletColumns = 3,

  desktopColumns = 4,

  gap = "medium",

  loading = false,

  error = null,

  skeletonCount = 8,

  emptyTitle = "No Products Found",

  emptyDescription =
    "Try changing your filters or search to discover more products.",

  emptyActionLabel = "Clear Filters",

  onEmptyAction,

  onRetry,

  onQuickView,

  cardProps,

  animated = true,

  priorityCount = 0,

  showInactiveProducts = false,

  className = "",
}: ProductGridProps) {
  // ========================================
  // PREPARE VISIBLE PRODUCTS
  // ========================================

  const visibleProducts =
    getVisibleGridProducts(
      products,
      showInactiveProducts,
    );

  const safePriorityCount =
    Number.isFinite(priorityCount)
      ? Math.max(
          0,
          Math.floor(priorityCount),
        )
      : 0;

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div
        className={`
          w-full min-w-0
          ${className}
        `}
      >
        <ProductGridLoading
          count={skeletonCount}
          mobileColumns={mobileColumns}
          tabletColumns={tabletColumns}
          desktopColumns={desktopColumns}
          gap={gap}
        />
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <div
        className={`
          w-full min-w-0
          ${className}
        `}
      >
        <ProductGridError
          message={error}
          onRetry={onRetry}
        />
      </div>
    );
  }

  // ========================================
  // EMPTY STATE
  // ========================================

  if (visibleProducts.length === 0) {
    return (
      <div
        className={`
          w-full min-w-0
          ${className}
        `}
      >
        <ProductGridEmpty
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </div>
    );
  }

  // ========================================
  // RESPONSIVE GRID CLASSES
  // ========================================

  const gridClasses =
    getProductGridClasses(
      mobileColumns,
      tabletColumns,
      desktopColumns,
      gap,
    );

  // ========================================
  // PRODUCT GRID RENDER
  // ========================================

  return (
    <div
      aria-label="Product grid"
      className={`
        ${gridClasses}
        ${className}
      `}
    >
      {visibleProducts.map(
        (product, index) => (
          <ProductCard
            key={product.id}
            {...cardProps}
            product={product}
            index={index}
            variant={
              cardProps?.variant ??
              "default"
            }
            animated={
              cardProps?.animated ??
              animated
            }
            priority={
              cardProps?.priority ??
              index < safePriorityCount
            }
            onQuickView={
              onQuickView ??
              cardProps?.onQuickView
            }
          />
        ),
      )}
    </div>
  );
}