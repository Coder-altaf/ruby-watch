"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import {
  ArrowRight,
  Search,
  X,
  Crown,
  ChevronRight,
  Home,
  LayoutGrid,
  Package,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";

// ==========================================
// EXISTING COMPONENTS
// ==========================================

import SafeImage from "@/components/common/SafeImage";

// ==========================================
// EXISTING SERVICES
// ==========================================

import { getCategories } from "@/services/category.service";

import { getProducts } from "@/services/product.service";

// ==========================================
// TYPES
// ==========================================

import type { Product } from "@/types/product";

// ==========================================
// CATEGORY TYPE
// ==========================================

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount: number;
  sortOrder: number;
}

// ==========================================
// CATEGORY DESCRIPTIONS
// ==========================================

const categoryDescriptions: Record<string, string> = {
  watches: "Discover timeless elegance for every occasion.",

  clocks: "Beautiful timepieces for your home and office.",

  goggles: "Elevate your look with stylish eyewear.",

  caps: "Complete your everyday style with premium caps.",

  belts: "Classic accessories crafted for your wardrobe.",

  wallets: "Elegant essentials for your everyday needs.",

  bags: "Discover stylish and practical bags.",

  lights: "Illuminate your space with beautiful lighting.",
};

// ==========================================
// CATEGORY ORDER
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

// ==========================================
// CATEGORY BACKGROUNDS
// ==========================================

const categoryBackgrounds: Record<string, string> = {
  watches: "from-[#E9DDD0] to-[#F7F3EE]",

  clocks: "from-[#E5DCCF] to-[#F8F5F0]",

  goggles: "from-[#DFE6EB] to-[#F4F7F9]",

  caps: "from-[#E6DDD8] to-[#F8F4F1]",

  belts: "from-[#E5D5C6] to-[#F5EEE7]",

  wallets: "from-[#E9DCD2] to-[#F7F0EA]",

  bags: "from-[#E0E6DE] to-[#F2F5F0]",

  lights: "from-[#F2E3C6] to-[#FCF7ED]",
};

// ==========================================
// SAFE DATA HELPERS
// ==========================================

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

// ==========================================
// CATEGORY PRODUCT IMAGE
// ==========================================

function getCategoryProductImage(
  products: Product[],
  categoryId: string,
): string | undefined {
  const categoryProducts = products
    .filter((product) => product.isActive && product.categoryId === categoryId)
    .sort((a, b) => {
      const stockDifference = Number(b.inStock) - Number(a.inStock);

      if (stockDifference !== 0) {
        return stockDifference;
      }

      const featuredDifference = Number(b.isFeatured) - Number(a.isFeatured);

      if (featuredDifference !== 0) {
        return featuredDifference;
      }

      return b.rating - a.rating;
    });

  const product = categoryProducts[0];

  return product?.image || product?.images?.[0];
}

// ==========================================
// PREPARE CATEGORIES
// ==========================================

function prepareCategories(
  records: unknown[],
  products: Product[],
): CategoryItem[] {
  const categoryMap = new Map<string, CategoryItem>();

  const productCounts = new Map<string, number>();

  // Calculate actual product counts

  for (const product of products) {
    if (!product.isActive) {
      continue;
    }

    productCounts.set(
      product.categoryId,

      (productCounts.get(product.categoryId) ?? 0) + 1,
    );
  }

  // Prepare category records

  for (const item of records) {
    const record = asRecord(item);

    if (record.isActive === false) {
      continue;
    }

    const id = readString(record.id);

    const name = readString(record.name);

    const slug = readString(record.slug);

    if (!id || !name || !slug) {
      continue;
    }

    const defaultOrder = categoryOrder.indexOf(slug);

    const sortOrder =
      typeof record.sortOrder === "number" && Number.isFinite(record.sortOrder)
        ? record.sortOrder
        : defaultOrder >= 0
          ? defaultOrder + 1
          : 999;

    categoryMap.set(id, {
      id,

      name,

      slug,

      image:
        readString(record.image) ??
        readString(record.imageUrl) ??
        readString(record.thumbnail) ??
        getCategoryProductImage(products, id),

      description:
        readString(record.description) ??
        categoryDescriptions[slug] ??
        `Explore our ${name.toLowerCase()} collection.`,

      productCount: productCounts.get(id) ?? 0,

      sortOrder,
    });
  }

  return Array.from(categoryMap.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}

// ==========================================
// CATEGORY CARD
// ==========================================

interface CategoryCardProps {
  category: CategoryItem;

  index: number;
}

function CategoryCard({ category, index }: CategoryCardProps) {
  const reduceMotion = useReducedMotion();

  const background =
    categoryBackgrounds[category.slug] ?? "from-[#E9E0D5] to-[#F8F5F1]";

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 20,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.3),
      }}
      className="
        group h-full min-w-0
        overflow-hidden rounded-2xl
        border border-[#DED9D3]
        bg-white
        shadow-sm
        transition-shadow
        duration-300
        hover:shadow-lg
      "
    >
      <Link
        href={`/${encodeURIComponent(category.slug)}`}
        className="
          flex h-full flex-col
          focus-visible:outline-2
          focus-visible:outline-[#800020]
          focus-visible:outline-offset-2
        "
      >
        {/* Category Image */}

        <div
          className={`
            relative aspect-[4/3]
            overflow-hidden
            bg-linear-to-br
            ${background}
          `}
        >
          <div
            className="
              absolute inset-0
              p-5 sm:p-8
            "
          >
            <SafeImage
              src={category.image}
              alt={category.name}
              fill
              objectFit="contain"
              rounded="none"
              hoverEffect="zoom"
              sizes="
                (max-width: 640px) 50vw,
                (max-width: 1024px) 33vw,
                25vw
              "
              containerClassName="
                h-full w-full
                bg-transparent
              "
            />
          </div>

          {/* Product Count */}

          <div
            className="
              absolute left-3 top-3
              z-10 inline-flex
              items-center gap-1.5
              rounded-full
              border border-white/60
              bg-white/90
              px-2.5 py-1.5
              text-[10px]
              font-medium
              text-[#800020]
              backdrop-blur-sm
              sm:text-xs
            "
          >
            <Package size={12} />

            {category.productCount}

            <span className="hidden sm:inline">
              {category.productCount === 1 ? "Product" : "Products"}
            </span>
          </div>

          {/* Decorative Circle */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -bottom-16
              -right-16 h-40 w-40
              rounded-full
              border border-[#D4A64E]/20
            "
          />
        </div>

        {/* Category Content */}

        <div
          className="
            flex flex-1 flex-col
            p-3 sm:p-5
          "
        >
          <div
            className="
              mb-2 flex
              items-center
              gap-2
            "
          >
            <span
              className="
                h-px w-5
                bg-[#D4A64E]
              "
            />

            <span
              className="
                text-[9px]
                font-semibold uppercase
                tracking-[0.15em]
                text-[#A67C32]
                sm:text-[10px]
              "
            >
              Ruby Collection
            </span>
          </div>

          <h2
            className="
              font-serif text-lg
              font-semibold
              text-[#0D0D0D]
              transition-colors
              group-hover:text-[#800020]
              sm:text-2xl
            "
          >
            {category.name}
          </h2>

          <p
            className="
              mt-2 line-clamp-2
              text-xs leading-relaxed
              text-gray-500
              sm:text-sm
            "
          >
            {category.description}
          </p>

          <div
            className="
              mt-auto flex
              items-center
              justify-between
              gap-2 pt-4
            "
          >
            <span
              className="
                text-xs font-semibold
                text-[#800020]
                sm:text-sm
              "
            >
              Explore Collection
            </span>

            <span
              className="
                flex h-8 w-8
                shrink-0 items-center
                justify-center
                rounded-full
                border border-[#800020]/20
                text-[#800020]
                transition-all
                duration-300
                group-hover:border-[#800020]
                group-hover:bg-[#800020]
                group-hover:text-white
                sm:h-10 sm:w-10
              "
            >
              <ArrowRight size={17} />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

// ==========================================
// CATEGORY SKELETON
// ==========================================

function CategorySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="
        overflow-hidden
        rounded-2xl border
        border-[#DED9D3]
        bg-white
        motion-safe:animate-pulse
      "
    >
      <div
        className="
          aspect-[4/3]
          bg-[#E7E0D8]
        "
      />

      <div className="space-y-3 p-5">
        <div
          className="
            h-2 w-20 rounded
            bg-[#E7E0D8]
          "
        />

        <div
          className="
            h-6 w-28 rounded
            bg-[#E7E0D8]
          "
        />

        <div
          className="
            h-3 w-full rounded
            bg-[#E7E0D8]
          "
        />

        <div
          className="
            h-3 w-3/4 rounded
            bg-[#E7E0D8]
          "
        />

        <div
          className="
            flex items-center
            justify-between pt-3
          "
        >
          <div
            className="
              h-3 w-24 rounded
              bg-[#E7E0D8]
            "
          />

          <div
            className="
              h-9 w-9 rounded-full
              bg-[#E7E0D8]
            "
          />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN CATEGORIES PAGE
// ==========================================

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // LOAD CATEGORY DATA
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const [categoryRecords, productRecords] = await Promise.all([
          getCategories(),
          getProducts(),
        ]);

        const result = prepareCategories(categoryRecords, productRecords);

        if (cancelled) {
          return;
        }

        setCategories(result);

        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load categories.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // ========================================
  // FILTER CATEGORIES
  // ========================================

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return categories;
    }

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query),
    );
  }, [categories, search]);

  // ========================================
  // TOTAL PRODUCTS
  // ========================================

  const totalProducts = useMemo(
    () =>
      categories.reduce((total, category) => total + category.productCount, 0),
    [categories],
  );

  // ========================================
  // RETRY
  // ========================================

  const handleRetry = () => {
    setLoading(true);

    setError(null);

    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // PAGE RENDER
  // ========================================

  return (
    <main
      className="
        min-h-screen min-w-0
        bg-[#F5F1EC]
        text-[#0D0D0D]
      "
    >
      {/* ==================================
          BREADCRUMB
      ================================== */}

      <div
        className="
          border-b border-[#DED9D3]
          bg-white
        "
      >
        <nav
          aria-label="Breadcrumb"
          className="
            mx-auto flex
            max-w-[1440px]
            items-center gap-2
            px-4 py-4 text-xs
            sm:px-6 sm:text-sm
            lg:px-8
          "
        >
          <Link
            href="/"
            className="
              inline-flex items-center
              gap-1.5 text-gray-500
              hover:text-[#800020]
            "
          >
            <Home size={15} />
            Home
          </Link>

          <ChevronRight size={14} className="text-gray-400" />

          <span
            aria-current="page"
            className="
              font-medium
              text-[#800020]
            "
          >
            All Categories
          </span>
        </nav>
      </div>

      {/* ==================================
          PREMIUM PAGE BANNER
      ================================== */}

      <section
        className="
          relative isolate
          overflow-hidden
          bg-linear-to-br
          from-[#0D0D0D]
          via-[#281218]
          to-[#800020]
          text-white
        "
      >
        {/* Decorative Elements */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -right-32
            -top-32 h-96 w-96
            rounded-full
            border border-[#D4A64E]/15
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -bottom-48
            -left-32 h-96 w-96
            rounded-full
            border border-[#D4A64E]/15
          "
        />

        <div
          className="
            relative mx-auto
            max-w-[1440px]
            px-4 py-12 text-center
            sm:px-6 sm:py-16
            lg:px-8 lg:py-20
          "
        >
          <div
            className="
              mx-auto mb-5 flex
              h-14 w-14 items-center
              justify-center
              rounded-full
              border border-[#D4A64E]/40
              bg-[#D4A64E]/10
            "
          >
            <Crown size={28} strokeWidth={1.5} className="text-[#D4A64E]" />
          </div>

          <p
            className="
              mb-3 text-[10px]
              font-semibold uppercase
              tracking-[0.3em]
              text-[#D4A64E]
              sm:text-xs
            "
          >
            Discover Your Style
          </p>

          <h1
            className="
              font-serif text-4xl
              font-semibold
              sm:text-5xl lg:text-6xl
            "
          >
            Shop By Category
          </h1>

          <div
            className="
              mx-auto my-5
              h-px w-20
              bg-[#D4A64E]
            "
          />

          <p
            className="
              mx-auto max-w-xl
              text-sm leading-relaxed
              text-white/70
              sm:text-base
            "
          >
            Discover our carefully curated collections of watches, lifestyle
            accessories and everyday essentials.
          </p>

          {!loading && !error && (
            <div
              className="
                mt-7 flex flex-wrap
                items-center
                justify-center gap-3
              "
            >
              <div
                className="
                  inline-flex items-center
                  gap-2 rounded-full
                  border border-white/15
                  bg-white/5
                  px-4 py-2 text-xs
                  sm:text-sm
                "
              >
                <LayoutGrid size={15} className="text-[#D4A64E]" />
                {categories.length} Categories
              </div>

              <div
                className="
                  inline-flex items-center
                  gap-2 rounded-full
                  border border-white/15
                  bg-white/5
                  px-4 py-2 text-xs
                  sm:text-sm
                "
              >
                <Package size={15} className="text-[#D4A64E]" />
                {totalProducts} Products
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <section
        className="
          mx-auto max-w-[1440px]
          px-4 py-8
          sm:px-6 sm:py-12
          lg:px-8 lg:py-14
        "
      >
        {/* Search and Heading */}

        <div
          className="
            mb-7 flex flex-col
            gap-4 rounded-xl
            border border-[#DED9D3]
            bg-white p-4
            sm:flex-row
            sm:items-center
            sm:justify-between
            sm:p-5
          "
        >
          <div>
            <h2
              className="
                font-serif text-xl
                font-semibold
                sm:text-2xl
              "
            >
              Explore Collections
            </h2>

            <p
              aria-live="polite"
              className="
                mt-1 text-xs
                text-gray-500
                sm:text-sm
              "
            >
              {loading
                ? "Loading categories..."
                : error
                  ? "Categories unavailable"
                  : `Showing ${filteredCategories.length} of ${categories.length} categories`}
            </p>
          </div>

          {/* Category Search */}

          <div
            className="
              relative w-full
              sm:max-w-[320px]
            "
          >
            <Search
              size={18}
              className="
                absolute left-3
                top-1/2
                -translate-y-1/2
                text-gray-400
              "
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="
                h-11 w-full
                rounded-lg
                border border-[#DED9D3]
                bg-[#F9F7F4]
                pl-10 pr-10
                text-sm outline-none
                transition-colors
                placeholder:text-gray-400
                focus:border-[#800020]
                focus:ring-2
                focus:ring-[#800020]/10
                [&::-webkit-search-cancel-button]:hidden
              "
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="
                  absolute right-3
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                  hover:text-[#800020]
                "
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        {/* ==================================
            LOADING STATE
        ================================== */}

        {loading && (
          <>
            <div
              role="status"
              className="
                mb-5 flex items-center
                justify-center gap-2
                text-sm text-gray-500
              "
            >
              <Loader2
                size={17}
                className="
                  animate-spin
                  text-[#800020]
                "
              />
              Loading collections...
            </div>

            <div
              className="
                grid grid-cols-2
                gap-3 sm:grid-cols-3
                sm:gap-5
                lg:grid-cols-4
                lg:gap-6
              "
            >
              {Array.from({
                length: 8,
              }).map((_, index) => (
                <CategorySkeleton key={index} />
              ))}
            </div>
          </>
        )}

        {/* ==================================
            ERROR STATE
        ================================== */}

        {!loading && error && (
          <div
            role="alert"
            className="
              flex min-h-[320px]
              flex-col items-center
              justify-center gap-4
              rounded-2xl border
              border-[#DED9D3]
              bg-white p-6
              text-center
            "
          >
            <AlertCircle size={45} className="text-[#800020]" />

            <h2
              className="
                font-serif text-2xl
                font-semibold
              "
            >
              Unable to Load Categories
            </h2>

            <p
              className="
                max-w-sm text-sm
                text-gray-500
              "
            >
              Something went wrong. Please try again.
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="
                inline-flex items-center
                gap-2 rounded-lg
                bg-[#800020]
                px-5 py-3 text-sm
                font-medium text-white
                hover:bg-[#600018]
              "
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        )}

        {/* ==================================
            EMPTY STATE
        ================================== */}

        {!loading && !error && filteredCategories.length === 0 && (
          <div
            className="
                flex min-h-[320px]
                flex-col items-center
                justify-center gap-4
                rounded-2xl border
                border-dashed
                border-[#DED9D3]
                bg-white p-6
                text-center
              "
          >
            <div
              className="
                  flex h-20 w-20
                  items-center
                  justify-center
                  rounded-full
                  bg-[#F5F1EC]
                "
            >
              <Search size={32} className="text-[#800020]" />
            </div>

            <h2
              className="
                  font-serif text-2xl
                  font-semibold
                "
            >
              No Categories Found
            </h2>

            <p
              className="
                  max-w-sm text-sm
                  text-gray-500
                "
            >
              {search
                ? `No categories match "${search}". Try another keyword.`
                : "Our collections will be available soon."}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="
                    rounded-lg
                    bg-[#800020]
                    px-5 py-3 text-sm
                    font-medium
                    text-white
                    hover:bg-[#600018]
                  "
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* ==================================
            CATEGORY GRID
        ================================== */}

        {!loading && !error && filteredCategories.length > 0 && (
          <div
            className="
                grid grid-cols-2
                gap-3
                sm:grid-cols-3
                sm:gap-5
                lg:grid-cols-4
                lg:gap-6
              "
          >
            {filteredCategories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        )}

        {/* ==================================
            BOTTOM PROMOTIONAL SECTION
        ================================== */}

        {!loading && !error && categories.length > 0 && (
          <div
            className="
                mt-10 overflow-hidden
                rounded-2xl
                border border-[#D4A64E]/30
                bg-[#0D0D0D]
                p-6 text-center
                text-white
                sm:mt-14 sm:p-10
              "
          >
            <Crown
              size={30}
              className="
                  mx-auto mb-3
                  text-[#D4A64E]
                "
            />

            <p
              className="
                  mb-2 text-[10px]
                  font-semibold uppercase
                  tracking-[0.2em]
                  text-[#D4A64E]
                "
            >
              The Ruby Watch Experience
            </p>

            <h2
              className="
                  font-serif text-2xl
                  font-semibold
                  sm:text-3xl
                "
            >
              Find Something That Defines You
            </h2>

            <p
              className="
                  mx-auto mt-3
                  max-w-lg text-sm
                  leading-relaxed
                  text-white/60
                "
            >
              Explore our collections and discover accessories that complement
              your everyday style.
            </p>

            <Link
              href="/"
              className="
                  mt-6 inline-flex
                  items-center gap-2
                  rounded-lg
                  bg-[#D4A64E]
                  px-6 py-3 text-sm
                  font-semibold
                  text-[#0D0D0D]
                  transition-colors
                  hover:bg-[#E5BB70]
                "
            >
              Continue Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
