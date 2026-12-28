"use client";

import Link from "next/link";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowRight,
  ArrowUpRight,
  Diamond,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

import { allProducts } from "@/data/products";

import {
  categories as defaultCategories,
} from "@/data/categories";

import { isLocalMode } from "@/config/dataSource";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface HomeCategory {
  id: string;
  name: string;
  slug: string;

  image?: string;
  description?: string;
  href?: string;

  productCount?: number;

  isActive?: boolean;
  sortOrder?: number;
  showOnHomepage?: boolean;
}

export interface ShopByCategoryProps {
  categories?: HomeCategory[];

  products?: Product[];

  title?: string;
  subtitle?: string;
  description?: string;

  limit?: number;

  columns?: 2 | 3 | 4 | 6 | 8;

  showTitle?: boolean;
  showDescription?: boolean;
  showProductCount?: boolean;
  showViewAll?: boolean;
  showCategoryDescription?: boolean;

  animated?: boolean;

  viewAllHref?: string;

  categoryHref?: (slug: string) => string;

  className?: string;
}

// ==========================================
// CATEGORY CONFIGURATION
// ==========================================

const categoryOrder = [
  "watches",
  "clocks",
  "goggles",
  "caps",
  "belts",
  "wallets",
  "bags",
  "lights",
];

const categoryDescriptions: Record<string, string> = {
  watches: "Timeless elegance",

  clocks: "Every moment matters",

  goggles: "See the world in style",

  caps: "Complete your everyday look",

  belts: "Refined everyday essentials",

  wallets: "Carry your style",

  bags: "Designed for every journey",

  lights: "Illuminate your lifestyle",
};

const categoryBackgrounds: Record<string, string> = {
  watches: "#F1E8DF",

  clocks: "#E9E8E2",

  goggles: "#E8E9EC",

  caps: "#F0E5E5",

  belts: "#EDE3D7",

  wallets: "#E7DDD5",

  bags: "#E7EBE4",

  lights: "#F4EBD5",
};

// ==========================================
// RESPONSIVE GRID
// ==========================================

const gridColumns = {
  2: "grid-cols-2",

  3: "grid-cols-2 md:grid-cols-3",

  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",

  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",

  8: "grid-cols-2 sm:grid-cols-4 xl:grid-cols-8",
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function createSlug(
  value: string
): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatCategoryName(
  value: string
): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase()
    );
}

function defaultCategoryHref(
  slug: string
): string {
  return `/${encodeURIComponent(slug)}`;
}

function getCategoryOrder(
  slug: string
): number {
  const index =
    categoryOrder.indexOf(slug);

  return index === -1
    ? 999
    : index;
}

// ==========================================
// RESOLVE DEFAULT CATEGORY IMAGE
// ==========================================

function getDefaultCategoryImage(
  slug: string
): string | undefined {
  if (!isLocalMode) {
    return undefined;
  }

  return defaultCategories.find(
    (category) =>
      category.slug === slug
  )?.image;
}

// ==========================================
// PRODUCT PRIORITY
// ==========================================

function getProductPriority(
  product: Product
): number {
  let score = 0;

  if (product.inStock) score += 100;

  if (product.isFeatured) score += 40;

  if (product.isBestSeller) score += 30;

  if (product.isTrending) score += 20;

  if (product.isNewArrival) score += 10;

  score += product.rating || 0;

  return score;
}

// ==========================================
// GENERATE DYNAMIC CATEGORIES
// ==========================================

export function getHomeCategories(
  products: Product[],
): HomeCategory[] {
  const categoryMap =
    new Map<string, Product[]>();

  products.forEach((product) => {
    if (
      !product.isActive ||
      !product.category?.trim()
    ) {
      return;
    }

    const slug =
      createSlug(product.category);

    if (!slug) return;

    const existingProducts =
      categoryMap.get(slug) ?? [];

    existingProducts.push(product);

    categoryMap.set(
      slug,
      existingProducts
    );
  });

  return Array.from(categoryMap.entries())
    .map(([slug, categoryProducts]) => {
      const sortedProducts =
        [...categoryProducts].sort(
          (a, b) =>
            getProductPriority(b) -
            getProductPriority(a)
        );

      const coverProduct =
        sortedProducts.find(
          (product) =>
            product.image ||
            product.images?.length
        ) ?? sortedProducts[0];

      return {
        id:
          coverProduct.categoryId ||
          slug,

        name:
          formatCategoryName(
            coverProduct.category
          ),

        slug,

        // Category image first.
        // Product image is the fallback.

        image:
          getDefaultCategoryImage(slug) ||
          coverProduct.image ||
          coverProduct.images?.[0],

        description:
          categoryDescriptions[slug] ??
          "Explore our collection",

        productCount:
          categoryProducts.length,

        isActive: true,

        sortOrder:
          getCategoryOrder(slug),
      };
    })
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.name.localeCompare(b.name)
    );
}

// ==========================================
// PREPARE CATEGORY DATA
// ==========================================

export function prepareHomeCategories(
  categories: HomeCategory[] | undefined,

  products: Product[],
): HomeCategory[] {
  const generatedCategories =
    getHomeCategories(products);

  if (!categories) {
    return generatedCategories;
  }

  return categories
    .filter(
      (category) =>
        category.isActive !== false &&
        category.showOnHomepage !== false
    )
    .map((category) => {
      const generated =
        generatedCategories.find(
          (item) =>
            item.id === category.id ||
            item.slug === category.slug
        );

      const defaultCategory =
        isLocalMode
          ? defaultCategories.find(
              (item) =>
                item.id === category.id &&
                item.slug === category.slug
            )
          : undefined;

      const oldImagePath =
        `/images/categories/${category.slug}/category.png`;

      const resolvedImage =
        category.image &&
        category.image !== oldImagePath
          ? category.image
          : defaultCategory?.image ||
            category.image ||
            generated?.image;

      return {
        ...category,

        image: resolvedImage,

        description:
          category.description ??
          generated?.description,

        productCount:
          category.productCount ??
          generated?.productCount ??
          0,

        sortOrder:
          category.sortOrder ??
          getCategoryOrder(category.slug),
      };
    })
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.name.localeCompare(b.name)
    );
}

// ==========================================
// CATEGORY CARD PROPS
// ==========================================

export interface HomeCategoryCardProps {
  category: HomeCategory;

  index?: number;

  showProductCount?: boolean;

  showDescription?: boolean;

  animated?: boolean;

  categoryHref?: (slug: string) => string;
}

// ==========================================
// COMPACT CATEGORY CARD
// ==========================================

export function HomeCategoryCard({
  category,

  index = 0,

  showProductCount = false,

  showDescription = false,

  animated = true,

  categoryHref = defaultCategoryHref,
}: HomeCategoryCardProps) {
  const reducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reducedMotion;

  const href =
    category.href ??
    categoryHref(category.slug);

  const backgroundColor =
    categoryBackgrounds[category.slug] ??
    "#F8ECE2";

  return (
    <motion.article
      initial={
        enableAnimation
          ? {
              opacity: 0,
              y: 10,
            }
          : false
      }

      whileInView={{
        opacity: 1,
        y: 0,
      }}

      viewport={{
        once: true,
        amount: 0.1,
      }}

      transition={{
        duration:
          enableAnimation ? 0.3 : 0,

        delay: enableAnimation
          ? Math.min(index * 0.04, 0.2)
          : 0,
      }}

      className="h-full min-w-0"
    >

      <Link
        href={href}

        aria-label={`Shop ${category.name}`}

        className="
          group relative flex h-full
          min-w-0 flex-col rounded-lg
          outline-none

          focus-visible:ring-2
          focus-visible:ring-[#850A20]
          focus-visible:ring-offset-2
        "
      >

        {/* ==================================
            CATEGORY IMAGE
        ================================== */}

        <div
          style={{ backgroundColor }}

          className="
            relative aspect-square
            w-full overflow-hidden
            rounded-lg
            border border-[#850A20]/10

            transition-all duration-300

            group-hover:border-[#850A20]/30
            group-hover:shadow-md
          "
        >

          <SafeImage
            src={category.image}

            alt={`${category.name} collection`}

            fill

            sizes="
              (max-width: 639px) 50vw,
              (max-width: 1279px) 25vw,
              12.5vw
            "

            objectFit="contain"

            rounded="none"

            showSkeleton

            showFallbackText={false}

            containerClassName="h-full w-full"

            className="
              p-2 sm:p-3
              transition-transform
              duration-500
              group-hover:scale-105
              motion-reduce:transform-none
            "
          />

          {/* PRODUCT COUNT */}

          {showProductCount &&
            typeof category.productCount ===
              "number" && (

              <span
                className="
                  absolute left-1.5 top-1.5
                  z-10 rounded-full
                  bg-white/95 px-2 py-0.5
                  text-[9px] font-medium
                  text-[#850A20]
                  shadow-sm sm:text-[10px]
                "
              >
                {category.productCount}{" "}

                {category.productCount === 1
                  ? "Product"
                  : "Products"}
              </span>

            )}

          {/* CATEGORY ARROW */}

          <span
            aria-hidden="true"

            className="
              absolute bottom-1.5 right-1.5
              z-10 flex h-6 w-6

              items-center justify-center

              rounded-full bg-white
              text-[#850A20] shadow-sm

              transition-all duration-300

              group-hover:bg-[#850A20]
              group-hover:text-white

              sm:h-7 sm:w-7
            "
          >
            <ArrowUpRight
              size={14}
              strokeWidth={1.7}
            />
          </span>

        </div>

        {/* ==================================
            CATEGORY INFORMATION
        ================================== */}

        <div className="flex flex-1 flex-col items-center px-1 pt-2 text-center">

          <h3
            className="
              w-full break-words
              text-xs font-semibold
              leading-snug text-[#171717]

              transition-colors duration-300

              group-hover:text-[#850A20]

              sm:text-sm
            "
          >
            {category.name}
          </h3>

          {showDescription &&
            category.description && (

              <p
                className="
                  mt-0.5 line-clamp-2
                  w-full text-[10px]
                  leading-snug text-gray-500

                  sm:text-[11px]
                "
              >
                {category.description}
              </p>

            )}

        </div>

      </Link>

    </motion.article>
  );
}

// ==========================================
// MAIN SHOP BY CATEGORY
// ==========================================

export function ShopByCategory({
  categories,

  products = allProducts,

  title = "Shop By Category",

  subtitle = "DISCOVER YOUR STYLE",

  description =
    "Explore our curated collections and find your perfect everyday essentials.",

  limit = 8,

  columns = 8,

  showTitle = true,

  showDescription = false,

  showProductCount = false,

  showViewAll = true,

  showCategoryDescription = false,

  animated = true,

  viewAllHref = "/categories",

  categoryHref = defaultCategoryHref,

  className = "",
}: ShopByCategoryProps) {
  const reducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reducedMotion;

  // ========================================
  // PREPARE CATEGORY DATA
  // ========================================

  const activeCategories =
    prepareHomeCategories(
      categories,
      products
    );

  const safeLimit =
    Number.isFinite(limit)
      ? Math.max(0, Math.floor(limit))
      : 8;

  const visibleCategories =
    activeCategories.slice(
      0,
      safeLimit
    );

  if (visibleCategories.length === 0) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      id="shop-by-category"

      aria-label={title}

      className={`
        relative w-full min-w-0
        overflow-hidden bg-white
        py-4 sm:py-5 lg:py-6
        ${className}
      `}
    >

      <div
        className="
          mx-auto w-full max-w-[1600px]
          px-3 sm:px-5 lg:px-8
        "
      >

        {/* ==================================
            SECTION HEADER
        ================================== */}

        {(showTitle || showDescription) && (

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
              amount: 0.1,
            }}

            transition={{
              duration:
                enableAnimation ? 0.3 : 0,
            }}

            className="mx-auto mb-3 max-w-2xl text-center sm:mb-4"
          >

            {showTitle && (
              <>
                {subtitle && (
                  <p
                    className="
                      mb-1 text-[9px]
                      font-semibold uppercase
                      tracking-[0.18em]
                      text-[#850A20]
                      sm:text-[10px]
                    "
                  >
                    {subtitle}
                  </p>
                )}

                <h2
                  className="
                    font-serif text-xl
                    font-bold leading-tight
                    text-[#171717]

                    sm:text-2xl
                    lg:text-[28px]
                  "
                >
                  {title}
                </h2>

                {/* GOLD DIVIDER */}

                <div
                  aria-hidden="true"

                  className="mt-1.5 flex items-center justify-center gap-1.5"
                >

                  <span className="h-px w-6 bg-[#D4A64E]" />

                  <Diamond
                    size={7}
                    className="fill-[#D4A64E] text-[#D4A64E]"
                  />

                  <span className="h-px w-6 bg-[#D4A64E]" />

                </div>
              </>
            )}

            {showDescription &&
              description && (

                <p
                  className="
                    mt-1.5 text-xs
                    leading-snug
                    text-gray-500
                    sm:text-[13px]
                  "
                >
                  {description}
                </p>

              )}

          </motion.div>

        )}

        {/* ==================================
            CATEGORY GRID
        ================================== */}

        <div
          className={`
            grid w-full min-w-0
            gap-x-2.5 gap-y-3

            sm:gap-x-3 sm:gap-y-4
            lg:gap-x-4

            ${gridColumns[columns]}
          `}
        >

          {visibleCategories.map(
            (category, index) => (

              <HomeCategoryCard
                key={category.id}

                category={category}

                index={index}

                showProductCount={
                  showProductCount
                }

                showDescription={
                  showCategoryDescription
                }

                animated={animated}

                categoryHref={categoryHref}
              />

            )
          )}

        </div>

        {/* ==================================
            VIEW ALL CATEGORIES
        ================================== */}

        {showViewAll && (

          <div className="mt-3 flex justify-center sm:mt-4">

            <Link
              href={viewAllHref}

              className="
                group inline-flex min-h-9
                items-center justify-center
                gap-1.5 rounded-md

                border border-[#850A20]
                px-4 py-1.5

                text-xs font-medium
                text-[#850A20]

                transition-all duration-300

                hover:bg-[#850A20]
                hover:text-white

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#850A20]
                focus-visible:ring-offset-2
              "
            >

              View All Categories

              <ArrowRight
                size={14}
                strokeWidth={1.8}
                aria-hidden="true"

                className="
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                  motion-reduce:transform-none
                "
              />

            </Link>

          </div>

        )}

      </div>

    </section>
  );
}

export default ShopByCategory;