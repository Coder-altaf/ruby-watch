// ==========================================
// RUBY WATCH — DATABASE CONFIGURATION
// ==========================================

export const STORAGE_PREFIX = "ruby_";

export const DATABASE_VERSION = "1.0.0";

export const DATABASE_EVENT =
  "ruby:database-change";

// ==========================================
// STORAGE KEYS
// ==========================================

export const STORAGE_KEYS = {
  // ========================================
  // DATABASE
  // ========================================

  VERSION: "ruby_version",

  // ========================================
  // CATALOG
  // ========================================

  CATEGORIES: "ruby_categories",

  SUBCATEGORIES: "ruby_subcategories",

  PRODUCTS: "ruby_products",

  BRANDS: "ruby_brands",

  ATTRIBUTES: "ruby_attributes",

  FILTERS: "ruby_filters",

  COLLECTIONS: "ruby_collections",

  // ========================================
  // WEBSITE CONTENT
  // ========================================

  BANNERS: "ruby_banners",

  HOMEPAGE: "ruby_homepage",

  NAVIGATION: "ruby_navigation",

  SETTINGS: "ruby_settings",

  ANNOUNCEMENTS: "ruby_announcements",

  FAQ: "ruby_faq",

  POLICIES: "ruby_policies",

  // ========================================
  // MARKETING
  // ========================================

  OFFERS: "ruby_offers",

  COUPONS: "ruby_coupons",

  COUPON_USAGE: "ruby_coupon_usage",

  REVIEWS: "ruby_reviews",

  NEWSLETTER: "ruby_newsletter",

  // ========================================
  // CUSTOMER
  // ========================================

  USER: "ruby_user",

  USERS: "ruby_users",

  ADDRESSES: "ruby_addresses",

  NOTIFICATIONS: "ruby_notifications",

  // ========================================
  // ORDER MANAGEMENT
  // ========================================

  ORDERS: "ruby_orders",

  ORDER_REQUESTS: "ruby_order_requests",

  ORDER_OPERATIONS: "ruby_order_operations",

  // ========================================
  // PAYMENT MANAGEMENT
  // ========================================

  PAYMENTS: "ruby_payments",

  TRANSACTIONS: "ruby_transactions",

  // ========================================
  // DELIVERY MANAGEMENT
  // ========================================

  PINCODES: "ruby_pincodes",

  DELIVERY: "ruby_delivery",

  // ========================================
  // INVENTORY MANAGEMENT
  // ========================================

  INVENTORY_HISTORY: "ruby_inventory_history",

  // ========================================
  // SHOPPING
  // ========================================

  CART: "ruby_cart",

  WISHLIST: "ruby_wishlist",

  CHECKOUT: "ruby_checkout",

  // ========================================
  // OTHER
  // ========================================

  RECENT_SEARCHES: "ruby_recent_searches",

  RECENTLY_VIEWED: "ruby_recently_viewed",

  NOTIFY_REQUESTS: "ruby_notify_requests",

  CONTACT_REQUESTS: "ruby_contact_requests",
} as const;

// ==========================================
// STORAGE KEY TYPES
// ==========================================

export type StorageKeyName =
  keyof typeof STORAGE_KEYS;

export type StorageKey =
  (typeof STORAGE_KEYS)[StorageKeyName];

// ==========================================
// ALL REGISTERED STORAGE KEYS
// ==========================================

export const ALL_STORAGE_KEYS:
  readonly StorageKey[] =
    Object.values(STORAGE_KEYS);

// ==========================================
// GET STORAGE KEY
// ==========================================

export function getStorageKey(
  name: StorageKeyName,
): StorageKey {
  return STORAGE_KEYS[name];
}

// ==========================================
// CHECK VALID STORAGE KEY
// ==========================================

export function isStorageKey(
  value: string,
): value is StorageKey {
  return ALL_STORAGE_KEYS.some(
    (key) => key === value,
  );
}

// ==========================================
// CHECK RUBY WATCH STORAGE KEY
// ==========================================

export function isRubyWatchStorageKey(
  value: string,
): boolean {
  return value.startsWith(
    STORAGE_PREFIX,
  );
}

// ==========================================
// CREATE CUSTOM STORAGE KEY
// ==========================================

export function createStorageKey(
  name: string,
): string {
  const normalizedName = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^[_-]+|[_-]+$/g, "");

  if (!normalizedName) {
    throw new Error(
      "Storage key name is required.",
    );
  }

  return `${STORAGE_PREFIX}${normalizedName}`;
}

// ==========================================
// USER-SPECIFIC STORAGE KEY
// ==========================================

export function getUserStorageKey(
  key: StorageKey,

  userId?: string | null,
): string {
  const scope =
    userId?.trim()
      ? `user_${encodeURIComponent(userId.trim())}`
      : "guest";

  return `${key}_${scope}`;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default STORAGE_KEYS;