"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Home,
  Layers3,
  Package,
  Crown,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import type { Collection } from "@/types/collection";

// ==========================================
// TYPES
// ==========================================

export interface CollectionBannerProps {
  collection: Collection;

  productCount?: number;

  // Retained for existing component compatibility.
  // The collection's own banner takes precedence.
  bannerImage?: string;

  showBreadcrumb?: boolean;
  showDescription?: boolean;
  showProductCount?: boolean;
  showShopButton?: boolean;
  showBackButton?: boolean;

  productsSectionId?: string;

  animated?: boolean;
  className?: string;
}

interface BannerImageProps {
  src: string;
  title: string;
}

// ==========================================
// RESOLVE DEDICATED COLLECTION BANNER
// ==========================================

function getCollectionBanner(collection: Collection): string {
  const banner = collection.banner?.trim() || "";

  const cardImage = collection.image?.trim() || "";

  // Never display the collection card as a banner.

  if (!banner || banner === cardImage) {
    return "";
  }

  return banner;
}

// ==========================================
// COLLECTION DESCRIPTION
// ==========================================

function getCollectionDescription(collection: Collection): string {
  if (collection.description?.trim()) {
    return collection.description;
  }

  return `Discover the ${collection.name} collection and explore our premium lifestyle products.`;
}

// ==========================================
// BANNER FALLBACK
// ==========================================

function BannerFallback() {
  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        overflow-hidden

        bg-gradient-to-br
        from-[#090909]
        via-[#241016]
        to-[#590016]
      "
    >
      <div
        className="
          absolute -right-20 -top-32

          h-80 w-80
          rounded-full
          border border-[#D4A64E]/15
        "
      />

      <div
        className="
          absolute -bottom-32 -left-20

          h-80 w-80
          rounded-full
          border border-[#D4A64E]/10
        "
      />

      <Layers3
        strokeWidth={0.65}
        className="
          absolute right-6 top-1/2
          hidden

          h-36 w-36
          -translate-y-1/2

          text-[#D4A64E]/15

          lg:block
          xl:right-20
          xl:h-48 xl:w-48
        "
      />
    </div>
  );
}

// ==========================================
// RESPONSIVE BANNER IMAGE
// ==========================================

function BannerImage({ src, title }: BannerImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <BannerFallback />;
  }

  return (
    <div
      className="
        pointer-events-none
        relative
        aspect-[3/1]
        w-full
        overflow-hidden
        bg-[#10080B]

        lg:absolute
        lg:inset-0
        lg:h-full
        lg:aspect-auto
      "
    >
      <Image
        src={src}
        alt={`${title} collection banner`}
        fill
        sizes="100vw"
        priority
        onError={() => setFailed(true)}
        className="
          pointer-events-none

          object-contain
          object-center

          lg:object-right
        "
      />

      {/* MOBILE IMAGE TRANSITION */}

      <div
        aria-hidden="true"
        className="
          absolute inset-0

          bg-gradient-to-t
          from-[#10080B]/90
          via-transparent
          to-transparent

          lg:hidden
        "
      />
    </div>
  );
}

// ==========================================
// COLLECTION BANNER
// ==========================================

export default function CollectionBanner({
  collection,

  productCount,

  showBreadcrumb = true,
  showDescription = true,
  showProductCount = true,
  showShopButton = true,
  showBackButton = true,

  productsSectionId = "collection-products",

  animated = true,
  className = "",
}: CollectionBannerProps) {
  const reduceMotion = useReducedMotion();

  // ========================================
  // COLLECTION DATA
  // ========================================

  const title =
    [collection.title?.trim(), collection.titleSecond?.trim()]
      .filter(Boolean)
      .join(" ") || collection.name;

  const subtitle = collection.subtitle?.trim() || "PREMIUM COLLECTION";

  const description = getCollectionDescription(collection);

  // Use only the dedicated collection banner.

  const image = getCollectionBanner(collection);

  // ========================================
  // BUTTON TEXT
  // ========================================

  const buttonText =
    collection.buttonText?.trim() ||
    (collection.slug === "new-arrivals"
      ? "Explore New Arrivals"
      : collection.slug === "exclusive-offers"
        ? "Shop Offers"
        : "Shop Collection");

  // ========================================
  // ANIMATION
  // ========================================

  const enableAnimation = animated && !reduceMotion;

  // ========================================
  // PRODUCT COUNT VALIDATION
  // ========================================

  const validProductCount =
    typeof productCount === "number" &&
    Number.isFinite(productCount) &&
    productCount >= 0;

  // ========================================
  // PRODUCT SECTION LINK
  // ========================================

  const sectionId = productsSectionId.trim() || "collection-products";

  const productsHref = `#${encodeURIComponent(sectionId)}`;

  // ========================================
  // INACTIVE COLLECTION
  // ========================================

  if (!collection.isActive) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        w-full min-w-0

        space-y-3
        sm:space-y-4

        ${className}
      `}
    >
      {/* ==================================
          BREADCRUMB
      ================================== */}

      {showBreadcrumb && (
        <nav
          aria-label="Breadcrumb"
          className="
            flex flex-wrap
            items-center gap-2

            text-xs
            text-[#77716B]

            sm:text-sm
          "
        >
          <Link
            href="/"
            className="
              inline-flex
              items-center gap-1

              transition-colors
              hover:text-[#800020]
            "
          >
            <Home size={15} className="shrink-0" />
            Home
          </Link>

          <ChevronRight size={14} aria-hidden="true" />

          <Link
            href="/collections"
            className="
              transition-colors
              hover:text-[#800020]
            "
          >
            Collections
          </Link>

          <ChevronRight size={14} aria-hidden="true" />

          <span
            aria-current="page"
            className="
              font-semibold
              text-[#800020]
            "
          >
            {collection.name}
          </span>
        </nav>
      )}

      {/* ==================================
          PREMIUM RESPONSIVE BANNER
      ================================== */}

      <section
        aria-label={`${collection.name} banner`}
        className="
          relative isolate

          flex w-full min-w-0
          flex-col

          overflow-hidden
          rounded-xl

          bg-[#10080B]

          sm:rounded-2xl

          lg:aspect-[3/1]
          lg:min-h-[320px]

          lg:flex-row
          lg:items-center
        "
      >
        {/* ==================================
            FULL WIDTH BANNER IMAGE
        ================================== */}

        <BannerImage
          key={`${collection.slug}-${image}`}
          src={image}
          title={title}
        />

        {/* ==================================
            DESKTOP OVERLAY
        ================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            z-[1]
            hidden

            bg-gradient-to-r
            from-black/80
            via-black/10
            to-transparent

            lg:block
          "
        />

        {/* ==================================
            BANNER CONTENT
        ================================== */}

        <motion.div
          initial={
            enableAnimation
              ? {
                  opacity: 0,
                  x: -15,
                }
              : false
          }
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            duration: enableAnimation ? 0.4 : 0,
            ease: "easeOut",
          }}
          className="
            relative z-10

            w-full min-w-0

            space-y-3
            px-5 pb-7 pt-4

            sm:space-y-4
            sm:px-8 sm:py-8

            lg:w-[44%]
            lg:px-8 lg:py-7

            xl:px-12
            2xl:px-16
          "
        >
          {/* ==================================
              BRAND LABEL
          ================================== */}

          <div
            className="
              flex items-center gap-2

              text-[10px]
              font-semibold
              uppercase
              tracking-[0.18em]
              text-[#D4A64E]

              sm:text-xs
            "
          >
            <Crown size={19} className="shrink-0" />
            Ruby Watch Collection
          </div>

          {/* ==================================
              SUBTITLE
          ================================== */}

          <p
            className="
              text-[11px]
              font-medium
              uppercase
              tracking-[0.18em]
              text-white/80

              sm:text-xs
            "
          >
            {subtitle}
          </p>

          {/* ==================================
              TITLE
          ================================== */}

          <h1
            className="
              break-words

              font-serif
              text-[32px]
              font-semibold
              leading-[1.12]
              tracking-tight
              text-white

              sm:text-[38px]
              lg:text-[40px]
              xl:text-[46px]
              2xl:text-[54px]
            "
          >
            {title}
          </h1>

          {/* ==================================
              GOLD SEPARATOR
          ================================== */}

          <div
            aria-hidden="true"
            className="
              h-[2px] w-12
              rounded-full

              bg-gradient-to-r
              from-[#D4A64E]
              to-[#F2D184]

              sm:w-16
            "
          />

          {/* ==================================
              DESCRIPTION
          ================================== */}

          {showDescription && (
            <p
              className="
                max-w-md
                break-words

                text-sm
                leading-relaxed
                text-white/85

                sm:text-base
              "
            >
              {description}
            </p>
          )}

          {/* ==================================
              PRODUCT COUNT
          ================================== */}

          {showProductCount && validProductCount && (
            <div
              className="
                  inline-flex
                  max-w-full
                  flex-wrap
                  items-center gap-2

                  rounded-lg
                  border border-white/15
                  bg-white/5

                  px-3 py-2

                  text-xs
                  text-white/85

                  sm:text-sm
                "
            >
              <Package
                size={17}
                className="
                    shrink-0
                    text-[#D4A64E]
                  "
              />

              <span
                className="
                    font-bold
                    text-[#D4A64E]
                  "
              >
                {productCount.toLocaleString("en-IN")}
              </span>

              <span>
                {productCount === 1 ? "Product" : "Products"} Available
              </span>
            </div>
          )}

          {/* ==================================
              ACTION BUTTONS
          ================================== */}

          {(showShopButton || showBackButton) && (
            <div
              className="
                relative z-20
                flex flex-wrap
                items-center gap-2

                pt-1

                sm:gap-3
              "
            >
              {/* SHOP COLLECTION BUTTON */}

              {showShopButton && (
                <a
                  href={productsHref}
                  className="
                    group

                    inline-flex min-h-11
                    items-center
                    justify-center gap-2

                    rounded-lg
                    bg-[#D4A64E]

                    px-4 py-3

                    text-xs
                    font-semibold
                    text-[#090909]

                    transition-colors
                    hover:bg-[#F2D184]

                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-[#D4A64E]

                    sm:text-sm
                  "
                >
                  {buttonText}

                  <ArrowRight
                    size={17}
                    className="
                      shrink-0
                      transition-transform
                      motion-safe:group-hover:translate-x-1
                    "
                  />
                </a>
              )}

              {/* ALL COLLECTIONS BUTTON */}

              {showBackButton && (
                <Link
                  href="/collections"
                  className="
                    group

                    inline-flex min-h-11
                    items-center
                    justify-center gap-2

                    rounded-lg
                    border border-white/25
                    bg-white/5

                    px-4 py-3

                    text-xs
                    font-medium
                    text-white

                    transition-colors
                    hover:border-[#D4A64E]
                    hover:text-[#D4A64E]

                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-[#D4A64E]

                    sm:text-sm
                  "
                >
                  <ArrowLeft
                    size={16}
                    className="
                      shrink-0
                      transition-transform
                      motion-safe:group-hover:-translate-x-1
                    "
                  />
                  All Collections
                </Link>
              )}
            </div>
          )}
        </motion.div>

        {/* ==================================
            PREMIUM BOTTOM LINE
        ================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none

            absolute inset-x-0 bottom-0
            z-20 h-[2px]

            bg-gradient-to-r
            from-[#800020]
            via-[#D4A64E]
            to-[#800020]
          "
        />
      </section>
    </div>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { CollectionBanner };
