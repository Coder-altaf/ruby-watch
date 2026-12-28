"use client";

import { useMemo, useState } from "react";

import { History, Trash2, X, AlertTriangle } from "lucide-react";

import ProductGrid from "./ProductGrid";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectRecentlyViewedItems,
  clearRecentlyViewed,
} from "@/store/slices/recentlyViewedSlice";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.11.05 - RECENTLY VIEWED PRODUCTS
// ==========================================

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface RecentlyViewedProductsProps {
  currentProductId?: string;

  limit?: number;

  title?: string;

  description?: string;

  showClearHistory?: boolean;

  showEmptyState?: boolean;

  animated?: boolean;

  className?: string;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function RecentlyViewedProducts({
  currentProductId,

  limit = 8,

  title = "Recently Viewed",

  description = "Take another look at the products you recently explored.",

  showClearHistory = true,

  showEmptyState = false,

  animated = true,

  className = "",
}: RecentlyViewedProductsProps) {
  const dispatch = useAppDispatch();

  // ========================================
  // REDUX STATE
  // ========================================

  const recentlyViewed = useAppSelector(selectRecentlyViewedItems);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [showConfirmation, setShowConfirmation] = useState(false);

  // ========================================
  // FILTER RECENTLY VIEWED PRODUCTS
  // ========================================

  const products = useMemo(() => {
    const uniqueProducts = new Map<string, Product>();

    const safeLimit = Number.isFinite(limit)
      ? Math.max(0, Math.min(20, Math.floor(limit)))
      : 8;

    const sortedItems = [...recentlyViewed].sort(
      (a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime(),
    );

    for (const item of sortedItems) {
      const product = item.product;

      // Ignore invalid or inactive products.

      if (!product || !product.isActive) {
        continue;
      }

      // Exclude the currently opened product.

      if (product.id === currentProductId) {
        continue;
      }

      // Prevent duplicate products.

      if (!uniqueProducts.has(product.id)) {
        uniqueProducts.set(product.id, product);
      }
    }

    return Array.from(uniqueProducts.values()).slice(0, safeLimit);
  }, [recentlyViewed, currentProductId, limit]);

  // ========================================
  // CLEAR HISTORY
  // ========================================

  const handleClearHistory = () => {
    dispatch(clearRecentlyViewed());

    setShowConfirmation(false);
  };

  // ========================================
  // HIDE EMPTY SECTION
  // ========================================

  if (products.length === 0 && !showEmptyState) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`
        min-w-0 space-y-7
        py-8 sm:py-10 lg:py-14
        ${className}
      `}
    >
      {/* ==================================
          SECTION HEADER
      ================================== */}

      <div
        className="
          flex flex-col items-center
          gap-5 text-center
          sm:flex-row
          sm:items-end
          sm:justify-between
          sm:text-left
        "
      >
        <div className="space-y-3">
          <div
            className="
              flex items-center
              justify-center gap-2
              sm:justify-start
            "
          >
            <History size={16} className="text-[#A67C32]" />

            <p
              className="
                text-xs font-semibold
                uppercase tracking-[0.25em]
                text-[#A67C32]
              "
            >
              Your Browsing History
            </p>
          </div>

          <h2
            className="
              text-2xl font-semibold
              tracking-tight text-[#0D0D0D]
              sm:text-3xl lg:text-4xl
            "
          >
            {title}
          </h2>

          <div
            className="
              mx-auto h-0.5 w-16
              bg-[#D4A64E] sm:mx-0
            "
          />

          {description && (
            <p
              className="
                max-w-xl text-sm
                leading-6 text-[#77716B]
              "
            >
              {description}
            </p>
          )}
        </div>

        {/* CLEAR HISTORY BUTTON */}

        {showClearHistory && recentlyViewed.length > 0 && (
          <button
            type="button"
            onClick={() => setShowConfirmation((previous) => !previous)}
            aria-expanded={showConfirmation}
            aria-controls="clear-history-confirmation"
            className="
                inline-flex shrink-0
                items-center justify-center
                gap-2 rounded-lg
                border border-[#DED9D3]
                bg-white px-4 py-3
                text-xs font-semibold
                text-[#77716B]
                transition-colors
                hover:border-[#800020]
                hover:text-[#800020]
              "
          >
            <Trash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      {/* ==================================
          CLEAR HISTORY CONFIRMATION
      ================================== */}

      {showConfirmation && (
        <div
          id="clear-history-confirmation"
          role="region"
          aria-label="Confirm clear browsing history"
          className="
            rounded-2xl border
            border-[#DED9D3]
            bg-white p-5
            shadow-sm sm:p-6
          "
        >
          <div className="flex items-start gap-4">
            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-full bg-red-50
                text-[#800020]
              "
            >
              <AlertTriangle size={24} />
            </div>

            <div className="min-w-0 flex-1">
              <h3
                className="
                  text-base font-semibold
                  text-[#0D0D0D]
                "
              >
                Clear Browsing History?
              </h3>

              <p
                className="
                  mt-2 text-sm leading-6
                  text-[#77716B]
                "
              >
                All recently viewed products will be removed from your browsing
                history. Your cart and wishlist will not be affected.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              aria-label="Close confirmation"
              className="
                shrink-0 rounded-full p-2
                text-[#77716B]
                hover:bg-[#F5F1EC]
              "
            >
              <X size={18} />
            </button>
          </div>

          {/* CONFIRMATION ACTIONS */}

          <div
            className="
              mt-5 grid grid-cols-1 gap-3
              sm:flex sm:justify-end
            "
          >
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="
                rounded-lg border
                border-[#DED9D3]
                px-5 py-3 text-sm
                font-semibold text-[#77716B]
                hover:bg-[#F5F1EC]
              "
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleClearHistory}
              className="
                inline-flex items-center
                justify-center gap-2
                rounded-lg bg-[#800020]
                px-5 py-3 text-sm
                font-semibold text-white
                transition-colors
                hover:bg-[#650019]
              "
            >
              <Trash2 size={16} />
              Clear History
            </button>
          </div>
        </div>
      )}

      {/* ==================================
          PRODUCT GRID
      ================================== */}

      {products.length > 0 ? (
        <>
          <p
            className="
              text-xs font-medium
              text-[#77716B]
            "
          >
            Showing {products.length} recently viewed{" "}
            {products.length === 1 ? "product" : "products"}
          </p>

          <ProductGrid
            products={products}
            mobileColumns={2}
            tabletColumns={3}
            desktopColumns={4}
            gap="medium"
            animated={animated}
            priorityCount={0}
            cardProps={{
              showWishlist: true,

              showAddToCart: true,

              showQuickView: false,

              showStock: false,

              showDescription: false,
            }}
          />
        </>
      ) : (
        /* =================================
            EMPTY STATE
        ================================= */

        <div
          className="
            flex min-h-[250px]
            flex-col items-center
            justify-center gap-4
            rounded-2xl border
            border-dashed border-[#DED9D3]
            bg-white p-8 text-center
          "
        >
          <div
            className="
              flex h-20 w-20
              items-center justify-center
              rounded-full bg-[#F5F1EC]
              text-[#A67C32]
            "
          >
            <History size={36} />
          </div>

          <h3
            className="
              text-lg font-semibold
              text-[#0D0D0D]
            "
          >
            No Recently Viewed Products
          </h3>

          <p
            className="
              max-w-sm text-sm
              leading-6 text-[#77716B]
            "
          >
            Explore our collections and your recently viewed products will
            appear here.
          </p>
        </div>
      )}
    </section>
  );
}
