"use client";

import { allProducts } from "@/data/products";

import {
  HomeProductSection,
  type HomeProductSettings,
} from "@/components/home/FeaturedProducts";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface MenCollectionProps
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
// NORMALIZE GENDER
// ==========================================

export function normalizeGender(
  value: unknown,
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[\s_-]+/g, "");
}

// ==========================================
// GENDER CONFIGURATION
// ==========================================

const menGenderValues = new Set([
  "men",
  "man",
  "male",
  "mens",
  "formen",
  "gents",
  "gentlemen",
]);

const unisexGenderValues = new Set([
  "unisex",
  "all",
  "allgenders",
  "menandwomen",
  "womenandmen",
  "both",
]);

// ==========================================
// GET PRODUCT GENDERS
// ==========================================

export function getProductGenders(
  product: Product,
): string[] {
  const attributeGender =
    product.attributes?.gender ??
    product.attributes?.Gender;

  const genderValues = [
    product.gender,

    ...(Array.isArray(attributeGender)
      ? attributeGender
      : [attributeGender]),
  ];

  return Array.from(
    new Set(
      genderValues
        .map(normalizeGender)
        .filter(Boolean),
    ),
  );
}

// ==========================================
// CHECK MEN'S PRODUCT
// ==========================================

export function isMenCollectionProduct(
  product: Product,
  includeUnisex = true,
): boolean {
  if (!product.isActive) {
    return false;
  }

  const genders = getProductGenders(product);

  const isMenProduct = genders.some(
    (gender) => menGenderValues.has(gender),
  );

  const isUnisexProduct = genders.some(
    (gender) => unisexGenderValues.has(gender),
  );

  return (
    isMenProduct ||
    (includeUnisex && isUnisexProduct)
  );
}

// ==========================================
// GET MEN'S COLLECTION PRODUCTS
// ==========================================

export function getMenCollectionProducts(
  products: Product[] = allProducts,
  includeUnisex = true,
): Product[] {
  return products.filter((product) =>
    isMenCollectionProduct(
      product,
      includeUnisex,
    ),
  );
}

// ==========================================
// MAIN MEN COLLECTION COMPONENT
// ==========================================

export function MenCollection({
  products = allProducts,

  title = "Men's Collection",

  subtitle = "Style for the Modern Gentleman",

  description =
    "Explore premium watches and lifestyle accessories for men.",

  viewAllHref = "/collections/men",

  viewAllText = "Explore Men's Collection",

  includeUnisex = true,

  background = "white",

  productHref,

  // ========================================
  // RESPONSIVE PRODUCT SETTINGS
  // ========================================

  limit = 4,

  columns = 4,

  tabletColumns = 3,

  mobileColumns = 2,

  // ========================================
  // VISIBILITY SETTINGS
  // ========================================

  showTitle = true,

  showDescription = true,

  showViewAll = true,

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
}: MenCollectionProps) {
  // ========================================
  // FILTER MEN'S COLLECTION
  // ========================================

  const menProducts = getMenCollectionProducts(
    products,
    includeUnisex,
  );

  // ========================================
  // EMPTY SECTION HANDLING
  // ========================================

  if (menProducts.length === 0) {
    return null;
  }

  // ========================================
  // REUSABLE PRODUCT SECTION
  // ========================================

  return (
    <HomeProductSection
      products={menProducts}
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

export default MenCollection;