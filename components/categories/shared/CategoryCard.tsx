"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ImageOff } from "lucide-react";

import type { Category } from "@/types/category";

interface CategoryCardProps {
  category: Category;
  productCount?: number;
  fallbackImage?: string;
  showProductCount?: boolean;
  className?: string;
}

export default function CategoryCard({
  category,
  productCount,
  fallbackImage,
  showProductCount = false,
  className = "",
}: CategoryCardProps) {
  return (
    <CategoryCardContent
      key={`${category.id}-${category.image}-${fallbackImage}`}
      category={category}
      productCount={productCount}
      fallbackImage={fallbackImage}
      showProductCount={showProductCount}
      className={className}
    />
  );
}

function CategoryCardContent({
  category,
  productCount,
  fallbackImage,
  showProductCount,
  className,
}: CategoryCardProps) {
  const [imageSrc, setImageSrc] = useState(
    category.image || fallbackImage || ""
  );

  const handleImageError = () => {
    if (fallbackImage && imageSrc !== fallbackImage) {
      setImageSrc(fallbackImage);
      return;
    }

    setImageSrc("");
  };

  return (
    <Link
      href={`/${category.slug}`}
      aria-label={`Shop ${category.name}`}
      className={`
        group relative block min-w-0
        rounded-xl
        outline-none
        focus-visible:ring-2
        focus-visible:ring-[#850A20]
        focus-visible:ring-offset-4
        ${className}
      `}
    >
      {/* CATEGORY IMAGE */}

      <div
        className="
          relative aspect-square
          overflow-hidden rounded-xl
          border border-[#850A20]/10
          bg-[#F5EFE7]
          transition-all duration-300
          group-hover:border-[#850A20]/40
          group-hover:shadow-md
        "
      >
        {imageSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imageSrc}
            alt={category.name}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="
              h-full w-full
              object-contain
              p-3 sm:p-4
              transition-transform duration-500
              motion-safe:group-hover:scale-110
            "
          />
        ) : (
          <div
            className="
              flex h-full w-full
              flex-col items-center
              justify-center gap-2
              text-[#850A20]/40
            "
          >
            <ImageOff
              size={30}
              strokeWidth={1.2}
              aria-hidden="true"
            />

            <span className="text-xs font-medium">
              {category.name}
            </span>
          </div>
        )}

        {/* OPTIONAL PRODUCT COUNT */}

        {showProductCount &&
          typeof productCount === "number" && (
            <span
              className="
                absolute left-2 top-2
                rounded-full bg-white/95
                px-2.5 py-1
                text-[10px] font-medium
                text-[#850A20]
                shadow-sm
              "
            >
              {productCount} Products
            </span>
          )}

        {/* HOVER ARROW */}

        <span
          aria-hidden="true"
          className="
            absolute bottom-2 right-2
            flex h-8 w-8
            items-center justify-center
            rounded-full bg-white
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
      </div>

      {/* CATEGORY NAME */}

      <div className="px-1 pb-1 pt-3 text-center">
        <h3
          className="
            text-sm font-semibold
            leading-snug text-[#171717]
            transition-colors duration-300
            group-hover:text-[#850A20]
            sm:text-base
          "
        >
          {category.name}
        </h3>
      </div>
    </Link>
  );
}