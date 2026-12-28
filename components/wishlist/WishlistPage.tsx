"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Heart,
  Home,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Package,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import ProductCard from "@/components/products/ProductCard";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectWishlistItems,
  selectWishlistLoading,
  removeFromWishlist,
  clearWishlist,
} from "@/store/slices/wishlistSlice";

import {
  addToCart,
  selectRemainingProductStock,
  selectProductCartQuantity,
} from "@/store/slices/cartSlice";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface WishlistPageProps {
  title?: string;
  description?: string;
  shoppingHref?: string;
  cartHref?: string;
  showBreadcrumb?: boolean;
  showHeader?: boolean;
  showClearWishlist?: boolean;
  showMoveToCart?: boolean;
  animated?: boolean;
  className?: string;
}

interface WishlistFeedback {
  type: "success" | "error";
  message: string;
}

// ==========================================
// EMPTY WISHLIST
// ==========================================

export function EmptyWishlist({
  shoppingHref = "/categories",
}: {
  shoppingHref?: string;
}) {
  return (
    <section className="rounded-2xl border border-[#DED9D3] bg-white px-5 py-14 text-center sm:py-20">
      <div className="relative mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full bg-[#F5F1EC]">
        <Heart
          size={52}
          strokeWidth={1.2}
          className="text-[#800020]"
        />

        <span className="absolute -right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#800020] text-white">
          <Sparkles size={16} />
        </span>
      </div>

      <h2 className="font-serif text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
        Your Wishlist Is Empty
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500">
        Save your favourite watches and premium
        accessories here. Discover something
        special and shop whenever you are ready.
      </p>

      <Link
        href={shoppingHref}
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#600018]"
      >
        <ShoppingBag size={18} />

        Explore Collection

        <ArrowRight size={17} />
      </Link>
    </section>
  );
}

// ==========================================
// WISHLIST SKELETON
// ==========================================

export function WishlistPageSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading wishlist"
      className="min-h-screen bg-[#F5F1EC]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 h-4 w-40 animate-pulse rounded bg-[#DED9D3]" />

        <div className="mb-7 h-44 animate-pulse rounded-2xl bg-[#800020]/10" />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map(
            (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
              >
                <div className="aspect-square animate-pulse bg-gray-100" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />

                  <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />

                  <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />

                  <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </main>
  );
}

// ==========================================
// WISHLIST BREADCRUMB
// ==========================================

export function WishlistBreadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs text-gray-500 sm:text-sm"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 hover:text-[#800020]"
      >
        <Home size={15} />

        Home
      </Link>

      <ChevronRight size={14} />

      <span
        aria-current="page"
        className="font-semibold text-[#800020]"
      >
        My Wishlist
      </span>
    </nav>
  );
}

// ==========================================
// MAIN WISHLIST PAGE
// ==========================================

export function WishlistPage({
  title = "My Wishlist",

  description = "A personal collection of everything you love. Save your favourites and shop at your convenience.",

  shoppingHref = "/categories",

  cartHref = "/cart",

  showBreadcrumb = true,

  showHeader = true,

  showClearWishlist = true,

  showMoveToCart = true,

  animated = true,

  className = "",
}: WishlistPageProps) {
  // ========================================
  // REDUX
  // ========================================

  const dispatch = useAppDispatch();

  const store = useAppStore();

  const items = useAppSelector(
    selectWishlistItems,
  );

  const wishlistLoading = useAppSelector(
    selectWishlistLoading,
  );

  const cartLoading = useAppSelector(
    (state) => state.cart.loading,
  );

  // ========================================
  // LOCAL STATE
  // ========================================

  const [feedback, setFeedback] =
    useState<WishlistFeedback | null>(null);

  const [
    clearConfirmationItems,
    setClearConfirmationItems,
  ] = useState<typeof items | null>(null);

  const showClearConfirmation =
    clearConfirmationItems !== null &&
    clearConfirmationItems === items &&
    items.length > 0;

  // ========================================
  // ANIMATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  // ========================================
  // STATISTICS
  // ========================================

  const totalProducts = items.length;

  const availableProducts = items.filter(
    ({ product }) => {
      if (
        !product.isActive ||
        !product.inStock
      ) {
        return false;
      }

      if (product.variants?.length) {
        return product.variants.some(
          (variant) =>
            Number.isFinite(variant.stock) &&
            variant.stock >= 1,
        );
      }

      return (
        Number.isFinite(product.stock) &&
        product.stock >= 1
      );
    },
  ).length;

  const unavailableProducts =
    totalProducts - availableProducts;

  const isEmpty = totalProducts === 0;

  const isBusy =
    wishlistLoading || cartLoading;

  // ========================================
  // FEEDBACK
  // ========================================

  const showSuccess = (message: string) => {
    setFeedback({
      type: "success",
      message,
    });
  };

  const showError = (message: string) => {
    setFeedback({
      type: "error",
      message,
    });
  };

  // ========================================
  // REMOVE FROM WISHLIST
  // ========================================

  const handleRemove = (
    productId: string,
  ) => {
    const currentWishlist =
      store.getState().wishlist;

    if (currentWishlist.loading) {
      return;
    }

    const existingItem =
      currentWishlist.items.find(
        (item) =>
          item.productId === productId,
      );

    if (!existingItem) {
      return;
    }

    dispatch(
      removeFromWishlist(productId),
    );

    const updatedWishlist =
      store.getState().wishlist;

    const stillExists =
      updatedWishlist.items.some(
        (item) =>
          item.productId === productId,
      );

    if (stillExists) {
      showError(
        updatedWishlist.error ||
          "Unable to remove this product.",
      );

      return;
    }

    showSuccess(
      `${existingItem.product.name} removed from your wishlist.`,
    );
  };

  // ========================================
  // CLEAR WISHLIST
  // ========================================

  const handleClearWishlist = () => {
    const currentWishlist =
      store.getState().wishlist;

    if (currentWishlist.loading) {
      return;
    }

    if (
      clearConfirmationItems !==
      currentWishlist.items
    ) {
      setClearConfirmationItems(null);

      showError(
        "Your wishlist has changed. Please try again.",
      );

      return;
    }

    dispatch(clearWishlist());

    setClearConfirmationItems(null);

    const updatedWishlist =
      store.getState().wishlist;

    if (updatedWishlist.items.length > 0) {
      showError(
        updatedWishlist.error ||
          "Unable to clear your wishlist.",
      );

      return;
    }

    showSuccess(
      "Your wishlist has been cleared.",
    );
  };

  // ========================================
  // MOVE PRODUCT TO CART
  // ========================================

  const handleMoveToCart = (
    product: Product,
  ) => {
    setFeedback(null);

    const currentState =
      store.getState();

    if (
      currentState.cart.loading ||
      currentState.wishlist.loading
    ) {
      showError(
        "Please wait while your shopping bag is updating.",
      );

      return;
    }

    // Always read the latest wishlist item.

    const currentItem =
      currentState.wishlist.items.find(
        (item) =>
          item.productId === product.id,
      );

    if (!currentItem) {
      showError(
        "This product is no longer in your wishlist.",
      );

      return;
    }

    const currentProduct =
      currentItem.product;

    // Validate product availability.

    if (
      !currentProduct.isActive ||
      !currentProduct.inStock
    ) {
      showError(
        "This product is currently unavailable.",
      );

      return;
    }

    // Variant products must be configured
    // on the product details page.

    if (currentProduct.variants?.length) {
      showError(
        "Please select your preferred product options first.",
      );

      return;
    }

    // Validate remaining available stock.

    const remainingStock =
      selectRemainingProductStock(
        currentState,
        currentProduct,
      );

    if (remainingStock < 1) {
      showError(
        "The maximum available stock has already been added to your cart.",
      );

      return;
    }

    const previousQuantity =
      selectProductCartQuantity(
        currentState,
        currentProduct.id,
      );

    // Add one unit to the cart.

    dispatch(
      addToCart({
        product: currentProduct,
        quantity: 1,
        selectedColor:
          currentProduct.color,
        selectedSize:
          currentProduct.size,
      }),
    );

    // Verify successful cart addition.

    const updatedState =
      store.getState();

    const updatedQuantity =
      selectProductCartQuantity(
        updatedState,
        currentProduct.id,
      );

    if (
      updatedState.cart.error ||
      updatedQuantity !==
        previousQuantity + 1
    ) {
      showError(
        updatedState.cart.error ||
          "Unable to add this product to your cart.",
      );

      return;
    }

    // Remove from wishlist only after
    // successful cart addition.

    dispatch(
      removeFromWishlist(
        currentProduct.id,
      ),
    );

    const finalState =
      store.getState();

    const stillWishlisted =
      finalState.wishlist.items.some(
        (item) =>
          item.productId ===
          currentProduct.id,
      );

    if (stillWishlisted) {
      showError(
        "Product added to your cart, but it could not be removed from your wishlist.",
      );

      return;
    }

    showSuccess(
      `${currentProduct.name} moved to your shopping cart.`,
    );
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (wishlistLoading && isEmpty) {
    return <WishlistPageSkeleton />;
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <main
      aria-busy={wishlistLoading}
      className={[
        "min-h-screen bg-[#F5F1EC]",
        className,
      ].join(" ")}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">

        {/* ================================
            BREADCRUMB
        ================================ */}

        {showBreadcrumb && (
          <div className="mb-5">
            <WishlistBreadcrumb />
          </div>
        )}

        {/* ================================
            PREMIUM HEADER
        ================================ */}

        {showHeader && (
          <motion.section
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 12,
                  }
                : false
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: enableAnimation
                ? 0.4
                : 0,
            }}
            className="relative isolate mb-6 overflow-hidden rounded-2xl border border-[#800020] bg-gradient-to-br from-[#800020] via-[#68001A] to-[#35000D] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12"
          >
            {/* Decorative circles */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />

              <div className="absolute -right-12 -top-20 h-80 w-80 rounded-full border border-[#D4A64E]/20" />

              <div className="absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-[#D4A64E]/10 blur-3xl" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-6">
              <div className="max-w-2xl">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4A64E]/30 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4A64E]">
                  <Sparkles size={13} />

                  Ruby Watch Favourites
                </span>

                <h1 className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {title}
                </h1>

                <div className="my-4 h-0.5 w-14 rounded-full bg-[#D4A64E]" />

                <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                  {description}
                </p>

                <div
                  aria-live="polite"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white"
                >
                  <Heart
                    size={16}
                    className="text-[#D4A64E]"
                  />

                  {totalProducts.toLocaleString(
                    "en-IN",
                  )}{" "}

                  {totalProducts === 1
                    ? "Saved Product"
                    : "Saved Products"}
                </div>
              </div>

              <div
                aria-hidden="true"
                className="relative hidden h-36 w-36 shrink-0 items-center justify-center lg:flex"
              >
                <div className="absolute inset-0 rounded-full border border-[#D4A64E]/30" />

                <div className="absolute inset-3 rounded-full border border-white/10 bg-white/5" />

                <Heart
                  size={65}
                  strokeWidth={1.2}
                  className="relative text-[#D4A64E]"
                />

                <Sparkles
                  size={24}
                  className="absolute right-0 top-2 text-[#D4A64E]"
                />
              </div>
            </div>
          </motion.section>
        )}

        {/* ================================
            SUCCESS / ERROR FEEDBACK
        ================================ */}

        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={
                enableAnimation
                  ? {
                      opacity: 0,
                      y: -8,
                    }
                  : false
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              role={
                feedback.type === "error"
                  ? "alert"
                  : "status"
              }
              className={[
                "mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm",

                feedback.type === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-700",
              ].join(" ")}
            >
              {feedback.type ===
              "success" ? (
                <CheckCircle2
                  size={20}
                  className="shrink-0"
                />
              ) : (
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />
              )}

              <div className="min-w-0 flex-1">
                {feedback.message}
              </div>

              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() =>
                  setFeedback(null)
                }
                className="shrink-0 rounded p-1 hover:bg-black/5"
              >
                <X size={17} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================
            EMPTY WISHLIST
        ================================ */}

        {isEmpty ? (
          <EmptyWishlist
            shoppingHref={shoppingHref}
          />
        ) : (
          <>
            {/* ============================
                WISHLIST STATISTICS
            ============================ */}

            <section
              aria-label="Wishlist statistics"
              className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
            >
              <div className="flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-white p-3 sm:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#800020]/10 text-[#800020] sm:h-12 sm:w-12">
                  <Heart size={22} />
                </div>

                <div>
                  <p className="text-[10px] text-gray-500 sm:text-xs">
                    Saved Products
                  </p>

                  <p className="text-xl font-bold text-[#0D0D0D] sm:text-2xl">
                    {totalProducts}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-white p-3 sm:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700 sm:h-12 sm:w-12">
                  <Package size={22} />
                </div>

                <div>
                  <p className="text-[10px] text-gray-500 sm:text-xs">
                    In Stock
                  </p>

                  <p className="text-xl font-bold text-green-700 sm:text-2xl">
                    {availableProducts}
                  </p>
                </div>
              </div>

              <div className="col-span-2 flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-white p-3 sm:col-span-1 sm:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700 sm:h-12 sm:w-12">
                  <AlertCircle size={22} />
                </div>

                <div>
                  <p className="text-[10px] text-gray-500 sm:text-xs">
                    Unavailable
                  </p>

                  <p className="text-xl font-bold text-amber-700 sm:text-2xl">
                    {unavailableProducts}
                  </p>
                </div>
              </div>
            </section>

            {/* ============================
                WISHLIST TOOLBAR
            ============================ */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DED9D3] bg-white p-4">
              <div>
                <h2 className="text-base font-semibold text-[#0D0D0D] sm:text-lg">
                  Your Favourite Products
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {totalProducts}{" "}
                  {totalProducts === 1
                    ? "product"
                    : "products"}{" "}
                  saved in your wishlist
                </p>
              </div>

              {showClearWishlist && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    setClearConfirmationItems(
                      items,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <Trash2 size={15} />

                  Clear Wishlist
                </button>
              )}
            </div>

            {/* ============================
                CLEAR CONFIRMATION
            ============================ */}

            {showClearConfirmation && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={22}
                    className="shrink-0 text-red-600"
                  />

                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-red-800">
                      Clear your wishlist?
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-red-700">
                      All saved products will
                      be removed from your
                      wishlist.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={
                          handleClearWishlist
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Yes, Clear All
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setClearConfirmationItems(
                            null,
                          )
                        }
                        className="rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================
                PRODUCT GRID
            ============================ */}

            <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-6">
              <AnimatePresence initial={false}>
                {items.map((item, index) => {
                  const product =
                    item.product;

                  const hasVariants =
                    Boolean(
                      product.variants?.length,
                    );

                  const isAvailable =
                    product.isActive &&
                    product.inStock &&
                    (hasVariants
                      ? Boolean(
                          product.variants?.some(
                            (variant) =>
                              Number.isFinite(
                                variant.stock,
                              ) &&
                              variant.stock >= 1,
                          ),
                        )
                      : Number.isFinite(
                          product.stock,
                        ) &&
                        product.stock >= 1);

                  return (
                    <motion.article
                      key={item.productId}
                      layout={enableAnimation}
                      initial={
                        enableAnimation
                          ? {
                              opacity: 0,
                              y: 12,
                            }
                          : false
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      exit={
                        enableAnimation
                          ? {
                              opacity: 0,
                              scale: 0.96,
                            }
                          : {
                              opacity: 0,
                            }
                      }
                      transition={{
                        duration:
                          enableAnimation
                            ? 0.25
                            : 0,
                      }}
                      className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
                    >
                      {/* Shared Product Card */}

                      <div className="flex-1">
                        <ProductCard
                          product={product}
                          index={index}
                          variant="default"
                          showBadge={true}
                          showBrand={true}
                          showPrice={true}
                          showRating={true}
                          showStock={true}
                          showWishlist={false}
                          showAddToCart={true}
                          showQuickView={true}
                          animated={false}
                        />
                      </div>

                      {/* Wishlist Actions */}

                      <div className="space-y-2 border-t border-[#DED9D3] p-2.5 sm:p-3">
                        {showMoveToCart &&
                          (hasVariants &&
                          isAvailable ? (
                            <Link
                              href={`/product/${product.slug}`}
                              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-2 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#600018] sm:text-xs"
                            >
                              <ShoppingBag
                                size={15}
                                className="shrink-0"
                              />

                              Select Options
                            </Link>
                          ) : (
                            <button
                              type="button"
                              disabled={
                                !isAvailable ||
                                isBusy
                              }
                              onClick={() =>
                                handleMoveToCart(
                                  product,
                                )
                              }
                              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-2 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#600018] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 sm:text-xs"
                            >
                              <ShoppingBag
                                size={15}
                                className="shrink-0"
                              />

                              {isAvailable
                                ? "Move to Cart"
                                : "Unavailable"}
                            </button>
                          ))}

                        <button
                          type="button"
                          disabled={
                            wishlistLoading
                          }
                          aria-label={`Remove ${product.name} from wishlist`}
                          onClick={() =>
                            handleRemove(
                              product.id,
                            )
                          }
                          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DED9D3] px-2 py-2.5 text-[10px] font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 sm:text-xs"
                        >
                          <Trash2
                            size={14}
                            className="shrink-0"
                          />

                          Remove
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}

        {/* ================================
            BOTTOM NAVIGATION
        ================================ */}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[#DED9D3] pt-6">
          <Link
            href={shoppingHref}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#800020] bg-white px-5 py-3 text-xs font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white sm:text-sm"
          >
            <ArrowLeft size={17} />

            Continue Shopping
          </Link>

          <Link
            href={cartHref}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#600018] sm:text-sm"
          >
            <ShoppingBag size={17} />

            View Shopping Cart

            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default WishlistPage;