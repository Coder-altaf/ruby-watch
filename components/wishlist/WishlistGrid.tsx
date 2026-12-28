"use client";

import { AnimatePresence } from "framer-motion";

import WishlistItem from "@/components/wishlist/WishlistItem";
import EmptyWishlist from "@/components/wishlist/EmptyWishlist";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface WishlistGridItem {
  productId: string;
  product: Product;
}

export interface WishlistGridProps {
  items: WishlistGridItem[];

  onRemove: (productId: string) => void;
  onMoveToCart: (product: Product) => void;

  loading?: boolean;
  animated?: boolean;

  showMoveToCart?: boolean;
  showRemove?: boolean;

  showEmptyState?: boolean;
  shoppingHref?: string;

  desktopColumns?: 3 | 4 | 5;
  tabletColumns?: 2 | 3;
  mobileColumns?: 1 | 2;

  skeletonCount?: number;
  className?: string;
}

// ==========================================
// RESPONSIVE GRID CONFIGURATION
// ==========================================

const desktopGridClasses = {
  3: "xl:grid-cols-3",
  4: "xl:grid-cols-4",
  5: "xl:grid-cols-5",
};

const tabletGridClasses = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

const mobileGridClasses = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

// ==========================================
// WISHLIST GRID SKELETON
// ==========================================

export function WishlistGridSkeleton({
  count = 8,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading wishlist products"
      aria-busy="true"
      className={[
        "grid gap-3 sm:gap-4 xl:gap-6",
        className,
      ].join(" ")}
    >
      {Array.from({
        length: Math.max(1, Math.floor(count)),
      }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
        >
          {/* Product Status */}

          <div className="flex items-center justify-between border-b border-[#DED9D3] p-3">
            <div className="h-4 w-14 animate-pulse rounded bg-gray-200" />

            <div className="h-5 w-16 animate-pulse rounded-full bg-gray-100" />
          </div>

          {/* Product Image */}

          <div className="aspect-square animate-pulse bg-[#F5F1EC]" />

          {/* Product Information */}

          <div className="space-y-3 p-3 sm:p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />

            <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />

            <div className="h-3 w-2/3 animate-pulse rounded bg-gray-100" />

            <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />
          </div>

          {/* Product Actions */}

          <div className="space-y-2 border-t border-[#DED9D3] p-3">
            <div className="h-11 animate-pulse rounded-lg bg-[#800020]/10" />

            <div className="h-10 animate-pulse rounded-lg bg-gray-100" />

            <div className="mx-auto h-3 w-2/3 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// MAIN WISHLIST GRID
// ==========================================

export default function WishlistGrid({
  items,

  onRemove,
  onMoveToCart,

  loading = false,
  animated = true,

  showMoveToCart = true,
  showRemove = true,

  showEmptyState = true,
  shoppingHref = "/categories",

  desktopColumns = 4,
  tabletColumns = 3,
  mobileColumns = 2,

  skeletonCount = 8,
  className = "",
}: WishlistGridProps) {
  // ========================================
  // GRID CLASSES
  // ========================================

  const gridClassName = [
    mobileGridClasses[mobileColumns],
    tabletGridClasses[tabletColumns],
    desktopGridClasses[desktopColumns],
    className,
  ].join(" ");

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading && items.length === 0) {
    return (
      <WishlistGridSkeleton
        count={skeletonCount}
        className={gridClassName}
      />
    );
  }

  // ========================================
  // EMPTY STATE
  // ========================================

  if (items.length === 0) {
    if (!showEmptyState) {
      return null;
    }

    return (
      <EmptyWishlist
        shoppingHref={shoppingHref}
        animated={animated}
      />
    );
  }

  // ========================================
  // PRODUCT GRID
  // ========================================

  return (
    <section
      aria-label="Saved wishlist products"
      aria-busy={loading}
      className="w-full"
    >
      <div
        className={[
          "grid w-full items-stretch",
          "gap-3 sm:gap-4 xl:gap-6",
          gridClassName,
        ].join(" ")}
      >
        <AnimatePresence initial={false}>
          {items.map((item, index) => (
            <WishlistItem
              key={item.productId}
              product={item.product}
              index={index}
              onRemove={onRemove}
              onMoveToCart={onMoveToCart}
              loading={loading}
              animated={animated}
              showMoveToCart={showMoveToCart}
              showRemove={showRemove}
            />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}