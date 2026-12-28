"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
  RefreshCw,
  LayoutGrid,
  PackageSearch,
} from "lucide-react";

import CategoryBanner from "@/components/categories/shared/CategoryBanner";
import SubcategoryList from "@/components/categories/shared/SubcategoryList";

import {
  getCategoryBySlug,
  subscribeCategories,
} from "@/services/category.service";

import type { Category } from "@/types/category";
import type { Subcategory } from "@/types/subcategory";

// ==========================================
// TYPES
// ==========================================

interface CategoryPageProps {
  categorySlug: string;

  category?: Category;
  subcategories?: Subcategory[];

  children?: ReactNode;

  productCount?: number;
  subcategoryProductCounts?: Record<string, number>;

  fallbackImage?: string;
  subcategoryFallbackImages?: Record<string, string>;

  showBanner?: boolean;
  showBreadcrumb?: boolean;
  showSubcategories?: boolean;
  showProductCount?: boolean;
  showProductHeading?: boolean;

  bannerHeight?: "compact" | "standard" | "large";

  productTitle?: string;
  productDescription?: string;

  className?: string;
}

interface CategoryPageState {
  category: Category | null;
  loading: boolean;
  error: string | null;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function CategoryPage(
  props: CategoryPageProps
) {
  return (
    <CategoryPageContent
      key={props.categorySlug}
      {...props}
    />
  );
}

// ==========================================
// CATEGORY PAGE CONTENT
// ==========================================

function CategoryPageContent({
  categorySlug,

  category: providedCategory,
  subcategories,

  children,

  productCount,
  subcategoryProductCounts = {},

  fallbackImage,
  subcategoryFallbackImages = {},

  showBanner = true,
  showBreadcrumb = true,
  showSubcategories = true,
  showProductCount = true,
  showProductHeading = true,

  bannerHeight = "standard",

  productTitle,
  productDescription,

  className = "",
}: CategoryPageProps) {
  // ========================================
  // STATE
  // ========================================

  const [state, setState] =
    useState<CategoryPageState>({
      category: null,
      loading: true,
      error: null,
    });

  const [retryKey, setRetryKey] = useState(0);

  const hasProvidedCategory =
    providedCategory !== undefined;

  // ========================================
  // FETCH CATEGORY
  // ========================================

  useEffect(() => {
    if (hasProvidedCategory) {
      return;
    }

    let mounted = true;
    let requestId = 0;

    const loadCategory = async () => {
      const currentRequest = ++requestId;

      setState((previous) => ({
        ...previous,
        loading: previous.category === null,
        error: null,
      }));

      try {
        const category =
          await getCategoryBySlug(categorySlug);

        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        setState({
          category,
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
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load category.",
        });
      }
    };

    void loadCategory();

    const unsubscribe = subscribeCategories(() => {
      void loadCategory();
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [
    categorySlug,
    hasProvidedCategory,
    retryKey,
  ]);

  // ========================================
  // RESOLVE CATEGORY DATA
  // ========================================

  const category =
    providedCategory ?? state.category;

  const loading =
    !hasProvidedCategory && state.loading;

  const error =
    hasProvidedCategory ? null : state.error;

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div
        className="
          mx-auto w-full max-w-[1600px]
          px-4 py-6
          sm:px-6 lg:px-10
        "
        aria-busy="true"
        aria-label="Loading category"
      >
        <div className="motion-safe:animate-pulse">
          {/* Breadcrumb Skeleton */}

          <div
            className="
              mb-5 h-4 w-48
              rounded-full bg-gray-200
            "
          />

          {/* Banner Skeleton */}

          <div
            className="
              h-[280px] w-full
              rounded-2xl bg-[#F0E8DE]
              md:h-[340px]
            "
          />

          {/* Heading Skeleton */}

          <div
            className="
              mx-auto mb-6 mt-10
              h-8 w-48
              rounded-lg bg-gray-200
            "
          />

          {/* Category Skeletons */}

          <div
            className="
              grid grid-cols-2 gap-4
              sm:grid-cols-3
              lg:grid-cols-6
            "
          >
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={`category-loading-${index}`}
                >
                  <div
                    className="
                      aspect-square
                      rounded-xl
                      bg-[#F0E8DE]
                    "
                  />

                  <div
                    className="
                      mx-auto mt-3
                      h-4 w-2/3
                      rounded-full bg-gray-200
                    "
                  />
                </div>
              )
            )}
          </div>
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
          mx-auto flex min-h-[60vh]
          max-w-xl flex-col
          items-center justify-center
          px-5 py-12 text-center
        "
      >
        <div
          className="
            mb-5 flex h-20 w-20
            items-center justify-center
            rounded-full
            bg-[#F8ECE2]
            text-[#850A20]
          "
        >
          <LayoutGrid
            size={36}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </div>

        <h1
          className="
            font-serif text-2xl
            font-bold text-[#171717]
            sm:text-3xl
          "
        >
          Unable to Load Category
        </h1>

        <p
          className="
            mt-3 text-sm
            leading-relaxed text-gray-500
          "
        >
          {error}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetryKey(
              (previous) => previous + 1
            )
          }
          className="
            mt-6 inline-flex
            min-h-11 items-center
            justify-center gap-2
            rounded-lg bg-[#850A20]
            px-6 py-3
            text-sm font-medium
            text-white
            transition-colors
            hover:bg-[#650817]
            focus-visible:ring-2
            focus-visible:ring-[#850A20]
            focus-visible:ring-offset-2
          "
        >
          <RefreshCw
            size={17}
            aria-hidden="true"
          />

          Try Again
        </button>
      </div>
    );
  }

  // ========================================
  // CATEGORY NOT FOUND
  // ========================================

  if (
    !category ||
    !category.isActive ||
    category.slug !== categorySlug
  ) {
    return (
      <div
        className="
          mx-auto flex min-h-[60vh]
          max-w-xl flex-col
          items-center justify-center
          px-5 py-12 text-center
        "
      >
        <div
          className="
            mb-6 flex h-24 w-24
            items-center justify-center
            rounded-full
            bg-[#F8ECE2]
            text-[#850A20]
          "
        >
          <PackageSearch
            size={42}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </div>

        <h1
          className="
            font-serif text-3xl
            font-bold text-[#171717]
          "
        >
          Category Not Found
        </h1>

        <p
          className="
            mt-3 max-w-md
            text-sm leading-relaxed
            text-gray-500
            sm:text-base
          "
        >
          The category you are looking for
          is unavailable. Explore our other
          premium collections.
        </p>

        <Link
          href="/categories"
          className="
            mt-6 inline-flex
            min-h-11 items-center
            justify-center gap-2
            rounded-lg bg-[#850A20]
            px-6 py-3
            text-sm font-medium
            text-white
            transition-colors
            hover:bg-[#650817]
            focus-visible:ring-2
            focus-visible:ring-[#850A20]
            focus-visible:ring-offset-2
          "
        >
          <ArrowLeft
            size={17}
            aria-hidden="true"
          />

          Explore Categories
        </Link>
      </div>
    );
  }

  // ========================================
  // DYNAMIC PAGE CONTENT
  // ========================================

  const resolvedProductTitle =
    productTitle || `Explore ${category.name}`;

  const resolvedProductDescription =
    productDescription ||
    `Discover our premium collection of ${category.name.toLowerCase()}.`;

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <div
      className={`
        w-full min-w-0
        bg-white
        ${className}
      `}
    >
      <div
        className="
          mx-auto w-full
          max-w-[1600px]
          px-4 py-5
          sm:px-6 sm:py-6
          lg:px-10 lg:py-8
        "
      >
        {/* ==================================
            CATEGORY BANNER
        ================================== */}

        {showBanner && (
          <CategoryBanner
            category={category}
            fallbackImage={fallbackImage}
            showBreadcrumb={showBreadcrumb}
            showDescription={true}
            showButton={true}
            showProductCount={showProductCount}
            productCount={productCount}
            height={bannerHeight}
            buttonText="Explore Collection"
            buttonHref="#category-products"
          />
        )}

        {/* ==================================
            PAGE HEADING WITHOUT BANNER
        ================================== */}

        {!showBanner && (
          <div className="mb-6">
            <h1
              className="
                font-serif text-3xl
                font-bold text-[#171717]
                sm:text-4xl
              "
            >
              {category.name}
            </h1>

            <p
              className="
                mt-2 text-sm
                leading-relaxed
                text-gray-500
              "
            >
              {category.description}
            </p>
          </div>
        )}

        {/* ==================================
            SUBCATEGORY SECTION
        ================================== */}

        {showSubcategories && (
          <SubcategoryList
            categoryId={category.id}
            subcategories={subcategories}
            title={`Shop ${category.name} By Collection`}
            subtitle="FIND YOUR PERFECT STYLE"
            description={`Explore our carefully selected ${category.name.toLowerCase()} collections.`}
            layout="compact"
            showHeading={true}
            showDescription={false}
            showProductCount={showProductCount}
            showArrow={true}
            showEmptyState={false}
            productCounts={
              subcategoryProductCounts
            }
            fallbackImages={
              subcategoryFallbackImages
            }
          />
        )}

        {/* ==================================
            PRODUCTS SECTION
        ================================== */}

        <section
          id="category-products"
          className="
            w-full min-w-0
            scroll-mt-28
            py-8 sm:py-10 lg:py-12
          "
          aria-label={resolvedProductTitle}
        >
          {/* PRODUCTS HEADING */}

          {showProductHeading && (
            <div
              className="
                mb-6 flex flex-col
                gap-4
                border-b border-gray-100
                pb-5
                sm:flex-row
                sm:items-end
                sm:justify-between
                lg:mb-8
              "
            >
              <div className="min-w-0">
                <span
                  className="
                    text-[10px]
                    font-semibold uppercase
                    tracking-[0.2em]
                    text-[#850A20]
                    sm:text-xs
                  "
                >
                  PREMIUM COLLECTION
                </span>

                <h2
                  className="
                    mt-2 font-serif
                    text-2xl font-bold
                    text-[#171717]
                    sm:text-3xl
                    lg:text-4xl
                  "
                >
                  {resolvedProductTitle}
                </h2>

                <p
                  className="
                    mt-2 text-sm
                    leading-relaxed
                    text-gray-500
                  "
                >
                  {resolvedProductDescription}
                </p>
              </div>

              {showProductCount &&
                typeof productCount ===
                  "number" && (
                  <span
                    className="
                      shrink-0 self-start
                      rounded-full
                      bg-[#F8ECE2]
                      px-4 py-2
                      text-xs font-medium
                      text-[#850A20]
                      sm:self-end
                    "
                  >
                    {productCount}{" "}
                    {productCount === 1
                      ? "Product"
                      : "Products"}
                  </span>
                )}
            </div>
          )}

          {/* ==================================
              DYNAMIC PRODUCT COMPONENTS
          ================================== */}

          {children != null ? (
            children
          ) : (
            <div
              role="status"
              className="
                flex min-h-[220px]
                flex-col items-center
                justify-center
                rounded-2xl
                border border-dashed
                border-[#850A20]/15
                bg-[#FAF7F2]
                px-5 py-10
                text-center
              "
            >
              <PackageSearch
                size={40}
                strokeWidth={1.3}
                className="mb-4 text-[#850A20]/50"
                aria-hidden="true"
              />

              <h3
                className="
                  text-lg font-semibold
                  text-[#171717]
                "
              >
                Product Listing
              </h3>

              <p
                className="
                  mt-2 text-sm
                  text-gray-500
                "
              >
                Product listing is currently
                unavailable.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}