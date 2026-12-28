"use client";

import { useState } from "react";

import Link from "next/link";
import Image from "next/image";

import { ArrowUpRight, ArrowRight, Layers3, Package } from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import type { Collection } from "@/types/collection";

// ==========================================
// TYPES
// ==========================================

export type CollectionCardVariant = "default" | "compact" | "featured";

export interface CollectionCardProps {
  collection: Collection;

  productCount?: number;

  variant?: CollectionCardVariant;

  showDescription?: boolean;
  showProductCount?: boolean;
  showButton?: boolean;

  animated?: boolean;
  priority?: boolean;

  index?: number;

  className?: string;
}

// ==========================================
// COLLECTION IMAGE
// ==========================================

interface CollectionImageProps {
  src: string;
  title: string;
  priority: boolean;
}

function CollectionImage({ src, title, priority }: CollectionImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#171717] via-[#302323] to-[#800020]">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#D4A64E]/40 bg-white/5">
          <Layers3 size={36} strokeWidth={1.2} className="text-[#D4A64E]" />
        </div>

        <span className="px-4 text-center text-xs font-medium uppercase tracking-[0.25em] text-[#D4A64E]">
          Ruby Watch
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={title}
      fill
      priority={priority}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-110"
    />
  );
}

// ==========================================
// COLLECTION DESCRIPTION
// ==========================================

function getCollectionDescription(collection: Collection): string {
  if (
    "description" in collection &&
    typeof collection.description === "string" &&
    collection.description.trim()
  ) {
    return collection.description;
  }

  return `Explore the ${collection.name} collection and discover styles that complement your lifestyle.`;
}

// ==========================================
// CARD HEIGHT
// ==========================================

function getCardHeight(variant: CollectionCardVariant): string {
  switch (variant) {
    case "compact":
      return "min-h-[240px] sm:min-h-[280px]";

    case "featured":
      return "min-h-[380px] sm:min-h-[440px] lg:min-h-[480px]";

    case "default":
    default:
      return "min-h-[300px] sm:min-h-[350px] lg:min-h-[380px]";
  }
}

// ==========================================
// COLLECTION CARD
// ==========================================

export default function CollectionCard({
  collection,

  productCount,

  variant = "default",

  showDescription = true,
  showProductCount = true,
  showButton = true,

  animated = true,
  priority = false,

  index = 0,

  className = "",
}: CollectionCardProps) {
  const reduceMotion = useReducedMotion();

  if (!collection.isActive) {
    return null;
  }

  const title = collection.title?.trim() || collection.name;

  const description = getCollectionDescription(collection);

  const image = collection.image || collection.banner || "";

  const href = `/collections/${encodeURIComponent(collection.slug)}`;

  const isCompact = variant === "compact";

  const isFeatured = variant === "featured";

  const enableAnimation = animated && !reduceMotion;

  const validProductCount =
    typeof productCount === "number" &&
    Number.isFinite(productCount) &&
    productCount >= 0;

  const cardContent = (
    <Link
      href={href}
      aria-label={`Explore ${collection.name} collection`}
      className={`
        group
        relative
        isolate
        flex
        h-full
        w-full
        min-w-0
        flex-col
        justify-end
        overflow-hidden
        rounded-2xl
        border
        border-[#DED9D3]
        bg-[#171717]
        outline-none
        transition-all
        duration-500
        hover:border-[#D4A64E]
        hover:shadow-xl
        focus-visible:ring-2
        focus-visible:ring-[#D4A64E]
        focus-visible:ring-offset-2
        ${getCardHeight(variant)}
        ${className}
      `}
    >
      {/* =================================
          COLLECTION IMAGE
      ================================= */}

      <CollectionImage
        key={image}
        src={image}
        title={title}
        priority={priority}
      />

      {/* =================================
          PREMIUM GRADIENT OVERLAY
      ================================= */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/5"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#800020]/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* =================================
          TOP LABEL
      ================================= */}

      <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4 sm:p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md sm:text-xs">
          <Layers3 size={13} className="text-[#D4A64E]" />
          Collection
        </span>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#D4A64E] group-hover:bg-[#D4A64E] group-hover:text-black sm:h-12 sm:w-12">
          <ArrowUpRight size={20} strokeWidth={1.8} />
        </span>
      </div>

      {/* =================================
          COLLECTION CONTENT
      ================================= */}

      <div
        className={`
          relative
          z-10
          flex
          flex-col
          items-start
          ${isCompact ? "gap-2 p-4" : "gap-3 p-5 sm:p-6"}
          ${isFeatured ? "lg:p-8" : ""}
        `}
      >
        {/* GOLD DECORATION */}

        <span
          aria-hidden="true"
          className="h-[2px] w-10 bg-[#D4A64E] transition-all duration-500 group-hover:w-20"
        />

        {/* COLLECTION NAME */}

        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4A64E] sm:text-xs">
          Discover Your Style
        </span>

        {/* COLLECTION TITLE */}

        <h3
          className={`
            break-words
            font-semibold
            leading-tight
            text-white
            ${isCompact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"}
            ${isFeatured ? "lg:text-4xl xl:text-5xl" : ""}
          `}
        >
          {title}
        </h3>

        {/* COLLECTION DESCRIPTION */}

        {showDescription && !isCompact && (
          <p className="line-clamp-2 max-w-lg text-xs leading-6 text-white/75 sm:text-sm">
            {description}
          </p>
        )}

        {/* PRODUCT COUNT */}

        {showProductCount && validProductCount && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-white/80">
            <Package size={15} className="text-[#D4A64E]" />

            <span>
              {productCount.toLocaleString("en-IN")}{" "}
              {productCount === 1 ? "Product" : "Products"}
            </span>
          </div>
        )}

        {/* SHOP COLLECTION BUTTON */}

        {showButton && (
          <span
            className={`
              mt-2
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-lg
              border
              border-[#D4A64E]
              bg-[#D4A64E]
              font-semibold
              text-[#0D0D0D]
              transition-all
              duration-300
              group-hover:bg-transparent
              group-hover:text-[#D4A64E]
              ${
                isCompact
                  ? "px-3 py-2 text-xs"
                  : "px-4 py-3 text-xs sm:px-5 sm:text-sm"
              }
            `}
          >
            Shop Collection
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        )}
      </div>

      {/* =================================
          BOTTOM GOLD BORDER
      ================================= */}

      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#800020] via-[#D4A64E] to-[#F2D184] transition-transform duration-500 group-hover:scale-x-100"
      />
    </Link>
  );

  // ========================================
  // WITHOUT ANIMATION
  // ========================================

  if (!enableAnimation) {
    return <div className="h-full min-w-0">{cardContent}</div>;
  }

  // ========================================
  // ANIMATED CARD
  // ========================================

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 24,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: 0.5,
        delay: Math.min(Math.max(index, 0) * 0.07, 0.35),
        ease: "easeOut",
      }}
      className="h-full min-w-0"
    >
      {cardContent}
    </motion.div>
  );
}

export { CollectionCard };
