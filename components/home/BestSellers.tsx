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

export interface BestSellersProps extends HomeProductSettings {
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
// GET BEST SELLER PRODUCTS
// ==========================================

export function getBestSellerProducts(
  products: Product[] = allProducts,
): Product[] {
  return products.filter((product) => product.isActive && product.isBestSeller);
}

// ==========================================
// MAIN BEST SELLERS COMPONENT
// ==========================================

export function BestSellers({
  products = allProducts,

  title = "Best Sellers",

  subtitle = "Customer Favourites",

  description = "Discover our most popular watches and lifestyle accessories, carefully selected from our best-selling collections.",

  viewAllHref = "/best-sellers",

  viewAllText = "View All Best Sellers",

  background = "white",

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
}: BestSellersProps) {
  // ========================================
  // FILTER BEST SELLER PRODUCTS
  // ========================================

  const bestSellerProducts = getBestSellerProducts(products);

  // ========================================
  // EMPTY SECTION HANDLING
  // ========================================

  if (bestSellerProducts.length === 0) {
    return null;
  }

  // ========================================
  // REUSABLE PRODUCT SECTION
  // ========================================

  return (
    <HomeProductSection
      products={bestSellerProducts}
      title={title}
      subtitle={subtitle}
      description={description}
      viewAllHref={viewAllHref}
      viewAllText={viewAllText}
      badge="bestseller"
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

export default BestSellers;
