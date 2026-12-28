"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  ChevronRight,
  Home,
  LayoutGrid,
  Crown,
} from "lucide-react";

import type { Category } from "@/types/category";

// ==========================================
// TYPES
// ==========================================

export interface CategoryBannerProps {
  category: Category;
  fallbackImage?: string;

  showBreadcrumb?: boolean;
  showDescription?: boolean;
  showButton?: boolean;
  showProductCount?: boolean;

  productCount?: number;
  buttonText?: string;
  buttonHref?: string;

  height?: "compact" | "standard" | "large";

  className?: string;
}

// ==========================================
// RESPONSIVE HEIGHTS
// ==========================================

const bannerHeights = {
  compact:
    "lg:min-h-[clamp(240px,38svh,300px)]",

  standard:
    "lg:min-h-[clamp(280px,44svh,350px)]",

  large:
    "lg:min-h-[clamp(320px,50svh,420px)]",
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function CategoryBanner(
  props: CategoryBannerProps
) {
  return (
    <CategoryBannerContent
      key={[
        props.category.id,
        props.category.banner,
        props.category.image,
        props.fallbackImage,
      ].join("|")}
      {...props}
    />
  );
}

// ==========================================
// BANNER CONTENT
// ==========================================

function CategoryBannerContent({
  category,
  fallbackImage,

  showBreadcrumb = true,
  showDescription = true,
  showButton = true,
  showProductCount = false,

  productCount,

  buttonText = "Explore Collection",
  buttonHref = "#category-products",

  height = "standard",
  className = "",
}: CategoryBannerProps) {
  // ========================================
  // IMAGE FALLBACK
  // ========================================

  const imageSources = [
    ...new Set(
      [
        category.banner,
        fallbackImage,
        category.image,
      ].filter(
        (source): source is string =>
          typeof source === "string" &&
          source.trim().length > 0
      )
    ),
  ];

  const [imageIndex, setImageIndex] = useState(0);

  const [imageRatio, setImageRatio] =
    useState<number | null>(null);

  const imageSrc = imageSources[imageIndex];

  const isSquareImage =
    imageRatio !== null && imageRatio < 1.5;

  function handleImageError() {
    setImageRatio(null);

    setImageIndex((previous) =>
      Math.min(previous + 1, imageSources.length)
    );
  }

  // ========================================
  // DYNAMIC CONTENT
  // ========================================

  const title =
    category.bannerTitle || category.name;

  const subtitle =
    category.subtitle || "EXPLORE OUR COLLECTION";

  const description =
    category.bannerDescription || category.description;

  const safeProductCount =
    typeof productCount === "number" &&
    Number.isFinite(productCount)
      ? Math.max(0, Math.floor(productCount))
      : undefined;

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`w-full min-w-0 ${className}`}
      aria-label={`${category.name} collection`}
    >
      {/* BREADCRUMB */}

      {showBreadcrumb && (
        <nav
          aria-label="Breadcrumb"
          className="
            mb-3 flex flex-wrap items-center
            gap-2 text-xs text-[#77716B]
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
            <Home size={14} aria-hidden="true" />
            Home
          </Link>

          <ChevronRight size={13} />

          <Link
            href="/categories"
            className="hover:text-[#800020]"
          >
            Categories
          </Link>

          <ChevronRight size={13} />

          <span
            aria-current="page"
            className="font-semibold text-[#800020]"
          >
            {category.name}
          </span>
        </nav>
      )}

      {/* ==================================
          RESPONSIVE PREMIUM HERO
      ================================== */}

      <div
        className={`
          relative isolate flex w-full
          flex-col overflow-hidden
          rounded-xl bg-[#100D0B]
          lg:flex-row lg:items-center
          ${bannerHeights[height]}
        `}
      >
        {/* ==================================
            FULL IMAGE WITHOUT CROPPING
        ================================== */}

        {imageSrc && (
          <div
            className={`
              relative w-full
              lg:absolute lg:inset-y-0
              lg:right-0 lg:h-full
              ${
                isSquareImage
                  ? "lg:w-[48%]"
                  : "lg:w-full"
              }
            `}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={imageSrc}
              src={imageSrc}
              alt={`${category.name} banner`}
              onError={handleImageError}
              onLoad={(event) => {
                const image = event.currentTarget;

                if (image.naturalHeight > 0) {
                  setImageRatio(
                    image.naturalWidth /
                      image.naturalHeight
                  );
                }
              }}
              fetchPriority="high"
              decoding="async"
              className="
                block h-auto w-full
                max-h-[280px]
                object-contain
                sm:max-h-[340px]
                lg:absolute lg:inset-0
                lg:h-full lg:max-h-none
                lg:object-contain lg:object-right
              "
            />

            {/* MOBILE GRADIENT */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-x-0 bottom-0
                h-5 bg-gradient-to-t
                from-[#100D0B] to-transparent
                lg:hidden
              "
            />
          </div>
        )}

        {/* DESKTOP LIGHT OVERLAY */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 hidden
            bg-gradient-to-r
            from-black/85
            via-black/15
            to-transparent
            lg:block
          "
        />

        {/* ==================================
            COMPACT RESPONSIVE CONTENT
        ================================== */}

        <div
          className="
            relative z-10
            w-full min-w-0
            px-5 py-5 text-white
            sm:px-7 sm:py-6
            lg:w-[46%] lg:px-8 lg:py-5
            xl:px-12 xl:py-6
          "
        >
          {/* COLLECTION LABEL */}

          <div
            className="
              mb-2 flex items-center gap-2
              text-[10px] font-semibold
              uppercase tracking-[0.13em]
              text-[#D4A64E]
              xl:text-xs
            "
          >
            <Crown
              size={17}
              strokeWidth={1.5}
              className="shrink-0"
              aria-hidden="true"
            />

            RUBY WATCH COLLECTION
          </div>

          {/* SUBTITLE */}

          <p
            className="
              mb-2 text-[11px]
              font-semibold uppercase
              tracking-[0.12em]
              text-white/90 sm:text-xs
            "
          >
            {subtitle}
          </p>

          {/* TITLE */}

          <h1
            className="
              break-words font-serif
              text-[26px] font-bold
              leading-[1.1] text-white
              sm:text-3xl
              lg:text-[34px]
              xl:text-[42px]
              2xl:text-[46px]
            "
          >
            {title}
          </h1>

          {/* GOLD DIVIDER */}

          <div
            aria-hidden="true"
            className="
              my-3 h-[2px] w-12
              bg-[#D4A64E]
            "
          />

          {/* DESCRIPTION */}

          {showDescription && description && (
            <p
              className="
                max-w-lg break-words
                text-xs leading-relaxed
                text-white/80
                sm:text-sm
                xl:text-base
              "
            >
              {description}
            </p>
          )}

          {/* PRODUCT COUNT */}

          {showProductCount &&
            safeProductCount !== undefined && (
              <div
                className="
                  mt-3 inline-flex max-w-full
                  flex-wrap items-center gap-2
                  rounded-md
                  border border-white/20
                  bg-black/30 px-3 py-1.5
                "
              >
                <LayoutGrid
                  size={14}
                  className="text-[#D4A64E]"
                  aria-hidden="true"
                />

                <span className="text-xs font-semibold text-[#E6BA68]">
                  {safeProductCount.toLocaleString(
                    "en-IN"
                  )}
                </span>

                <span className="text-xs text-white/80">
                  {safeProductCount === 1
                    ? "Product"
                    : "Products"}{" "}
                  Available
                </span>
              </div>
            )}

          {/* SHOP BUTTON */}

          {showButton && (
            <div className="mt-4">
              <Link
                href={buttonHref}
                className="
                  group inline-flex min-h-10
                  w-full items-center
                  justify-center gap-3
                  rounded-lg bg-[#D4A64E]
                  px-5 py-2.5
                  text-sm font-semibold
                  text-[#171717]
                  transition-colors
                  duration-300
                  hover:bg-[#E7BC70]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#D4A64E]
                  sm:w-auto
                "
              >
                {buttonText}

                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="
                    shrink-0
                    transition-transform
                    motion-safe:group-hover:translate-x-1
                  "
                />
              </Link>
            </div>
          )}
        </div>

        {/* PREMIUM BOTTOM BORDER */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-x-0 bottom-0
            h-[2px] bg-gradient-to-r
            from-[#800020]
            via-[#D4A64E]
            to-[#800020]
          "
        />
      </div>
    </section>
  );
}

export { CategoryBanner };