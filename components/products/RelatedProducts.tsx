"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { ArrowRight, RefreshCw } from "lucide-react";

import ProductGrid from "./ProductGrid";

import { getProducts, subscribeProducts } from "@/services/product.service";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.11 - DYNAMIC RELATED PRODUCTS
// ==========================================

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface RelatedProductsProps {
  product: Product;

  limit?: number;

  title?: string;

  description?: string;

  showViewAll?: boolean;

  sameCategoryOnly?: boolean;

  animated?: boolean;

  className?: string;
}

// ==========================================
// RECOMMENDATION OPTIONS
// ==========================================

export interface RelatedProductOptions {
  limit?: number;

  sameCategoryOnly?: boolean;
}

// ==========================================
// NORMALIZE VALUE
// ==========================================

function normalizeValue(value?: string | null): string {
  return (value ?? "").trim().toLowerCase();
}

// ==========================================
// MATCH VALUES
// ==========================================

function matchesValue(first?: string | null, second?: string | null): boolean {
  const a = normalizeValue(first);

  const b = normalizeValue(second);

  return Boolean(a && b && a === b);
}

// ==========================================
// CHECK PRODUCT STOCK
// ==========================================

function hasAvailableStock(product: Product): boolean {
  if (!product.isActive) {
    return false;
  }

  if (product.variants?.length) {
    return product.variants.some((variant) => variant.stock > 0);
  }

  return product.inStock && product.stock > 0;
}

// ==========================================
// GET DISPLAY PRICE
// ==========================================

function getRecommendationPrice(product: Product): number {
  const variants = (product.variants ?? []).filter(
    (variant) => Number.isFinite(variant.price) && variant.price >= 0,
  );

  const availableVariants = variants.filter((variant) => variant.stock > 0);

  const candidates =
    availableVariants.length > 0 ? availableVariants : variants;

  if (candidates.length > 0) {
    return Math.min(...candidates.map((variant) => variant.price));
  }

  return product.price;
}

// ==========================================
// CALCULATE PRICE SIMILARITY
// ==========================================

export function getPriceSimilarityScore(
  currentPrice: number,

  candidatePrice: number,
): number {
  if (
    !Number.isFinite(currentPrice) ||
    !Number.isFinite(candidatePrice) ||
    currentPrice <= 0 ||
    candidatePrice < 0
  ) {
    return 0;
  }

  const difference = Math.abs(currentPrice - candidatePrice) / currentPrice;

  if (difference <= 0.1) return 20;

  if (difference <= 0.25) return 15;

  if (difference <= 0.5) return 10;

  if (difference <= 0.75) return 5;

  return 0;
}

// ==========================================
// CALCULATE RECOMMENDATION SCORE
// ==========================================

export function getRelatedProductScore(
  currentProduct: Product,

  candidate: Product,
): number {
  let score = 0;

  // SAME CATEGORY

  if (matchesValue(currentProduct.categoryId, candidate.categoryId)) {
    score += 50;
  }

  // SAME SUBCATEGORY

  if (matchesValue(currentProduct.subcategoryId, candidate.subcategoryId)) {
    score += 35;
  }

  // SAME BRAND

  if (
    matchesValue(currentProduct.brandId, candidate.brandId) ||
    matchesValue(currentProduct.brand, candidate.brand)
  ) {
    score += 20;
  }

  // SAME GENDER

  if (matchesValue(currentProduct.gender, candidate.gender)) {
    score += 10;
  }

  // SIMILAR PRICE

  score += getPriceSimilarityScore(
    getRecommendationPrice(currentProduct),
    getRecommendationPrice(candidate),
  );

  // AVAILABLE STOCK

  if (hasAvailableStock(candidate)) {
    score += 10;
  }

  // FEATURED PRODUCT

  if (candidate.isFeatured) {
    score += 5;
  }

  // BEST SELLER

  if (candidate.isBestSeller) {
    score += 5;
  }

  // TRENDING PRODUCT

  if (candidate.isTrending) {
    score += 5;
  }

  return score;
}

// ==========================================
// GET RELATED PRODUCTS
// ==========================================

export function getRelatedProducts(
  currentProduct: Product,

  products: Product[],

  options: RelatedProductOptions = {},
): Product[] {
  const {
    limit = 8,

    sameCategoryOnly = true,
  } = options;

  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.min(24, Math.floor(limit)))
    : 8;

  if (safeLimit === 0) {
    return [];
  }

  const uniqueProducts = new Map<string, Product>();

  // FILTER PRODUCTS

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    if (
      product.id === currentProduct.id ||
      product.slug === currentProduct.slug
    ) {
      continue;
    }

    if (
      sameCategoryOnly &&
      !matchesValue(currentProduct.categoryId, product.categoryId)
    ) {
      continue;
    }

    if (!uniqueProducts.has(product.id)) {
      uniqueProducts.set(product.id, product);
    }
  }

  // CALCULATE SCORES

  const rankedProducts = Array.from(uniqueProducts.values()).map((product) => ({
    product,

    score: getRelatedProductScore(currentProduct, product),
  }));

  // SORT RECOMMENDATIONS

  rankedProducts.sort((a, b) => {
    const scoreDifference = b.score - a.score;

    if (scoreDifference !== 0) {
      return scoreDifference;
    }

    const stockDifference =
      Number(hasAvailableStock(b.product)) -
      Number(hasAvailableStock(a.product));

    if (stockDifference !== 0) {
      return stockDifference;
    }

    const ratingDifference = b.product.rating - a.product.rating;

    if (ratingDifference !== 0) {
      return ratingDifference;
    }

    const reviewDifference = b.product.reviewCount - a.product.reviewCount;

    if (reviewDifference !== 0) {
      return reviewDifference;
    }

    return a.product.id.localeCompare(b.product.id);
  });

  return rankedProducts.slice(0, safeLimit).map((item) => item.product);
}

// ==========================================
// RELATED PRODUCTS COMPONENT
// ==========================================

export default function RelatedProducts({
  product,

  limit = 8,

  title = "You May Also Like",

  description = "Discover more products selected for your style.",

  showViewAll = true,

  sameCategoryOnly = true,

  animated = true,

  className = "",
}: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // LOAD RELATED PRODUCTS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    let requestId = 0;

    const loadProducts = async () => {
      const currentRequest = ++requestId;

      setLoading(true);

      setError(null);

      try {
        const allProducts = await getProducts();

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        const relatedProducts = getRelatedProducts(product, allProducts, {
          limit,
          sameCategoryOnly,
        });

        setProducts(relatedProducts);
      } catch (err) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setProducts([]);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load related products.",
        );
      } finally {
        if (!cancelled && currentRequest === requestId) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    // Refresh when local product data changes.

    const unsubscribe = subscribeProducts(() => {
      void loadProducts();
    });

    return () => {
      cancelled = true;

      unsubscribe();
    };
  }, [product, limit, sameCategoryOnly, retryCount]);

  // ========================================
  // RETRY
  // ========================================

  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // EMPTY SECTION
  // ========================================

  if (!loading && !error && products.length === 0) {
    return null;
  }

  // ========================================
  // CATEGORY LINK
  // ========================================

  const categorySlug = product.category
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");

  const categoryHref = `/${encodeURIComponent(categorySlug)}`;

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
      {/* SECTION HEADER */}

      <div
        className="
          flex flex-col items-center
          gap-4 text-center
          sm:flex-row
          sm:items-end
          sm:justify-between
          sm:text-left
        "
      >
        <div className="space-y-3">
          <p
            className="
              text-xs font-semibold
              uppercase tracking-[0.25em]
              text-[#A67C32]
            "
          >
            Discover More
          </p>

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

        {/* VIEW ALL */}

        {showViewAll && (
          <Link
            href={categoryHref}
            className="
              group inline-flex shrink-0
              items-center justify-center
              gap-2 rounded-lg
              border border-[#800020]
              px-5 py-3 text-sm
              font-semibold text-[#800020]
              transition-colors
              hover:bg-[#800020]
              hover:text-white
            "
          >
            View All
            <ArrowRight
              size={17}
              className="
                transition-transform
                group-hover:translate-x-1
              "
            />
          </Link>
        )}
      </div>

      {/* ERROR STATE */}

      {error ? (
        <div
          role="alert"
          className="
            flex flex-col items-center
            justify-center gap-4
            rounded-2xl border
            border-[#DED9D3]
            bg-white p-8 text-center
          "
        >
          <p
            className="
              text-sm font-semibold
              text-[#171717]
            "
          >
            Unable to load recommendations.
          </p>

          <p className="text-xs text-[#77716B]">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="
              inline-flex items-center
              gap-2 rounded-lg
              bg-[#800020] px-5 py-3
              text-sm font-semibold
              text-white
            "
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : (
        /* REUSABLE PRODUCT GRID */

        <ProductGrid
          products={products}
          mobileColumns={2}
          tabletColumns={3}
          desktopColumns={4}
          gap="medium"
          loading={loading}
          skeletonCount={Math.min(
            8,
            Math.max(1, Number.isFinite(limit) ? Math.floor(limit) : 8),
          )}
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
      )}
    </section>
  );
}
