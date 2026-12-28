"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Heart,
  ShoppingBag,
  Star,
  Minus,
  Plus,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  Share2,
  Package,
  Zap,
  X,
  ArrowRight,
} from "lucide-react";

import { motion } from "framer-motion";

import ProductGallery from "./ProductGallery";

import ProductVariants, {
  getDefaultProductVariant,
  getProductVariants,
  getVariantAttribute,
  getVariantPrice,
  getVariantOriginalPrice,
} from "./ProductVariants";

import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";

import {
  addToCart,
  getCartAvailableStock,
  selectProductCartQuantity,
  selectRemainingProductStock,
} from "@/store/slices/cartSlice";

import {
  toggleWishlist,
  selectIsInWishlist,
} from "@/store/slices/wishlistSlice";

import type { Product, ProductVariant } from "@/types/product";

// ==========================================
// RUBY WATCH
// COMPACT PREMIUM PRODUCT DETAILS
// ==========================================

export interface ProductDetailsProps {
  product: Product;
  className?: string;
}

type ProductTab = "description" | "specifications" | "reviews";

// ==========================================
// HELPERS
// ==========================================

function formatPrice(price: number): string {
  if (!Number.isFinite(price)) {
    return "Unavailable";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatLabel(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ");
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (value === null || value === undefined) {
    return "Not specified";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${formatLabel(key)}: ${formatValue(item)}`)
      .join(", ");
  }

  return String(value);
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ProductDetails(props: ProductDetailsProps) {
  return <ProductDetailsContent key={props.product.id} {...props} />;
}

// ==========================================
// PRODUCT DETAILS CONTENT
// ==========================================

function ProductDetailsContent({
  product,
  className = "",
}: ProductDetailsProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();

  // ========================================
  // LOCAL STATE
  // ========================================

  const [quantity, setQuantity] = useState(1);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    () => getDefaultProductVariant(product)?.id ?? null,
  );

  const [activeTab, setActiveTab] = useState<ProductTab>("description");

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [isNavigating, setIsNavigating] = useState(false);

  // ========================================
  // PRODUCT VARIANTS
  // ========================================

  const variants = getProductVariants(product);

  const hasVariants = Boolean(product.variants?.length);

  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    getDefaultProductVariant(product);

  const variantId = selectedVariant?.id;

  // ========================================
  // REDUX SELECTORS
  // ========================================

  const isWishlisted = useAppSelector((state) =>
    selectIsInWishlist(state, product.id),
  );

  const cartQuantity = useAppSelector((state) =>
    selectProductCartQuantity(state, product.id, variantId),
  );

  const remainingStock = useAppSelector((state) =>
    selectRemainingProductStock(state, product, variantId),
  );

  const cartLoading = useAppSelector((state) => state.cart.loading);

  // ========================================
  // PRODUCT PRICING
  // ========================================

  const price = getVariantPrice(product, selectedVariant);

  const originalPrice = getVariantOriginalPrice(product, selectedVariant);

  const validPrice = Number.isFinite(price) && price >= 0;

  const validOriginalPrice =
    Number.isFinite(originalPrice) && originalPrice > price;

  const discount =
    validPrice && validOriginalPrice && originalPrice > 0
      ? Math.floor(((originalPrice - price) / originalPrice) * 100)
      : 0;

  // ========================================
  // STOCK MANAGEMENT
  // ========================================

  const stock = getCartAvailableStock(product, variantId);

  const available =
    product.isActive &&
    product.inStock &&
    Number.isFinite(stock) &&
    stock > 0 &&
    (!hasVariants || Boolean(selectedVariant));

  const safeRemainingStock = Number.isFinite(remainingStock)
    ? Math.max(0, Math.floor(remainingStock))
    : 0;

  const selectedQuantity =
    safeRemainingStock > 0
      ? Math.max(1, Math.min(Math.floor(quantity), safeRemainingStock))
      : 0;

  const canAddToCart =
    available &&
    validPrice &&
    selectedQuantity > 0 &&
    safeRemainingStock > 0 &&
    !cartLoading &&
    !isNavigating;

  // ========================================
  // TOTAL PRICE & SAVINGS
  // ========================================

  const totalPrice = validPrice ? price * selectedQuantity : 0;

  const totalSavings =
    validPrice && validOriginalPrice
      ? Math.max(0, originalPrice - price) * selectedQuantity
      : 0;

  // ========================================
  // PRODUCT ATTRIBUTES
  // ========================================

  const sku = selectedVariant?.sku ?? product.sku;

  const selectedColor =
    getVariantAttribute(selectedVariant, "color") || product.color;

  const selectedSize =
    getVariantAttribute(selectedVariant, "size") || product.size;

  const selectedMaterial =
    getVariantAttribute(selectedVariant, "material") || product.material;

  // ========================================
  // PRODUCT RATINGS
  // ========================================

  const rating = Number.isFinite(product.rating)
    ? Math.min(5, Math.max(0, product.rating))
    : 0;

  const reviewCount = Number.isFinite(product.reviewCount)
    ? Math.max(0, Math.floor(product.reviewCount))
    : 0;

  // ========================================
  // PRODUCT SPECIFICATIONS
  // ========================================

  const specificationData: Record<string, unknown> = {
    Brand: product.brand,
    Category: product.category,

    ...(product.gender ? { Gender: product.gender } : {}),

    ...(product.warranty ? { Warranty: product.warranty } : {}),

    ...(product.attributes ?? {}),
    ...(product.specifications ?? {}),
    ...(selectedVariant?.attributes ?? {}),

    SKU: sku,

    ...(selectedColor ? { Color: selectedColor } : {}),

    ...(selectedSize ? { Size: selectedSize } : {}),

    ...(selectedMaterial ? { Material: selectedMaterial } : {}),

    ...(selectedVariant ? { Variant: selectedVariant.name } : {}),
  };

  const specifications = Array.from(
    new Map(
      Object.entries(specificationData)
        .filter(
          ([, value]) => value !== undefined && value !== null && value !== "",
        )
        .map(
          ([key, value]) =>
            [
              formatLabel(key).toLowerCase(),
              [formatLabel(key), value],
            ] as const,
        ),
    ).values(),
  );

  // ========================================
  // FEEDBACK
  // ========================================

  const clearFeedback = () => {
    setSuccess("");
    setError("");
  };

  // ========================================
  // VARIANT CHANGE
  // ========================================

  const handleVariantChange = (variant: ProductVariant) => {
    if (cartLoading || isNavigating) {
      return;
    }

    const validVariant = variants.some((item) => item.id === variant.id);

    if (!validVariant) {
      setSuccess("");
      setError("Selected product option is unavailable.");
      return;
    }

    setSelectedVariantId(variant.id);
    setQuantity(1);
    clearFeedback();
  };

  // ========================================
  // QUANTITY MANAGEMENT
  // ========================================

  const increaseQuantity = () => {
    if (!canAddToCart) return;

    const latestRemainingStock = selectRemainingProductStock(
      store.getState(),
      product,
      variantId,
    );

    if (!Number.isFinite(latestRemainingStock) || latestRemainingStock <= 0) {
      return;
    }

    const maximumQuantity = Math.floor(latestRemainingStock);

    setQuantity((previous) => Math.min(previous + 1, maximumQuantity));

    clearFeedback();
  };

  const decreaseQuantity = () => {
    if (cartLoading || isNavigating || selectedQuantity <= 1) {
      return;
    }

    setQuantity(Math.max(1, selectedQuantity - 1));

    clearFeedback();
  };

  // ========================================
  // CENTRAL ADD TO CART HANDLER
  // ========================================

  const addSelectedProductToCart = (): boolean => {
    clearFeedback();

    const currentState = store.getState();

    if (currentState.cart.loading || isNavigating) {
      setError("Please wait and try again.");
      return false;
    }

    if (!product.isActive) {
      setError("This product is currently unavailable.");
      return false;
    }

    if (hasVariants && !selectedVariant) {
      setError("Please select a valid product variant.");
      return false;
    }

    if (hasVariants && !variants.some((variant) => variant.id === variantId)) {
      setError("Selected product variant is unavailable.");
      return false;
    }

    const latestStock = getCartAvailableStock(product, variantId);

    if (!product.inStock || !Number.isFinite(latestStock) || latestStock <= 0) {
      setError("This product is out of stock.");
      return false;
    }

    if (!validPrice) {
      setError("Invalid product price.");
      return false;
    }

    const requestedQuantity = selectedQuantity;

    if (!Number.isInteger(requestedQuantity) || requestedQuantity <= 0) {
      setError("Please select a valid quantity.");
      return false;
    }

    const latestRemainingStock = selectRemainingProductStock(
      currentState,
      product,
      variantId,
    );

    if (!Number.isFinite(latestRemainingStock) || latestRemainingStock <= 0) {
      setError("Maximum available stock reached.");
      return false;
    }

    if (requestedQuantity > latestRemainingStock) {
      setError(`Only ${latestRemainingStock} additional item(s) available.`);
      return false;
    }

    const previousQuantity = selectProductCartQuantity(
      currentState,
      product.id,
      variantId,
    );

    try {
      dispatch(
        addToCart({
          product,
          quantity: requestedQuantity,
          variantId,
          selectedColor,
          selectedSize,
        }),
      );

      const updatedState = store.getState();

      if (updatedState.cart.error) {
        setError(updatedState.cart.error);
        return false;
      }

      const updatedQuantity = selectProductCartQuantity(
        updatedState,
        product.id,
        variantId,
      );

      if (updatedQuantity !== previousQuantity + requestedQuantity) {
        setError("Unable to update the shopping cart correctly.");
        return false;
      }

      setSuccess(
        previousQuantity > 0
          ? "Cart quantity updated successfully."
          : `${requestedQuantity} item(s) added to your cart.`,
      );

      setQuantity(1);

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add product. Please try again.",
      );

      return false;
    }
  };

  // ========================================
  // ADD TO CART
  // ========================================

  const handleAddToCart = () => {
    addSelectedProductToCart();
  };

  // ========================================
  // BUY NOW
  // ========================================

  const handleBuyNow = () => {
    if (isNavigating) return;

    const added = addSelectedProductToCart();

    if (!added) return;

    setIsNavigating(true);

    try {
      router.push("/cart");
    } catch {
      setIsNavigating(false);

      setError("Unable to open your cart. Please try again.");
    }
  };

  // ========================================
  // WISHLIST
  // ========================================

  const handleWishlist = () => {
    clearFeedback();

    const previousWishlistStatus = selectIsInWishlist(
      store.getState(),
      product.id,
    );

    if (!product.isActive && !previousWishlistStatus) {
      setError("This product is currently unavailable.");
      return;
    }

    try {
      dispatch(toggleWishlist(product));

      const updatedState = store.getState();

      if (updatedState.wishlist.error) {
        setError(updatedState.wishlist.error);
        return;
      }

      const updatedWishlistStatus = selectIsInWishlist(
        updatedState,
        product.id,
      );

      if (previousWishlistStatus === updatedWishlistStatus) {
        setError("Unable to update your wishlist.");
        return;
      }

      setSuccess(
        updatedWishlistStatus
          ? "Product added to your wishlist."
          : "Product removed from your wishlist.",
      );
    } catch {
      setError("Unable to update your wishlist.");
    }
  };

  // ========================================
  // SHARE PRODUCT
  // ========================================

  const handleShare = async () => {
    clearFeedback();

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: product.shortDescription || product.name,
          url: window.location.href,
        });

        return;
      }

      if (!navigator.clipboard) {
        setError("Product sharing is unavailable in this browser.");
        return;
      }

      await navigator.clipboard.writeText(window.location.href);

      setSuccess("Product link copied.");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError("Unable to share this product.");
    }
  };

  // ========================================
  // INFORMATION TABS
  // ========================================

  const tabs: {
    id: ProductTab;
    label: string;
  }[] = [
    {
      id: "description",
      label: "Description",
    },
    {
      id: "specifications",
      label: "Specifications",
    },
    {
      id: "reviews",
      label: `Reviews (${reviewCount})`,
    },
  ];

  const handleViewReviews = () => {
    setActiveTab("reviews");

    document.getElementById("product-information")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // ========================================
  // CART BUTTON LABEL
  // ========================================

  const cartButtonLabel =
    cartLoading || isNavigating
      ? "Please Wait..."
      : hasVariants && !selectedVariant
        ? "Select a Variant"
        : !available
          ? "Out of Stock"
          : !validPrice
            ? "Unavailable"
            : safeRemainingStock <= 0
              ? "Stock Limit Reached"
              : cartQuantity > 0
                ? "Add More"
                : "Add to Cart";

  // ========================================
  // PRODUCT HIGHLIGHTS
  // ========================================

  const highlights = [
    {
      label: "Color",
      value: selectedColor,
    },
    {
      label: "Size",
      value: selectedSize,
    },
    {
      label: "Material",
      value: selectedMaterial,
    },
    {
      label: "Category",
      value: product.category,
    },
  ].filter((item) => Boolean(item.value));

  const benefits = [
    {
      icon: Truck,
      title: "Delivery",
      text: "Details at checkout",
    },
    {
      icon: ShieldCheck,
      title: "Payment",
      text: "Options at checkout",
    },
    {
      icon: RotateCcw,
      title: "Returns",
      text: product.returnAvailable ? "Return eligible" : "Non-returnable",
    },
  ];

  // ========================================
  // FINAL UI
  // ========================================

  return (
    <div
      className={`
        min-w-0 space-y-6
        ${className}
      `}
    >
      {/* =================================
          MAIN PRODUCT SECTION
      ================================= */}

      <div
        className="
          grid min-w-0 grid-cols-1
          items-start gap-5
          lg:grid-cols-2 lg:gap-7
        "
      >
        {/* PRODUCT GALLERY */}

        <div
          className="
            min-w-0
            lg:sticky lg:top-24
          "
        >
          <ProductGallery
            product={product}
            selectedVariant={selectedVariant}
            thumbnailPosition="left"
            enableZoom={true}
            enableSwipe={true}
            showThumbnails={true}
            showNavigation={true}
            showCounter={true}
            showDiscount={true}
            showWishlist={true}
            isWishlisted={isWishlisted}
            onWishlistToggle={handleWishlist}
          />
        </div>

        {/* =================================
            PRODUCT INFORMATION
        ================================= */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="
            min-w-0 space-y-3
          "
        >
          {/* BRAND & SHARE */}

          <div
            className="
              flex items-center
              justify-between gap-2
            "
          >
            <p
              className="
                text-[11px] font-semibold
                uppercase tracking-[0.18em]
                text-[#A67C32]
              "
            >
              {product.brand}
            </p>

            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share product"
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-full border
                border-[#DED9D3]
                bg-white text-[#800020]
                transition-colors
                hover:border-[#800020]
              "
            >
              <Share2 size={16} />
            </button>
          </div>

          {/* PRODUCT TITLE */}

          <h1
            className="
              break-words text-[24px]
              font-semibold leading-tight
              text-[#0D0D0D]
              sm:text-[28px]
            "
          >
            {product.name}
          </h1>

          {selectedVariant && (
            <p
              className="
                text-xs font-medium
                text-[#77716B]
              "
            >
              {selectedVariant.name}
            </p>
          )}

          {/* PRODUCT RATING */}

          <div
            className="
              flex flex-wrap
              items-center gap-2
            "
          >
            <div className="flex items-center gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={14}
                  className={
                    index < Math.round(rating)
                      ? "fill-[#D4A64E] text-[#D4A64E]"
                      : "fill-[#DED9D3] text-[#DED9D3]"
                  }
                />
              ))}
            </div>

            <span className="text-xs font-semibold">{rating.toFixed(1)}</span>

            <button
              type="button"
              onClick={handleViewReviews}
              className="
                text-xs text-[#77716B]
                hover:text-[#800020]
                hover:underline
              "
            >
              ({reviewCount} Reviews)
            </button>
          </div>

          {/* =================================
              PRODUCT PRICE
          ================================= */}

          <div
            aria-live="polite"
            className="
              space-y-1 border-y
              border-[#DED9D3] py-3
            "
          >
            <div
              className="
                flex flex-wrap
                items-center gap-2.5
              "
            >
              <span
                className="
                  text-[26px] font-bold
                  leading-tight text-[#800020]
                  sm:text-[28px]
                "
              >
                {validPrice ? formatPrice(price) : "Price unavailable"}
              </span>

              {discount > 0 && (
                <>
                  <span
                    className="
                      text-sm text-[#77716B]
                      line-through
                    "
                  >
                    {formatPrice(originalPrice)}
                  </span>

                  <span
                    className="
                      rounded-md bg-emerald-50
                      px-2 py-1 text-[11px]
                      font-semibold
                      text-emerald-700
                    "
                  >
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {discount > 0 && (
              <p
                className="
                  text-xs font-medium
                  text-emerald-700
                "
              >
                You save {formatPrice(originalPrice - price)} per item
              </p>
            )}
          </div>

          {/* STOCK STATUS & SKU */}

          <div
            aria-live="polite"
            className="
              flex flex-wrap
              items-center gap-3
            "
          >
            <span
              className={`
                inline-flex items-center
                gap-1.5 rounded-full
                px-2.5 py-1 text-[11px]
                font-semibold

                ${
                  !available
                    ? "bg-red-50 text-red-600"
                    : stock <= 5
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                }
              `}
            >
              <span
                className="
                  h-1.5 w-1.5
                  rounded-full bg-current
                "
              />

              {!product.isActive
                ? "Unavailable"
                : !available
                  ? "Out of Stock"
                  : stock <= 5
                    ? `Only ${stock} left`
                    : "In Stock"}
            </span>

            <span
              className="
                break-words text-[11px]
                text-[#77716B]
              "
            >
              SKU: {sku}
            </span>
          </div>

          {/* SHORT DESCRIPTION */}

          <p
            className="
              text-sm leading-6
              text-[#77716B]
            "
          >
            {product.shortDescription || product.description}
          </p>

          {/* =================================
              PRODUCT VARIANTS
          ================================= */}

          {hasVariants && variants.length > 0 && (
            <ProductVariants
              product={product}
              selectedVariant={selectedVariant}
              onChange={handleVariantChange}
              showPrice={false}
              showStock={true}
              disabled={!product.isActive || cartLoading || isNavigating}
            />
          )}

          {hasVariants && variants.length === 0 && (
            <div
              role="alert"
              className="
                rounded-lg border
                border-red-200 bg-red-50
                p-3 text-xs text-red-600
              "
            >
              Product options are currently unavailable.
            </div>
          )}

          {/* =================================
              PRODUCT HIGHLIGHTS
          ================================= */}

          {highlights.length > 0 && (
            <div
              className="
                grid grid-cols-2 gap-2.5
                rounded-lg border
                border-[#DED9D3]
                bg-white p-3
              "
            >
              {highlights.map((item) => (
                <div key={item.label} className="min-w-0">
                  <p
                    className="
                      text-[11px]
                      text-[#77716B]
                    "
                  >
                    {item.label}
                  </p>

                  <p
                    className="
                      mt-0.5 break-words
                      text-xs font-semibold
                      capitalize text-[#0D0D0D]
                    "
                  >
                    {formatValue(item.value)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* =================================
              QUANTITY & TOTAL PRICE
          ================================= */}

          <div className="space-y-2">
            <div
              className="
                flex flex-wrap items-center
                justify-between gap-2
              "
            >
              <p className="text-xs font-semibold">Quantity</p>

              {available && (
                <span
                  className="
                    text-[11px]
                    text-[#77716B]
                  "
                >
                  {safeRemainingStock} available to add
                </span>
              )}
            </div>

            <div
              className="
                flex flex-wrap
                items-center justify-between
                gap-3
              "
            >
              {/* QUANTITY CONTROLS */}

              <div
                className="
                  inline-flex items-center
                  overflow-hidden rounded-lg
                  border border-[#DED9D3]
                  bg-white
                "
              >
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={!canAddToCart || selectedQuantity <= 1}
                  aria-label="Decrease quantity"
                  className="
                    flex h-10 w-10
                    items-center justify-center
                    transition-colors
                    hover:bg-[#F5F1EC]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <Minus size={15} />
                </button>

                <span
                  aria-live="polite"
                  className="
                    flex h-10 w-10
                    items-center justify-center
                    border-x border-[#DED9D3]
                    text-sm font-semibold
                    tabular-nums
                  "
                >
                  {selectedQuantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={
                    !canAddToCart || selectedQuantity >= safeRemainingStock
                  }
                  aria-label="Increase quantity"
                  className="
                    flex h-10 w-10
                    items-center justify-center
                    transition-colors
                    hover:bg-[#F5F1EC]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <Plus size={15} />
                </button>
              </div>

              {/* TOTAL PRICE */}

              <div aria-live="polite" className="text-right">
                <p
                  className="
                    text-[11px]
                    text-[#77716B]
                  "
                >
                  Total Price
                </p>

                <p
                  className="
                    text-lg font-bold
                    leading-tight
                    text-[#800020]
                  "
                >
                  {validPrice ? formatPrice(totalPrice) : "Unavailable"}
                </p>

                {totalSavings > 0 && (
                  <p
                    className="
                      text-[11px]
                      text-emerald-700
                    "
                  >
                    Save {formatPrice(totalSavings)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* =================================
              SHOPPING ACTIONS
          ================================= */}

          <div className="space-y-2.5">
            <div
              className="
                grid grid-cols-1 gap-2.5
                sm:grid-cols-2
              "
            >
              {/* ADD TO CART */}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canAddToCart}
                aria-busy={cartLoading}
                className="
                  flex min-h-11 w-full
                  items-center justify-center
                  gap-2 rounded-lg
                  bg-[#800020] px-3 py-2.5
                  text-sm font-semibold
                  text-white
                  transition-colors
                  hover:bg-[#650019]
                  disabled:cursor-not-allowed
                  disabled:bg-[#DED9D3]
                  disabled:text-[#77716B]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4A64E]
                  focus-visible:ring-offset-2
                "
              >
                {cartQuantity > 0 && canAddToCart ? (
                  <Check size={17} />
                ) : (
                  <ShoppingBag size={17} />
                )}

                {cartButtonLabel}
              </button>

              {/* BUY NOW */}

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!canAddToCart}
                aria-busy={isNavigating}
                className="
                  flex min-h-11 w-full
                  items-center justify-center
                  gap-2 rounded-lg
                  bg-[#0D0D0D] px-3 py-2.5
                  text-sm font-semibold
                  text-white
                  transition-colors
                  hover:bg-[#292929]
                  disabled:cursor-not-allowed
                  disabled:bg-[#DED9D3]
                  disabled:text-[#77716B]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4A64E]
                  focus-visible:ring-offset-2
                "
              >
                <Zap size={17} className="text-[#D4A64E]" />

                {isNavigating ? "Opening Cart..." : "Buy Now"}
              </button>
            </div>

            {/* WISHLIST */}

            <button
              type="button"
              onClick={handleWishlist}
              disabled={(!product.isActive && !isWishlisted) || isNavigating}
              aria-pressed={isWishlisted}
              className="
                flex min-h-10 w-full
                items-center justify-center
                gap-2 rounded-lg border
                border-[#800020]
                px-3 py-2
                text-xs font-semibold
                text-[#800020]
                transition-colors
                hover:bg-white
                disabled:cursor-not-allowed
                disabled:opacity-50
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
              "
            >
              <Heart size={16} className={isWishlisted ? "fill-current" : ""} />

              {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            </button>
          </div>

          {/* =================================
              CURRENT CART QUANTITY
          ================================= */}

          {cartQuantity > 0 && (
            <div
              aria-live="polite"
              className="
                flex flex-wrap items-center
                justify-between gap-2
                rounded-lg border
                border-emerald-100
                bg-emerald-50
                px-3 py-2.5
              "
            >
              <div
                className="
                  flex items-center gap-2
                  text-xs text-emerald-700
                "
              >
                <Check size={15} className="shrink-0" />

                <span>
                  {cartQuantity} item(s) of this{" "}
                  {selectedVariant ? "variant" : "product"} in your cart
                </span>
              </div>

              <Link
                href="/cart"
                className="
                  inline-flex items-center
                  gap-1 text-xs font-semibold
                  text-emerald-700
                  hover:underline
                "
              >
                View Cart
                <ArrowRight size={13} />
              </Link>
            </div>
          )}

          {/* STOCK LIMIT MESSAGE */}

          {available && safeRemainingStock === 0 && cartQuantity > 0 && (
            <div
              role="status"
              className="
                  rounded-lg border
                  border-amber-200
                  bg-amber-50 p-2.5
                  text-xs text-amber-700
                "
            >
              You have already added the maximum available quantity of this{" "}
              {selectedVariant ? "variant" : "product"} to your cart.
            </div>
          )}

          {/* SUCCESS MESSAGE */}

          {success && (
            <div
              role="status"
              className="
                flex items-start
                justify-between gap-2
                rounded-lg border
                border-emerald-100
                bg-emerald-50 p-2.5
                text-xs text-emerald-700
              "
            >
              <div className="flex items-start gap-2">
                <Check size={16} className="shrink-0" />

                <span>{success}</span>
              </div>

              <button
                type="button"
                onClick={() => setSuccess("")}
                aria-label="Dismiss success message"
                className="
                  shrink-0 rounded p-0.5
                  hover:bg-emerald-100
                "
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="
                flex items-start
                justify-between gap-2
                rounded-lg border
                border-red-100
                bg-red-50 p-2.5
                text-xs text-red-600
              "
            >
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error message"
                className="
                  shrink-0 rounded p-0.5
                  hover:bg-red-100
                "
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* =================================
              STORE BENEFITS
          ================================= */}

          <div
            className="
              grid grid-cols-3 gap-2
            "
          >
            {benefits.map((item) => (
              <div
                key={item.title}
                className="
                  flex min-w-0 flex-col
                  items-center gap-1.5
                  rounded-lg border
                  border-[#DED9D3]
                  bg-white px-2 py-3
                  text-center
                  transition-colors
                  hover:border-[#D4A64E]
                "
              >
                <item.icon size={20} className="text-[#A67C32]" />

                <p
                  className="
                    text-[11px] font-semibold
                    text-[#0D0D0D]
                  "
                >
                  {item.title}
                </p>

                <p
                  className="
                    break-words text-[10px]
                    leading-relaxed
                    text-[#77716B]
                  "
                >
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* =====================================
          PRODUCT INFORMATION TABS
      ===================================== */}

      <section
        id="product-information"
        className="
          min-w-0 scroll-mt-28
          overflow-hidden rounded-xl
          border border-[#DED9D3]
          bg-white
        "
      >
        {/* TAB NAVIGATION */}

        <div
          className="
            flex overflow-x-auto
            border-b border-[#DED9D3]
            bg-[#F5F1EC]
          "
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`
                shrink-0 whitespace-nowrap
                border-b-2 px-4 py-3
                text-xs font-semibold
                transition-colors
                sm:px-6 sm:text-sm

                ${
                  activeTab === tab.id
                    ? "border-[#800020] bg-white text-[#800020]"
                    : "border-transparent text-[#77716B] hover:text-[#800020]"
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}

        <div className="p-4 sm:p-5">
          {/* =================================
              PRODUCT DESCRIPTION
          ================================= */}

          {activeTab === "description" && (
            <div className="space-y-3">
              <h2
                className="
                  text-lg font-semibold
                  text-[#0D0D0D]
                "
              >
                Product Description
              </h2>

              <p
                className="
                  whitespace-pre-line
                  break-words text-sm
                  leading-7 text-[#77716B]
                "
              >
                {product.description || "No description available."}
              </p>
            </div>
          )}

          {/* =================================
              PRODUCT SPECIFICATIONS
          ================================= */}

          {activeTab === "specifications" && (
            <div className="space-y-3">
              <h2
                className="
                  text-lg font-semibold
                  text-[#0D0D0D]
                "
              >
                Product Specifications
              </h2>

              {selectedVariant && (
                <p
                  className="
                    text-xs text-[#77716B]
                  "
                >
                  Specifications for{" "}
                  <span
                    className="
                      font-semibold
                      text-[#800020]
                    "
                  >
                    {selectedVariant.name}
                  </span>
                </p>
              )}

              <div
                className="
                  overflow-hidden rounded-lg
                  border border-[#DED9D3]
                "
              >
                <table
                  className="
                    w-full table-fixed
                    text-xs sm:text-sm
                  "
                >
                  <tbody>
                    {specifications.map(([key, value], index) => (
                      <tr
                        key={key}
                        className={
                          index % 2 === 0 ? "bg-[#F5F1EC]" : "bg-white"
                        }
                      >
                        <th
                          scope="row"
                          className="
                              w-[40%] break-words
                              px-3 py-2.5
                              text-left font-medium
                              text-[#0D0D0D]
                            "
                        >
                          {key}
                        </th>

                        <td
                          className="
                              break-words
                              px-3 py-2.5
                              text-[#77716B]
                            "
                        >
                          {formatValue(value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================
              CUSTOMER REVIEWS
          ================================= */}

          {activeTab === "reviews" && (
            <div className="space-y-3">
              <h2
                className="
                  text-lg font-semibold
                  text-[#0D0D0D]
                "
              >
                Customer Reviews
              </h2>

              <div
                className="
                  flex flex-wrap items-center
                  gap-5 rounded-lg
                  bg-[#F5F1EC] p-4
                "
              >
                <div className="text-center">
                  <p
                    className="
                      text-4xl font-bold
                      text-[#800020]
                    "
                  >
                    {rating.toFixed(1)}
                  </p>

                  <p
                    className="
                      mt-1 text-xs
                      text-[#77716B]
                    "
                  >
                    Out of 5
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-1" aria-hidden="true">
                    {Array.from({
                      length: 5,
                    }).map((_, index) => (
                      <Star
                        key={index}
                        size={17}
                        className={
                          index < Math.round(rating)
                            ? "fill-[#D4A64E] text-[#D4A64E]"
                            : "fill-[#DED9D3] text-[#DED9D3]"
                        }
                      />
                    ))}
                  </div>

                  <p
                    className="
                      text-xs text-[#77716B]
                    "
                  >
                    Based on {reviewCount} reviews
                  </p>
                </div>
              </div>

              {/* REVIEW MODULE PLACEHOLDER */}

              <div
                className="
                  flex items-center gap-2
                  rounded-lg border
                  border-[#DED9D3]
                  p-3 text-xs
                  text-[#77716B]
                "
              >
                <Package
                  size={18}
                  className="
                    shrink-0 text-[#A67C32]
                  "
                />

                {reviewCount === 0
                  ? "No customer reviews yet."
                  : "Individual customer reviews will be displayed after the reviews module is connected."}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
