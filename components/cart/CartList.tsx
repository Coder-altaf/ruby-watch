"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Heart,
  X,
  Package,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import CartItem, {
  getCartItemDetails,
} from "@/components/cart/CartItem";

import EmptyCart from "@/components/cart/EmptyCart";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectCartItems,
  clearCart,
} from "@/store/slices/cartSlice";

import type {
  CartItem as CartItemType,
} from "@/types/cart";

// ==========================================
// RUBY WATCH
// STEP 10.04.02
// DYNAMIC CART LIST
// ==========================================

// ==========================================
// TYPES
// ==========================================

export type CartListVariant =
  | "default"
  | "compact";

export interface CartListProps {
  variant?: CartListVariant;

  title?: string;

  description?: string;

  showHeader?: boolean;

  showCount?: boolean;

  showClearCart?: boolean;

  showContinueShopping?: boolean;

  showWishlist?: boolean;

  showStock?: boolean;

  showDiscount?: boolean;

  showEmptyState?: boolean;

  showFeedback?: boolean;

  showStockWarning?: boolean;

  confirmBeforeRemove?: boolean;

  confirmBeforeClear?: boolean;

  shoppingHref?: string;

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  skeletonCount?: number;

  onItemRemove?: (
    itemId: string,
  ) => void;

  onQuantityChange?: (
    itemId: string,
    quantity: number,
  ) => void;

  onMoveToWishlist?: (
    productId: string,
  ) => void;

  onClearCart?: () => void;

  onNavigate?: () => void;

  className?: string;
}

// ==========================================
// FEEDBACK TYPES
// ==========================================

interface CartFeedback {
  type: "success" | "error";

  message: string;

  action?:
    | "remove"
    | "wishlist"
    | "clear"
    | "quantity";
}

// ==========================================
// CART STATISTICS
// ==========================================

export interface CartListStatistics {
  totalProducts: number;

  totalQuantity: number;

  unavailableProducts: number;

  hasUnavailableProducts: boolean;

  unavailableItemIds: string[];

  invalidQuantityItemIds: string[];

  stockExceededItemIds: string[];
}

// ==========================================
// CART STOCK GROUP
// ==========================================

interface CartStockGroup {
  quantity: number;

  availableStock: number;

  itemIds: string[];
}

// ==========================================
// VALIDATE QUANTITY
// ==========================================

export function isValidCartQuantity(
  quantity: number,
): boolean {
  return (
    Number.isSafeInteger(quantity) &&
    quantity > 0
  );
}

// ==========================================
// NORMALIZE STOCK
// ==========================================

export function normalizeCartStock(
  stock: number,
): number {
  if (!Number.isFinite(stock)) {
    return 0;
  }

  return Math.max(
    0,
    Math.floor(stock),
  );
}

// ==========================================
// PRODUCT STOCK GROUP KEY
// ==========================================

export function getCartStockGroupKey(
  item: CartItemType,
): string {
  return JSON.stringify([
    item.productId,
    item.variantId ?? null,
  ]);
}

// ==========================================
// COMBINED CART STOCK GROUPS
// ==========================================

export function getCartStockGroups(
  items: CartItemType[],
): Map<string, CartStockGroup> {
  const groups =
    new Map<string, CartStockGroup>();

  for (const item of items) {
    const key =
      getCartStockGroupKey(item);

    const details =
      getCartItemDetails(item);

    const quantity =
      isValidCartQuantity(
        item.quantity,
      )
        ? item.quantity
        : 0;

    const stock =
      normalizeCartStock(
        details.stock,
      );

    const existingGroup =
      groups.get(key);

    if (existingGroup) {
      existingGroup.quantity +=
        quantity;

      // Use the lowest known stock
      // when cart snapshots differ.

      existingGroup.availableStock =
        Math.min(
          existingGroup.availableStock,
          stock,
        );

      existingGroup.itemIds.push(
        item.id,
      );
    } else {
      groups.set(key, {
        quantity,

        availableStock: stock,

        itemIds: [item.id],
      });
    }
  }

  return groups;
}

// ==========================================
// COMPLETE CART STATISTICS
// ==========================================

export function getCartListStatistics(
  items: CartItemType[],
): CartListStatistics {
  const unavailableIds =
    new Set<string>();

  const invalidQuantityIds =
    new Set<string>();

  const stockExceededIds =
    new Set<string>();

  let totalQuantity = 0;

  // ========================================
  // INDIVIDUAL ITEM VALIDATION
  // ========================================

  for (const item of items) {
    const details =
      getCartItemDetails(item);

    const validQuantity =
      isValidCartQuantity(
        item.quantity,
      );

    const stock =
      normalizeCartStock(
        details.stock,
      );

    if (validQuantity) {
      totalQuantity +=
        item.quantity;
    } else {
      invalidQuantityIds.add(
        item.id,
      );

      unavailableIds.add(
        item.id,
      );
    }

    if (!details.isAvailable) {
      unavailableIds.add(
        item.id,
      );
    }

    if (
      validQuantity &&
      item.quantity > stock
    ) {
      stockExceededIds.add(
        item.id,
      );

      unavailableIds.add(
        item.id,
      );
    }
  }

  // ========================================
  // COMBINED STOCK VALIDATION
  // ========================================

  const stockGroups =
    getCartStockGroups(items);

  for (
    const group of
    stockGroups.values()
  ) {
    if (
      group.quantity >
      group.availableStock
    ) {
      for (
        const itemId of
        group.itemIds
      ) {
        stockExceededIds.add(
          itemId,
        );

        unavailableIds.add(
          itemId,
        );
      }
    }
  }

  const unavailableItemIds =
    Array.from(unavailableIds);

  return {
    totalProducts: items.length,

    totalQuantity,

    unavailableProducts:
      unavailableItemIds.length,

    hasUnavailableProducts:
      unavailableItemIds.length > 0,

    unavailableItemIds,

    invalidQuantityItemIds:
      Array.from(
        invalidQuantityIds,
      ),

    stockExceededItemIds:
      Array.from(
        stockExceededIds,
      ),
  };
}

// ==========================================
// CART ITEM SKELETON
// ==========================================

export function CartItemSkeleton({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        "rounded-xl border",
        "border-[#DED9D3]",
        "bg-white",
        "animate-pulse",
        "motion-reduce:animate-none",

        compact
          ? "p-3"
          : "p-4 sm:p-5",
      ].join(" ")}
    >
      {/* Product content */}

      <div className="flex items-start gap-3 sm:gap-5">
        {/* Product image */}

        <div
          className={[
            "shrink-0 rounded-lg",
            "bg-[#F5F1EC]",

            compact
              ? "h-24 w-20"
              : `
                  h-28 w-24
                  sm:h-40 sm:w-36
                  lg:h-44 lg:w-40
                `,
          ].join(" ")}
        />

        {/* Product information */}

        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-16 rounded bg-[#F5F1EC]" />

          <div className="h-5 w-4/5 rounded bg-[#F5F1EC]" />

          <div className="h-3 w-2/5 rounded bg-[#F5F1EC]" />

          <div className="flex flex-wrap gap-2">
            <div className="h-6 w-16 rounded bg-[#F5F1EC]" />

            <div className="h-6 w-14 rounded bg-[#F5F1EC]" />
          </div>

          <div className="h-6 w-24 rounded bg-[#F5F1EC]" />

          <div className="h-3 w-20 rounded bg-[#F5F1EC]" />
        </div>
      </div>

      {/* Quantity and total */}

      <div
        className="
          mt-4 flex items-center
          justify-between gap-3
          border-t border-[#DED9D3]
          pt-4
        "
      >
        <div className="h-10 w-28 rounded-lg bg-[#F5F1EC]" />

        <div className="h-7 w-24 rounded bg-[#F5F1EC]" />
      </div>

      {/* Product actions */}

      {!compact && (
        <div
          className="
            mt-4 flex gap-4
            border-t border-[#DED9D3]
            pt-3
          "
        >
          <div className="h-4 w-16 rounded bg-[#F5F1EC]" />

          <div className="h-4 w-28 rounded bg-[#F5F1EC]" />
        </div>
      )}
    </div>
  );
}

// ==========================================
// CART LIST SKELETON
// ==========================================

export function CartListSkeleton({
  count = 3,

  compact = false,

  showHeader = true,

  className = "",
}: {
  count?: number;

  compact?: boolean;

  showHeader?: boolean;

  className?: string;
}) {
  const safeCount =
    Number.isFinite(count)
      ? Math.max(
          1,
          Math.min(
            10,
            Math.floor(count),
          ),
        )
      : 3;

  return (
    <section
      aria-busy="true"
      aria-label="Loading shopping cart"
      className={[
        "w-full space-y-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showHeader && (
        <div
          aria-hidden="true"
          className="
            flex items-center
            justify-between
            rounded-xl border
            border-[#DED9D3]
            bg-white p-4
            animate-pulse
            motion-reduce:animate-none
          "
        >
          <div className="space-y-2">
            <div className="h-6 w-32 rounded bg-[#F5F1EC]" />

            <div className="h-3 w-24 rounded bg-[#F5F1EC]" />
          </div>

          <div className="h-8 w-20 rounded bg-[#F5F1EC]" />
        </div>
      )}

      {Array.from({
        length: safeCount,
      }).map((_, index) => (
        <CartItemSkeleton
          key={index}
          compact={compact}
        />
      ))}

      <span className="sr-only">
        Loading cart products...
      </span>
    </section>
  );
}

// ==========================================
// CART FEEDBACK COMPONENT
// ==========================================

function CartFeedbackMessage({
  feedback,

  animated = true,

  onDismiss,

  onNavigate,
}: {
  feedback: CartFeedback;

  animated?: boolean;

  onDismiss: () => void;

  onNavigate?: () => void;
}) {
  const isError =
    feedback.type === "error";

  const FeedbackIcon = isError
    ? AlertCircle
    : feedback.action === "wishlist"
      ? Heart
      : CheckCircle2;

  return (
    <motion.div
      role={
        isError
          ? "alert"
          : "status"
      }
      initial={
        animated
          ? {
              opacity: 0,
              y: -5,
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
      transition={{
        duration: animated
          ? 0.2
          : 0,
      }}
      className={[
        "flex items-start gap-3",
        "rounded-xl border",
        "p-3 sm:p-4",

        isError
          ? `
              border-red-200
              bg-red-50
              text-red-700
            `
          : `
              border-green-200
              bg-green-50
              text-green-700
            `,
      ].join(" ")}
    >
      <FeedbackIcon
        size={19}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />

      <div className="min-w-0 flex-1">
        <p
          className="
            break-words
            text-xs font-medium
            leading-relaxed
            sm:text-sm
          "
        >
          {feedback.message}
        </p>

        {!isError &&
          feedback.action ===
            "wishlist" && (
            <Link
              href="/wishlist"
              onClick={onNavigate}
              className="
                mt-1 inline-block
                text-xs font-semibold
                underline
                underline-offset-2
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
              "
            >
              View Wishlist
            </Link>
          )}
      </div>

      <button
        type="button"
        aria-label="Dismiss message"
        onClick={onDismiss}
        className="
          shrink-0 rounded p-0.5
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#D4A64E]
        "
      >
        <X size={17} />
      </button>
    </motion.div>
  );
}

// ==========================================
// CART STOCK WARNING
// ==========================================

function CartStockWarning({
  statistics,
}: {
  statistics: CartListStatistics;
}) {
  const {
    unavailableProducts,

    invalidQuantityItemIds,

    stockExceededItemIds,
  } = statistics;

  if (
    unavailableProducts === 0
  ) {
    return null;
  }

  return (
    <div
      role="alert"
      className="
        flex items-start gap-3
        rounded-xl border
        border-amber-200
        bg-amber-50 p-4
      "
    >
      <AlertCircle
        size={21}
        aria-hidden="true"
        className="
          mt-0.5 shrink-0
          text-amber-600
        "
      />

      <div className="min-w-0 flex-1">
        <h3
          className="
            text-sm font-semibold
            text-amber-900
          "
        >
          Some products need your
          attention
        </h3>

        <p
          className="
            mt-1 text-xs
            leading-relaxed
            text-amber-800
            sm:text-sm
          "
        >
          {unavailableProducts} cart{" "}
          {unavailableProducts === 1
            ? "item needs"
            : "items need"}{" "}
          to be updated before
          checkout.
        </p>

        {stockExceededItemIds.length >
          0 && (
          <p
            className="
              mt-2 text-xs
              leading-relaxed
              text-amber-800
            "
          >
            {
              stockExceededItemIds.length
            }{" "}
            cart{" "}
            {stockExceededItemIds.length ===
            1
              ? "item exceeds"
              : "items exceed"}{" "}
            the available product
            or variant stock.
            Please reduce the
            quantity.
          </p>
        )}

        {invalidQuantityItemIds.length >
          0 && (
          <p
            className="
              mt-2 text-xs
              leading-relaxed
              text-amber-800
            "
          >
            {
              invalidQuantityItemIds.length
            }{" "}
            cart{" "}
            {invalidQuantityItemIds.length ===
            1
              ? "item has"
              : "items have"}{" "}
            an invalid quantity.
            Please remove and add
            again.
          </p>
        )}

        <p
          className="
            mt-2 text-xs
            font-medium
            text-amber-900
          "
        >
          Update the quantity or
          remove unavailable
          products before proceeding.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// CLEAR CART CONFIRMATION
// ==========================================

function ClearCartConfirmation({
  totalQuantity,

  disabled = false,

  animated = true,

  onConfirm,

  onCancel,
}: {
  totalQuantity: number;

  disabled?: boolean;

  animated?: boolean;

  onConfirm: () => void;

  onCancel: () => void;
}) {
  return (
    <motion.div
      initial={
        animated
          ? {
              opacity: 0,
              y: -5,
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
      transition={{
        duration: animated
          ? 0.2
          : 0,
      }}
      className="
        rounded-xl border
        border-red-200
        bg-red-50
        p-4 sm:p-5
      "
    >
      <div className="flex items-start gap-3">
        <div
          className="
            flex h-10 w-10
            shrink-0 items-center
            justify-center
            rounded-full bg-red-100
            text-red-600
          "
        >
          <Trash2
            size={19}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className="
              text-sm font-semibold
              text-[#0D0D0D]
              sm:text-base
            "
          >
            Clear your shopping bag?
          </h3>

          <p
            className="
              mt-1 text-xs
              leading-relaxed
              text-gray-600
              sm:text-sm
            "
          >
            All products will be
            removed from your cart.

            {totalQuantity > 0 && (
              <>
                {" "}
                Your bag currently
                contains{" "}
                {totalQuantity}{" "}
                {totalQuantity === 1
                  ? "item"
                  : "items"}.
              </>
            )}

            {" "}
            You can add them again
            whenever you want.
          </p>

          <div
            className="
              mt-4 flex flex-wrap
              items-center gap-2
            "
          >
            <button
              type="button"
              disabled={disabled}
              onClick={onConfirm}
              className="
                rounded-lg
                bg-red-600
                px-4 py-2.5
                text-xs font-semibold
                text-white
                transition-colors
                hover:bg-red-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-red-500
                focus-visible:ring-offset-2
                sm:text-sm
              "
            >
              Yes, Clear Cart
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="
                rounded-lg border
                border-[#DED9D3]
                bg-white
                px-4 py-2.5
                text-xs font-semibold
                text-gray-700
                transition-colors
                hover:bg-gray-50
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
                sm:text-sm
              "
            >
              Cancel
            </button>
          </div>
        </div>

        <button
          type="button"
          aria-label="Close confirmation"
          onClick={onCancel}
          className="
            shrink-0 rounded-md
            p-1 text-gray-500
            hover:bg-red-100
            hover:text-red-700
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-red-400
          "
        >
          <X size={18} />
        </button>
      </div>
    </motion.div>
  );
}

// ==========================================
// MAIN CART LIST COMPONENT
// ==========================================

export function CartList({
  variant = "default",

  title = "My Shopping Bag",

  description = "Review your selected products",

  showHeader = true,

  showCount = true,

  showClearCart = true,

  showContinueShopping = true,

  showWishlist = true,

  showStock = true,

  showDiscount = true,

  showEmptyState = true,

  showFeedback = true,

  showStockWarning = true,

  confirmBeforeRemove = true,

  confirmBeforeClear = true,

  shoppingHref = "/categories",

  loading = false,

  disabled = false,

  animated = true,

  skeletonCount = 3,

  onItemRemove,

  onQuantityChange,

  onMoveToWishlist,

  onClearCart,

  onNavigate,

  className = "",
}: CartListProps) {
  // ========================================
  // REDUX
  // ========================================

  const dispatch =
    useAppDispatch();

  const store =
    useAppStore();

  const items =
    useAppSelector(
      selectCartItems,
    );

  const cartLoading =
    useAppSelector(
      (state) =>
        state.cart.loading,
    );

  // ========================================
  // LOCAL STATE
  // ========================================

  const [
    clearConfirmationItems,
    setClearConfirmationItems,
  ] = useState<
    CartItemType[] | null
  >(null);

  const [feedback, setFeedback] =
    useState<CartFeedback | null>(
      null,
    );

  // ========================================
  // ANIMATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated &&
    !prefersReducedMotion;

  // ========================================
  // COMPONENT STATE
  // ========================================

  const isCompact =
    variant === "compact";

  const isLoading =
    loading || cartLoading;

  const isDisabled =
    disabled || isLoading;

  const isEmpty =
    items.length === 0;

  // Confirmation is valid only for
  // the cart snapshot originally shown.

  const showClearConfirmation =
    clearConfirmationItems ===
      items &&
    !isEmpty;

  // ========================================
  // DYNAMIC CART STATISTICS
  // ========================================

  const statistics =
    getCartListStatistics(items);

  const {
    totalProducts,

    totalQuantity,

    hasUnavailableProducts,
  } = statistics;

  const productLabel =
    totalProducts === 1
      ? "product"
      : "products";

  const quantityLabel =
    totalQuantity === 1
      ? "item"
      : "items";

  // ========================================
  // DISMISS FEEDBACK
  // ========================================

  const handleDismissFeedback =
    () => {
      setFeedback(null);
    };

  // ========================================
  // CANCEL CLEAR CONFIRMATION
  // ========================================

  const handleCancelClear =
    () => {
      setClearConfirmationItems(
        null,
      );
    };

  // ========================================
  // REMOVE ITEM CALLBACK
  // ========================================

  const handleItemRemove = (
    itemId: string,
  ) => {
    setClearConfirmationItems(
      null,
    );

    const itemStillExists =
      store
        .getState()
        .cart.items.some(
          (item) =>
            item.id === itemId,
        );

    if (itemStillExists) {
      setFeedback({
        type: "error",

        message:
          "Unable to remove this product.",
      });

      return;
    }

    setFeedback({
      type: "success",

      message:
        "Product removed from your shopping bag.",

      action: "remove",
    });

    onItemRemove?.(itemId);
  };

  // ========================================
  // QUANTITY CHANGE CALLBACK
  // ========================================

  const handleQuantityChange = (
    itemId: string,

    quantity: number,
  ) => {
    setClearConfirmationItems(
      null,
    );

    const latestState =
      store.getState();

    const updatedItem =
      latestState.cart.items.find(
        (item) =>
          item.id === itemId,
      );

    if (
      !updatedItem ||
      !isValidCartQuantity(
        quantity,
      ) ||
      updatedItem.quantity !==
        quantity
    ) {
      setFeedback({
        type: "error",

        message:
          "Unable to update product quantity.",
      });

      return;
    }

    // All totals are derived from
    // the shared Redux cart state.

    setFeedback(null);

    onQuantityChange?.(
      itemId,
      quantity,
    );
  };

  // ========================================
  // WISHLIST CALLBACK
  // ========================================

  const handleMoveToWishlist = (
    productId: string,
  ) => {
    setClearConfirmationItems(
      null,
    );

    const latestState =
      store.getState();

    const isSaved =
      latestState.wishlist.items.some(
        (item) =>
          item.productId ===
          productId,
      );

    if (!isSaved) {
      setFeedback({
        type: "error",

        message:
          "Unable to save this product to your wishlist.",
      });

      return;
    }

    setFeedback({
      type: "success",

      message:
        "Product moved to your wishlist.",

      action: "wishlist",
    });

    onMoveToWishlist?.(
      productId,
    );
  };

  // ========================================
  // CLEAR CART
  // ========================================

  const handleClearCart = () => {
    const latestState =
      store.getState();

    if (
      disabled ||
      loading ||
      latestState.cart.loading ||
      latestState.cart.items.length ===
        0
    ) {
      return;
    }

    // Prevent clearing newly added
    // products using an old confirmation.

    if (
      confirmBeforeClear &&
      clearConfirmationItems !==
        latestState.cart.items
    ) {
      setClearConfirmationItems(
        latestState.cart.items,
      );

      setFeedback({
        type: "error",

        message:
          "Your cart has changed. Please confirm again.",
      });

      return;
    }

    setFeedback(null);

    try {
      dispatch(clearCart());

      const updatedCart =
        store.getState().cart;

      if (
        updatedCart.error ||
        updatedCart.items.length > 0
      ) {
        setFeedback({
          type: "error",

          message:
            updatedCart.error ||
            "Unable to clear your shopping bag.",
        });

        return;
      }

      setClearConfirmationItems(
        null,
      );

      setFeedback({
        type: "success",

        message:
          "Your shopping bag has been cleared.",

        action: "clear",
      });

      onClearCart?.();
    } catch (error) {
      setFeedback({
        type: "error",

        message:
          error instanceof Error
            ? error.message
            : "Unable to clear your shopping bag. Please try again.",
      });
    }
  };

  // ========================================
  // CLEAR CART REQUEST
  // ========================================

  const handleClearRequest =
    () => {
      const latestCart =
        store.getState().cart;

      if (
        disabled ||
        loading ||
        latestCart.loading ||
        latestCart.items.length ===
          0
      ) {
        return;
      }

      setFeedback(null);

      if (confirmBeforeClear) {
        setClearConfirmationItems(
          latestCart.items,
        );

        return;
      }

      handleClearCart();
    };

  // ========================================
  // LOADING STATE
  // ========================================

  if (isLoading && isEmpty) {
    return (
      <CartListSkeleton
        count={skeletonCount}
        compact={isCompact}
        showHeader={showHeader}
        className={className}
      />
    );
  }

  // ========================================
  // EMPTY STATE
  // ========================================

  if (isEmpty) {
    if (
      !showEmptyState &&
      !(showFeedback && feedback)
    ) {
      return null;
    }

    return (
      <div
        className={[
          "w-full space-y-4",

          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <AnimatePresence initial={false}>
          {showFeedback &&
            feedback && (
              <CartFeedbackMessage
                feedback={feedback}
                animated={
                  enableAnimation
                }
                onDismiss={
                  handleDismissFeedback
                }
                onNavigate={
                  onNavigate
                }
              />
            )}
        </AnimatePresence>

        {showEmptyState && (
          <EmptyCart
            variant={variant}
            shoppingHref={
              shoppingHref
            }
            showWishlist={
              showWishlist
            }
            showCategories={
              !isCompact
            }
            showBenefits={
              !isCompact
            }
            animated={animated}
            onNavigate={onNavigate}
          />
        )}
      </div>
    );
  }

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <section
      aria-label="Shopping cart products"
      aria-busy={isLoading}
      className={[
        "min-w-0 w-full",

        isCompact
          ? "space-y-3"
          : "space-y-4 sm:space-y-5",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          CART HEADER
      ================================== */}

      {showHeader && (
        <div
          className={[
            "rounded-xl border",
            "border-[#DED9D3]",
            "bg-white",

            isCompact
              ? "p-3"
              : "p-4 sm:p-5",
          ].join(" ")}
        >
          <div
            className="
              flex flex-wrap
              items-center
              justify-between
              gap-4
            "
          >
            {/* Heading */}

            <div
              className="
                flex min-w-0
                items-center gap-3
              "
            >
              <div
                className={[
                  "flex shrink-0",
                  "items-center justify-center",
                  "rounded-xl bg-[#F5F1EC]",
                  "text-[#800020]",

                  isCompact
                    ? "h-10 w-10"
                    : "h-12 w-12",
                ].join(" ")}
              >
                <ShoppingBag
                  size={
                    isCompact
                      ? 20
                      : 24
                  }
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <h2
                  className={[
                    "font-semibold",
                    "text-[#0D0D0D]",

                    isCompact
                      ? "text-base"
                      : `
                          font-serif
                          text-xl
                          sm:text-2xl
                        `,
                  ].join(" ")}
                >
                  {title}
                </h2>

                {description &&
                  !isCompact && (
                    <p
                      className="
                        mt-1 text-xs
                        text-gray-500
                        sm:text-sm
                      "
                    >
                      {description}
                    </p>
                  )}
              </div>
            </div>

            {/* Clear cart button */}

            {showClearCart && (
              <button
                type="button"
                disabled={
                  isDisabled
                }
                onClick={
                  handleClearRequest
                }
                aria-expanded={
                  confirmBeforeClear
                    ? showClearConfirmation
                    : undefined
                }
                className="
                  inline-flex
                  items-center gap-2
                  rounded-lg
                  border border-red-200
                  bg-red-50
                  px-3 py-2
                  text-xs font-medium
                  text-red-600
                  transition-colors
                  hover:border-red-300
                  hover:bg-red-100
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-red-400
                  sm:text-sm
                "
              >
                <Trash2
                  size={15}
                  aria-hidden="true"
                />

                Clear Cart
              </button>
            )}
          </div>

          {/* ==================================
              DYNAMIC CART COUNT
          ================================== */}

          {showCount && (
            <div
              aria-live="polite"
              aria-atomic="true"
              className="
                mt-4 flex flex-wrap
                items-center gap-2
                border-t
                border-[#DED9D3]
                pt-3
              "
            >
              <span
                className="
                  inline-flex items-center
                  gap-1.5 rounded-full
                  bg-[#800020]/5
                  px-3 py-1.5
                  text-xs font-semibold
                  text-[#800020]
                "
              >
                <Package
                  size={13}
                  aria-hidden="true"
                />

                {totalProducts.toLocaleString(
                  "en-IN",
                )}{" "}

                {productLabel}
              </span>

              <span
                className="
                  rounded-full
                  bg-[#F5F1EC]
                  px-3 py-1.5
                  text-xs font-medium
                  text-gray-600
                "
              >
                {totalQuantity.toLocaleString(
                  "en-IN",
                )}{" "}

                {quantityLabel} in total
              </span>

              {showStockWarning &&
                hasUnavailableProducts && (
                  <span
                    className="
                      inline-flex
                      items-center gap-1
                      rounded-full
                      bg-amber-50
                      px-3 py-1.5
                      text-xs font-medium
                      text-amber-700
                    "
                  >
                    <AlertCircle
                      size={13}
                      aria-hidden="true"
                    />

                    Stock attention
                    required
                  </span>
                )}
            </div>
          )}
        </div>
      )}

      {/* ==================================
          CLEAR CART CONFIRMATION
      ================================== */}

      <AnimatePresence initial={false}>
        {showClearConfirmation && (
          <ClearCartConfirmation
            totalQuantity={
              totalQuantity
            }
            disabled={isDisabled}
            animated={
              enableAnimation
            }
            onConfirm={
              handleClearCart
            }
            onCancel={
              handleCancelClear
            }
          />
        )}
      </AnimatePresence>

      {/* ==================================
          UNAVAILABLE PRODUCT WARNING
      ================================== */}

      {showStockWarning &&
        hasUnavailableProducts && (
          <CartStockWarning
            statistics={
              statistics
            }
          />
        )}

      {/* ==================================
          ACTION FEEDBACK
      ================================== */}

      <AnimatePresence initial={false}>
        {showFeedback &&
          feedback && (
            <CartFeedbackMessage
              feedback={feedback}
              animated={
                enableAnimation
              }
              onDismiss={
                handleDismissFeedback
              }
              onNavigate={
                onNavigate
              }
            />
          )}
      </AnimatePresence>

      {/* ==================================
          DYNAMIC CART ITEMS
      ================================== */}

      <div
        role="list"
        aria-label="Products in shopping cart"
        className={[
          "flex flex-col",

          isCompact
            ? "gap-3"
            : "gap-4",
        ].join(" ")}
      >
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const stockExceeded =
              statistics.stockExceededItemIds.includes(
                item.id,
              );

            const invalidQuantity =
              statistics.invalidQuantityItemIds.includes(
                item.id,
              );

            return (
              <motion.div
                key={item.id}
                role="listitem"
                layout={
                  enableAnimation
                }
                initial={false}
                animate={{
                  opacity: 1,
                }}
                exit={
                  enableAnimation
                    ? {
                        opacity: 0,
                        scale: 0.98,
                      }
                    : undefined
                }
                transition={{
                  duration:
                    enableAnimation
                      ? 0.2
                      : 0,
                }}
                className="min-w-0"
              >
                <CartItem
                  item={item}
                  variant={variant}
                  showWishlist={
                    showWishlist
                  }
                  showStock={
                    showStock
                  }
                  showDiscount={
                    showDiscount
                  }
                  confirmBeforeRemove={
                    confirmBeforeRemove
                  }
                  animated={animated}
                  disabled={
                    isDisabled
                  }
                  onRemove={
                    handleItemRemove
                  }
                  onQuantityChange={
                    handleQuantityChange
                  }
                  onMoveToWishlist={
                    handleMoveToWishlist
                  }
                  onNavigate={
                    onNavigate
                  }
                  className={
                    stockExceeded ||
                    invalidQuantity
                      ? "border-red-200"
                      : ""
                  }
                />

                {/* Combined stock warning */}

                {showStockWarning &&
                  stockExceeded && (
                    <div
                      className="
                        mt-2 flex
                        items-start gap-2
                        rounded-lg
                        border
                        border-amber-100
                        bg-amber-50
                        p-2.5
                        text-xs
                        text-amber-700
                      "
                    >
                      <AlertCircle
                        size={15}
                        aria-hidden="true"
                        className="shrink-0"
                      />

                      <span>
                        The combined
                        quantity of
                        this product
                        option exceeds
                        available
                        stock.
                      </span>
                    </div>
                  )}

                {/* Invalid quantity warning */}

                {showStockWarning &&
                  invalidQuantity && (
                    <div
                      className="
                        mt-2 flex
                        items-start gap-2
                        rounded-lg
                        border
                        border-red-100
                        bg-red-50
                        p-2.5
                        text-xs
                        text-red-700
                      "
                    >
                      <AlertCircle
                        size={15}
                        aria-hidden="true"
                        className="shrink-0"
                      />

                      <span>
                        Invalid
                        quantity.
                        Remove this
                        product and
                        add it again.
                      </span>
                    </div>
                  )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ==================================
          CONTINUE SHOPPING
      ================================== */}

      {showContinueShopping && (
        <div
          className={[
            "flex flex-wrap",
            "items-center",
            "justify-between gap-3",

            isCompact
              ? "pt-2"
              : "pt-1 sm:pt-3",
          ].join(" ")}
        >
          <Link
            href={shoppingHref}
            onClick={onNavigate}
            className="
              group inline-flex
              items-center gap-2
              rounded-md
              text-sm font-semibold
              text-[#800020]
              transition-colors
              hover:text-[#600018]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#D4A64E]
              focus-visible:ring-offset-2
            "
          >
            <ArrowLeft
              size={17}
              aria-hidden="true"
              className="
                transition-transform
                duration-200
                group-hover:-translate-x-1
                motion-reduce:transform-none
                motion-reduce:transition-none
              "
            />

            Continue Shopping
          </Link>

          {!isCompact && (
            <span
              className="
                hidden text-xs
                text-gray-500
                sm:block
              "
            >
              {totalQuantity.toLocaleString(
                "en-IN",
              )}{" "}

              {quantityLabel} in your bag
            </span>
          )}
        </div>
      )}
    </section>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CartList;