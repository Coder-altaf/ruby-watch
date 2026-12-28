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

export interface TrendingProductsProps extends HomeProductSettings {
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
// GET TRENDING PRODUCTS
// ==========================================

export function getTrendingProducts(
  products: Product[] = allProducts,
): Product[] {
  return products.filter((product) => product.isActive && product.isTrending);
}

// ==========================================
// MAIN TRENDING PRODUCTS COMPONENT
// ==========================================

export function TrendingProducts({
  products = allProducts,

  title = "Trending Products",

  subtitle = "What's Trending Now",

  description = "Explore trending watches and lifestyle accessories that bring together contemporary style and everyday elegance.",

  viewAllHref = "/trending-products",

  viewAllText = "View All Trending Products",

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
}: TrendingProductsProps) {
  // ========================================
  // FILTER ACTIVE TRENDING PRODUCTS
  // ========================================

  const trendingProducts = getTrendingProducts(products);

  // ========================================
  // EMPTY SECTION HANDLING
  // ========================================

  if (trendingProducts.length === 0) {
    return null;
  }

  // ========================================
  // REUSABLE PRODUCT SECTION
  // ========================================

  return (
    <HomeProductSection
      products={trendingProducts}
      title={title}
      subtitle={subtitle}
      description={description}
      viewAllHref={viewAllHref}
      viewAllText={viewAllText}
      badge="trending"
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

export default TrendingProducts;
