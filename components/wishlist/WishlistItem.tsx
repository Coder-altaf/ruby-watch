"use client";

import Link from "next/link";

import {
  Heart,
  ShoppingBag,
  Trash2,
  Loader2,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import ProductCard from "@/components/products/ProductCard";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface WishlistItemProps {
  product: Product;
  index?: number;
  onRemove: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
  showMoveToCart?: boolean;
  showRemove?: boolean;
  loading?: boolean;
  animated?: boolean;
  className?: string;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function WishlistItem({
  product,
  index = 0,
  onRemove,
  onMoveToCart,
  showMoveToCart = true,
  showRemove = true,
  loading = false,
  animated = true,
  className = "",
}: WishlistItemProps) {
  const prefersReducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  const hasVariants = Boolean(
    product.variants?.length,
  );

  const isAvailable =
    product.isActive &&
    product.inStock &&
    (hasVariants
      ? Boolean(
          product.variants?.some(
            (variant) =>
              Number.isFinite(variant.stock) &&
              variant.stock >= 1,
          ),
        )
      : Number.isFinite(product.stock) &&
        product.stock >= 1);

  const productHref = `/product/${product.slug}`;

  return (
    <motion.article
      layout={enableAnimation}
      initial={
        enableAnimation
          ? { opacity: 0, y: 8 }
          : false
      }
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: enableAnimation ? 0.2 : 0,
      }}
      aria-busy={loading}
      className={[
        "group relative flex min-w-0 flex-col",
        "overflow-hidden rounded-lg",
        "border border-[#DED9D3] bg-white",
        "transition-all duration-200",
        "hover:border-[#800020]/30 hover:shadow-md",
        className,
      ].join(" ")}
    >
      {/* COMPACT TOP BAR */}

      <div className="flex items-center justify-between gap-1 border-b border-[#DED9D3] bg-[#FAF8F5] px-2 py-1.5">
        <span className="flex items-center gap-1 text-[10px] font-medium text-[#800020]">
          <Heart
            size={12}
            fill="currentColor"
          />

          Saved
        </span>

        <span
          className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${
            isAvailable
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {isAvailable
            ? "In Stock"
            : "Unavailable"}
        </span>
      </div>

      {/* PRODUCT CARD */}

      <div className="min-w-0 flex-1">
        <ProductCard
          product={product}
          index={index}
          variant="default"
          showBadge={false}
          showBrand={true}
          showPrice={true}
          showRating={true}
          showStock={false}
          showWishlist={false}
          showAddToCart={false}
          showQuickView={false}
          animated={false}
        />
      </div>

      {/* COMPACT ACTION BUTTONS */}

      <div className="flex items-center gap-1.5 border-t border-[#DED9D3] p-2">

        {showMoveToCart &&
          (hasVariants && isAvailable ? (
            <Link
              href={productHref}
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-md bg-[#800020] px-1.5 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#600018] sm:text-xs"
            >
              <ShoppingBag
                size={13}
                className="shrink-0"
              />

              Select Options
            </Link>
          ) : (
            <button
              type="button"
              disabled={!isAvailable || loading}
              onClick={() => onMoveToCart(product)}
              className="flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-md bg-[#800020] px-1.5 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#600018] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 sm:text-xs"
            >
              {loading ? (
                <Loader2
                  size={13}
                  className="shrink-0 animate-spin"
                />
              ) : (
                <ShoppingBag
                  size={13}
                  className="shrink-0"
                />
              )}

              {loading
                ? "Wait..."
                : isAvailable
                  ? "Move to Cart"
                  : "Out of Stock"}
            </button>
          ))}

        {/* REMOVE BUTTON */}

        {showRemove && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onRemove(product.id)}
            aria-label={`Remove ${product.name} from wishlist`}
            title="Remove from wishlist"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-100 bg-red-50 text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </motion.article>
  );
}