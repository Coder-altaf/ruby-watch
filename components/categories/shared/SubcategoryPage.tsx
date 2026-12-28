"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
  ChevronRight,
  Home,
  PackageSearch,
  RefreshCw,
} from "lucide-react";

import CategoryBanner from "@/components/categories/shared/CategoryBanner";
import SubcategoryList from "@/components/categories/shared/SubcategoryList";
import SubcategoryProducts from "@/components/categories/shared/SubcategoryProducts";

import {
  getCategoryBySlug,
  subscribeCategories,
} from "@/services/category.service";

import {
  getSubcategoryBySlug,
  subscribeSubcategories,
} from "@/services/subcategory.service";

import { allProducts } from "@/data/products";

import type { Category } from "@/types/category";
import type { Subcategory } from "@/types/subcategory";

// ==========================================
// TYPES
// ==========================================

export interface SubcategoryPageProps {
  categorySlug: string;
  subcategorySlug: string;

  children?: ReactNode;

  productCount?: number;
  fallbackImage?: string;

  showBanner?: boolean;
  showBreadcrumb?: boolean;
  showRelatedSubcategories?: boolean;
  showProductCount?: boolean;
  showProductHeading?: boolean;

  bannerHeight?: "compact" | "standard" | "large";

  productTitle?: string;
  productDescription?: string;

  pageSize?: number;

  showFilters?: boolean;
  showSorting?: boolean;
  showPagination?: boolean;

  className?: string;
}

interface SubcategoryPageState {
  category: Category | null;
  subcategory: Subcategory | null;
  loading: boolean;
  error: string | null;
}

// ==========================================
// MAIN WRAPPER
// ==========================================

export default function SubcategoryPage(
  props: SubcategoryPageProps
) {
  const categorySlug = props.categorySlug
    .trim()
    .toLowerCase();

  const subcategorySlug = props.subcategorySlug
    .trim()
    .toLowerCase();

  return (
    <SubcategoryPageContent
      key={`${categorySlug}/${subcategorySlug}`}
      {...props}
      categorySlug={categorySlug}
      subcategorySlug={subcategorySlug}
    />
  );
}

// ==========================================
// MAIN PAGE CONTENT
// ==========================================

function SubcategoryPageContent({
  categorySlug,
  subcategorySlug,
  children,
  productCount,
  fallbackImage,

  showBanner = true,
  showBreadcrumb = true,
  showRelatedSubcategories = true,
  showProductCount = true,
  showProductHeading = true,

  bannerHeight = "compact",

  productTitle,
  productDescription,

  pageSize = 12,

  showFilters = true,
  showSorting = true,
  showPagination = true,

  className = "",
}: SubcategoryPageProps) {
  // ========================================
  // STATE
  // ========================================

  const [state, setState] =
    useState<SubcategoryPageState>({
      category: null,
      subcategory: null,
      loading: true,
      error: null,
    });

  const [retryKey, setRetryKey] = useState(0);

  // ========================================
  // FETCH CATEGORY AND SUBCATEGORY
  // ========================================

  useEffect(() => {
    let mounted = true;
    let requestId = 0;

    async function loadData() {
      const currentRequest = ++requestId;

      setState((previous) => ({
        ...previous,
        loading:
          !previous.category ||
          !previous.subcategory,
        error: null,
      }));

      try {
        const [category, subcategory] =
          await Promise.all([
            getCategoryBySlug(categorySlug),

            getSubcategoryBySlug(
              categorySlug,
              subcategorySlug
            ),
          ]);

        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        const validSubcategory =
          category &&
          subcategory &&
          category.isActive &&
          subcategory.isActive &&
          subcategory.categoryId === category.id
            ? subcategory
            : null;

        setState({
          category,
          subcategory: validSubcategory,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        setState({
          category: null,
          subcategory: null,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load collection.",
        });
      }
    }

    void loadData();

    const unsubscribeCategories =
      subscribeCategories(() => {
        void loadData();
      });

    const unsubscribeSubcategories =
      subscribeSubcategories(() => {
        void loadData();
      });

    return () => {
      mounted = false;

      unsubscribeCategories();
      unsubscribeSubcategories();
    };
  }, [categorySlug, subcategorySlug, retryKey]);

  // ========================================
  // RESOLVE STATE
  // ========================================

  const {
    category,
    subcategory,
    loading,
    error,
  } = state;

  // ========================================
  // PRODUCT COUNT
  // ========================================

  const actualProductCount = useMemo(() => {
    if (!category || !subcategory) {
      return 0;
    }

    return allProducts.filter(
      (product) =>
        product.isActive &&
        product.categoryId === category.id &&
        product.subcategoryId === subcategory.id
    ).length;
  }, [category, subcategory]);

  const resolvedProductCount =
    productCount ?? actualProductCount;

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading collection"
        className="
          mx-auto w-full max-w-[1440px]
          space-y-3 px-3 py-4
          sm:px-5 lg:px-8
        "
      >
        <div
          className="
            h-3 w-40 max-w-full
            animate-pulse rounded bg-gray-200
          "
        />

        {showBanner && (
          <div
            className="
              h-40 animate-pulse rounded-xl
              bg-[#F5F1EC] sm:h-48
            "
          />
        )}

        <div
          className="
            h-5 w-48 max-w-full
            animate-pulse rounded bg-gray-200
          "
        />

        <div
          className="
            grid grid-cols-2 gap-3
            md:grid-cols-3 xl:grid-cols-4
          "
        >
          {Array.from({ length: 8 }).map(
            (_, index) => (
              <div
                key={index}
                className="
                  min-w-0 overflow-hidden rounded-xl
                  border border-[#DED9D3] bg-white
                "
              >
                <div
                  className="
                    aspect-square animate-pulse
                    bg-[#F5F1EC]
                  "
                />

                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-gray-200" />

                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <div
        role="alert"
        className="
          mx-auto flex min-h-64 max-w-lg
          flex-col items-center justify-center
          px-4 py-7 text-center
        "
      >
        <div
          className="
            mb-3 flex h-14 w-14 items-center
            justify-center rounded-full
            bg-[#F5F1EC] text-[#800020]
          "
        >
          <PackageSearch size={27} />
        </div>

        <h1 className="font-serif text-xl font-semibold sm:text-2xl">
          Unable to Load Collection
        </h1>

        <p className="mt-2 max-w-full break-words text-sm text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetryKey((previous) => previous + 1)
          }
          className="
            mt-4 inline-flex min-h-10
            items-center justify-center gap-2
            rounded-lg bg-[#800020]
            px-4 py-2 text-sm font-medium
            text-white hover:bg-[#590016]
          "
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  // ========================================
  // NOT FOUND STATE
  // ========================================

  if (
    !category ||
    !subcategory ||
    !category.isActive ||
    !subcategory.isActive
  ) {
    return (
      <div
        className="
          mx-auto flex min-h-64 max-w-lg
          flex-col items-center justify-center
          px-4 py-7 text-center
        "
      >
        <div
          className="
            mb-3 flex h-14 w-14
            items-center justify-center
            rounded-full bg-[#F5F1EC]
            text-[#800020]
          "
        >
          <PackageSearch size={28} />
        </div>

        <h1 className="font-serif text-xl font-semibold sm:text-2xl">
          Collection Not Found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          This collection is currently unavailable.
        </p>

        <Link
          href={
            category?.isActive
              ? `/${category.slug}`
              : "/categories"
          }
          className="
            mt-4 inline-flex min-h-10 items-center
            justify-center gap-2 rounded-lg
            bg-[#800020] px-4 py-2
            text-sm font-medium text-white
            hover:bg-[#590016]
          "
        >
          <ArrowLeft size={15} />

          {category?.isActive
            ? `Back to ${category.name}`
            : "Explore Categories"}
        </Link>
      </div>
    );
  }

  // ========================================
  // DYNAMIC CONTENT
  // ========================================

  const resolvedTitle =
    productTitle || `Explore ${subcategory.name}`;

  const resolvedDescription =
    productDescription ||
    subcategory.description ||
    `Discover our collection of ${subcategory.name.toLowerCase()}.`;

  // ========================================
  // SUBCATEGORY FALLBACK VALIDATION
  // NO PARENT CATEGORY BANNER
  // ========================================

  const safeSubcategoryFallback =
    fallbackImage &&
    fallbackImage !== category.banner &&
    fallbackImage !== category.image
      ? fallbackImage
      : undefined;

  // ========================================
  // SUBCATEGORY BANNER CONFIGURATION
  // ========================================

  const bannerCategory: Category = {
    ...category,

    id: subcategory.id,

    name: subcategory.name,

    description: resolvedDescription,

    subtitle: category.name.toUpperCase(),

    bannerTitle: subcategory.name,

    bannerDescription:
      subcategory.description || resolvedDescription,

    // ONLY SUBCATEGORY IMAGE

    image: subcategory.image || "",

    // ONLY SUBCATEGORY BANNER

    banner:
      subcategory.banner ||
      subcategory.image ||
      "",
  };

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <div
      className={`
        w-full min-w-0 bg-white
        text-[#171717]
        ${className}
      `}
    >
      <div
        className="
          mx-auto w-full max-w-[1440px]
          px-3 py-3
          sm:px-5 sm:py-4
          lg:px-8
        "
      >
        {/* ==================================
            BREADCRUMB
        ================================== */}

        {showBreadcrumb && (
          <nav
            aria-label="Breadcrumb"
            className="
              mb-3 flex min-w-0 flex-wrap
              items-center gap-1.5
              text-xs text-gray-500
              sm:text-sm
            "
          >
            <Link
              href="/"
              className="
                inline-flex items-center gap-1
                hover:text-[#800020]
              "
            >
              <Home size={13} />
              Home
            </Link>

            <ChevronRight
              size={13}
              className="shrink-0"
            />

            <Link
              href="/categories"
              className="hover:text-[#800020]"
            >
              Categories
            </Link>

            <ChevronRight
              size={13}
              className="shrink-0"
            />

            <Link
              href={`/${category.slug}`}
              className="break-words hover:text-[#800020]"
            >
              {category.name}
            </Link>

            <ChevronRight
              size={13}
              className="shrink-0"
            />

            <span
              aria-current="page"
              className="
                min-w-0 break-words
                font-semibold text-[#800020]
              "
            >
              {subcategory.name}
            </span>
          </nav>
        )}

        {/* ==================================
            ONLY SUBCATEGORY BANNER
        ================================== */}

        {showBanner ? (
          <CategoryBanner
            category={bannerCategory}
            fallbackImage={safeSubcategoryFallback}
            showBreadcrumb={false}
            showDescription={true}
            showButton={true}
            showProductCount={showProductCount}
            productCount={resolvedProductCount}
            height={bannerHeight}
            buttonText="Shop Collection"
            buttonHref="#subcategory-products"
          />
        ) : (
          <div className="mb-3">
            <h1
              className="
                break-words font-serif
                text-xl font-semibold
                sm:text-2xl
              "
            >
              {subcategory.name}
            </h1>

            <p
              className="
                mt-1 text-xs leading-relaxed
                text-gray-500 sm:text-sm
              "
            >
              {resolvedDescription}
            </p>
          </div>
        )}

        {/* ==================================
            PRODUCT LISTING
        ================================== */}

        <section
          id="subcategory-products"
          aria-label={resolvedTitle}
          className="
            w-full min-w-0
            scroll-mt-36
            py-4 sm:py-5
          "
        >
          {/* PRODUCT HEADING */}

          {showProductHeading && (
            <div
              className="
                mb-3 flex min-w-0 flex-wrap
                items-center justify-between gap-2
              "
            >
              <div className="min-w-0">
                <h2
                  className="
                    break-words font-serif
                    text-lg font-semibold
                    text-[#171717] sm:text-2xl
                  "
                >
                  {resolvedTitle}
                </h2>

                <p
                  className="
                    mt-1 break-words
                    text-xs leading-relaxed
                    text-gray-500 sm:text-sm
                  "
                >
                  {resolvedDescription}
                </p>
              </div>

              {/* PRODUCT COUNT */}

              {showProductCount && (
                <span
                  className="
                    shrink-0 rounded-full
                    bg-[#F5F1EC] px-2.5 py-1
                    text-xs font-medium
                    text-[#800020]
                  "
                >
                  {resolvedProductCount}{" "}
                  {resolvedProductCount === 1
                    ? "Product"
                    : "Products"}
                </span>
              )}
            </div>
          )}

          {/* PRODUCT COMPONENTS */}

          {children != null ? (
            children
          ) : (
            <SubcategoryProducts
              category={category}
              subcategory={subcategory}
              pageSize={pageSize}
              showFilters={showFilters}
              showSorting={showSorting}
              showPagination={showPagination}
            />
          )}
        </section>

        {/* ==================================
            RELATED SUBCATEGORIES
        ================================== */}

        {showRelatedSubcategories && (
          <div
            className="
              min-w-0 border-t
              border-[#DED9D3] pt-3
            "
          >
            <SubcategoryList
              categoryId={category.id}
              title={`More From ${category.name}`}
              subtitle="KEEP EXPLORING"
              description={`Discover more collections from ${category.name.toLowerCase()}.`}
              layout="compact"
              showHeading={true}
              showDescription={false}
              showProductCount={false}
              showArrow={true}
              showEmptyState={false}
            />
          </div>
        )}

        {/* ==================================
            BACK TO CATEGORY
        ================================== */}

        <div
          className="
            flex justify-center
            border-t border-[#DED9D3]
            py-4 sm:py-5
          "
        >
          <Link
            href={`/${category.slug}`}
            className="
              inline-flex min-h-10 max-w-full
              items-center justify-center gap-2
              rounded-lg border border-[#800020]
              px-4 py-2 text-center
              text-xs font-semibold text-[#800020]
              transition hover:bg-[#800020]
              hover:text-white sm:text-sm
            "
          >
            <ArrowLeft
              size={15}
              className="shrink-0"
            />

            View All {category.name}
          </Link>
        </div>
      </div>
    </div>
  );
}