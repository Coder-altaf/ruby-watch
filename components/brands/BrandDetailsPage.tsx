"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  Home,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  SearchX,
  Award,
} from "lucide-react";

import { getBrands, subscribeBrands } from "@/services/brand.service";

import { getProducts, subscribeProducts } from "@/services/product.service";

import { getCategories } from "@/services/category.service";

import BrandBanner from "./BrandBanner";

import BrandProducts, { getBrandProducts } from "./BrandProducts";

import BrandSlider from "./BrandSlider";

import type { BrandGridItem } from "./BrandGrid";

import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// DYNAMIC BRAND DETAILS PAGE
// ==========================================

// ==========================================
// TYPES
// ==========================================

export interface BrandDetailsPageProps {
  slug: string;
}

type Category = Awaited<ReturnType<typeof getCategories>>[number];

type PageStatus = "loading" | "ready" | "not-found" | "error";

interface BrandDetailsState {
  slug: string;
  status: PageStatus;
  brand: Brand | null;
  brands: Brand[];
  products: Product[];
  categories: Category[];
  error: string | null;
}

// ==========================================
// INITIAL STATE
// ==========================================

function createInitialState(slug: string): BrandDetailsState {
  return {
    slug,
    status: "loading",
    brand: null,
    brands: [],
    products: [],
    categories: [],
    error: null,
  };
}

// ==========================================
// NORMALIZE SLUG
// ==========================================

function normalizeSlug(value: string): string {
  let decoded = value;

  try {
    decoded = decodeURIComponent(value);
  } catch {
    decoded = value;
  }

  return decoded.trim().toLowerCase();
}

// ==========================================
// LOADING SKELETON
// ==========================================

export function BrandDetailsSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading brand details"
      className="min-h-screen bg-[#F5F1EC] py-5 sm:py-8 lg:py-10"
    >
      <div className="mx-auto w-full max-w-[1440px] animate-pulse px-4 sm:px-6 lg:px-10">
        {/* BREADCRUMB */}

        <div className="mb-6 flex items-center gap-3">
          <div className="h-4 w-12 rounded bg-[#DED9D3]" />

          <div className="h-4 w-16 rounded bg-[#DED9D3]" />

          <div className="h-4 w-24 rounded bg-[#DED9D3]" />
        </div>

        {/* BRAND BANNER */}

        <div className="grid items-center gap-8 rounded-3xl bg-[#0D0D0D] p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:p-16">
          <div className="space-y-6">
            <div className="h-3 w-40 rounded bg-white/10" />

            <div className="h-12 w-3/4 rounded-xl bg-white/10 sm:h-16" />

            <div className="h-8 w-1/2 rounded-lg bg-white/10" />

            <div className="space-y-3">
              <div className="h-4 w-full rounded bg-white/10" />

              <div className="h-4 w-5/6 rounded bg-white/10" />

              <div className="h-4 w-2/3 rounded bg-white/10" />
            </div>

            <div className="flex gap-3">
              <div className="h-16 w-28 rounded-xl bg-white/10" />

              <div className="h-16 w-28 rounded-xl bg-white/10" />
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="h-12 w-40 rounded-xl bg-white/10" />

              <div className="h-12 w-32 rounded-xl bg-white/10" />
            </div>
          </div>

          <div className="mx-auto h-52 w-full max-w-sm rounded-2xl bg-white/10 sm:h-64" />
        </div>

        {/* PRODUCTS SECTION */}

        <div className="space-y-6 py-10">
          <div className="h-8 w-56 max-w-full rounded-lg bg-[#DED9D3]" />

          <div className="h-4 w-80 max-w-full rounded bg-[#DED9D3]" />

          {/* FILTER TOOLBAR */}

          <div className="flex flex-wrap gap-3 rounded-2xl border border-[#DED9D3] bg-white p-4">
            <div className="h-12 min-w-32 flex-1 rounded-xl bg-[#F5F1EC]" />

            <div className="h-12 w-36 rounded-xl bg-[#F5F1EC]" />

            <div className="h-12 w-24 rounded-xl bg-[#F5F1EC]" />
          </div>

          {/* PRODUCT SKELETONS */}

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-[#DED9D3] bg-white"
              >
                <div className="aspect-square bg-[#EAE5DF]" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-16 rounded bg-[#EAE5DF]" />

                  <div className="h-4 w-full rounded bg-[#EAE5DF]" />

                  <div className="h-4 w-2/3 rounded bg-[#EAE5DF]" />

                  <div className="h-9 rounded-lg bg-[#EAE5DF]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// NOT FOUND / ERROR COMPONENT
// ==========================================

interface BrandPageMessageProps {
  type: "not-found" | "error";
  message?: string;
  onRetry?: () => void;
}

function BrandPageMessage({ type, message, onRetry }: BrandPageMessageProps) {
  const isError = type === "error";

  const Icon = isError ? AlertCircle : SearchX;

  return (
    <main className="min-h-[75vh] bg-[#F5F1EC] py-6 sm:py-10">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* BREADCRUMB */}

        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#77716B] sm:text-sm"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#800020]"
          >
            <Home size={15} />
            Home
          </Link>

          <ChevronRight size={14} />

          <Link href="/brands" className="hover:text-[#800020]">
            Brands
          </Link>

          <ChevronRight size={14} />

          <span aria-current="page" className="font-medium text-[#800020]">
            {isError ? "Unable to Load" : "Brand Not Found"}
          </span>
        </nav>

        {/* MESSAGE CARD */}

        <div
          role={isError ? "alert" : undefined}
          className="mx-auto max-w-2xl rounded-3xl border border-[#DED9D3] bg-white px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16"
        >
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#F5F1EC]">
            <Icon size={42} strokeWidth={1.5} className="text-[#800020]" />
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
            Ruby Watch Collection
          </p>

          <h1 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl">
            {isError ? "Unable to Load Brand" : "Brand Not Found"}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#77716B]">
            {message ||
              (isError
                ? "Something went wrong while loading the brand collection. Please try again."
                : "The brand you are looking for is currently unavailable or may have been removed.")}
          </p>

          {/* ACTION BUTTONS */}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            {isError && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#800020] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#650019]"
              >
                <RefreshCw size={17} />
                Try Again
              </button>
            )}

            <Link
              href="/brands"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#800020] px-6 py-3.5 text-sm font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white"
            >
              <ArrowLeft size={17} />
              Explore All Brands
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED9D3] px-6 py-3.5 text-sm font-medium text-[#77716B] hover:border-[#800020] hover:text-[#800020]"
            >
              Back to Home
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// MAIN BRAND DETAILS PAGE
// ==========================================

export default function BrandDetailsPage({ slug }: BrandDetailsPageProps) {
  const normalizedSlug = normalizeSlug(slug);

  const [state, setState] = useState<BrandDetailsState>(() =>
    createInitialState(normalizedSlug),
  );

  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // LOAD DYNAMIC BRAND DATA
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

        // PREVENT STALE REQUESTS

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        // FIND ACTIVE BRAND

        const brand =
          brands.find(
            (item) =>
              item.isActive && normalizeSlug(item.slug) === normalizedSlug,
          ) ?? null;

        // BRAND NOT FOUND

        if (!brand) {
          setState({
            slug: normalizedSlug,
            status: "not-found",
            brand: null,
            brands,
            products,
            categories,
            error: null,
          });

          return;
        }

        // SUCCESS

        setState({
          slug: normalizedSlug,
          status: "ready",
          brand,
          brands,
          products,
          categories,
          error: null,
        });
      } catch (error) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setState({
          ...createInitialState(normalizedSlug),

          status: "error",

          error:
            error instanceof Error
              ? error.message
              : "Unable to load brand details.",
        });
      }
    };

    void loadData();

    // ======================================
    // LIVE BRAND UPDATES
    // ======================================

    const unsubscribeBrands = subscribeBrands(() => {
      void loadData();
    });

    // ======================================
    // LIVE PRODUCT UPDATES
    // ======================================

    const unsubscribeProducts = subscribeProducts(() => {
      void loadData();
    });

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      cancelled = true;

      unsubscribeBrands();

      unsubscribeProducts();
    };
  }, [normalizedSlug, retryCount]);

  // ========================================
  // ACTIVE CATEGORIES
  // ========================================

  const activeCategories = useMemo(
    () => state.categories.filter((category) => category.isActive),
    [state.categories],
  );

  // ========================================
  // ACTIVE CATEGORY IDS
  // ========================================

  const activeCategoryIds = useMemo(
    () => new Set(activeCategories.map((category) => category.id)),
    [activeCategories],
  );

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts = useMemo(() => {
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
  }, [state.products, activeCategoryIds]);

  // ========================================
  // CURRENT BRAND PRODUCTS
  // ========================================

  const brandProducts = useMemo(() => {
    if (!state.brand) {
      return [];
    }

    return getBrandProducts(activeProducts, state.brand);
  }, [activeProducts, state.brand]);

  // ========================================
  // BRAND CATEGORY NAMES
  // ========================================

  const categoryNames = useMemo(() => {
    if (!state.brand) {
      return [];
    }

    const categoryIds = new Set([
      ...(state.brand.categoryIds ?? []),

      ...brandProducts.map((product) => product.categoryId),
    ]);

    return Array.from(
      new Set(
        activeCategories
          .filter((category) => categoryIds.has(category.id))
          .map((category) => category.name),
      ),
    );
  }, [state.brand, brandProducts, activeCategories]);

  // ========================================
  // RELATED BRANDS
  // ========================================

  const relatedBrands = useMemo<BrandGridItem[]>(() => {
    const currentBrand = state.brand;

    if (!currentBrand) {
      return [];
    }

    const currentCategoryIds = new Set([
      ...(currentBrand.categoryIds ?? []),

      ...brandProducts.map((product) => product.categoryId),
    ]);

    const uniqueBrands = new Map<string, Brand>();

    for (const brand of state.brands) {
      if (
        brand.isActive &&
        brand.id !== currentBrand.id &&
        !uniqueBrands.has(brand.id)
      ) {
        uniqueBrands.set(brand.id, brand);
      }
    }

    return Array.from(uniqueBrands.values())

      .map((brand) => {
        const products = getBrandProducts(activeProducts, brand);

        const brandCategoryIds = new Set([
          ...(brand.categoryIds ?? []),

          ...products.map((product) => product.categoryId),
        ]);

        const categories = activeCategories.filter((category) =>
          brandCategoryIds.has(category.id),
        );

        const matchingCategories = categories.filter((category) =>
          currentCategoryIds.has(category.id),
        ).length;

        const score = matchingCategories * 10 + Number(brand.isFeatured) * 5;

        return {
          brand,

          productCount: products.length,

          categoryNames: categories.map((category) => category.name),

          categoryIds: categories.map((category) => category.id),

          score,
        };
      })

      .filter((item) => item.productCount > 0)

      .sort(
        (a, b) =>
          b.score - a.score ||
          b.productCount - a.productCount ||
          a.brand.sortOrder - b.brand.sortOrder ||
          a.brand.name.localeCompare(b.brand.name),
      )

      .slice(0, 12);
  }, [
    state.brand,
    state.brands,
    brandProducts,
    activeProducts,
    activeCategories,
  ]);

  // ========================================
  // RETRY HANDLER
  // ========================================

  const handleRetry = () => {
    setState(createInitialState(normalizedSlug));

    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (state.slug !== normalizedSlug || state.status === "loading") {
    return <BrandDetailsSkeleton />;
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (state.status === "error") {
    return <BrandPageMessage type="error" onRetry={handleRetry} />;
  }

  // ========================================
  // NOT FOUND STATE
  // ========================================

  if (state.status === "not-found" || !state.brand) {
    return <BrandPageMessage type="not-found" />;
  }

  const brand = state.brand;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-[#F5F1EC] py-5 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* ===============================
            DYNAMIC BRAND BANNER
        =============================== */}
<BrandBanner
  key={`banner-${brand.id}`}
  brand={brand}
  bannerImage={brand.banner}
  productCount={brandProducts.length}
  categoryNames={categoryNames}
  showBreadcrumb={true}
  showDescription={true}
  showProductCount={true}
  showCategories={true}
  showFeaturedBadge={true}
  showShopButton={true}
  showBackButton={true}
  productsSectionId="brand-products"
  animated={true}
/>

        {/* ===============================
            DYNAMIC BRAND PRODUCTS
            WITH ADVANCED FILTERS
        =============================== */}

        <BrandProducts
          key={`products-${brand.id}`}
          brand={brand}
          products={brandProducts}
          title={`${brand.name} Products`}
          description={`Explore our ${brand.name} collection and discover products across your favourite categories.`}
          pageSize={12}
          showTitle={true}
          showSearch={true}
          showCategoryFilter={true}
          showFilters={true}
          showSorting={true}
          showViewToggle={true}
          showPagination={true}
          animated={true}
        />

        {/* ===============================
            RELATED BRANDS
        =============================== */}

        {relatedBrands.length > 0 && (
          <BrandSlider
            key={`related-${brand.id}`}
            items={relatedBrands}
            title="Explore Other Brands"
            subtitle="You May Also Like"
            description="Discover more brands and collections that match your style."
            limit={12}
            featuredOnly={false}
            autoPlay={true}
            autoPlayInterval={4000}
            showTitle={true}
            showDescription={true}
            showViewAll={true}
            showNavigation={true}
            showProgress={true}
            showProductCount={true}
            animated={true}
            className="border-t border-[#DED9D3]"
          />
        )}

        {/* ===============================
            EXPLORE ALL BRANDS
        =============================== */}

        <section className="mt-6 overflow-hidden rounded-2xl border border-[#DED9D3] bg-white px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F5F1EC]">
                <Award size={30} strokeWidth={1.5} className="text-[#A67C32]" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-[#0D0D0D] sm:text-2xl">
                  Discover More Collections
                </h2>

                <p className="text-sm leading-6 text-[#77716B]">
                  Explore all brands and find products that complement your
                  lifestyle.
                </p>
              </div>
            </div>

            <Link
              href="/brands"
              className="group inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-[#800020] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#650019] sm:w-auto"
            >
              View All Brands
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export { BrandDetailsPage };
