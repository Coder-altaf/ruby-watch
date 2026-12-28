"use client";

import { useMemo } from "react";

import Link from "next/link";

import {
  ArrowRight,
  ChevronRight,
  Crown,
  Sparkles,
  Flame,
  TrendingUp,
  Tag,
  ShoppingBag,
  LayoutGrid,
} from "lucide-react";

import { allProducts } from "@/data/products";

import type { Product } from "@/types/product";

import type { DesktopMenuItem } from "@/components/layout/DesktopMenu";

import { ProductImage } from "@/components/common/SafeImage";

// ==========================================
// TYPES
// ==========================================

export interface MegaMenuSubcategory {
  id: string;
  name: string;
  slug: string;
  categoryId?: string;
  href?: string;
  isActive?: boolean;
}

export interface MegaMenuProps {
  item: DesktopMenuItem;

  onClose?: () => void;

  products?: Product[];

  subcategories?: MegaMenuSubcategory[];

  maxProducts?: number;

  maxBrands?: number;

  maxSubcategories?: number;

  showBrands?: boolean;

  showFeaturedProducts?: boolean;

  showCollections?: boolean;

  showPromoBanner?: boolean;

  productHref?: (product: Product) => string;

  className?: string;
}

interface MegaMenuLink {
  id: string;
  label: string;
  href: string;
}

interface MegaMenuData {
  products: Product[];
  featuredProducts: Product[];
  subcategories: MegaMenuLink[];
  genders: MegaMenuLink[];
  brands: MegaMenuLink[];
  collections: MegaMenuLink[];
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function createSlug(value: string): string {
  return normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatLabel(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function safeLimit(value: number, fallback: number, maximum: number): number {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(maximum, Math.floor(value)))
    : fallback;
}

// ==========================================
// CATEGORY FILTER URL
// ==========================================

export function createMegaMenuHref(
  href: string,
  key: string,
  value: string,
): string {
  const [base, hash] = href.split("#");

  const queryIndex = base.indexOf("?");

  const pathname = queryIndex === -1 ? base : base.slice(0, queryIndex);

  const existingQuery = queryIndex === -1 ? "" : base.slice(queryIndex + 1);

  const params = new URLSearchParams(existingQuery);

  params.set(key, value);

  return `${pathname}?${params.toString()}` + (hash ? `#${hash}` : "");
}

// ==========================================
// PRODUCT ROUTE
// ==========================================

function defaultProductHref(product: Product): string {
  return `/product/${encodeURIComponent(product.slug)}`;
}

// ==========================================
// CATEGORY PRODUCT FILTER
// ==========================================

export function getMegaMenuProducts(
  products: Product[],
  item: DesktopMenuItem,
): Product[] {
  return products.filter((product) => {
    if (!product.isActive) {
      return false;
    }

    if (item.categoryId && product.categoryId === item.categoryId) {
      return true;
    }

    return (
      createSlug(product.category) ===
      (item.categorySlug ?? createSlug(item.label))
    );
  });
}

// ==========================================
// GENERATE MEGA MENU DATA
// ==========================================

export function getMegaMenuData(
  item: DesktopMenuItem,
  products: Product[],
  subcategories: MegaMenuSubcategory[] = [],
  maxProducts = 2,
  maxBrands = 6,
  maxSubcategories = 8,
): MegaMenuData {
  const categoryProducts = getMegaMenuProducts(products, item);

  // ========================================
  // FEATURED PRODUCTS
  // ========================================

  const featuredProducts = [...categoryProducts]
    .sort((a, b) => {
      function getScore(product: Product) {
        return (
          (product.inStock && product.stock > 0 ? 100 : 0) +
          (product.isFeatured ? 40 : 0) +
          (product.isBestSeller ? 30 : 0) +
          (product.isTrending ? 20 : 0) +
          (product.isNewArrival ? 10 : 0) +
          product.rating
        );
      }

      return getScore(b) - getScore(a);
    })
    .slice(0, safeLimit(maxProducts, 2, 4));

  // ========================================
  // SUBCATEGORIES
  // ========================================

  const subcategoryMap = new Map<string, MegaMenuLink>();

  subcategories.forEach((subcategory) => {
    if (subcategory.isActive === false || !subcategory.name.trim()) {
      return;
    }

    const belongsToCategory =
      (Boolean(item.categoryId) &&
        subcategory.categoryId === item.categoryId) ||
      categoryProducts.some(
        (product) => product.subcategoryId === subcategory.id,
      );

    if (!belongsToCategory) {
      return;
    }

    subcategoryMap.set(subcategory.id, {
      id: subcategory.id,

      label: subcategory.name,

      href:
        subcategory.href ??
        createMegaMenuHref(item.href, "subcategory", subcategory.slug),
    });
  });

  // Fallback when central subcategory
  // data has not been supplied.

  categoryProducts.forEach((product) => {
    const id = product.subcategoryId;

    if (!id || subcategoryMap.has(id)) {
      return;
    }

    subcategoryMap.set(id, {
      id,

      label: formatLabel(id),

      href: createMegaMenuHref(item.href, "subcategory", id),
    });
  });

  // ========================================
  // GENDER LINKS
  // ========================================

  const genderMap = new Map<string, MegaMenuLink>();

  categoryProducts.forEach((product) => {
    if (typeof product.gender !== "string" || !product.gender.trim()) {
      return;
    }

    const key = normalize(product.gender);

    if (!genderMap.has(key)) {
      genderMap.set(key, {
        id: `gender-${key}`,

        label: formatLabel(product.gender),

        href: createMegaMenuHref(item.href, "gender", product.gender),
      });
    }
  });

  // ========================================
  // BRAND LINKS
  // ========================================

  const brandMap = new Map<string, MegaMenuLink>();

  categoryProducts.forEach((product) => {
    if (!product.brand?.trim()) {
      return;
    }

    const key = normalize(product.brand);

    if (!brandMap.has(key)) {
      brandMap.set(key, {
        id: `brand-${key}`,

        label: product.brand,

        href: createMegaMenuHref(item.href, "brand", product.brand),
      });
    }
  });

  // ========================================
  // COLLECTION LINKS
  // ========================================

  const collections: MegaMenuLink[] = [];

  if (categoryProducts.some((product) => product.isNewArrival)) {
    collections.push({
      id: "new-arrivals",

      label: "New Arrivals",

      href: createMegaMenuHref(item.href, "collection", "new-arrivals"),
    });
  }

  if (categoryProducts.some((product) => product.isBestSeller)) {
    collections.push({
      id: "best-sellers",

      label: "Best Sellers",

      href: createMegaMenuHref(item.href, "collection", "best-sellers"),
    });
  }

  if (categoryProducts.some((product) => product.isTrending)) {
    collections.push({
      id: "trending",

      label: "Trending Products",

      href: createMegaMenuHref(item.href, "collection", "trending"),
    });
  }

  if (categoryProducts.some((product) => product.isFeatured)) {
    collections.push({
      id: "featured",

      label: "Featured Collection",

      href: createMegaMenuHref(item.href, "collection", "featured"),
    });
  }

  if (
    categoryProducts.some((product) => product.originalPrice > product.price)
  ) {
    collections.push({
      id: "offers",

      label: "Special Offers",

      href: createMegaMenuHref(item.href, "collection", "offers"),
    });
  }

  return {
    products: categoryProducts,

    featuredProducts,

    subcategories: Array.from(subcategoryMap.values()).slice(
      0,
      safeLimit(maxSubcategories, 8, 20),
    ),

    genders: Array.from(genderMap.values()),

    brands: Array.from(brandMap.values()).slice(0, safeLimit(maxBrands, 6, 20)),

    collections,
  };
}

// ==========================================
// MENU LINK GROUP
// ==========================================

interface MenuLinkGroupProps {
  title: string;

  links: MegaMenuLink[];

  onClose?: () => void;
}

function MenuLinkGroup({ title, links, onClose }: MenuLinkGroupProps) {
  if (links.length === 0) {
    return null;
  }

  return (
    <section className="min-w-0">
      <h3
        className="
          mb-2 border-b
          border-[#E4D9CA]
          pb-2 text-[11px] font-semibold
          uppercase tracking-wider
          text-[#800020]
        "
      >
        {title}
      </h3>

      <ul className="space-y-0.5">
        {links.map((link) => (
          <li key={link.id}>
            <Link
              href={link.href}
              onClick={onClose}
              className="
                group flex items-center
                justify-between gap-2
                rounded-md px-2 py-1.5
                text-xs text-[#555555]
                transition-colors
                hover:bg-[#F8F0F2]
                hover:text-[#800020]
                focus-visible:outline-2
                focus-visible:outline-[#800020]
              "
            >
              <span className="break-words">{link.label}</span>

              <ChevronRight
                size={13}
                aria-hidden="true"
                className="
                  shrink-0 opacity-0
                  transition-opacity
                  group-hover:opacity-100
                  group-focus-visible:opacity-100
                "
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ==========================================
// FEATURED PRODUCT CARD
// ==========================================

interface MegaMenuProductCardProps {
  product: Product;

  href: string;

  onClose?: () => void;
}

function MegaMenuProductCard({
  product,
  href,
  onClose,
}: MegaMenuProductCardProps) {
  const discount =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : 0;

  return (
    <Link
      href={href}
      onClick={onClose}
      className="
        group block min-w-0
        overflow-hidden rounded-lg
        border border-[#E4D9CA]
        bg-white transition-all
        duration-200
        hover:border-[#D4AF37]
        hover:shadow-md
        focus-visible:outline-2
        focus-visible:outline-[#800020]
      "
    >
      {/* Product Image */}

      <div
        className="
          relative h-[110px] xl:h-[130px] overflow-hidden bg-[#F5F1EC] [&_img]:!h-full [&_img]:!w-full [&_img]:!object-contain
        "
      >
        <ProductImage
          src={product.image || product.images?.[0]}
          alt={product.name}
          hoverEffect="zoom"
        />

        {discount > 0 && (
          <span
            className="
              absolute left-1.5 top-1.5
              z-10 rounded
              bg-[#800020]
              px-1.5 py-0.5 text-[9px]
              font-semibold text-white
            "
          >
            {discount}% OFF
          </span>
        )}

        {product.isNewArrival && discount === 0 && (
          <span
            className="
                absolute left-1.5 top-1.5
                z-10 rounded
                bg-[#D4AF37]
                px-1.5 py-0.5 text-[9px]
                font-bold text-[#0D0D0D]
              "
          >
            NEW
          </span>
        )}
      </div>

      {/* Product Information */}

      <div className="p-2">
        <p
          className="
            truncate text-[10px]
            font-medium uppercase
            tracking-wider text-gray-500
          "
        >
          {product.brand}
        </p>

        <h4
          className="
            mt-0.5 line-clamp-2
            text-xs font-medium
            text-[#0D0D0D]
            group-hover:text-[#800020]
          "
        >
          {product.name}
        </h4>

        <div
          className="
            mt-1 flex flex-wrap
            items-center gap-1.5
          "
        >
          <span
            className="
              text-xs font-bold
              text-[#800020]
            "
          >
            {formatPrice(product.price)}
          </span>

          {discount > 0 && (
            <span
              className="
                text-[11px]
                text-gray-400 line-through
              "
            >
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {(!product.inStock || product.stock <= 0) && (
          <p
            className="
              mt-2 text-[10px]
              font-medium text-red-600
            "
          >
            Out of Stock
          </p>
        )}
      </div>
    </Link>
  );
}

// ==========================================
// PROMOTIONAL BANNER
// ==========================================

interface MegaMenuBannerProps {
  item: DesktopMenuItem;

  onClose?: () => void;
}

function MegaMenuBanner({ item, onClose }: MegaMenuBannerProps) {
  return (
    <div
      className="
        relative flex min-h-[180px]
        flex-col justify-center
        overflow-hidden rounded-lg
        bg-[#800020]
        p-3 text-white
      "
    >
      {/* Decoration */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -right-12
          -top-12 h-44 w-44
          rounded-full border
          border-[#D4AF37]/20
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -bottom-16
          -right-12 h-52 w-52
          rounded-full border
          border-[#D4AF37]/10
        "
      />

      <div className="relative z-10">
        <Crown size={23} strokeWidth={1.4} className="mb-2 text-[#D4AF37]" />

        <p
          className="
            text-[10px] font-semibold
            uppercase tracking-[0.08em]
            text-[#D4AF37]
          "
        >
          Ruby Watch Collection
        </p>

        <h3
          className="
            mt-2 font-serif text-base
            font-semibold leading-tight
          "
        >
          Discover Premium {item.label}
        </h3>

        <p
          className="
            mt-2 text-[11px]
            leading-relaxed text-[#F5E4E8]
          "
        >
          Timeless style and everyday elegance, curated for you.
        </p>

        <Link
          href={item.href}
          onClick={onClose}
          className="
            mt-3 inline-flex items-center
            gap-2 rounded-md
            bg-[#D4AF37]
            px-2.5 py-2 text-[11px]
            font-semibold text-[#0D0D0D]
            transition-colors
            hover:bg-[#E4BA6B]
          "
        >
          Explore Now
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}

// ==========================================
// MAIN MEGA MENU
// ==========================================

export function MegaMenu({
  item,

  onClose,

  products = allProducts,

  subcategories = [],

  maxProducts = 2,

  maxBrands = 6,

  maxSubcategories = 8,

  showBrands = true,

  showFeaturedProducts = true,

  showCollections = true,

  showPromoBanner = true,

  productHref = defaultProductHref,

  className = "",
}: MegaMenuProps) {
  // ========================================
  // GENERATE DYNAMIC DATA
  // ========================================

  const menuData = useMemo(
    () =>
      getMegaMenuData(
        item,
        products,
        subcategories,
        maxProducts,
        maxBrands,
        maxSubcategories,
      ),
    [item, products, subcategories, maxProducts, maxBrands, maxSubcategories],
  );

  const hasFeaturedProducts =
    showFeaturedProducts && menuData.featuredProducts.length > 0;

  const hasNavigation =
    menuData.subcategories.length > 0 ||
    menuData.genders.length > 0 ||
    (showBrands && menuData.brands.length > 0) ||
    (showCollections && menuData.collections.length > 0);

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <div
      className={`
        max-h-[60vh]
        overflow-y-auto
        overscroll-contain
        bg-white
        px-3 py-3 sm:px-4
        xl:px-5
        ${className}
      `}
    >
      {/* ==================================
          MEGA MENU HEADER
      ================================== */}

      <div
        className="
          mb-3 flex items-center
          justify-between gap-2
          border-b border-[#E4D9CA]
          pb-2
        "
      >
        <div
          className="
            flex items-center gap-1.5
          "
        >
          <div
            className="
              flex h-8 w-8
              shrink-0 items-center
              justify-center rounded-lg
              bg-[#F5F1EC]
              text-[#800020]
            "
          >
            <LayoutGrid size={13} />
          </div>

          <div>
            <h2
              className="
                font-serif text-lg
                font-semibold
                text-[#800020]
              "
            >
              Explore {item.label}
            </h2>

            <p
              className="
                mt-1 text-xs
                text-gray-500
              "
            >
              {menuData.products.length} products to discover
            </p>
          </div>
        </div>

        <Link
          href={item.href}
          onClick={onClose}
          className="
            group flex shrink-0
            items-center gap-1.5
            text-sm font-semibold
            text-[#800020]
            hover:underline
          "
        >
          View All {item.label}
          <ArrowRight
            size={13}
            className="
              transition-transform
              group-hover:translate-x-1
              motion-reduce:transform-none
            "
          />
        </Link>
      </div>

      {/* ==================================
          MEGA MENU CONTENT
      ================================== */}

      <div
        className="
          grid grid-cols-12
          items-start gap-3
          xl:gap-4
        "
      >
        {/* Navigation Columns */}

        {hasNavigation && (
          <div
            className={[
              "grid gap-3",

              "grid-cols-2",

              hasFeaturedProducts || showPromoBanner
                ? "col-span-12 lg:col-span-6"
                : "col-span-12 xl:grid-cols-4",
            ].join(" ")}
          >
            <div className="space-y-3">
              <MenuLinkGroup
                title="Shop by Category"
                links={menuData.subcategories}
                onClose={onClose}
              />

              <MenuLinkGroup
                title="Shop by Gender"
                links={menuData.genders}
                onClose={onClose}
              />
            </div>

            <div className="space-y-3">
              {showCollections && (
                <MenuLinkGroup
                  title="Discover More"
                  links={menuData.collections}
                  onClose={onClose}
                />
              )}

              {showBrands && (
                <MenuLinkGroup
                  title="Popular Brands"
                  links={menuData.brands}
                  onClose={onClose}
                />
              )}
            </div>
          </div>
        )}

        {/* Featured Products */}

        {hasFeaturedProducts && (
          <section
            className={[
              "min-w-0",

              hasNavigation
                ? showPromoBanner
                  ? "col-span-12 sm:col-span-6 lg:col-span-4"
                  : "col-span-12 lg:col-span-6"
                : showPromoBanner
                  ? "col-span-12 lg:col-span-8"
                  : "col-span-12",
            ].join(" ")}
          >
            <h3
              className="
                mb-2 flex items-center
                gap-2 border-b
                border-[#E4D9CA] pb-2
                text-[11px] font-semibold
                uppercase tracking-wider
                text-[#800020]
              "
            >
              <Sparkles size={14} />
              Featured Products
            </h3>

            <div
              className="
                grid grid-cols-2 gap-2
              "
            >
              {menuData.featuredProducts.map((product) => (
                <MegaMenuProductCard
                  key={product.id}
                  product={product}
                  href={productHref(product)}
                  onClose={onClose}
                />
              ))}
            </div>
          </section>
        )}

        {/* Premium Promotional Banner */}

        {showPromoBanner && (
          <div
            className={
              hasNavigation && hasFeaturedProducts
                ? "col-span-12 lg:col-span-2"
                : hasNavigation
                  ? "col-span-12 lg:col-span-6"
                  : hasFeaturedProducts
                    ? "col-span-12 sm:col-span-6 lg:col-span-4"
                    : "col-span-12"
            }
          >
            <MegaMenuBanner item={item} onClose={onClose} />
          </div>
        )}

        {/* Empty Category */}

        {!hasNavigation && !hasFeaturedProducts && !showPromoBanner && (
          <div
            className="
                col-span-12 flex
                flex-col items-center
                py-5 text-center
              "
          >
            <ShoppingBag
              size={26}
              className="
                  mb-3 text-gray-300
                "
            />

            <p
              className="
                  text-xs font-medium
                  text-gray-600
                "
            >
              Explore our {item.label} collection.
            </p>

            <Link
              href={item.href}
              onClick={onClose}
              className="
                  mt-3 text-sm
                  font-semibold
                  text-[#800020]
                "
            >
              View Collection
            </Link>
          </div>
        )}
      </div>

      {/* ==================================
          MEGA MENU FOOTER
      ================================== */}

      <div
        className="
          mt-3 flex flex-wrap
          items-center justify-between
          gap-2 border-t
          border-[#E4D9CA]
          pt-2
        "
      >
        <div
          className="
            flex flex-wrap items-center
            gap-3 text-[11px]
            text-gray-500
          "
        >
          <span
            className="
              flex items-center gap-1.5
            "
          >
            <Crown size={13} className="text-[#A67C32]" />
            Premium Collection
          </span>

          <span
            className="
              flex items-center gap-1.5
            "
          >
            <TrendingUp size={13} className="text-[#800020]" />
            Latest Trends
          </span>

          <span
            className="
              flex items-center gap-1.5
            "
          >
            <Tag size={13} className="text-[#800020]" />
            Discover Offers
          </span>
        </div>

        <Link
          href="/offers"
          onClick={onClose}
          className="
            flex items-center gap-1.5
            text-xs font-semibold
            text-[#800020]
            hover:underline
          "
        >
          <Flame size={13} />
          Explore All Offers
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default MegaMenu;

