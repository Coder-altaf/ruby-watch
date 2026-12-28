"use client";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, Diamond } from "lucide-react";

import { allProducts } from "@/data/products";

import ProductCard, {
  isProductCardAvailable,
  getProductCardDiscount,
} from "@/components/products/ProductCard";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export type HomeProductColumns = 2 | 3 | 4 | 5 | 6;

export type HomeProductBadge =
  | "featured"
  | "new"
  | "bestseller"
  | "trending"
  | "sale"
  | "none";

// ==========================================
// HOMEPAGE PRODUCT SETTINGS
// ==========================================

export interface HomeProductSettings {
  limit?: number;

  columns?: HomeProductColumns;
  tabletColumns?: 2 | 3 | 4;
  mobileColumns?: 1 | 2;

  showTitle?: boolean;
  showDescription?: boolean;
  showViewAll?: boolean;

  showPrice?: boolean;
  showRating?: boolean;
  showAddToCart?: boolean;
  showWishlist?: boolean;
  showBadge?: boolean;
  showBrand?: boolean;
  showStock?: boolean;

  balanceCategories?: boolean;

  spacing?: "small" | "medium" | "large";

  animated?: boolean;
}

// ==========================================
// PRODUCT SECTION PROPS
// ==========================================

export interface HomeProductSectionProps
  extends HomeProductSettings {
  products: Product[];

  title: string;
  subtitle?: string;
  description?: string;

  viewAllHref?: string;
  viewAllText?: string;

  badge?: HomeProductBadge;

  background?: "white" | "cream";

  productHref?: (product: Product) => string;

  className?: string;
}

// ==========================================
// FEATURED PRODUCTS PROPS
// ==========================================

export interface FeaturedProductsProps
  extends HomeProductSettings {
  products?: Product[];

  title?: string;
  subtitle?: string;
  description?: string;

  viewAllHref?: string;
  viewAllText?: string;

  productHref?: (product: Product) => string;

  className?: string;
}

// ==========================================
// PRODUCT CARD PROPS
// ==========================================

export interface HomeProductCardProps {
  product: Product;

  index?: number;

  badge?: HomeProductBadge;

  showPrice?: boolean;
  showRating?: boolean;
  showAddToCart?: boolean;
  showWishlist?: boolean;
  showBadge?: boolean;
  showBrand?: boolean;
  showStock?: boolean;

  animated?: boolean;

  productHref?: (product: Product) => string;
}

// ==========================================
// RESPONSIVE GRID CONFIGURATION
// ==========================================

const desktopGrid: Record<HomeProductColumns, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const tabletGrid: Record<2 | 3 | 4, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const mobileGrid: Record<1 | 2, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

// ==========================================
// COMPACT SECTION SPACING
// ==========================================

const spacingClasses = {
  small: "py-4 sm:py-5 lg:py-6",

  medium: "py-5 sm:py-6 lg:py-8",

  large: "py-6 sm:py-8 lg:py-10",
};

// ==========================================
// COMMON VIEW ALL BUTTON
// ==========================================

const viewAllButtonClasses = `
  group items-center justify-center
  gap-1.5 rounded-md
  border border-[#800020]
  min-h-9 px-3.5 py-1.5
  text-xs font-semibold
  text-[#800020]
  transition-colors duration-300
  hover:bg-[#800020]
  hover:text-white
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#D4A64E]
  focus-visible:ring-offset-2
`;

// ==========================================
// CURRENCY FORMATTER
// ==========================================

const currencyFormatter = new Intl.NumberFormat(
  "en-IN",
  {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  },
);

export function formatHomePrice(price: number): string {
  return currencyFormatter.format(
    Number.isFinite(price) ? price : 0,
  );
}

// ==========================================
// DEFAULT PRODUCT ROUTE
// ==========================================

function defaultProductHref(product: Product): string {
  return `/product/${encodeURIComponent(product.slug)}`;
}

// ==========================================
// PRODUCT DISCOUNT
// ==========================================

export function getHomeProductDiscount(
  product: Product,
): number {
  return getProductCardDiscount(product);
}

// ==========================================
// PRODUCT AVAILABILITY
// ==========================================

function isProductAvailable(product: Product): boolean {
  return isProductCardAvailable(product);
}

// ==========================================
// NORMALIZE PRODUCT LIMIT
// ==========================================

function normalizeProductLimit(limit: number): number {
  return Number.isFinite(limit)
    ? Math.max(0, Math.floor(limit))
    : 8;
}

// ==========================================
// UNIQUE ACTIVE PRODUCTS
// ==========================================

function getUniqueActiveProducts(
  products: Product[],
): Product[] {
  const productMap = new Map<string, Product>();

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    if (productMap.has(product.id)) {
      continue;
    }

    productMap.set(product.id, product);
  }

  return Array.from(productMap.values());
}

// ==========================================
// SORT HOMEPAGE PRODUCTS
// ==========================================

export function sortHomeProducts(
  products: Product[],
): Product[] {
  return [...products].sort((a, b) => {
    // Available products first

    const stockDifference =
      Number(isProductAvailable(b)) -
      Number(isProductAvailable(a));

    if (stockDifference !== 0) {
      return stockDifference;
    }

    // Highest rating first

    const ratingDifference =
      (b.rating || 0) - (a.rating || 0);

    if (ratingDifference !== 0) {
      return ratingDifference;
    }

    // Highest review count first

    return (
      (b.reviewCount || 0) -
      (a.reviewCount || 0)
    );
  });
}

// ==========================================
// BALANCE PRODUCTS ACROSS CATEGORIES
// ==========================================

export function balanceHomeProducts(
  products: Product[],

  limit = 8,
): Product[] {
  const safeLimit = normalizeProductLimit(limit);

  if (safeLimit === 0) {
    return [];
  }

  const uniqueProducts =
    getUniqueActiveProducts(products);

  const categoryMap = new Map<string, Product[]>();

  // Group products by category

  for (const product of uniqueProducts) {
    const categoryKey =
      product.categoryId ||
      product.category ||
      "uncategorized";

    const categoryProducts =
      categoryMap.get(categoryKey) ?? [];

    categoryProducts.push(product);

    categoryMap.set(
      categoryKey,
      categoryProducts,
    );
  }

  const groups = Array.from(categoryMap.values());

  const selected: Product[] = [];

  let index = 0;

  // Round-robin category selection

  while (selected.length < safeLimit) {
    let added = false;

    for (const group of groups) {
      const product = group[index];

      if (!product) {
        continue;
      }

      selected.push(product);

      added = true;

      if (selected.length >= safeLimit) {
        break;
      }
    }

    if (!added) {
      break;
    }

    index++;
  }

  return selected;
}

// ==========================================
// PREPARE HOMEPAGE PRODUCTS
// ==========================================

export function prepareHomeProducts(
  products: Product[],

  limit = 8,

  balanceCategories = true,
): Product[] {
  const safeLimit = normalizeProductLimit(limit);

  const uniqueProducts =
    getUniqueActiveProducts(products);

  const sortedProducts =
    sortHomeProducts(uniqueProducts);

  if (balanceCategories) {
    return balanceHomeProducts(
      sortedProducts,
      safeLimit,
    );
  }

  return sortedProducts.slice(0, safeLimit);
}

// ==========================================
// HOMEPAGE PRODUCT CARD
// ==========================================

export function HomeProductCard({
  product,

  index = 0,

  badge = "featured",

  showPrice = true,

  showRating = true,

  showAddToCart = true,

  showWishlist = true,

  showBadge = true,

  showBrand = true,

  showStock = true,

  animated = true,

  productHref = defaultProductHref,
}: HomeProductCardProps) {
  const href = productHref(product);

  const available = isProductAvailable(product);

  const resolvedBadge = !showBadge
    ? "none"
    : !available
      ? "auto"
      : badge;

  return (
    <div className="h-full w-full min-w-0">
      <ProductCard
        product={product}
        index={index}
        variant="default"
        badge={resolvedBadge}
        showBadge={showBadge}
        showBrand={showBrand}
        showPrice={showPrice}
        showRating={showRating}
        showStock={showStock}
        showWishlist={showWishlist}
        showAddToCart={showAddToCart}
        showQuickView={true}
        showDescription={false}
        enableImageHover={true}
        animated={animated}
        priority={false}
        productHref={href}
        className="h-full w-full min-w-0"
      />
    </div>
  );
}

// ==========================================
// REUSABLE HOMEPAGE PRODUCT SECTION
// ==========================================

export function HomeProductSection({
  products,

  title,

  subtitle,

  description,

  viewAllHref = "/categories",

  viewAllText = "View All Products",

  badge = "featured",

  background = "white",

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

  spacing = "small",

  animated = true,

  productHref = defaultProductHref,

  className = "",
}: HomeProductSectionProps) {
  // ========================================
  // ANIMATION SETTINGS
  // ========================================

  const reducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !reducedMotion;

  // ========================================
  // PREPARE PRODUCTS
  // ========================================

  const visibleProducts = prepareHomeProducts(
    products,
    limit,
    balanceCategories,
  );

  // ========================================
  // EMPTY SECTION
  // ========================================

  if (visibleProducts.length === 0) {
    return null;
  }

  // ========================================
  // RESPONSIVE GRID SETTINGS
  // ========================================

  const mobileGridClass =
    mobileGrid[mobileColumns] ?? mobileGrid[2];

  const tabletGridClass =
    tabletGrid[tabletColumns] ?? tabletGrid[3];

  const desktopGridClass =
    desktopGrid[columns] ?? desktopGrid[4];

  const sectionSpacing =
    spacingClasses[spacing] ?? spacingClasses.small;

  const hasHeading =
    showTitle ||
    Boolean(showDescription && description);

  // ========================================
  // SECTION RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`
        relative w-full min-w-0

        ${
          background === "cream"
            ? "bg-[#F5F1EC]"
            : "bg-white"
        }

        ${sectionSpacing}

        ${className}
      `}
    >
      {/* ==================================
          MAIN CONTAINER
      ================================== */}

      <div
        className="
          mx-auto w-full min-w-0
          max-w-[1440px]
          px-3 sm:px-5 lg:px-8
        "
      >
        {/* =================================
            COMPACT SECTION HEADING
        ================================= */}

        {(hasHeading || showViewAll) && (
          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 8,
                  }
                : false
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: enableAnimation ? 0.3 : 0,
            }}
            className={`
              flex min-w-0 flex-col
              gap-2.5
              md:flex-row
              md:items-end
              md:justify-between

              ${
                hasHeading
                  ? "mb-3 sm:mb-4"
                  : "hidden md:mb-4 md:flex"
              }
            `}
          >
            {/* =============================
                TITLE CONTENT
            ============================= */}

            {hasHeading && (
              <div className="min-w-0 max-w-2xl">
                {showTitle && (
                  <>
                    {/* SUBTITLE */}

                    {subtitle && (
                      <p
                        className="
                          mb-1 flex
                          items-center gap-1.5
                          text-[9px]
                          font-semibold uppercase
                          tracking-[0.16em]
                          text-[#800020]
                          sm:text-[10px]
                        "
                      >
                        <Diamond
                          size={8}
                          aria-hidden="true"
                          className="
                            shrink-0
                            fill-[#D4A64E]
                            text-[#D4A64E]
                          "
                        />

                        {subtitle}
                      </p>
                    )}

                    {/* MAIN TITLE */}

                    <h2
                      className="
                        font-serif
                        text-xl font-semibold
                        leading-tight
                        text-[#0D0D0D]
                        sm:text-2xl
                        lg:text-[28px]
                      "
                    >
                      {title}
                    </h2>

                    {/* GOLD DIVIDER */}

                    <div
                      aria-hidden="true"
                      className="
                        mt-1.5 h-0.5
                        w-9 bg-[#D4A64E]
                      "
                    />
                  </>
                )}

                {/* DESCRIPTION */}

                {showDescription && description && (
                  <p
                    className="
                      mt-1.5
                      text-xs leading-relaxed
                      text-gray-600
                      sm:text-[13px]
                    "
                  >
                    {description}
                  </p>
                )}
              </div>
            )}

            {/* =============================
                DESKTOP VIEW ALL BUTTON
            ============================= */}

            {showViewAll && (
              <Link
                href={viewAllHref}
                className={`
                  ${viewAllButtonClasses}

                  ml-auto hidden shrink-0
                  md:inline-flex
                `}
              >
                {viewAllText}

                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="
                    transition-transform
                    group-hover:translate-x-0.5
                    motion-reduce:transform-none
                  "
                />
              </Link>
            )}
          </motion.div>
        )}

        {/* =================================
            RESPONSIVE PRODUCT GRID
        ================================= */}

        <div
          className={`
            grid w-full min-w-0
            items-stretch

            gap-2.5
            sm:gap-3
            lg:gap-4

            ${mobileGridClass}
            ${tabletGridClass}
            ${desktopGridClass}
          `}
        >
          {visibleProducts.map((product, index) => (
            <HomeProductCard
              key={product.id}
              product={product}
              index={index}
              badge={badge}
              showPrice={showPrice}
              showRating={showRating}
              showAddToCart={showAddToCart}
              showWishlist={showWishlist}
              showBadge={showBadge}
              showBrand={showBrand}
              showStock={showStock}
              animated={animated}
              productHref={productHref}
            />
          ))}
        </div>

        {/* =================================
            MOBILE VIEW ALL BUTTON
        ================================= */}

        {showViewAll && (
          <div
            className="
              mt-3 flex justify-center
              sm:mt-4 md:hidden
            "
          >
            <Link
              href={viewAllHref}
              className={`
                ${viewAllButtonClasses}

                inline-flex
              `}
            >
              {viewAllText}

              <ArrowRight
                size={14}
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

// ==========================================
// MAIN FEATURED PRODUCTS COMPONENT
// ==========================================

export function FeaturedProducts({
  products = allProducts,

  title = "Featured Products",

  subtitle = "Handpicked for You",

  description =
    "Discover our carefully selected watches and lifestyle essentials, curated to complement your unique style.",

  viewAllHref = "/featured",

  viewAllText = "View All Products",

  productHref = defaultProductHref,

  className = "",

  ...settings
}: FeaturedProductsProps) {
  // ========================================
  // FILTER FEATURED PRODUCTS
  // ========================================

  const featuredProducts = products.filter(
    (product) =>
      product.isActive && product.isFeatured,
  );

  // ========================================
  // RENDER FEATURED PRODUCTS
  // ========================================

  return (
    <HomeProductSection
      {...settings}
      products={featuredProducts}
      title={title}
      subtitle={subtitle}
      description={description}
      viewAllHref={viewAllHref}
      viewAllText={viewAllText}
      badge="featured"
      background="white"
      productHref={productHref}
      className={className}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default FeaturedProducts;