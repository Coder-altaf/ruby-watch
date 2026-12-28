import type { ProductFilters } from "./filter";

import type { BenefitIcon } from "@/components/home/WhyChooseUs";

// ==========================================
// HOME SECTION TYPE
// ==========================================

export type HomeSectionType =
  | "hero"
  | "trust-benefits"
  | "categories"
  | "collections"
  | "trending"
  | "new-arrivals"
  | "best-sellers"
  | "featured-products"
  | "brands"
  | "promotional-banners"
  | "flash-sale"
  | "reviews"
  | "newsletter"
  | "custom-products"
  | "custom-banner";

// ==========================================
// HOME SECTION LAYOUT
// ==========================================

export type HomeSectionLayout =
  | "slider"
  | "grid"
  | "carousel"
  | "split"
  | "full-width"
  | "tabs";

// ==========================================
// HOME SECTION THEME
// ==========================================

export type HomeSectionTheme =
  | "light"
  | "dark"
  | "ivory"
  | "ruby"
  | "custom";

// ==========================================
// HOME SECTION SETTINGS
// ==========================================

export interface HomeSectionSettings {
  limit?: number;

  // Responsive columns
  columns?: number;
  mobileColumns?: number;
  tabletColumns?: number;

  // Slider settings
  autoplay?: boolean;
  autoplayDelay?: number;

  // Navigation settings
  showArrows?: boolean;
  showDots?: boolean;
  showViewAll?: boolean;

  // Section heading settings
  showTitle?: boolean;
  showDescription?: boolean;

  // Product display settings
  showPrice?: boolean;
  showRating?: boolean;

  // Existing product display settings
  showProductPrice?: boolean;
  showProductRating?: boolean;

  // Product actions
  showAddToCart?: boolean;
  showWishlist?: boolean;

  // Category balancing
  balanceCategories?: boolean;

  // Layout settings
  fullWidth?: boolean;

  spacing?: "none" | "small" | "medium" | "large";
}

// ==========================================
// HOME SECTION INTERFACE
// ==========================================

export interface HomeSection {
  id: string;

  name: string;
  slug: string;

  type: HomeSectionType;
  layout: HomeSectionLayout;

  // Section content
  title?: string;
  subtitle?: string;
  description?: string;

  // Button settings
  buttonText?: string;
  buttonHref?: string;

  // Theme settings
  theme: HomeSectionTheme;

  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;

  // Section image
  image?: string;

  // Dynamic data relationships
  productIds?: string[];
  categoryIds?: string[];
  collectionIds?: string[];
  bannerIds?: string[];
  brandIds?: string[];

  // Product filters
  filters?: ProductFilters;

  // Section configuration
  settings: HomeSectionSettings;

  // Visibility and sorting
  isActive: boolean;
  sortOrder: number;

  // Scheduling
  startDate?: string;
  endDate?: string;

  // Timestamps
  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// TRUST BENEFIT INTERFACE
// ==========================================

export interface TrustBenefit {
  id: string;

  title: string;
  description: string;

  // Type-safe icon configuration
  icon: BenefitIcon;

  // Optional navigation
  href?: string;
  linkText?: string;

  // Visibility and sorting
  isActive: boolean;
  sortOrder: number;
}