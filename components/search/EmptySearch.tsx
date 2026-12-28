"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  Search,
  SearchX,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  ShoppingBag,
  Lightbulb,
} from "lucide-react";

import PopularSearches from "./PopularSearches";

import RecentSearches from "./RecentSearches";

import ProductGrid from "@/components/products/ProductGrid";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.12.09 - EMPTY SEARCH UI
// ==========================================

type EmptySearchVariant = "initial" | "no-results" | "filtered";

// ==========================================
// TYPES
// ==========================================

interface EmptySearchProps {
  variant?: EmptySearchVariant;

  query?: string;

  title?: string;

  description?: string;

  suggestions?: string[];

  recommendedProducts?: Product[];

  recommendationLimit?: number;

  showPopularSearches?: boolean;

  showRecentSearches?: boolean;

  showRecommendations?: boolean;

  showContinueShopping?: boolean;

  onSearch?: (query: string) => void;

  onClearSearch?: () => void;

  onClearFilters?: () => void;

  className?: string;
}

// ==========================================
// EMPTY STATE CONFIGURATION
// ==========================================

const EMPTY_STATE_CONFIG = {
  initial: {
    icon: Search,

    title: "What Are You Looking For?",

    description:
      "Discover premium watches, accessories and lifestyle products. Search by product name, brand or category.",
  },

  "no-results": {
    icon: SearchX,

    title: "No Products Found",

    description:
      "We couldn't find any products matching your search. Try a different keyword or explore our collections.",
  },

  filtered: {
    icon: SlidersHorizontal,

    title: "No Matching Products",

    description:
      "No products match your selected filters. Try changing or clearing your filters.",
  },
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function EmptySearch({
  variant = "initial",

  query = "",

  title,

  description,

  suggestions = [],

  recommendedProducts = [],

  recommendationLimit = 4,

  showPopularSearches = true,

  showRecentSearches = true,

  showRecommendations = true,

  showContinueShopping = true,

  onSearch,

  onClearSearch,

  onClearFilters,

  className = "",
}: EmptySearchProps) {
  const router = useRouter();

  const config = EMPTY_STATE_CONFIG[variant];

  const Icon = config.icon;

  const cleanQuery = query.trim();

  // ========================================
  // SEARCH SUGGESTIONS
  // ========================================

  const uniqueSuggestions = Array.from(
    new Map(
      suggestions
        .map((item) => item.trim())
        .filter(
          (item) =>
            item.length > 0 && item.toLowerCase() !== cleanQuery.toLowerCase(),
        )
        .map((item) => [item.toLowerCase(), item]),
    ).values(),
  ).slice(0, 5);

  // ========================================
  // RECOMMENDED PRODUCTS
  // ========================================

  const safeLimit = Number.isFinite(recommendationLimit)
    ? Math.max(0, Math.min(12, Math.floor(recommendationLimit)))
    : 4;

  const recommendations = Array.from(
    new Map(
      recommendedProducts
        .filter((product) => product.isActive)
        .map((product) => [product.id, product]),
    ).values(),
  ).slice(0, safeLimit);

  // ========================================
  // SEARCH HANDLER
  // ========================================

  const handleSearch = (value: string) => {
    const searchQuery = value.trim();

    if (!searchQuery) return;

    if (onSearch) {
      onSearch(searchQuery);

      return;
    }

    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  // ========================================
  // CLEAR SEARCH
  // ========================================

  const handleClearSearch = () => {
    if (onClearSearch) {
      onClearSearch();

      return;
    }

    router.push("/search");
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label="Search empty state"
      className={`
        w-full min-w-0 space-y-8
        ${className}
      `}
    >
      {/* =====================================
          MAIN EMPTY STATE CARD
      ===================================== */}

      <div
        className="
          relative overflow-hidden
          rounded-2xl border border-[#DED9D3]
          bg-white px-5 py-10 text-center
          sm:px-10 sm:py-14
        "
      >
        {/* DECORATION */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-24 -top-24 h-64 w-64
            rounded-full bg-[#D4A64E]/10
            blur-3xl
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-24 -left-24 h-64 w-64
            rounded-full bg-[#800020]/5
            blur-3xl
          "
        />

        <div className="relative space-y-5">
          {/* ICON */}

          <div
            className="
              mx-auto flex h-24 w-24
              items-center justify-center
              rounded-full border
              border-[#D4A64E]/20
              bg-[#F5F1EC]
              text-[#A67C32]
              sm:h-28 sm:w-28
            "
          >
            <Icon size={44} strokeWidth={1.5} />
          </div>

          {/* LABEL */}

          <p
            className="
              text-[10px] font-semibold
              uppercase tracking-[0.3em]
              text-[#A67C32]
            "
          >
            Ruby Watch
          </p>

          {/* TITLE */}

          <h2
            className="
              text-2xl font-semibold
              text-[#0D0D0D]
              sm:text-3xl
            "
          >
            {title ?? config.title}
          </h2>

          {/* SEARCH QUERY */}

          {variant === "no-results" && cleanQuery && (
            <div
              className="
                  mx-auto inline-flex
                  max-w-full items-center
                  gap-2 rounded-full
                  bg-[#F5F1EC]
                  px-4 py-2
                "
            >
              <Search
                size={15}
                className="
                    shrink-0 text-[#A67C32]
                  "
              />

              <span
                className="
                    break-all text-sm
                    font-medium text-[#800020]
                  "
              >
                &quot;{cleanQuery}&quot;
              </span>
            </div>
          )}

          {/* DESCRIPTION */}

          <p
            className="
              mx-auto max-w-lg text-sm
              leading-7 text-[#77716B]
            "
          >
            {description ?? config.description}
          </p>

          {/* =================================
              SPELLING SUGGESTIONS
          ================================= */}

          {variant === "no-results" && uniqueSuggestions.length > 0 && (
            <div
              className="
                  mx-auto max-w-lg
                  space-y-4 rounded-xl
                  border border-[#D4A64E]/30
                  bg-[#F5F1EC] p-5
                "
            >
              <div
                className="
                    flex items-center
                    justify-center gap-2
                  "
              >
                <Lightbulb size={18} className="text-[#A67C32]" />

                <h3
                  className="
                      text-sm font-semibold
                      text-[#0D0D0D]
                    "
                >
                  Did you mean?
                </h3>
              </div>

              <div
                className="
                    flex flex-wrap
                    justify-center gap-2
                  "
              >
                {uniqueSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSearch(suggestion)}
                    className="
                          rounded-full border
                          border-[#DED9D3]
                          bg-white px-4 py-2
                          text-xs font-medium
                          text-[#800020]
                          transition-colors
                          hover:border-[#800020]
                          hover:bg-[#800020]
                          hover:text-white
                        "
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}

          <div
            className="
              flex flex-wrap items-center
              justify-center gap-3 pt-2
            "
          >
            {/* CLEAR FILTERS */}

            {variant === "filtered" && onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="
                    inline-flex items-center
                    justify-center gap-2
                    rounded-xl bg-[#800020]
                    px-6 py-3.5
                    text-sm font-semibold
                    text-white transition-colors
                    hover:bg-[#650019]
                  "
              >
                <RotateCcw size={16} />
                Clear Filters
              </button>
            )}

            {/* CLEAR SEARCH */}

            {variant !== "initial" && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="
                  inline-flex items-center
                  justify-center gap-2
                  rounded-xl border
                  border-[#DED9D3]
                  bg-white px-6 py-3.5
                  text-sm font-semibold
                  text-[#77716B]
                  transition-colors
                  hover:border-[#800020]
                  hover:text-[#800020]
                "
              >
                <Search size={16} />
                Search Again
              </button>
            )}

            {/* CONTINUE SHOPPING */}

            {showContinueShopping && (
              <Link
                href="/"
                className="
                  inline-flex items-center
                  justify-center gap-2
                  rounded-xl bg-[#0D0D0D]
                  px-6 py-3.5
                  text-sm font-semibold
                  text-white transition-colors
                  hover:bg-[#800020]
                "
              >
                <ShoppingBag size={16} />
                Continue Shopping
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* =====================================
          RECENT SEARCHES
      ===================================== */}

      {showRecentSearches && variant !== "filtered" && (
        <RecentSearches
          variant="default"
          limit={8}
          showTitle={true}
          showClearAll={true}
          showEmptyState={false}
          onSearch={handleSearch}
        />
      )}

      {/* =====================================
          POPULAR SEARCHES
      ===================================== */}

      {showPopularSearches && variant !== "filtered" && (
        <PopularSearches
          title="Explore Popular Searches"
          description="Discover more products from our collections"
          variant="default"
          limit={8}
          showTitle={true}
          showDescription={true}
          onSearch={handleSearch}
        />
      )}

      {/* =====================================
          RECOMMENDED PRODUCTS
      ===================================== */}

      {showRecommendations && recommendations.length > 0 && (
        <section className="space-y-6">
          <div className="space-y-2">
            <p
              className="
                  text-xs font-semibold
                  uppercase tracking-[0.2em]
                  text-[#A67C32]
                "
            >
              Handpicked For You
            </p>

            <h2
              className="
                  text-2xl font-semibold
                  text-[#0D0D0D]
                  sm:text-3xl
                "
            >
              You May Also Like
            </h2>

            <p
              className="
                  text-sm text-[#77716B]
                "
            >
              Explore more from our premium product collection.
            </p>
          </div>

          <ProductGrid
            products={recommendations}
            mobileColumns={2}
            tabletColumns={3}
            desktopColumns={4}
            gap="medium"
            animated={true}
            cardProps={{
              showWishlist: true,
              showAddToCart: true,
              showQuickView: false,
              showDescription: false,
              showStock: false,
            }}
          />
        </section>
      )}
    </section>
  );
}
