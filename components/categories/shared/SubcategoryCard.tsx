"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowUpRight,
  ImageOff,
} from "lucide-react";

import type { Subcategory } from "@/types/subcategory";

// ==========================================
// TYPES
// ==========================================

interface SubcategoryCardProps {
  subcategory: Subcategory;

  productCount?: number;
  fallbackImage?: string;

  showDescription?: boolean;
  showProductCount?: boolean;
  showArrow?: boolean;

  layout?: "compact" | "standard";

  className?: string;
}

// ==========================================
// SUBCATEGORY CARD
// ==========================================

export default function SubcategoryCard(
  props: SubcategoryCardProps
) {
  return (
    <SubcategoryCardContent
      key={`${props.subcategory.id}-${props.subcategory.image}-${props.fallbackImage}`}
      {...props}
    />
  );
}

// ==========================================
// CARD CONTENT
// ==========================================

function SubcategoryCardContent({
  subcategory,

  productCount,
  fallbackImage,

  showDescription = false,
  showProductCount = false,
  showArrow = true,

  layout = "compact",

  className = "",
}: SubcategoryCardProps) {
  // ========================================
  // IMAGE SOURCES
  // ========================================

  const imageSources = [
    ...new Set(
      [
        subcategory.image,
        fallbackImage,
      ].filter(
        (source): source is string =>
          Boolean(source)
      )
    ),
  ];

  const [imageIndex, setImageIndex] =
    useState(0);

  const imageSrc = imageSources[imageIndex];

  const handleImageError = () => {
    setImageIndex((previous) => previous + 1);
  };

  // ========================================
  // DYNAMIC URL
  // ========================================

  const href =
    `/${subcategory.categorySlug}/${subcategory.slug}`;

  const imageLayout =
    layout === "compact"
      ? "aspect-square"
      : "aspect-[4/3]";

  // ========================================
  // RENDER
  // ========================================

  return (
    <Link
      href={href}
      aria-label={`Shop ${subcategory.name}`}
      className={`
        group relative flex h-full
        min-w-0 flex-col
        overflow-hidden rounded-xl
        border border-[#850A20]/10
        bg-white
        outline-none
        transition-all duration-300
        hover:border-[#850A20]/30
        hover:shadow-lg
        focus-visible:ring-2
        focus-visible:ring-[#850A20]
        focus-visible:ring-offset-2
        ${className}
      `}
    >
      {/* ==================================
          IMAGE SECTION
      ================================== */}

      <div
        className={`
          relative w-full
          overflow-hidden
          bg-[#F8ECE2]
          ${imageLayout}
        `}
      >
        {imageSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={imageSrc}
            src={imageSrc}
            alt={subcategory.name}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="
              h-full w-full
              object-contain
              p-3 sm:p-4
              transition-transform
              duration-500
              motion-safe:group-hover:scale-110
            "
          />
        ) : (
          /* IMAGE FALLBACK */

          <div
            className="
              flex h-full w-full
              flex-col items-center
              justify-center gap-2
              px-3 text-center
              text-[#850A20]/40
            "
          >
            <ImageOff
              size={30}
              strokeWidth={1.3}
              aria-hidden="true"
            />

            <span className="text-xs font-medium">
              {subcategory.name}
            </span>
          </div>
        )}

        {/* ==================================
            PRODUCT COUNT
        ================================== */}

        {showProductCount &&
          typeof productCount === "number" && (
            <span
              className="
                absolute left-2 top-2
                rounded-full
                bg-white/95
                px-2.5 py-1
                text-[10px]
                font-semibold
                text-[#850A20]
                shadow-sm
                sm:text-xs
              "
            >
              {productCount}{" "}
              {productCount === 1
                ? "Product"
                : "Products"}
            </span>
          )}

        {/* ==================================
            ARROW ICON
        ================================== */}

        {showArrow && (
          <span
            aria-hidden="true"
            className="
              absolute bottom-2 right-2
              flex h-8 w-8
              items-center justify-center
              rounded-full
              bg-white
              text-[#850A20]
              shadow-sm
              transition-all duration-300
              group-hover:bg-[#850A20]
              group-hover:text-white
              sm:h-9 sm:w-9
            "
          >
            <ArrowUpRight
              size={17}
              strokeWidth={1.7}
            />
          </span>
        )}
      </div>

      {/* ==================================
          CARD CONTENT
      ================================== */}

      <div
        className="
          flex flex-1 flex-col
          items-center
          justify-center
          px-3 py-3
          text-center
          sm:px-4 sm:py-4
        "
      >
        {/* SUBCATEGORY NAME */}

        <h3
          className="
            w-full break-words
            text-sm font-semibold
            leading-snug
            text-[#171717]
            transition-colors
            duration-300
            group-hover:text-[#850A20]
            sm:text-base
          "
        >
          {subcategory.name}
        </h3>

        {/* OPTIONAL DESCRIPTION */}

        {showDescription &&
          subcategory.description && (
            <p
              className="
                mt-2 line-clamp-2
                text-xs
                leading-relaxed
                text-gray-500
                sm:text-sm
              "
            >
              {subcategory.description}
            </p>
          )}
      </div>
    </Link>
  );
}