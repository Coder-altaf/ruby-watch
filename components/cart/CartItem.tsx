"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Minus,
  Plus,
  Trash2,
  Heart,
  AlertCircle,
  CheckCircle2,
  Package,
  X,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import SafeImage from "@/components/common/SafeImage";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  selectRemainingProductStock,
  selectProductCartQuantity,
  getCartProductVariant,
  getCartItemPrice,
  getCartItemOriginalPrice,
  getCartItemStock,
  getCartItemImage,
  getCartItemSku,
  getCartItemTotal,
  getCartItemOriginalTotal,
  getCartItemSavings,
  isValidCartPrice,
} from "@/store/slices/cartSlice";

import {
  addToWishlist,
  selectIsInWishlist,
} from "@/store/slices/wishlistSlice";

import type {
  CartItem as CartItemType,
} from "@/types/cart";

// TYPES

export type CartItemVariant = "default" | "compact";

export interface CartItemProps {
  item: CartItemType;
  variant?: CartItemVariant;

  showWishlist?: boolean;
  showStock?: boolean;
  showDiscount?: boolean;
  confirmBeforeRemove?: boolean;

  animated?: boolean;
  disabled?: boolean;

  onRemove?: (itemId: string) => void;

  onQuantityChange?: (
    itemId: string,
    quantity: number,
  ) => void;

  onMoveToWishlist?: (productId: string) => void;

  onNavigate?: () => void;

  className?: string;
}

// PRICE FORMATTER

export function formatCartPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

// PRODUCT DETAILS

export function getCartItemDetails(item: CartItemType) {
  const product = item.product;

  const selectedVariant = getCartProductVariant(
    product,
    item.variantId,
  );

  const missingVariant = Boolean(
    (item.variantId && !selectedVariant) ||
    (product.variants?.length && !item.variantId),
  );

  const validPrice = isValidCartPrice(
    product,
    item.variantId,
  );

  const price = validPrice
    ? getCartItemPrice(item)
    : 0;

  const originalPrice = validPrice
    ? getCartItemOriginalPrice(item)
    : 0;

  const stock = getCartItemStock(item);
  const image = getCartItemImage(item);

  const validQuantity =
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0;

  const quantity = validQuantity
    ? item.quantity
    : 0;

  const isAvailable =
    product.isActive &&
    product.inStock &&
    stock > 0 &&
    !missingVariant &&
    validPrice &&
    validQuantity;

  const discount =
    validPrice &&
    originalPrice > price &&
    originalPrice > 0
      ? Math.round(
          ((originalPrice - price) / originalPrice) * 100,
        )
      : 0;

  const totalPrice =
    validPrice && validQuantity
      ? getCartItemTotal(item)
      : 0;

  const originalTotal =
    validPrice && validQuantity
      ? getCartItemOriginalTotal(item)
      : 0;

  const savings =
    validPrice && validQuantity
      ? getCartItemSavings(item)
      : 0;

  return {
    product,
    selectedVariant,
    price,
    originalPrice,
    stock,
    image,
    quantity,
    isAvailable,
    missingVariant,
    validPrice,
    validQuantity,
    discount,
    totalPrice,
    originalTotal,
    savings,
  };
}

// CART ITEM COMPONENT

export function CartItem({
  item,
  variant = "default",

  showWishlist = true,
  showStock = true,
  showDiscount = true,
  confirmBeforeRemove = true,

  animated = true,
  disabled = false,

  onRemove,
  onQuantityChange,
  onMoveToWishlist,
  onNavigate,

  className = "",
}: CartItemProps) {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const currentItem = useAppSelector((state) =>
    state.cart.items.find(
      (cartItem) => cartItem.id === item.id,
    ),
  );

  const activeItem = currentItem ?? item;

  const cartLoading = useAppSelector(
    (state) => state.cart.loading,
  );

  const wishlistLoading = useAppSelector(
    (state) => state.wishlist.loading,
  );

  const isWishlisted = useAppSelector((state) =>
    selectIsInWishlist(state, activeItem.productId),
  );

  const remainingStock = useAppSelector((state) =>
    selectRemainingProductStock(
      state,
      activeItem.product,
      activeItem.variantId,
    ),
  );

  const combinedQuantity = useAppSelector((state) =>
    selectProductCartQuantity(
      state,
      activeItem.productId,
      activeItem.variantId,
    ),
  );

  const [
    showRemoveConfirmation,
    setShowRemoveConfirmation,
  ] = useState(false);

  const [error, setError] = useState("");

  const prefersReducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  const isCompact = variant === "compact";

  const isDisabled =
    disabled || cartLoading || !currentItem;

  const {
    product,
    selectedVariant,
    price,
    originalPrice,
    stock,
    image,
    quantity,
    isAvailable,
    missingVariant,
    validPrice,
    validQuantity,
    discount,
    totalPrice,
    originalTotal,
    savings,
  } = getCartItemDetails(activeItem);

  const productHref =
    `/product/${encodeURIComponent(product.slug)}`;

  const selectedColor =
    activeItem.selectedColor || product.color;

  const selectedSize =
    activeItem.selectedSize || product.size;

  const selectedSku = getCartItemSku(activeItem);

  // STOCK VALIDATION

  const hasStockError =
    !isAvailable || combinedQuantity > stock;

  const canIncrease =
    !isDisabled &&
    isAvailable &&
    quantity < stock &&
    remainingStock > 0 &&
    combinedQuantity < stock;

  const canDecrease =
    !isDisabled &&
    validQuantity &&
    quantity > 1;

  const canMoveToWishlist =
    !isDisabled &&
    !wishlistLoading &&
    (product.isActive || isWishlisted);

  const getLatestCartItem = () =>
    store.getState().cart.items.find(
      (cartItem) => cartItem.id === item.id,
    );

  // VALIDATE CART ACTION

  const validateCartAction = (): boolean => {
    if (disabled) return false;

    const state = store.getState();

    if (state.cart.loading) {
      setError("Please wait and try again.");
      return false;
    }

    const exists = state.cart.items.some(
      (cartItem) => cartItem.id === item.id,
    );

    if (!exists) {
      setError("This cart item is no longer available.");
      return false;
    }

    return true;
  };

  // QUANTITY HANDLER

  const handleQuantityChange = (
    direction: "increase" | "decrease",
  ) => {
    setError("");

    if (!validateCartAction()) return;

    const latestItem = getLatestCartItem();

    if (!latestItem) {
      setError("Cart item not found.");
      return;
    }

    const previousQuantity = latestItem.quantity;

    if (
      !Number.isSafeInteger(previousQuantity) ||
      previousQuantity <= 0
    ) {
      setError(
        "Invalid cart quantity. Please remove this item and add it again.",
      );
      return;
    }

    if (direction === "increase") {
      const latestState = store.getState();

      const latestDetails =
        getCartItemDetails(latestItem);

      if (!latestDetails.isAvailable) {
        setError(
          "This product is currently unavailable.",
        );
        return;
      }

      const latestRemainingStock =
        selectRemainingProductStock(
          latestState,
          latestItem.product,
          latestItem.variantId,
        );

      if (
        !Number.isFinite(latestRemainingStock) ||
        latestRemainingStock <= 0
      ) {
        setError("Maximum available stock reached.");
        return;
      }
    }

    if (
      direction === "decrease" &&
      previousQuantity <= 1
    ) {
      return;
    }

    const expectedQuantity =
      direction === "increase"
        ? previousQuantity + 1
        : previousQuantity - 1;

    try {
      if (direction === "increase") {
        dispatch(increaseQuantity(latestItem.id));
      } else {
        dispatch(decreaseQuantity(latestItem.id));
      }

      const updatedState = store.getState().cart;

      if (updatedState.error) {
        setError(updatedState.error);
        return;
      }

      const updatedItem = updatedState.items.find(
        (cartItem) => cartItem.id === latestItem.id,
      );

      if (
        !updatedItem ||
        updatedItem.quantity !== expectedQuantity
      ) {
        setError("Unable to update product quantity.");
        return;
      }

      onQuantityChange?.(
        updatedItem.id,
        updatedItem.quantity,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update quantity. Please try again.",
      );
    }
  };

  const handleIncreaseQuantity = () => {
    handleQuantityChange("increase");
  };

  const handleDecreaseQuantity = () => {
    handleQuantityChange("decrease");
  };

  // REMOVE ITEM

  const removeItem = () => {
    setError("");

    if (!validateCartAction()) return;

    try {
      dispatch(removeFromCart(item.id));

      const cartState = store.getState().cart;

      const itemStillExists = cartState.items.some(
        (cartItem) => cartItem.id === item.id,
      );

      if (cartState.error || itemStillExists) {
        setError(
          cartState.error ||
          "Unable to remove this product.",
        );
        return;
      }

      setShowRemoveConfirmation(false);

      onRemove?.(item.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove this product.",
      );
    }
  };

  const handleRemove = () => {
    setError("");

    if (!validateCartAction()) return;

    if (confirmBeforeRemove) {
      setShowRemoveConfirmation(true);
      return;
    }

    removeItem();
  };

  // MOVE TO WISHLIST

  const handleMoveToWishlist = () => {
    setError("");

    if (!validateCartAction()) return;

    const latestItem = getLatestCartItem();

    if (!latestItem) {
      setError("Cart item not found.");
      return;
    }

    const latestProduct = latestItem.product;
    const latestState = store.getState();

    if (latestState.wishlist.loading) {
      setError(
        "Please wait while your wishlist is updating.",
      );
      return;
    }

    const alreadySaved = selectIsInWishlist(
      latestState,
      latestProduct.id,
    );

    if (!latestProduct.isActive && !alreadySaved) {
      setError("This product is no longer available.");
      return;
    }

    try {
      if (!alreadySaved) {
        dispatch(addToWishlist(latestProduct));
      }

      const wishlistState = store.getState();

      const productSaved = selectIsInWishlist(
        wishlistState,
        latestProduct.id,
      );

      if (!productSaved) {
        setError(
          wishlistState.wishlist.error ||
          "Unable to save this product.",
        );
        return;
      }

      if (wishlistState.cart.loading) {
        setError(
          "Product saved to wishlist. Please remove it from your cart when the cart is ready.",
        );
        return;
      }

      dispatch(removeFromCart(latestItem.id));

      const cartState = store.getState().cart;

      const itemStillExists = cartState.items.some(
        (cartItem) => cartItem.id === latestItem.id,
      );

      if (cartState.error || itemStillExists) {
        setError(
          cartState.error ||
          "Product saved to wishlist, but could not be removed from cart.",
        );
        return;
      }

      setShowRemoveConfirmation(false);

      onMoveToWishlist?.(latestProduct.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to move product to wishlist.",
      );
    }
  };

  // BUTTON STYLES

  const quantityButtonClassName = [
    "flex h-9 w-9 shrink-0 items-center justify-center",
    "text-[#800020] transition-colors",
    "hover:bg-[#F1E8DE]",
    "disabled:cursor-not-allowed disabled:text-[#BCB4AB]",
    "focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-inset focus-visible:ring-[#B88B39]",
  ].join(" ");

  // STOCK STATUS

  const stockStatus = missingVariant
    ? {
        icon: AlertCircle,
        text: "Product variant unavailable",
        color: "text-red-600",
      }
    : !validPrice
      ? {
          icon: AlertCircle,
          text: "Product price unavailable",
          color: "text-red-600",
        }
      : !validQuantity
        ? {
            icon: AlertCircle,
            text: "Invalid product quantity",
            color: "text-red-600",
          }
        : !product.isActive
          ? {
              icon: AlertCircle,
              text: "Product unavailable",
              color: "text-red-600",
            }
          : !isAvailable
            ? {
                icon: AlertCircle,
                text: "Out of stock",
                color: "text-red-600",
              }
            : combinedQuantity > stock
              ? {
                  icon: AlertCircle,
                  text: `Only ${stock} available. Reduce cart quantity.`,
                  color: "text-red-600",
                }
              : remainingStock <= 0
                ? {
                    icon: Package,
                    text: "Maximum stock reached",
                    color: "text-amber-700",
                  }
                : stock <= 5
                  ? {
                      icon: Package,
                      text: `Only ${stock} left in stock`,
                      color: "text-amber-700",
                    }
                  : {
                      icon: CheckCircle2,
                      text: "In Stock",
                      color: "text-green-700",
                    };

  const StockIcon = stockStatus.icon;

  // MAIN PRODUCT CARD

  return (
    <motion.article
      layout={enableAnimation}
      initial={
        enableAnimation
          ? { opacity: 0, y: 6 }
          : false
      }
      animate={{ opacity: 1, y: 0 }}
      exit={
        enableAnimation
          ? { opacity: 0, scale: 0.98 }
          : undefined
      }
      transition={{
        duration: enableAnimation ? 0.2 : 0,
      }}
      aria-busy={cartLoading}
      className={[
        "relative min-w-0 rounded-xl border bg-white transition-colors",

        hasStockError
          ? "border-red-200"
          : "border-[#E7E1DB] hover:border-[#CBB99D]",

        isCompact
          ? "p-2.5"
          : "p-3 sm:p-4",

        isDisabled ? "opacity-70" : "",

        className,
      ].filter(Boolean).join(" ")}
    >
      {/* Product Image and Details */}

      <div className="flex min-w-0 items-start gap-3 sm:gap-4">

        {/* Product Image */}

        <Link
          href={productHref}
          onClick={onNavigate}
          aria-label={`View ${product.name}`}
          className={[
            "group relative block shrink-0 overflow-hidden",
            "rounded-lg border border-[#EBE5DE] bg-[#F8F6F2]",
            "focus-visible:outline-none",
            "focus-visible:ring-2 focus-visible:ring-[#B88B39]",

            isCompact
              ? "h-20 w-20"
              : "h-24 w-[84px] sm:h-28 sm:w-28",
          ].join(" ")}
        >
          <SafeImage
            src={image}
            alt={product.name}
            fill
            sizes={
              isCompact
                ? "80px"
                : "(min-width: 640px) 112px, 84px"
            }
            className="
              object-contain p-1.5
              transition-transform duration-300
              motion-safe:group-hover:scale-105
            "
          />
        </Link>

        {/* Product Information */}

        <div className="min-w-0 flex-1">

          {product.brand && (
            <p className="mb-0.5 break-words text-[10px] font-semibold uppercase tracking-wide text-[#800020]">
              {product.brand}
            </p>
          )}

          <Link
            href={productHref}
            onClick={onNavigate}
            className="group inline-flex max-w-full items-start gap-1 focus-visible:outline-none focus-visible:underline"
          >
            <h3
              className={`
                line-clamp-2 break-words font-semibold
                leading-snug text-[#29221E]
                group-hover:text-[#800020]
                ${
                  isCompact
                    ? "text-sm"
                    : "text-sm sm:text-base"
                }
              `}
            >
              {product.name}
            </h3>

            {!isCompact && (
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="mt-0.5 hidden shrink-0 text-[#8B817A] group-hover:text-[#800020] sm:block"
              />
            )}
          </Link>

          {/* Variant */}

          {selectedVariant && (
            <p className="mt-0.5 break-words text-xs font-medium text-[#706660]">
              {selectedVariant.name}
            </p>
          )}

          {/* Color and Size */}

          {(selectedColor || selectedSize) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#706660]">
              {selectedColor && (
                <span className="break-words">
                  Color:{" "}
                  <span className="font-medium text-[#29221E]">
                    {selectedColor}
                  </span>
                </span>
              )}

              {selectedSize && (
                <span className="break-words">
                  Size:{" "}
                  <span className="font-medium text-[#29221E]">
                    {selectedSize}
                  </span>
                </span>
              )}
            </div>
          )}

          {/* Category and SKU */}

          {!isCompact && (
            <p className="mt-1 break-words text-[10px] text-[#706660]">
              <span className="capitalize">
                {product.category}
              </span>

              {selectedSku && (
                <span> · SKU: {selectedSku}</span>
              )}
            </p>
          )}

          {/* Price */}

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-base font-bold tabular-nums text-[#800020]">
              {validPrice
                ? formatCartPrice(price)
                : "Unavailable"}
            </span>

            {validPrice && originalPrice > price && (
              <span className="text-xs tabular-nums text-[#81776F] line-through">
                {formatCartPrice(originalPrice)}
              </span>
            )}

            {showDiscount && discount > 0 && (
              <span className="rounded bg-[#EAF5EC] px-1.5 py-0.5 text-[10px] font-semibold text-green-800">
                {discount}% OFF
              </span>
            )}

            <span className="text-[10px] text-[#706660]">
              / item
            </span>
          </div>

          {/* Stock Status */}

          {(showStock || hasStockError) && (
            <div
              aria-live="polite"
              className={`mt-1 flex items-start gap-1 text-[11px] leading-snug ${stockStatus.color}`}
            >
              <StockIcon
                size={13}
                aria-hidden="true"
                className="mt-px shrink-0"
              />

              <span>{stockStatus.text}</span>
            </div>
          )}
        </div>

        {/* Compact Remove Button */}

        {isCompact && (
          <button
            type="button"
            disabled={isDisabled}
            onClick={handleRemove}
            aria-label={`Remove ${product.name}`}
            className="
              flex h-8 w-8 shrink-0 items-center
              justify-center rounded-lg text-[#81776F]
              transition-colors
              hover:bg-red-50 hover:text-red-600
              disabled:cursor-not-allowed
              disabled:opacity-50
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#B88B39]
            "
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quantity, Actions and Total */}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2.5 border-t border-[#EEE8E1] pt-2.5">

        {/* Quantity */}

        <div className="order-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {!isCompact && (
              <span className="hidden text-xs font-medium text-[#706660] sm:inline">
                Qty
              </span>
            )}

            <div
              role="group"
              aria-label={`Quantity for ${product.name}`}
              className="
                inline-flex items-center overflow-hidden
                rounded-lg border border-[#E0D7CC]
                bg-[#FAF8F5]
              "
            >
              <button
                type="button"
                disabled={!canDecrease}
                onClick={handleDecreaseQuantity}
                aria-label="Decrease quantity"
                title={
                  quantity <= 1
                    ? "Minimum quantity reached"
                    : "Decrease quantity"
                }
                className={quantityButtonClassName}
              >
                <Minus size={15} aria-hidden="true" />
              </button>

              <span
                aria-live="polite"
                aria-atomic="true"
                className="
                  flex h-9 min-w-8 items-center
                  justify-center border-x
                  border-[#E0D7CC] bg-white px-1.5
                  text-xs font-semibold tabular-nums
                  text-[#29221E]
                "
              >
                {quantity}
              </span>

              <button
                type="button"
                disabled={!canIncrease}
                onClick={handleIncreaseQuantity}
                aria-label="Increase quantity"
                title={
                  remainingStock <= 0
                    ? "Maximum stock reached"
                    : "Increase quantity"
                }
                className={quantityButtonClassName}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {showStock &&
            isAvailable &&
            remainingStock > 0 && (
              <p className="mt-1 text-[10px] text-[#706660]">
                {remainingStock} more available
              </p>
            )}
        </div>

        {/* Item Total */}

        <div
          aria-live="polite"
          aria-atomic="true"
          className={`order-2 ml-auto min-w-0 text-right ${
            isCompact ? "" : "sm:order-3"
          }`}
        >
          <p className="text-[10px] font-medium text-[#706660]">
            Item total
          </p>

          <div className="flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
            {validPrice &&
              validQuantity &&
              originalTotal > totalPrice &&
              quantity > 1 && (
                <span className="text-[11px] tabular-nums text-[#81776F] line-through">
                  {formatCartPrice(originalTotal)}
                </span>
              )}

            <span className="break-words text-base font-bold tabular-nums text-[#800020] sm:text-lg">
              {validPrice && validQuantity
                ? formatCartPrice(totalPrice)
                : "Unavailable"}
            </span>
          </div>

          {showDiscount &&
            savings > 0 &&
            !isCompact && (
              <p className="text-[10px] font-medium text-green-700">
                You save {formatCartPrice(savings)}
              </p>
            )}
        </div>

        {/* Product Actions */}

        {(!isCompact || showWishlist) && (
          <div
            className={`
              order-3 flex w-full min-w-0 flex-wrap
              items-center gap-x-4 gap-y-1
              ${isCompact ? "" : "sm:order-2 sm:w-auto"}
            `}
          >
            {!isCompact && (
              <button
                type="button"
                disabled={isDisabled}
                onClick={handleRemove}
                className="
                  inline-flex min-h-9 items-center
                  gap-1.5 rounded-md text-xs
                  font-medium text-[#706660]
                  transition-colors hover:text-red-600
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  focus-visible:outline-none
                  focus-visible:underline
                "
              >
                <Trash2 size={15} aria-hidden="true" />
                Remove
              </button>
            )}

            {showWishlist && (
              <button
                type="button"
                disabled={!canMoveToWishlist}
                onClick={handleMoveToWishlist}
                aria-busy={wishlistLoading}
                className="
                  inline-flex min-h-9 items-center
                  gap-1.5 rounded-md text-xs
                  font-medium text-[#800020]
                  transition-colors hover:text-[#600018]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  focus-visible:outline-none
                  focus-visible:underline
                "
              >
                <Heart
                  size={15}
                  aria-hidden="true"
                  fill={
                    isWishlisted
                      ? "currentColor"
                      : "none"
                  }
                />

                {wishlistLoading
                  ? "Please Wait..."
                  : isWishlisted
                    ? "Move to Saved Items"
                    : "Move to Wishlist"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Stock Warning */}

      {isAvailable && combinedQuantity > stock && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs text-red-700"
        >
          <AlertCircle
            size={15}
            className="shrink-0"
            aria-hidden="true"
          />

          <span>
            Your cart contains {combinedQuantity} units,
            but only {stock} are available.
            Please reduce the quantity.
          </span>
        </div>
      )}

      {/* Error Message */}

      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            role="alert"
            initial={
              enableAnimation
                ? { opacity: 0 }
                : false
            }
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: enableAnimation ? 0.2 : 0,
            }}
            className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
          >
            <AlertCircle
              size={16}
              className="shrink-0"
              aria-hidden="true"
            />

            <span className="min-w-0 flex-1 break-words">
              {error}
            </span>

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
              className="shrink-0 rounded p-0.5 hover:text-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remove Confirmation */}

      <AnimatePresence initial={false}>
        {showRemoveConfirmation && (
          <motion.div
            role="group"
            aria-label="Confirm product removal"
            initial={
              enableAnimation
                ? { opacity: 0, y: 5 }
                : false
            }
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: enableAnimation ? 0.2 : 0,
            }}
            className="mt-3 rounded-lg border border-red-200 bg-[#FFF7F6] p-3"
          >
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                <Trash2 size={16} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-[#29221E]">
                  Remove this product?
                </h4>

                <p className="mt-1 break-words text-xs leading-relaxed text-[#706660]">
                  {product.name}

                  {selectedVariant
                    ? ` (${selectedVariant.name})`
                    : ""}

                  {" "}will be removed from your cart.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={removeItem}
                    className="
                      min-h-9 rounded-lg bg-red-600
                      px-3 py-2 text-xs font-semibold
                      text-white hover:bg-red-700
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-red-500
                      focus-visible:ring-offset-2
                    "
                  >
                    Yes, Remove
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShowRemoveConfirmation(false)
                    }
                    className="
                      min-h-9 rounded-lg
                      border border-[#E0D7CC]
                      bg-white px-3 py-2
                      text-xs font-semibold text-[#29221E]
                      hover:bg-[#F8F6F2]
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#B88B39]
                    "
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default CartItem;