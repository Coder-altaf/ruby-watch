"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  Home,
  ChevronRight,
  Search,
  X,
  Award,
  Package,
  RefreshCw,
  Layers3,
} from "lucide-react";

import { getBrands, subscribeBrands } from "@/services/brand.service";

import { getProducts, subscribeProducts } from "@/services/product.service";

import { getCategories } from "@/services/category.service";

import BrandGrid, { type BrandGridItem } from "./BrandGrid";

import FeaturedBrands from "./FeaturedBrands";
import BrandSlider from "./BrandSlider";

import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

type Category = Awaited<ReturnType<typeof getCategories>>[number];

interface BrandsPageState {
  brands: Brand[];
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string | null;
}

interface BrandListItem extends BrandGridItem {
  productCount: number;
  categoryNames: string[];
  categoryIds: string[];
}

// ==========================================
// CONSTANTS
// ==========================================

const ALPHABETS = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), "#"];

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

// ==========================================
// BRAND PRODUCT MATCHING
// ==========================================

export function matchesBrand(product: Product, brand: Brand): boolean {
  if (!product.isActive) {
    return false;
  }

  if (product.brandId) {
    return product.brandId === brand.id;
  }

  return normalizeText(product.brand) === normalizeText(brand.name);
}

// ==========================================
// BRAND ALPHABET
// ==========================================

function getBrandAlphabet(name: string): string {
  const firstLetter = name.trim().charAt(0).toUpperCase();

  return /^[A-Z]$/.test(firstLetter) ? firstLetter : "#";
}

// ==========================================
// MAIN BRANDS PAGE
// ==========================================

export default function BrandsPage() {
  const [state, setState] = useState<BrandsPageState>({
    brands: [],
    products: [],
    categories: [],
    loading: true,
    error: null,
  });

  const [search, setSearch] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("");

  const [selectedAlphabet, setSelectedAlphabet] = useState("All");

  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // LOAD DYNAMIC DATA
  // ========================================

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const loadData = async () => {
      const currentRequest = ++requestId;

      try {
        const [brands, products, categories] = await Promise.all([
          getBrands(),
          getProducts(),
          getCategories(),
        ]);

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setState({
          brands,
          products,
          categories,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setState((previous) => ({
          ...previous,

          loading: false,

          error:
            error instanceof Error ? error.message : "Unable to load brands.",
        }));
      }
    };

    void loadData();

    const unsubscribeBrands = subscribeBrands(() => {
      void loadData();
    });

    const unsubscribeProducts = subscribeProducts(() => {
      void loadData();
    });

    return () => {
      cancelled = true;

      unsubscribeBrands();
      unsubscribeProducts();
    };
  }, [retryCount]);

  // ========================================
  // ACTIVE CATEGORIES
  // ========================================

  const activeCategories = useMemo(
    () => state.categories.filter((category) => category.isActive),
    [state.categories],
  );

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts = useMemo(() => {
    const activeCategoryIds = new Set(
      activeCategories.map((category) => category.id),
    );

    const uniqueProducts = new Map<string, Product>();

    for (const product of state.products) {
      if (
        product.isActive &&
        activeCategoryIds.has(product.categoryId) &&
        !uniqueProducts.has(product.id)
      ) {
        uniqueProducts.set(product.id, product);
      }
    }

    return Array.from(uniqueProducts.values());
  }, [state.products, activeCategories]);

  // ========================================
  // ACTIVE BRANDS
  // ========================================

  const activeBrands = useMemo(() => {
    const uniqueBrands = new Map<string, Brand>();

    for (const brand of state.brands) {
      if (brand.isActive && !uniqueBrands.has(brand.id)) {
        uniqueBrands.set(brand.id, brand);
      }
    }

    return Array.from(uniqueBrands.values());
  }, [state.brands]);

  // ========================================
  // BRAND PRODUCT COUNTS
  // ========================================

  const brandItems = useMemo<BrandListItem[]>(() => {
    return activeBrands
      .map((brand) => {
        const products = activeProducts.filter((product) =>
          matchesBrand(product, brand),
        );

        const assignedCategoryIds = new Set([
          ...(brand.categoryIds ?? []),

          ...products.map((product) => product.categoryId),
        ]);

        const categories = activeCategories.filter((category) =>
          assignedCategoryIds.has(category.id),
        );

        return {
          brand,

          productCount: products.length,

          categoryIds: categories.map((category) => category.id),

          categoryNames: categories.map((category) => category.name),
        };
      })
      .sort(
        (a, b) =>
          a.brand.sortOrder - b.brand.sortOrder ||
          a.brand.name.localeCompare(b.brand.name),
      );
  }, [activeBrands, activeProducts, activeCategories]);

  // ========================================
  // FEATURED BRANDS
  // ========================================

  const featuredBrands = useMemo(
    () => brandItems.filter((item) => item.brand.isFeatured),
    [brandItems],
  );

  // ========================================
  // TOTAL BRAND PRODUCTS
  // ========================================

  const totalBrandProducts = useMemo(
    () =>
      activeProducts.filter((product) =>
        activeBrands.some((brand) => matchesBrand(product, brand)),
      ).length,
    [activeProducts, activeBrands],
  );

  // ========================================
  // CATEGORY BRAND COUNTS
  // ========================================

  const categoryBrandCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const item of brandItems) {
      for (const categoryId of item.categoryIds) {
        counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
      }
    }

    return counts;
  }, [brandItems]);

  // ========================================
  // SEARCH AND CATEGORY FILTER
  // ========================================

  const baseFilteredBrands = useMemo(() => {
    const query = normalizeText(search);

    return brandItems.filter((item) => {
      const { brand } = item;

      if (
        query &&
        ![
          brand.name,
          brand.slug,
          brand.description,
          ...item.categoryNames,
        ].some((value) => normalizeText(value).includes(query))
      ) {
        return false;
      }

      if (selectedCategory && !item.categoryIds.includes(selectedCategory)) {
        return false;
      }

      if (featuredOnly && !brand.isFeatured) {
        return false;
      }

      return true;
    });
  }, [brandItems, search, selectedCategory, featuredOnly]);

  // ========================================
  // AVAILABLE ALPHABETS
  // ========================================

  const availableAlphabets = useMemo(() => {
    return new Set(
      baseFilteredBrands.map((item) => getBrandAlphabet(item.brand.name)),
    );
  }, [baseFilteredBrands]);

  // ========================================
  // ALPHABET FILTER
  // ========================================

  const filteredBrands = useMemo(() => {
    return baseFilteredBrands
      .filter((item) => {
        if (selectedAlphabet === "All") {
          return true;
        }

        return getBrandAlphabet(item.brand.name) === selectedAlphabet;
      })
      .sort((a, b) => a.brand.name.localeCompare(b.brand.name));
  }, [baseFilteredBrands, selectedAlphabet]);

  // ========================================
  // ACTIVE FILTER STATUS
  // ========================================

  const hasActiveFilters =
    Boolean(search.trim()) ||
    Boolean(selectedCategory) ||
    selectedAlphabet !== "All" ||
    featuredOnly;

  // ========================================
  // EVENT HANDLERS
  // ========================================

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setSelectedAlphabet("All");
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedAlphabet("All");
  };

  const handleFeaturedChange = (checked: boolean) => {
    setFeaturedOnly(checked);
    setSelectedAlphabet("All");
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedAlphabet("All");
    setFeaturedOnly(false);
  };

  const handleRetry = () => {
    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // STATISTICS
  // ========================================

  const statistics = [
    {
      title: "Total Brands",
      value: brandItems.length,
      icon: Award,
    },
    {
      title: "Featured Brands",
      value: featuredBrands.length,
      icon: Layers3,
    },
    {
      title: "Brand Products",
      value: totalBrandProducts,
      icon: Package,
    },
  ];

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-[#F5F1EC] py-5 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* BREADCRUMB */}

        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#77716B] sm:text-sm"
        >
          <Link
            href="/"
            className="flex items-center gap-1 transition-colors hover:text-[#800020]"
          >
            <Home size={15} />
            Home
          </Link>

          <ChevronRight size={14} />

          <span aria-current="page" className="font-medium text-[#800020]">
            Brands
          </span>
        </nav>

        {/* =================================
            PREMIUM ALL BRANDS BANNER
        ================================= */}

        <section
          aria-labelledby="brands-hero-title"
          className="relative isolate overflow-hidden rounded-2xl bg-[#0D0D0D] text-center"
        >
          {/* RESPONSIVE BANNER IMAGE */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              aspect-[3/1]
              w-full
              bg-[url('/images/banners/brands-banner.png')]
              bg-contain
              bg-center
              bg-no-repeat
              sm:absolute
              sm:inset-0
              sm:aspect-auto
              sm:h-full
            "
          />

          {/* DARK OVERLAY */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-0
              hidden
              bg-black/25
              sm:block
            "
          />

          {/* HERO CONTENT */}

          <div className="relative z-10 mx-auto space-y-5 px-5 pb-10 pt-4 sm:px-10 sm:py-16 lg:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#D4A64E]">
              The Ruby Watch Collection
            </p>

            <h1
              id="brands-hero-title"
              className="text-3xl font-semibold text-white sm:text-4xl lg:text-5xl"
            >
              Discover Our Brands
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-7 text-white/85">
              Exceptional brands. Timeless style. Explore premium watches,
              accessories and lifestyle collections.
            </p>

            {/* BRAND SEARCH */}

            <div className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-xl border border-white/20 bg-white px-4 transition-shadow focus-within:ring-2 focus-within:ring-[#D4A64E]">
              <Search size={21} className="shrink-0 text-[#A67C32]" />

              <input
                type="search"
                aria-label="Search brands"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search your favourite brand..."
                className="min-w-0 flex-1 bg-transparent py-4 text-sm text-[#0D0D0D] outline-none placeholder:text-[#77716B] [&::-webkit-search-cancel-button]:hidden"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear brand search"
                  onClick={() => handleSearchChange("")}
                  className="shrink-0 rounded-full p-1 text-[#77716B] transition-colors hover:bg-[#F5F1EC] hover:text-[#800020]"
                >
                  <X size={19} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* =================================
            BRAND STATISTICS
        ================================= */}

        {!state.loading && !state.error && (
          <section
            aria-label="Brand statistics"
            className="my-6 grid grid-cols-3 gap-2 sm:gap-4"
          >
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-[#DED9D3] bg-white p-3 text-center transition-shadow hover:shadow-md sm:flex-row sm:gap-4 sm:p-5 sm:text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EC] text-[#A67C32] sm:h-12 sm:w-12">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xl font-bold text-[#0D0D0D] sm:text-2xl">
                      {item.value.toLocaleString("en-IN")}
                    </p>

                    <p className="break-words text-[10px] text-[#77716B] sm:text-sm">
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* =================================
            LOADING AND ERROR
        ================================= */}

        {state.loading || state.error ? (
          <BrandGrid
            items={[]}
            loading={state.loading}
            error={state.error}
            onRetry={handleRetry}
            skeletonCount={8}
            mobileColumns={2}
            tabletColumns={3}
            desktopColumns={4}
            gap="medium"
            className="py-8"
          />
        ) : (
          <>
            {/* FEATURED BRANDS */}

            {!hasActiveFilters && featuredBrands.length > 0 && (
              <FeaturedBrands
                items={featuredBrands}
                title="Featured Brands"
                subtitle="Premium Selection"
                description="Explore our featured brand collections."
                limit={8}
                showTitle={true}
                showDescription={true}
                showViewAll={false}
                showProductCount={true}
                showCategories={true}
                animated={true}
                className="py-8"
              />
            )}

            {/* ALL BRANDS */}

            <section id="all-brands" className="scroll-mt-32 space-y-6 py-8">
              {/* SECTION HEADER */}

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32]">
                  Find Your Favourite
                </p>

                <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
                  All Brands
                </h2>

                <p className="text-sm text-[#77716B]">
                  Browse brands across our product categories.
                </p>
              </div>

              {/* BRAND FILTERS */}

              <div className="space-y-5 rounded-2xl border border-[#DED9D3] bg-white p-4 sm:p-5">
                {/* CATEGORY FILTER */}

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#0D0D0D]">
                    Shop by Category
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={!selectedCategory}
                      onClick={() => handleCategoryChange("")}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors ${
                        !selectedCategory
                          ? "border-[#800020] bg-[#800020] text-white"
                          : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                      }`}
                    >
                      All Categories
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          !selectedCategory ? "bg-white/20" : "bg-[#F5F1EC]"
                        }`}
                      >
                        {brandItems.length}
                      </span>
                    </button>

                    {activeCategories.map((category) => {
                      const selected = selectedCategory === category.id;

                      const count = categoryBrandCounts.get(category.id) ?? 0;

                      return (
                        <button
                          key={category.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleCategoryChange(category.id)}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors ${
                            selected
                              ? "border-[#800020] bg-[#800020] text-white"
                              : "border-[#DED9D3] text-[#77716B] hover:border-[#800020]"
                          }`}
                        >
                          {category.name}

                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                              selected ? "bg-white/20" : "bg-[#F5F1EC]"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ALPHABET FILTER */}

                <div className="space-y-3 border-t border-[#DED9D3] pt-5">
                  <h3 className="text-sm font-semibold text-[#0D0D0D]">
                    Browse Alphabetically
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    {ALPHABETS.map((letter) => {
                      const selected = selectedAlphabet === letter;

                      const disabled =
                        letter !== "All" &&
                        !availableAlphabets.has(letter) &&
                        !selected;

                      return (
                        <button
                          key={letter}
                          type="button"
                          disabled={disabled}
                          aria-pressed={selected}
                          aria-label={
                            letter === "All"
                              ? "Show all brands"
                              : `Brands starting with ${letter}`
                          }
                          onClick={() => setSelectedAlphabet(letter)}
                          className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors ${
                            selected
                              ? "border-[#800020] bg-[#800020] text-white"
                              : "border-[#DED9D3] bg-white text-[#77716B] hover:border-[#800020]"
                          } disabled:cursor-not-allowed disabled:opacity-30`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* FEATURED FILTER */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED9D3] pt-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[#77716B]">
                    <input
                      type="checkbox"
                      checked={featuredOnly}
                      onChange={(event) =>
                        handleFeaturedChange(event.target.checked)
                      }
                      className="h-4 w-4 accent-[#800020]"
                    />
                    Featured Brands Only
                  </label>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#800020] transition-colors hover:bg-[#F5F1EC]"
                    >
                      <RefreshCw size={14} />
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {/* ACTIVE FILTERS */}

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-medium text-[#77716B]">
                    Active Filters:
                  </span>

                  {search.trim() && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange("")}
                      aria-label="Remove search filter"
                      className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#DED9D3] bg-white px-3 py-2 text-xs text-[#800020]"
                    >
                      <span className="max-w-[180px] truncate">
                        Search: {search}
                      </span>

                      <X size={13} className="shrink-0" />
                    </button>
                  )}

                  {selectedCategory && (
                    <button
                      type="button"
                      onClick={() => handleCategoryChange("")}
                      aria-label="Remove category filter"
                      className="inline-flex items-center gap-2 rounded-full border border-[#DED9D3] bg-white px-3 py-2 text-xs text-[#800020]"
                    >
                      {activeCategories.find(
                        (category) => category.id === selectedCategory,
                      )?.name ?? "Category"}

                      <X size={13} />
                    </button>
                  )}

                  {selectedAlphabet !== "All" && (
                    <button
                      type="button"
                      onClick={() => setSelectedAlphabet("All")}
                      aria-label="Remove alphabet filter"
                      className="inline-flex items-center gap-2 rounded-full border border-[#DED9D3] bg-white px-3 py-2 text-xs text-[#800020]"
                    >
                      Alphabet: {selectedAlphabet}
                      <X size={13} />
                    </button>
                  )}

                  {featuredOnly && (
                    <button
                      type="button"
                      onClick={() => handleFeaturedChange(false)}
                      aria-label="Remove featured filter"
                      className="inline-flex items-center gap-2 rounded-full border border-[#DED9D3] bg-white px-3 py-2 text-xs text-[#800020]"
                    >
                      Featured
                      <X size={13} />
                    </button>
                  )}
                </div>
              )}

              {/* RESULT COUNT */}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p aria-live="polite" className="text-sm text-[#77716B]">
                  Showing{" "}
                  <span className="font-semibold text-[#800020]">
                    {filteredBrands.length}
                  </span>{" "}
                  of {brandItems.length} brands
                </p>

                <span className="text-xs text-[#77716B]">
                  Sorted by Name (A–Z)
                </span>
              </div>

              {/* BRAND GRID */}

              <BrandGrid
                items={filteredBrands}
                mobileColumns={2}
                tabletColumns={3}
                desktopColumns={4}
                gap="medium"
                animated={true}
                emptyTitle="No Brands Found"
                emptyDescription="Try a different search keyword or clear your selected filters."
                emptyActionLabel="Clear All Filters"
                onEmptyAction={hasActiveFilters ? clearFilters : undefined}
                cardProps={{
                  variant: "default",
                  showDescription: true,
                  showProductCount: true,
                  showCategories: true,
                  showFeaturedBadge: true,
                }}
              />
            </section>

            {/* BRAND SLIDER */}

            {!hasActiveFilters && brandItems.length > 0 && (
              <BrandSlider
                items={brandItems}
                title="Explore Our Brands"
                subtitle="Discover More"
                description="Find premium brands and discover your favourite products."
                limit={12}
                featuredOnly={false}
                autoPlay={true}
                autoPlayInterval={3500}
                showTitle={true}
                showDescription={true}
                showViewAll={false}
                showNavigation={true}
                showProgress={true}
                showProductCount={true}
                animated={true}
                className="border-t border-[#DED9D3] py-8 sm:py-12"
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
