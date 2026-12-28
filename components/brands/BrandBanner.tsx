"use client";

import { useState } from "react";

import Link from "next/link";
import Image from "next/image";

import {
  ArrowRight,
  ArrowLeft,
  Award,
  Package,
  Layers3,
  Home,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import type { Brand } from "@/types/brand";

// ==========================================
// RUBY WATCH — COMPACT BRAND BANNER
// ==========================================

export interface BrandBannerProps {
  brand: Brand;
  productCount?: number;
  categoryNames?: string[];
  bannerImage?: string;
  showBreadcrumb?: boolean;
  showDescription?: boolean;
  showProductCount?: boolean;
  showCategories?: boolean;
  showFeaturedBadge?: boolean;
  showShopButton?: boolean;
  showBackButton?: boolean;
  productsSectionId?: string;
  animated?: boolean;
  className?: string;
}

// ==========================================
// BRAND LOGO
// ==========================================

function BrandLogo({ brand }: { brand: Brand }) {
  const [failed, setFailed] = useState(false);

  if (!brand.logo || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center p-3">
        <span className="break-words text-center text-lg font-bold uppercase tracking-widest text-[#0D0D0D] sm:text-2xl lg:text-3xl">
          {brand.name}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={brand.logo}
      alt={`${brand.name} logo`}
      width={240}
      height={120}
      onError={() => setFailed(true)}
      className="h-full max-h-28 w-full object-contain p-3 lg:max-h-32"
    />
  );
}

// ==========================================
// BRAND BACKGROUND
// ==========================================

function BrandBackground({
  image,
}: {
  image: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        onError={() => setFailed(true)}
        className="object-cover opacity-25"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/90 to-[#0D0D0D]/60" />
    </div>
  );
}

// ==========================================
// MAIN BRAND BANNER
// ==========================================

export default function BrandBanner({
  brand,
  productCount,
  categoryNames = [],
  bannerImage,

  showBreadcrumb = true,
  showDescription = true,
  showProductCount = true,
  showCategories = true,
  showFeaturedBadge = true,
  showShopButton = true,
  showBackButton = true,

  productsSectionId = "brand-products",

  animated = true,
  className = "",
}: BrandBannerProps) {
  const reduceMotion = useReducedMotion();

  const shouldAnimate = animated && !reduceMotion;

  // ========================================
  // UNIQUE CATEGORIES
  // ========================================

  const categories = [
    ...new Set(
      categoryNames
        .map((category) => category.trim())
        .filter(Boolean),
    ),
  ];

  // ========================================
  // SAFE PRODUCT COUNT
  // ========================================

  const safeProductCount =
    typeof productCount === "number" &&
    Number.isFinite(productCount)
      ? Math.max(0, Math.floor(productCount))
      : undefined;

  // ========================================
  // BRAND STATUS
  // ========================================

  if (!brand.isActive) {
    return null;
  }

  // ========================================
  // SCROLL TO PRODUCTS
  // ========================================

  const handleShopCollection = () => {
    const section = document.getElementById(
      productsSectionId,
    );

    if (!section) return;

    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={`w-full ${className}`}>

      {/* ================================
          BREADCRUMB
      ================================ */}

      {showBreadcrumb && (
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#77716B] sm:mb-4 sm:text-sm"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#800020]"
          >
            <Home size={14} />
            Home
          </Link>

          <ChevronRight
            size={13}
            className="shrink-0"
          />

          <Link
            href="/brands"
            className="transition-colors hover:text-[#800020]"
          >
            Brands
          </Link>

          <ChevronRight
            size={13}
            className="shrink-0"
          />

          <span
            aria-current="page"
            className="font-semibold text-[#800020]"
          >
            {brand.name}
          </span>
        </nav>
      )}

      {/* ================================
          COMPACT BRAND HERO
      ================================ */}

      <section className="relative isolate overflow-hidden rounded-2xl bg-[#0D0D0D]">

        {/* BACKGROUND IMAGE */}

        {bannerImage && (
          <BrandBackground
            key={bannerImage}
            image={bannerImage}
          />
        )}

        {/* GOLD DECORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#D4A64E]/15 blur-3xl"
        />

        {/* BURGUNDY DECORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#800020]/30 blur-3xl"
        />

        {/* DECORATIVE RINGS */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 hidden h-64 w-64 -translate-y-1/2 rounded-full border border-[#D4A64E]/10 md:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 hidden h-80 w-80 -translate-y-1/2 rounded-full border border-[#D4A64E]/10 md:block"
        />

        {/* ==============================
            MAIN CONTENT
        ============================== */}

        <div className="relative grid items-center gap-4 px-4 py-5 sm:px-6 sm:py-6 md:grid-cols-[minmax(0,1fr)_200px] md:gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-8 lg:px-8 lg:py-7">

          {/* ============================
              LEFT CONTENT
          ============================ */}

          <motion.div
            initial={
              shouldAnimate
                ? { opacity: 0, x: -12 }
                : false
            }
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: shouldAnimate ? 0.35 : 0,
            }}
            className="min-w-0 space-y-3 text-center md:text-left"
          >

            {/* COLLECTION LABEL */}

            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">

              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4A64E] sm:text-[10px]">

                <Sparkles size={13} />

                The Ruby Watch Collection
              </span>

              {showFeaturedBadge &&
                brand.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A64E]/25 bg-[#D4A64E]/10 px-2 py-1 text-[9px] font-semibold text-[#D4A64E]">

                    <Award size={12} />

                    Featured Brand
                  </span>
                )}
            </div>

            {/* BRAND NAME */}

            <h1 className="break-words text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[42px]">

              {brand.name}

              <span className="ml-2 inline-block text-xl font-normal text-[#D4A64E] sm:text-2xl lg:text-3xl">
                Collection
              </span>

            </h1>

            {/* BRAND DESCRIPTION */}

            {showDescription && (
              <p className="mx-auto max-w-2xl text-xs leading-relaxed text-white/70 sm:text-sm md:mx-0">

                {brand.description ||
                  `Explore the ${brand.name} collection and discover products that complement your style.`}

              </p>
            )}

            {/* ==========================
                COMPACT BRAND STATISTICS
            ========================== */}

            {((showProductCount &&
              safeProductCount !== undefined) ||
              (showCategories &&
                categories.length > 0)) && (
              <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">

                {/* PRODUCT COUNT */}

                {showProductCount &&
                  safeProductCount !== undefined && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">

                      <Package
                        size={15}
                        className="shrink-0 text-[#D4A64E]"
                      />

                      <span className="text-xs font-semibold text-white">
                        {safeProductCount.toLocaleString(
                          "en-IN",
                        )}
                      </span>

                      <span className="text-[10px] text-white/60">
                        {safeProductCount === 1
                          ? "Product"
                          : "Products"}
                      </span>

                    </div>
                  )}

                {/* CATEGORY COUNT */}

                {showCategories &&
                  categories.length > 0 && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">

                      <Layers3
                        size={15}
                        className="shrink-0 text-[#D4A64E]"
                      />

                      <span className="text-xs font-semibold text-white">
                        {categories.length}
                      </span>

                      <span className="text-[10px] text-white/60">
                        {categories.length === 1
                          ? "Category"
                          : "Categories"}
                      </span>

                    </div>
                  )}
              </div>
            )}

            {/* ==========================
                CATEGORY LABELS
            ========================== */}

            {showCategories &&
              categories.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 md:justify-start">

                  {categories
                    .slice(0, 6)
                    .map((category) => (
                      <span
                        key={category}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/80"
                      >
                        {category}
                      </span>
                    ))}

                  {categories.length > 6 && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/80">

                      +{categories.length - 6}

                    </span>
                  )}

                </div>
              )}

            {/* ==========================
                ACTION BUTTONS
            ========================== */}

            {(showShopButton ||
              showBackButton) && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 md:justify-start">

                {showShopButton && (
                  <button
                    type="button"
                    onClick={handleShopCollection}
                    disabled={safeProductCount === 0}
                    className="group inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#D4A64E] px-4 py-2 text-xs font-semibold text-[#0D0D0D] transition-all duration-200 hover:bg-[#E4BB6A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A64E] disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    Shop Collection

                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-1"
                    />

                  </button>
                )}

                {showBackButton && (
                  <Link
                    href="/brands"
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#D4A64E] hover:text-[#D4A64E]"
                  >

                    <ArrowLeft size={14} />

                    All Brands

                  </Link>
                )}

              </div>
            )}

          </motion.div>

          {/* ============================
              RIGHT BRAND LOGO
          ============================ */}

          <motion.div
            initial={
              shouldAnimate
                ? {
                    opacity: 0,
                    scale: 0.96,
                  }
                : false
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: shouldAnimate ? 0.35 : 0,
              delay: shouldAnimate ? 0.08 : 0,
            }}
            className="relative order-first mx-auto w-full max-w-[150px] md:order-last md:max-w-[200px] lg:max-w-[240px]"
          >

            {/* LOGO OUTER FRAME */}

            <div className="rounded-2xl border border-[#D4A64E]/25 bg-white/5 p-2 backdrop-blur-sm">

              {/* WHITE LOGO CARD */}

              <div className="relative flex h-20 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-lg md:h-28 lg:h-36">

                <BrandLogo
                  key={`${brand.id}-${brand.logo}`}
                  brand={brand}
                />

              </div>

              {/* BRAND CAPTION */}

              <div className="px-2 pb-1 pt-2 text-center">

                <p className="break-words text-xs font-semibold tracking-wide text-white sm:text-sm">
                  {brand.name}
                </p>

                <p className="mt-0.5 text-[8px] uppercase tracking-[0.18em] text-[#D4A64E]">

                  Explore Collection

                </p>

              </div>

            </div>

          </motion.div>

        </div>

        {/* BOTTOM GOLD BORDER */}

        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-[#800020] via-[#D4A64E] to-[#800020]"
        />

      </section>
    </div>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { BrandBanner };