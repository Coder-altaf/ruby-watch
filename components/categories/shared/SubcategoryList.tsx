"use client";

import { useEffect, useState } from "react";
import { Layers3, RefreshCw } from "lucide-react";

import SubcategoryCard from "@/components/categories/shared/SubcategoryCard";

import {
  getSubcategoriesByCategoryId,
  subscribeSubcategories,
} from "@/services/subcategory.service";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// TYPES
// ==========================================

interface SubcategoryListProps {
  categoryId: string;

  subcategories?: Subcategory[];

  title?: string;
  subtitle?: string;
  description?: string;

  showHeading?: boolean;
  showDescription?: boolean;
  showProductCount?: boolean;
  showArrow?: boolean;
  showEmptyState?: boolean;

  productCounts?: Record<string, number>;
  fallbackImages?: Record<string, string>;

  layout?: "compact" | "standard";

  limit?: number;
  skeletonCount?: number;

  animated?: boolean;
  className?: string;
}

interface SubcategoryState {
  records: Subcategory[];
  loading: boolean;
  error: string | null;
}

// ==========================================
// GRID CONFIGURATION
// ==========================================

const gridStyles = {
  compact: `
    grid grid-cols-2 gap-3
    sm:grid-cols-3 sm:gap-4
    md:grid-cols-4
    xl:grid-cols-6
  `,

  standard: `
    grid grid-cols-2 gap-4
    md:grid-cols-3
    lg:grid-cols-4 lg:gap-6
  `,
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SubcategoryList(
  props: SubcategoryListProps
) {
  return (
    <SubcategoryListContent
      key={props.categoryId}
      {...props}
    />
  );
}

// ==========================================
// SUBCATEGORY LIST CONTENT
// ==========================================

function SubcategoryListContent({
  categoryId,
  subcategories,

  title = "Shop By Collection",
  subtitle = "EXPLORE MORE",
  description = "Discover collections designed for your lifestyle.",

  showHeading = true,
  showDescription = false,
  showProductCount = false,
  showArrow = true,
  showEmptyState = false,

  productCounts = {},
  fallbackImages = {},

  layout = "compact",

  limit,
  skeletonCount = 6,

  animated = true,
  className = "",
}: SubcategoryListProps) {
  // ========================================
  // STATE
  // ========================================

  const [state, setState] =
    useState<SubcategoryState>({
      records: [],
      loading: true,
      error: null,
    });

  const [retryKey, setRetryKey] = useState(0);

  const hasProvidedData =
    subcategories !== undefined;

  // ========================================
  // FETCH DYNAMIC SUBCATEGORIES
  // ========================================

  useEffect(() => {
    if (hasProvidedData) {
      return;
    }

    let mounted = true;
    let requestId = 0;

    const loadSubcategories = async () => {
      const currentRequest = ++requestId;

      setState((previous) => ({
        ...previous,
        loading: true,
        error: null,
      }));

      try {
        const records =
          await getSubcategoriesByCategoryId(
            categoryId
          );

        if (
          !mounted ||
          currentRequest !== requestId
        ) {
          return;
        }

        setState({
          records,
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
          records: [],
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load collections.",
        });
      }
    };

    void loadSubcategories();

    // Listen for local database changes

    const unsubscribe =
      subscribeSubcategories(() => {
        void loadSubcategories();
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [
    categoryId,
    hasProvidedData,
    retryKey,
  ]);

  // ========================================
  // RESOLVE DATA SOURCE
  // ========================================

  const records =
    subcategories ?? state.records;

  const loading =
    !hasProvidedData && state.loading;

  const error =
    hasProvidedData ? null : state.error;

  // ========================================
  // FILTER AND SORT
  // ========================================

  const activeSubcategories = [...records]
    .filter(
      (item) =>
        item.isActive &&
        item.categoryId === categoryId
    )
    .sort(
      (a, b) => a.sortOrder - b.sortOrder
    );

  const visibleSubcategories =
    typeof limit === "number"
      ? activeSubcategories.slice(
          0,
          Math.max(0, limit)
        )
      : activeSubcategories;

  const gridClassName = `
    ${gridStyles[layout]}
    w-full min-w-0
  `;

  // ========================================
  // HIDE EMPTY SECTION
  // ========================================

  if (
    !loading &&
    !error &&
    visibleSubcategories.length === 0 &&
    !showEmptyState
  ) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`
        w-full min-w-0
        py-6 sm:py-8 lg:py-10
        ${className}
      `}
      aria-label={title}
    >
      {/* ==================================
          SECTION HEADING
      ================================== */}

      {showHeading && (
        <div
          className="
            mx-auto mb-6 max-w-2xl
            px-3 text-center
            sm:mb-8
          "
        >
          {subtitle && (
            <span
              className="
                mb-2 inline-block
                text-[10px] font-semibold
                uppercase tracking-[0.2em]
                text-[#850A20]
                sm:text-xs
              "
            >
              {subtitle}
            </span>
          )}

          <h2
            className="
              font-serif text-2xl
              font-bold leading-tight
              text-[#171717]
              sm:text-3xl
              lg:text-4xl
            "
          >
            {title}
          </h2>

          <div
            aria-hidden="true"
            className="
              mx-auto mt-3 h-[3px]
              w-12 rounded-full
              bg-[#850A20]
            "
          />

          {description && (
            <p
              className="
                mt-3 text-sm
                leading-relaxed
                text-gray-500
                sm:text-base
              "
            >
              {description}
            </p>
          )}
        </div>
      )}

      {/* ==================================
          LOADING STATE
      ================================== */}

      {loading ? (
        <div
          className={gridClassName}
          aria-busy="true"
          aria-label="Loading collections"
        >
          {Array.from({
            length: Math.max(0, skeletonCount),
          }).map((_, index) => (
            <div
              key={`subcategory-skeleton-${index}`}
              aria-hidden="true"
              className={`
                overflow-hidden rounded-xl
                border border-[#850A20]/10
                bg-white
                ${
                  animated
                    ? "motion-safe:animate-pulse"
                    : ""
                }
              `}
            >
              <div
                className={`
                  w-full bg-[#F0E8DE]
                  ${
                    layout === "compact"
                      ? "aspect-square"
                      : "aspect-[4/3]"
                  }
                `}
              />

              <div
                className="
                  flex justify-center
                  px-4 py-4
                "
              >
                <div
                  className="
                    h-4 w-2/3
                    rounded-full
                    bg-[#E8DED3]
                  "
                />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        /* ================================
            ERROR STATE
        ================================ */

        <div
          role="alert"
          className="
            flex flex-col items-center
            justify-center
            rounded-2xl
            border border-[#850A20]/15
            bg-[#FAF7F2]
            px-5 py-12 text-center
          "
        >
          <Layers3
            size={36}
            strokeWidth={1.4}
            className="mb-4 text-[#850A20]"
            aria-hidden="true"
          />

          <h3
            className="
              text-lg font-semibold
              text-[#171717]
            "
          >
            Unable to Load Collections
          </h3>

          <p
            className="
              mt-2 max-w-md
              text-sm text-gray-500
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
              mt-5 inline-flex
              min-h-10 items-center
              justify-center gap-2
              rounded-lg bg-[#850A20]
              px-5 py-2.5
              text-sm font-medium
              text-white
              transition-colors
              hover:bg-[#650817]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#850A20]
              focus-visible:ring-offset-2
            "
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
            />

            Try Again
          </button>
        </div>
      ) : visibleSubcategories.length === 0 ? (
        /* ================================
            EMPTY STATE
        ================================ */

        <div
          role="status"
          className="
            flex flex-col items-center
            justify-center
            rounded-2xl
            border border-dashed
            border-[#850A20]/20
            bg-[#FAF7F2]
            px-5 py-12
            text-center
          "
        >
          <div
            className="
              mb-4 flex h-16 w-16
              items-center justify-center
              rounded-full
              bg-[#850A20]/5
              text-[#850A20]
            "
          >
            <Layers3
              size={28}
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </div>

          <h3
            className="
              text-lg font-semibold
              text-[#171717]
            "
          >
            No Collections Available
          </h3>

          <p
            className="
              mt-2 text-sm
              text-gray-500
            "
          >
            New collections will be available soon.
          </p>
        </div>
      ) : (
        /* ================================
            SUBCATEGORY GRID
        ================================ */

        <div
          className={gridClassName}
          role="list"
          aria-label="Available collections"
        >
          {visibleSubcategories.map(
            (subcategory) => (
              <div
                key={subcategory.id}
                role="listitem"
                className="h-full min-w-0"
              >
                <SubcategoryCard
                  subcategory={subcategory}
                  layout={layout}
                  showDescription={
                    showDescription
                  }
                  showProductCount={
                    showProductCount
                  }
                  showArrow={showArrow}
                  productCount={
                    productCounts[
                      subcategory.id
                    ] ??
                    productCounts[
                      subcategory.slug
                    ]
                  }
                  fallbackImage={
                    fallbackImages[
                      subcategory.id
                    ] ??
                    fallbackImages[
                      subcategory.slug
                    ]
                  }
                />
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}