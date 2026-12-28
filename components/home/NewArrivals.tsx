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

export interface NewArrivalsProps extends HomeProductSettings {
  products?: Product[];

  title?: string;

  subtitle?: string;

  description?: string;

  viewAllHref?: string;

  viewAllText?: string;

  background?: "white" | "cream";

  productHref?: (product: Product) => string;

  className?: string;
}

// ==========================================
// GET NEW ARRIVAL PRODUCTS
// ==========================================

export function getNewArrivalProducts(
  products: Product[] = allProducts,
): Product[] {
  return products.filter((product) => product.isActive && product.isNewArrival);
}

// ==========================================
// MAIN NEW ARRIVALS COMPONENT
// ==========================================

export function NewArrivals({
  products = allProducts,

  title = "New Arrivals",

  subtitle = "Fresh Styles, Timeless Elegance",

  description = "Explore the latest additions to our collection, featuring premium watches and lifestyle accessories for every occasion.",

  viewAllHref = "/new-arrivals",

  viewAllText = "View All New Arrivals",

  background = "cream",

  productHref,

  limit = 8,

  columns = 4,

  tabletColumns = 3,

  mobileColumns = 2,

  showTitle = true,

  showDescription = true,

  showViewAll = true,

  showPrice = true,

  showRating = true,

  showAddToCart = true,

  showWishlist = true,

  showBadge = true,

  showBrand = true,

  showStock = true,

  balanceCategories = true,

  spacing = "large",

  animated = true,

  className = "",
}: NewArrivalsProps) {
  // ========================================
  // FILTER ACTIVE NEW ARRIVAL PRODUCTS
  // ========================================

  const newArrivalProducts = getNewArrivalProducts(products);

  // ========================================
  // EMPTY SECTION HANDLING
  // ========================================

  if (newArrivalProducts.length === 0) {
    return null;
  }

  // ========================================
  // REUSABLE PRODUCT SECTION
  // ========================================

  return (
    <HomeProductSection
      products={newArrivalProducts}
      title={title}
      subtitle={subtitle}
      description={description}
      viewAllHref={viewAllHref}
      viewAllText={viewAllText}
      badge="new"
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

export default NewArrivals;
