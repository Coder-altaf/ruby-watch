"use client";

import { allProducts } from "@/data/products";

import {
  HomeProductSection,
  type HomeProductSettings,
} from "@/components/home/FeaturedProducts";

import {
  getProductGenders,
} from "@/components/home/MenCollection";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface WomenCollectionProps
  extends HomeProductSettings {
  products?: Product[];

  title?: string;
  subtitle?: string;
  description?: string;

  viewAllHref?: string;
  viewAllText?: string;

  includeUnisex?: boolean;

  background?: "white" | "cream";

  productHref?: (product: Product) => string;

  className?: string;
}

// ==========================================
// WOMEN GENDER CONFIGURATION
// ==========================================

const womenGenderValues = new Set([
  "women",
  "woman",
  "female",
  "womens",
  "forwomen",
  "lady",
  "ladies",
]);

// ==========================================
// UNISEX GENDER CONFIGURATION
// ==========================================

const unisexGenderValues = new Set([
  "unisex",
  "all",
  "allgenders",
  "menandwomen",
  "womenandmen",
  "both",
]);

// ==========================================
// CHECK WOMEN'S PRODUCT
// ==========================================

export function isWomenCollectionProduct(
  product: Product,
  includeUnisex = true,
): boolean {
  if (!product.isActive) {
    return false;
  }

  const genders = getProductGenders(product);

  const isWomenProduct = genders.some(
    (gender) => womenGenderValues.has(gender),
  );

  const isUnisexProduct = genders.some(
    (gender) => unisexGenderValues.has(gender),
  );

  return (
    isWomenProduct ||
    (includeUnisex && isUnisexProduct)
  );
}

// ==========================================
// GET WOMEN'S COLLECTION PRODUCTS
// ==========================================

export function getWomenCollectionProducts(
  products: Product[] = allProducts,
  includeUnisex = true,
): Product[] {
  return products.filter((product) =>
    isWomenCollectionProduct(
      product,
      includeUnisex,
    ),
  );
}

// ==========================================
// MAIN WOMEN COLLECTION COMPONENT
// ==========================================

export function WomenCollection({
  products = allProducts,

  title = "Women's Collection",

  subtitle = "Elegance in Every Detail",

  description =
    "Discover elegant watches and lifestyle accessories for women.",

  viewAllHref = "/collections/women",

  viewAllText = "Explore Women's Collection",

  includeUnisex = true,

  background = "cream",

  productHref,

  // ========================================
  // RESPONSIVE PRODUCT SETTINGS
  // ========================================

  limit = 4,

  columns = 4,

  tabletColumns = 3,

  mobileColumns = 2,

  // ========================================
  // SECTION VISIBILITY SETTINGS
  // ========================================

  showTitle = true,

  showDescription = true,

  showViewAll = true,

  // ========================================
  // PRODUCT VISIBILITY SETTINGS
  // ========================================

  showPrice = true,

  showRating = true,

  showAddToCart = true,

  showWishlist = true,

  showBadge = false,

  showBrand = true,

  showStock = true,

  // ========================================
  // DESIGN SETTINGS
  // ========================================

  balanceCategories = true,

  spacing = "small",

  animated = true,

  className = "",
}: WomenCollectionProps) {
  // ========================================
  // FILTER WOMEN'S COLLECTION
  // ========================================

  const womenProducts =
    getWomenCollectionProducts(
      products,
      includeUnisex,
    );

  // ========================================
  // EMPTY SECTION HANDLING
  // ========================================

  if (womenProducts.length === 0) {
    return null;
  }

  // ========================================
  // REUSABLE HOMEPAGE PRODUCT SECTION
  // ========================================

  return (
    <HomeProductSection
      products={womenProducts}
      title={title}
      subtitle={subtitle}
      description={description}
      viewAllHref={viewAllHref}
      viewAllText={viewAllText}
      badge="none"
      background={background}
      productHref={productHref}
      limit={limit}
      columns={columns}
      tabletColumns={tabletColumns}
      mobileColumns={mobileColumns}
      showTitle={showTitle}
      showDescription={showDescription}
      showViewAll={showViewAll}
      showPrice={showPrice}
      showRating={showRating}
      showAddToCart={showAddToCart}
      showWishlist={showWishlist}
      showBadge={showBadge}
      showBrand={showBrand}
      showStock={showStock}
      balanceCategories={balanceCategories}
      spacing={spacing}
      animated={animated}
      className={className}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default WomenCollection;