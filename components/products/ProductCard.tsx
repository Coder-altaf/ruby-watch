"use client";

import {
  useEffect,
  useRef,
  useState,
  useId,
} from "react";

import Link from "next/link";

import {
  Heart,
  ShoppingBag,
  Eye,
  Star,
  Check,
  X,
  Package,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import SafeImage from "@/components/common/SafeImage";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  addToCart,
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  toggleWishlist,
  selectIsInWishlist,
} from "@/store/slices/wishlistSlice";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export type ProductCardVariant =
  | "default"
  | "compact"
  | "horizontal";

export type ProductCardBadge =
  | "auto"
  | "new"
  | "bestseller"
  | "trending"
  | "featured"
  | "sale"
  | "none";

export interface ProductCardProps {
  product: Product;
  index?: number;
  variant?: ProductCardVariant;
  badge?: ProductCardBadge;

  showBadge?: boolean;
  showBrand?: boolean;
  showPrice?: boolean;
  showRating?: boolean;
  showStock?: boolean;
  showWishlist?: boolean;
  showAddToCart?: boolean;
  showQuickView?: boolean;
  showDescription?: boolean;

  enableImageHover?: boolean;
  animated?: boolean;
  priority?: boolean;

  productHref?: string;
  onQuickView?: (product: Product) => void;
  className?: string;
}

interface CartFeedback {
  type: "success" | "error";
  message: string;
}

// ==========================================
// PRICE FORMATTER
// ==========================================

export function formatProductCardPrice(
  price: number,
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Number.isFinite(price) ? price : 0);
}

// ==========================================
// PRODUCT DISCOUNT
// ==========================================

export function getProductCardDiscount(
  product: Product,
): number {
  if (
    !Number.isFinite(product.originalPrice) ||
    !Number.isFinite(product.price) ||
    product.originalPrice <= 0 ||
    product.price < 0 ||
    product.price >= product.originalPrice
  ) {
    return 0;
  }

  return Math.round(
    ((product.originalPrice - product.price) /
      product.originalPrice) *
      100,
  );
}

// ==========================================
// PRODUCT AVAILABILITY
// ==========================================

export function isProductCardAvailable(
  product: Product,
): boolean {
  if (!product.isActive || !product.inStock) {
    return false;
  }

  if (product.variants?.length) {
    return product.variants.some(
      (variant) =>
        Number.isFinite(variant.stock) &&
        variant.stock > 0,
    );
  }

  return (
    Number.isFinite(product.stock) &&
    product.stock > 0
  );
}

// ==========================================
// AVAILABLE STOCK
// ==========================================

export function getProductCardStock(
  product: Product,
): number {
  if (!isProductCardAvailable(product)) {
    return 0;
  }

  if (product.variants?.length) {
    return product.variants.reduce(
      (total, variant) =>
        total +
        (Number.isFinite(variant.stock)
          ? Math.max(0, Math.floor(variant.stock))
          : 0),
      0,
    );
  }

  return Math.max(0, Math.floor(product.stock));
}

// ==========================================
// PRODUCT BADGES
// ==========================================

export function getProductCardBadge(
  product: Product,
  badge: ProductCardBadge = "auto",
) {
  const discount = getProductCardDiscount(product);

  const badges = {
    new: {
      label: "NEW ARRIVAL",
      className: "bg-[#0D0D0D] text-white",
    },

    bestseller: {
      label: "BEST SELLER",
      className: "bg-[#D4A64E] text-[#0D0D0D]",
    },

    trending: {
      label: "TRENDING",
      className: "bg-[#800020] text-white",
    },

    featured: {
      label: "FEATURED",
      className: "bg-[#0D0D0D] text-white",
    },

    sale: {
      label: `${discount}% OFF`,
      className: "bg-[#800020] text-white",
    },
  };

  if (badge === "none") {
    return null;
  }

  if (badge !== "auto") {
    if (badge === "sale" && discount === 0) {
      return null;
    }

    return badges[badge];
  }

  if (!isProductCardAvailable(product)) {
    return {
      label: "SOLD OUT",
      className: "bg-[#77716B] text-white",
    };
  }

  if (discount > 0) return badges.sale;
  if (product.isNewArrival) return badges.new;
  if (product.isBestSeller) return badges.bestseller;
  if (product.isTrending) return badges.trending;
  if (product.isFeatured) return badges.featured;

  return null;
}

// ==========================================
// PRODUCT RATING
// ==========================================

function ProductCardRating({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) {
  const normalizedRating = Number.isFinite(rating)
    ? Math.min(5, Math.max(0, rating))
    : 0;

  if (reviewCount <= 0) {
    return (
      <span className="text-[11px] text-[#77716B]">
        No reviews yet
      </span>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1"
      aria-label={`${normalizedRating} out of 5 stars, ${reviewCount} reviews`}
    >
      <div
        className="flex items-center gap-0.5"
        aria-hidden="true"
      >
        {Array.from({ length: 5 }).map((_, index) => {
          const fillPercentage = Math.min(
            100,
            Math.max(
              0,
              (normalizedRating - index) * 100,
            ),
          );

          return (
            <span
              key={index}
              className="relative inline-flex"
            >
              <Star
                size={12}
                className="fill-[#DED9D3] text-[#DED9D3]"
              />

              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{
                  width: `${fillPercentage}%`,
                }}
              >
                <Star
                  size={12}
                  className="max-w-none fill-[#D4A64E] text-[#D4A64E]"
                />
              </span>
            </span>
          );
        })}
      </div>

      <span className="text-[11px] font-semibold text-[#0D0D0D]">
        {normalizedRating.toFixed(1)}
      </span>

      <span className="text-[10px] text-[#77716B]">
        ({reviewCount})
      </span>
    </div>
  );
}

// ==========================================
// PRODUCT STOCK
// ==========================================

function ProductCardStock({
  product,
}: {
  product: Product;
}) {
  const available = isProductCardAvailable(product);
  const stock = getProductCardStock(product);

  const label = !available
    ? "Out of Stock"
    : stock <= 5
      ? `Only ${stock} left`
      : "In Stock";

  const textColor = !available
    ? "text-red-600"
    : stock <= 5
      ? "text-amber-700"
      : "text-emerald-700";

  const dotColor = !available
    ? "bg-red-500"
    : stock <= 5
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        text-[11px] font-medium
        ${textColor}
      `}
    >
      <span
        className={`
          h-1.5 w-1.5 shrink-0 rounded-full
          ${dotColor}
        `}
      />

      {label}
    </span>
  );
}

// ==========================================
// CART FEEDBACK
// ==========================================

function ProductCartFeedback({
  feedback,
}: {
  feedback: CartFeedback | null;
}) {
  if (!feedback) return null;

  const isSuccess = feedback.type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`
        flex items-start gap-1.5
        rounded-md px-2 py-1.5
        text-[10px] font-medium leading-relaxed
        ${
          isSuccess
            ? "bg-emerald-50 text-emerald-700"
            : "bg-red-50 text-red-600"
        }
      `}
    >
      {isSuccess ? (
        <Check
          size={13}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
      ) : (
        <X
          size={13}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
      )}

      <span>{feedback.message}</span>
    </div>
  );
}

// ==========================================
// MAIN PRODUCT CARD
// ==========================================

export function ProductCard({
  product,
  index = 0,
  variant = "default",
  badge = "auto",

  showBadge = true,
  showBrand = true,
  showPrice = true,
  showRating = true,
  showStock = true,
  showWishlist = true,
  showAddToCart = true,
  showQuickView = true,
  showDescription = false,

  enableImageHover = true,
  animated = true,
  priority = false,

  productHref,
  onQuickView,
  className = "",
}: ProductCardProps) {
  // ========================================
  // REDUX STATE
  // ========================================

  const dispatch = useAppDispatch();
  const store = useAppStore();

  const cartItems = useAppSelector(selectCartItems);

  const isWishlisted = useAppSelector((state) =>
    selectIsInWishlist(state, product.id),
  );

  const cartLoading = useAppSelector(
    (state) => state.cart.loading,
  );

  // ========================================
  // LOCAL STATE
  // ========================================

  const [quickViewOpen, setQuickViewOpen] =
    useState(false);

  const [feedback, setFeedback] =
    useState<CartFeedback | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const quickViewButtonRef =
    useRef<HTMLButtonElement>(null);

  const feedbackTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const quickViewTitleId = useId();

  const reduceMotion = useReducedMotion();

  // ========================================
  // PRODUCT INFORMATION
  // ========================================

  const href =
    productHref ??
    `/product/${encodeURIComponent(product.slug)}`;

  const discount = getProductCardDiscount(product);

  const available = isProductCardAvailable(product);

  const availableStock = getProductCardStock(product);

  const badgeData = getProductCardBadge(
    product,
    badge,
  );

  const hasVariants = Boolean(
    product.variants?.length,
  );

  const primaryImage =
    product.image ||
    product.images?.[0] ||
    "";

  const secondaryImage = product.images?.find(
    (image) =>
      Boolean(image) &&
      image !== primaryImage,
  );

  const canHoverImage =
    enableImageHover &&
    Boolean(secondaryImage);

  const isHorizontal = variant === "horizontal";

  const isCompact = variant === "compact";

  // ========================================
  // CART QUANTITY
  // ========================================

  const cartQuantity = cartItems
    .filter(
      (item) => item.productId === product.id,
    )
    .reduce(
      (total, item) => total + item.quantity,
      0,
    );

  const remainingStock = Math.max(
    0,
    availableStock - cartQuantity,
  );

  const stockLimitReached =
    !hasVariants && remainingStock <= 0;

  // ========================================
  // FEEDBACK HANDLING
  // ========================================

  const clearFeedback = () => {
    if (feedbackTimeoutRef.current !== null) {
      clearTimeout(feedbackTimeoutRef.current);

      feedbackTimeoutRef.current = null;
    }

    setFeedback(null);
  };

  const showFeedback = (
    type: CartFeedback["type"],
    message: string,
  ) => {
    if (feedbackTimeoutRef.current !== null) {
      clearTimeout(feedbackTimeoutRef.current);
    }

    setFeedback({
      type,
      message,
    });

    feedbackTimeoutRef.current = setTimeout(() => {
      setFeedback(null);

      feedbackTimeoutRef.current = null;
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current !== null) {
        clearTimeout(feedbackTimeoutRef.current);
      }
    };
  }, []);

  // ========================================
  // GET LATEST CART QUANTITY
  // ========================================

  const getLatestCartQuantity = () => {
    return store
      .getState()
      .cart.items.filter(
        (item) => item.productId === product.id,
      )
      .reduce(
        (total, item) => total + item.quantity,
        0,
      );
  };

  // ========================================
  // ADD TO CART
  // ========================================

  const handleAddToCart = () => {
    clearFeedback();

    if (store.getState().cart.loading) {
      showFeedback(
        "error",
        "Please wait and try again.",
      );

      return;
    }

    if (!product.isActive) {
      showFeedback(
        "error",
        "This product is currently unavailable.",
      );

      return;
    }

    if (!available) {
      showFeedback(
        "error",
        "This product is out of stock.",
      );

      return;
    }

    if (
      !Number.isFinite(product.price) ||
      product.price < 0
    ) {
      showFeedback(
        "error",
        "Product price is unavailable.",
      );

      return;
    }

    if (hasVariants) {
      showFeedback(
        "error",
        "Please select your product options.",
      );

      return;
    }

    const previousQuantity = getLatestCartQuantity();

    if (previousQuantity >= availableStock) {
      showFeedback(
        "error",
        "Maximum available stock reached.",
      );

      return;
    }

    try {
      dispatch(
        addToCart({
          product,
          quantity: 1,
        }),
      );

      const updatedCart = store.getState().cart;

      if (updatedCart.error) {
        showFeedback(
          "error",
          updatedCart.error,
        );

        return;
      }

      const updatedQuantity =
        getLatestCartQuantity();

      if (updatedQuantity <= previousQuantity) {
        showFeedback(
          "error",
          "Unable to add product to your cart.",
        );

        return;
      }

      showFeedback(
        "success",
        previousQuantity > 0
          ? "Cart quantity updated successfully."
          : "Product added to your cart.",
      );
    } catch (error) {
      showFeedback(
        "error",
        error instanceof Error
          ? error.message
          : "Unable to add product. Please try again.",
      );
    }
  };

  // ========================================
  // WISHLIST
  // ========================================

  const handleWishlist = () => {
    if (!product.isActive && !isWishlisted) {
      return;
    }

    dispatch(toggleWishlist(product));
  };

  // ========================================
  // QUICK VIEW
  // ========================================

  const handleQuickView = () => {
    clearFeedback();

    if (onQuickView) {
      onQuickView(product);

      return;
    }

    setQuickViewOpen(true);
  };

  const closeQuickView = () => {
    setQuickViewOpen(false);
  };

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (quickViewOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!quickViewOpen && dialog.open) {
      dialog.close();

      quickViewButtonRef.current?.focus();
    }
  }, [quickViewOpen]);

  useEffect(() => {
    if (!quickViewOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [quickViewOpen]);

  // ========================================
  // CART BUTTON LABEL
  // ========================================

  const cartButtonLabel = cartLoading
    ? "Please Wait..."
    : !available
      ? "Out of Stock"
      : hasVariants
        ? "Select Options"
        : stockLimitReached
          ? "Stock Limit Reached"
          : cartQuantity > 0
            ? "Add More"
            : "Add to Cart";

  // ========================================
  // RENDER CART BUTTON
  // ========================================

  const renderCartButton = (
    insideQuickView = false,
  ) => {
    const buttonClassName = `
      inline-flex w-full
      items-center justify-center gap-1.5
      ${
        insideQuickView
          ? "min-h-11 text-sm"
          : "min-h-9 text-xs"
      }
      rounded-md px-2 py-1.5
      font-semibold
      transition-colors duration-200
      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-[#D4A64E]
      focus-visible:ring-offset-2
    `;

    if (hasVariants && available) {
      return (
        <Link
          href={href}
          onClick={
            insideQuickView
              ? closeQuickView
              : undefined
          }
          className={`
            ${buttonClassName}
            bg-[#800020] text-white
            hover:bg-[#650019]
          `}
        >
          <ArrowUpRight
            size={14}
            className="shrink-0"
            aria-hidden="true"
          />

          Select Options
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={
          cartLoading ||
          !available ||
          stockLimitReached
        }
        aria-label={`${cartButtonLabel}: ${product.name}`}
        className={`
          ${buttonClassName}
          bg-[#800020] text-white
          hover:bg-[#650019]
          disabled:cursor-not-allowed
          disabled:bg-gray-200
          disabled:text-gray-500
        `}
      >
        <ShoppingBag
          size={14}
          className="shrink-0"
          aria-hidden="true"
        />

        {cartButtonLabel}
      </button>
    );
  };

  // ========================================
  // PRODUCT CARD RENDER
  // ========================================

  return (
    <>
      <motion.article
        initial={
          animated && !reduceMotion
            ? { opacity: 0, y: 12 }
            : false
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration:
            animated && !reduceMotion
              ? 0.3
              : 0,

          delay:
            animated && !reduceMotion
              ? Math.min(index * 0.04, 0.25)
              : 0,
        }}
        className={`
          group relative
          flex h-full w-full min-w-0
          overflow-hidden rounded-xl
          border border-[#DED9D3]/80
          bg-white shadow-sm
          transition-shadow duration-300
          hover:shadow-md
          ${
            isHorizontal
              ? "flex-row"
              : "flex-col"
          }
          ${className}
        `}
      >
        {/* PRODUCT IMAGE */}

        <div
          className={`
            relative shrink-0
            overflow-hidden bg-[#F5F1EC]
            ${
              isHorizontal
                ? "w-[40%] sm:w-[180px]"
                : "aspect-square w-full"
            }
          `}
        >
          <Link
            href={href}
            aria-label={`View ${product.name}`}
            className="absolute inset-0 block"
          >
            <SafeImage
              src={primaryImage}
              alt={product.name}
              fill
              priority={priority}
              sizes={
                isHorizontal
                  ? "(max-width: 640px) 40vw, 180px"
                  : "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              }
              className={`
                object-contain p-2 sm:p-3
                transition-all duration-500
                motion-reduce:transition-none
                ${
                  canHoverImage
                    ? "group-hover:opacity-0"
                    : "group-hover:scale-105"
                }
              `}
            />

            {canHoverImage && secondaryImage && (
              <SafeImage
                src={secondaryImage}
                alt={`${product.name} alternate view`}
                fill
                sizes="
                  (max-width: 768px) 50vw,
                  (max-width: 1024px) 33vw,
                  25vw
                "
                className="
                  object-contain p-2 sm:p-3
                  opacity-0 transition-opacity
                  duration-500
                  group-hover:opacity-100
                  motion-reduce:transition-none
                "
              />
            )}
          </Link>

          {/* PRODUCT BADGE */}

          {showBadge && badgeData && (
            <span
              className={`
                pointer-events-none
                absolute left-2 top-2 z-10
                max-w-[70%] rounded
                px-1.5 py-1
                text-[8px] font-bold
                tracking-wide sm:text-[9px]
                ${badgeData.className}
              `}
            >
              {badgeData.label}
            </span>
          )}

          {/* WISHLIST BUTTON */}

          {showWishlist && (
            <button
              type="button"
              onClick={handleWishlist}
              disabled={
                !product.isActive &&
                !isWishlisted
              }
              aria-label={
                isWishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              aria-pressed={isWishlisted}
              className="
                absolute right-2 top-2 z-20
                flex h-8 w-8
                items-center justify-center
                rounded-full bg-white/95
                text-[#800020] shadow-sm
                transition-all duration-200
                hover:scale-105
                hover:bg-[#800020]
                hover:text-white
                disabled:opacity-50
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
              "
            >
              <Heart
                size={15}
                className={
                  isWishlisted
                    ? "fill-current"
                    : ""
                }
              />
            </button>
          )}

          {/* QUICK VIEW BUTTON */}

          {showQuickView && (
            <div
              className="
                absolute bottom-2
                left-2 right-2 z-10
                transition-all duration-300
                lg:translate-y-2
                lg:opacity-0
                lg:group-hover:translate-y-0
                lg:group-hover:opacity-100
                lg:group-focus-within:translate-y-0
                lg:group-focus-within:opacity-100
                motion-reduce:transition-none
              "
            >
              <button
                ref={quickViewButtonRef}
                type="button"
                onClick={handleQuickView}
                aria-label={`Quick view ${product.name}`}
                aria-haspopup="dialog"
                className="
                  flex min-h-8 w-full
                  items-center justify-center
                  gap-1.5 rounded-md
                  border border-white
                  bg-white/95 px-2 py-1
                  text-[11px] font-semibold
                  text-[#0D0D0D]
                  shadow-sm backdrop-blur-sm
                  transition-colors
                  hover:bg-[#0D0D0D]
                  hover:text-white
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4A64E]
                "
              >
                <Eye size={13} />

                Quick View
              </button>
            </div>
          )}
        </div>

        {/* PRODUCT CONTENT */}

        <div
          className={`
            flex min-w-0 flex-1
            flex-col gap-1.5
            ${isCompact ? "p-2" : "p-2.5"}
          `}
        >
          {/* BRAND */}

          {showBrand && (
            <p
              className="
                truncate text-[10px]
                font-semibold uppercase
                tracking-wider text-[#77716B]
              "
            >
              {product.brand}
            </p>
          )}

          {/* PRODUCT NAME */}

          <Link
            href={href}
            title={product.name}
            className="
              line-clamp-2
              text-[13px] font-semibold
              leading-snug text-[#0D0D0D]
              transition-colors
              hover:text-[#800020]
              sm:text-sm
            "
          >
            {product.name}
          </Link>

          {/* RATING */}

          {showRating && (
            <ProductCardRating
              rating={product.rating}
              reviewCount={product.reviewCount}
            />
          )}

          {/* DESCRIPTION */}

          {showDescription && (
            <p
              className="
                line-clamp-2 text-xs
                leading-relaxed text-[#77716B]
              "
            >
              {product.shortDescription ||
                product.description}
            </p>
          )}

          {/* PRODUCT PRICE */}

          {showPrice && (
            <div
              className="
                flex flex-wrap items-center
                gap-x-2 gap-y-0.5
              "
            >
              <span
                className="
                  text-sm font-bold
                  text-[#800020]
                  sm:text-base
                "
              >
                {formatProductCardPrice(
                  product.price,
                )}
              </span>

              {discount > 0 && (
                <span
                  className="
                    text-[11px] line-through
                    text-[#77716B]
                  "
                >
                  {formatProductCardPrice(
                    product.originalPrice,
                  )}
                </span>
              )}
            </div>
          )}

          {/* STOCK STATUS */}

          {showStock && (
            <ProductCardStock product={product} />
          )}

          {/* CART QUANTITY */}

          {showAddToCart && cartQuantity > 0 && (
            <p
              aria-live="polite"
              className="
                flex items-center gap-1
                text-[10px] font-medium
                text-emerald-700
              "
            >
              <Check
                size={12}
                className="shrink-0"
              />

              {cartQuantity} in your cart
            </p>
          )}

          {/* REMAINING STOCK */}

          {showAddToCart &&
            available &&
            !hasVariants &&
            cartQuantity > 0 && (
              <p className="text-[10px] text-[#77716B]">
                {remainingStock} additional units available
              </p>
            )}

          {/* CART FEEDBACK */}

          {!quickViewOpen && (
            <ProductCartFeedback
              feedback={feedback}
            />
          )}

          {/* CART ACTIONS */}

          {showAddToCart && (
            <div className="mt-auto flex flex-col gap-1.5 pt-1">
              {renderCartButton()}

              {cartQuantity > 0 && (
                <Link
                  href="/cart"
                  className="
                    flex items-center
                    justify-center gap-1
                    py-1 text-[11px]
                    font-semibold text-[#800020]
                    hover:underline
                  "
                >
                  View Cart

                  <ArrowUpRight size={12} />
                </Link>
              )}
            </div>
          )}
        </div>
      </motion.article>

      {/* =====================================
          QUICK VIEW MODAL
      ===================================== */}

      <dialog
        ref={dialogRef}
        aria-labelledby={quickViewTitleId}
        onCancel={closeQuickView}
        onClose={() => {
          setQuickViewOpen(false);

          quickViewButtonRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeQuickView();
          }
        }}
        className="
          fixed inset-0 m-auto
          max-h-[90dvh]
          w-[calc(100%-24px)]
          max-w-[760px]
          overflow-y-auto
          rounded-xl border-0
          bg-white p-0
          shadow-2xl
          backdrop:bg-black/60
        "
      >
        {quickViewOpen && (
          <div className="relative">
            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close quick view"
              className="
                absolute right-3 top-3 z-30
                flex h-9 w-9
                items-center justify-center
                rounded-full bg-white
                text-gray-700 shadow-md
                transition-colors
                hover:bg-[#800020]
                hover:text-white
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
              "
            >
              <X size={18} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* MODAL IMAGE */}

              <div
                className="
                  relative aspect-square
                  bg-[#F5F1EC]
                "
              >
                <SafeImage
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 380px"
                  className="object-contain p-5 sm:p-6"
                />

                {showBadge && badgeData && (
                  <span
                    className={`
                      absolute left-3 top-3
                      rounded-md px-2 py-1
                      text-[10px] font-bold
                      tracking-wide
                      ${badgeData.className}
                    `}
                  >
                    {badgeData.label}
                  </span>
                )}
              </div>

              {/* MODAL CONTENT */}

              <div
                className="
                  flex min-w-0 flex-col
                  gap-3 p-4 sm:p-5
                "
              >
                {/* BRAND */}

                <p
                  className="
                    text-[11px] font-semibold
                    uppercase tracking-widest
                    text-[#A67C32]
                  "
                >
                  {product.brand}
                </p>

                {/* PRODUCT NAME */}

                <h2
                  id={quickViewTitleId}
                  className="
                    text-xl font-semibold
                    leading-tight text-[#0D0D0D]
                  "
                >
                  {product.name}
                </h2>

                {/* RATING */}

                <ProductCardRating
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                />

                {/* PRICE */}

                <div
                  className="
                    flex flex-wrap
                    items-center gap-2
                  "
                >
                  <span
                    className="
                      text-xl font-bold
                      text-[#800020]
                    "
                  >
                    {formatProductCardPrice(
                      product.price,
                    )}
                  </span>

                  {discount > 0 && (
                    <span
                      className="
                        text-sm line-through
                        text-[#77716B]
                      "
                    >
                      {formatProductCardPrice(
                        product.originalPrice,
                      )}
                    </span>
                  )}
                </div>

                {/* DESCRIPTION */}

                <p
                  className="
                    text-xs leading-relaxed
                    text-[#77716B]
                    sm:text-sm
                  "
                >
                  {product.shortDescription ||
                    product.description}
                </p>

                {/* STOCK INFORMATION */}

                <div
                  className="
                    flex items-center gap-2
                    rounded-lg bg-[#F5F1EC]
                    p-2.5
                  "
                >
                  <Package
                    size={16}
                    className="text-[#A67C32]"
                  />

                  <ProductCardStock
                    product={product}
                  />
                </div>

                {/* SKU */}

                <p className="text-xs text-[#77716B]">
                  SKU: {product.sku}
                </p>

                {/* PRODUCT VARIANTS */}

                {hasVariants && (
                  <div
                    className="
                      rounded-lg
                      border border-[#D4A64E]/40
                      bg-[#F5F1EC] p-2.5
                    "
                  >
                    <p
                      className="
                        text-xs font-semibold
                        text-[#800020]
                      "
                    >
                      Multiple Options Available
                    </p>

                    <p
                      className="
                        mt-1 text-xs
                        leading-relaxed
                        text-[#77716B]
                      "
                    >
                      Select your preferred product
                      options on the product details page.
                    </p>
                  </div>
                )}

                {/* CART QUANTITY */}

                {cartQuantity > 0 && (
                  <p
                    aria-live="polite"
                    className="
                      flex items-center gap-1.5
                      text-xs font-medium
                      text-emerald-700
                    "
                  >
                    <Check size={14} />

                    {cartQuantity} in your cart
                  </p>
                )}

                {/* REMAINING STOCK */}

                {available &&
                  !hasVariants &&
                  cartQuantity > 0 && (
                    <p className="text-xs text-[#77716B]">
                      {remainingStock} additional units available
                    </p>
                  )}

                {/* FEEDBACK */}

                <ProductCartFeedback
                  feedback={feedback}
                />

                {/* ADD TO CART */}

                {showAddToCart &&
                  renderCartButton(true)}

                {/* VIEW CART */}

                {cartQuantity > 0 && (
                  <Link
                    href="/cart"
                    onClick={closeQuickView}
                    className="
                      flex min-h-10
                      items-center justify-center
                      gap-2 rounded-md
                      border border-[#DED9D3]
                      bg-[#F5F1EC]
                      px-3 py-2
                      text-xs font-semibold
                      text-[#800020]
                      transition-colors
                      hover:border-[#800020]
                    "
                  >
                    <ShoppingBag size={15} />

                    View Shopping Cart
                  </Link>
                )}

                {/* WISHLIST */}

                {showWishlist && (
                  <button
                    type="button"
                    onClick={handleWishlist}
                    aria-pressed={isWishlisted}
                    disabled={
                      !product.isActive &&
                      !isWishlisted
                    }
                    className="
                      flex min-h-10
                      items-center justify-center
                      gap-2 rounded-md
                      border border-[#800020]
                      px-3 py-2
                      text-xs font-semibold
                      text-[#800020]
                      hover:bg-[#F5F1EC]
                      disabled:opacity-50
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#D4A64E]
                    "
                  >
                    <Heart
                      size={15}
                      className={
                        isWishlisted
                          ? "fill-current"
                          : ""
                      }
                    />

                    {isWishlisted
                      ? "Remove from Wishlist"
                      : "Add to Wishlist"}
                  </button>
                )}

                {/* PRODUCT DETAILS LINK */}

                <Link
                  href={href}
                  onClick={closeQuickView}
                  className="
                    flex items-center
                    justify-center gap-1.5
                    py-2 text-xs
                    font-semibold text-[#800020]
                    hover:underline
                  "
                >
                  View Full Product Details

                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ProductCard;