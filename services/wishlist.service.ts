import type { Product } from "@/types/product";

import type {
  CreateNotificationPayload,
} from "@/types/notification";

// ==========================================
// FORMAT PRICE
// ==========================================

export function formatWishlistPrice(
  price: number,
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

// ==========================================
// PRODUCT AVAILABILITY
// ==========================================

export function isWishlistProductAvailable(
  product: Product,
): boolean {
  return (
    product.isActive &&
    product.inStock &&
    product.stock > 0
  );
}

// ==========================================
// PRODUCT LINK
// ==========================================

function getProductHref(
  product: Product,
): string {
  return `/product/${encodeURIComponent(product.slug)}`;
}

// ==========================================
// DETECT PRODUCT CHANGES
// ==========================================

export function getWishlistProductNotifications(
  previous: Product,
  current: Product,
  userId: string,
): CreateNotificationPayload[] {
  if (
    !userId.trim() ||
    previous.id !== current.id
  ) {
    return [];
  }

  const notifications: CreateNotificationPayload[] =
    [];

  const href = getProductHref(current);

  const version =
    current.updatedAt ??
    current.createdAt ??
    "local";

  // ========================================
  // PRODUCT UNAVAILABLE
  // ========================================

  if (
    previous.isActive &&
    !current.isActive
  ) {
    notifications.push({
      userId,

      type: "wishlist",

      title: "Product Currently Unavailable",

      message:
        `${current.name} from your wishlist is currently unavailable.`,

      href: "/wishlist",

      priority: "normal",

      metadata: {
        productId: current.id,

        eventKey:
          `wishlist-unavailable:${current.id}:${version}`,
      },
    });
  }

  if (!current.isActive) {
    return notifications;
  }

  // ========================================
  // PRICE DROP
  // ========================================

  const priceDropped =
    Number.isFinite(previous.price) &&
    Number.isFinite(current.price) &&
    current.price >= 0 &&
    current.price < previous.price;

  if (priceDropped) {
    const savings =
      previous.price - current.price;

    notifications.push({
      userId,

      type: "wishlist",

      title: "Price Drop Alert!",

      message:
        `${current.name} is now available for ${formatWishlistPrice(current.price)} instead of ${formatWishlistPrice(previous.price)}. Save ${formatWishlistPrice(savings)}!`,

      href,

      priority: "high",

      metadata: {
        productId: current.id,

        previousPrice: previous.price,

        currentPrice: current.price,

        savings,

        eventKey:
          `wishlist-price:${current.id}:${previous.price}:${current.price}:${version}`,
      },
    });
  }

  // ========================================
  // BACK IN STOCK
  // ========================================

  const previouslyAvailable =
    isWishlistProductAvailable(previous);

  const currentlyAvailable =
    isWishlistProductAvailable(current);

  if (
    !previouslyAvailable &&
    currentlyAvailable
  ) {
    notifications.push({
      userId,

      type: "stock",

      title: "Back in Stock!",

      message:
        `${current.name} from your wishlist is available again. Shop now before it sells out.`,

      href,

      priority: "high",

      metadata: {
        productId: current.id,

        stock: current.stock,

        eventKey:
          `wishlist-stock:${current.id}:${version}`,
      },
    });
  }

  // ========================================
  // PRODUCT OUT OF STOCK
  // ========================================

  if (
    previouslyAvailable &&
    !currentlyAvailable
  ) {
    notifications.push({
      userId,

      type: "stock",

      title: "Wishlist Stock Update",

      message:
        `${current.name} from your wishlist is currently out of stock.`,

      href,

      priority: "normal",

      metadata: {
        productId: current.id,

        eventKey:
          `wishlist-out-of-stock:${current.id}:${version}`,
      },
    });
  }

  // ========================================
  // NEW OR INCREASED DISCOUNT
  // ========================================

  const discountIncreased =
    Number.isFinite(previous.discount) &&
    Number.isFinite(current.discount) &&
    current.discount > previous.discount &&
    current.discount > 0;

  // Avoid two notifications for the same price drop.

  if (
    discountIncreased &&
    !priceDropped
  ) {
    notifications.push({
      userId,

      type: "offer",

      title: "Special Wishlist Offer",

      message:
        `Your favourite product ${current.name} now has a ${current.discount}% discount.`,

      href,

      priority: "normal",

      metadata: {
        productId: current.id,

        discount: current.discount,

        eventKey:
          `wishlist-offer:${current.id}:${current.discount}:${version}`,
      },
    });
  }

  return notifications;
}

// ==========================================
// CHECK PRODUCT SNAPSHOT
// ==========================================

export function hasWishlistProductChanged(
  previous: Product,
  current: Product,
): boolean {
  return (
    JSON.stringify(previous) !==
    JSON.stringify(current)
  );
}

// ==========================================
// SERVICE EXPORT
// ==========================================

export const wishlistService = {
  formatWishlistPrice,

  isWishlistProductAvailable,

  getWishlistProductNotifications,

  hasWishlistProductChanged,
};

export default wishlistService;