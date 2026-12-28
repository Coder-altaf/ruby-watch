import { isLocalMode } from "@/config/dataSource";

import {
  STORAGE_KEYS,
  DATABASE_VERSION,
} from "@/config/storageKeys";

import { localDatabase } from "@/lib/localDatabase";

import {
  initializeCategories,
} from "@/services/category.service";

import {
  initializeSubcategories,
} from "@/services/subcategory.service";

import {
  initializeBanners,
} from "@/services/banner.service";

import {
  initializeBrands,
} from "@/services/brand.service";

import {
  initializeAttributes,
} from "@/services/filter.service";

import {
  initializeProducts,
} from "@/services/product.service";

import {
  initializeCollections,
} from "@/services/collection.service";

import {
  initializeHomepage,
} from "@/services/homepage.service";

import {
  initializeNavigation,
} from "@/services/navigation.service";

import {
  initializeSettings,
} from "@/services/settings.service";

// ==========================================
// DATABASE INITIALIZATION
// ==========================================

export function initializeDatabase(): void {
  if (typeof window === "undefined") {
    return;
  }

  // ========================================
  // SHOPPING STORAGE
  // ========================================

  localDatabase.seed(
    STORAGE_KEYS.CART,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.WISHLIST,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.RECENT_SEARCHES,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.RECENTLY_VIEWED,
    []
  );

  // API mode does not seed local catalog data.

  if (!isLocalMode) {
    return;
  }

  // ========================================
  // CATALOG DATABASE
  // ========================================

  // 01. Categories
  initializeCategories();

  // 02. Subcategories
  initializeSubcategories();

  // 03. Banners
  initializeBanners();

  // 04. Brands
  initializeBrands();

  // 05. Product Attributes
  initializeAttributes();

  // 06. Products
  initializeProducts();

  // 07. Collections
  initializeCollections();

  // 08. Homepage Sections
  initializeHomepage();

  // 09. Navigation & Announcements
  initializeNavigation();

  // 10. Website Settings
  initializeSettings();

  // ========================================
  // CUSTOMER DATABASE
  // ========================================

  localDatabase.seed(
    STORAGE_KEYS.ADDRESSES,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.ORDERS,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.NOTIFICATIONS,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.NOTIFY_REQUESTS,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.CONTACT_REQUESTS,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.NEWSLETTER,
    []
  );

  localDatabase.seed(
    STORAGE_KEYS.CHECKOUT,
    null
  );

  // ========================================
  // DATABASE VERSION
  // ========================================

  localDatabase.seed(
    STORAGE_KEYS.VERSION,
    DATABASE_VERSION
  );
}

export default initializeDatabase;