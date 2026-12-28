"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import { ArrowRight, Award, Package } from "lucide-react";

import { motion } from "framer-motion";

import type { Brand } from "@/types/brand";

// ==========================================
// TYPES
// ==========================================

export interface BrandCardProps {
  brand: Brand;
  productCount?: number;
  categoryNames?: string[];
  variant?: "default" | "compact" | "featured";
  showDescription?: boolean;
  showProductCount?: boolean;
  showCategories?: boolean;
  showFeaturedBadge?: boolean;
  animated?: boolean;
  index?: number;
  className?: string;
}

// ==========================================
// BRAND LOGO
// ==========================================

function BrandLogo({ brand, compact }: { brand: Brand; compact: boolean }) {
  const [failed, setFailed] = useState(false);

  if (!brand.logo || failed) {
    return (
      <span className="break-all text-center text-xl font-bold uppercase tracking-wider text-[#0D0D0D] sm:text-2xl">
        {brand.name}
      </span>
    );
  }

  return (
    <Image
      src={brand.logo}
      alt={`${brand.name} logo`}
      width={200}
      height={100}
      onError={() => setFailed(true)}
      className={`w-full object-contain transition-transform duration-500 group-hover:scale-105 ${
        compact ? "h-14" : "h-24"
      }`}
    />
  );
}

// ==========================================
// BRAND CARD
// ==========================================

export default function BrandCard({
  brand,
  productCount,
  categoryNames = [],
  variant = "default",
  showDescription = true,
  showProductCount = true,
  showCategories = true,
  showFeaturedBadge = true,
  animated = true,
  index = 0,
  className = "",
}: BrandCardProps) {
  if (!brand.isActive) return null;

  const compact = variant === "compact";
  const featured = variant === "featured";

  const categories = [...new Set(categoryNames.filter(Boolean))];

  return (
    <motion.div
      initial={animated ? { opacity: 0, y: 16 } : false}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: animated ? 0.35 : 0,
        delay: animated ? Math.min(index * 0.05, 0.3) : 0,
      }}
      className={`h-full min-w-0 ${className}`}
    >
      <Link
        href={`/brands/${encodeURIComponent(brand.slug)}`}
        aria-label={`Explore ${brand.name} collection`}
        className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-[#800020] ${
          featured
            ? "border-[#D4A64E]"
            : "border-[#DED9D3] hover:border-[#D4A64E]"
        }`}
      >
        {/* FEATURED BADGE */}

        {showFeaturedBadge && brand.isFeatured && !compact && (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#F5F1EC] px-2.5 py-1.5 text-[10px] font-semibold text-[#A67C32]">
            <Award size={12} />
            Featured
          </span>
        )}

        {/* BRAND LOGO */}

        <div
          className={`flex items-center justify-center bg-white px-4 sm:px-6 ${
            compact ? "h-24" : "h-40 border-b border-[#DED9D3] pt-6 sm:h-48"
          }`}
        >
          <BrandLogo key={brand.logo} brand={brand} compact={compact} />
        </div>

        {/* BRAND DETAILS */}

        <div
          className={`flex flex-1 flex-col ${
            compact ? "items-center gap-2 p-3 text-center" : "gap-3 p-4 sm:p-5"
          }`}
        >
          <h3
            className={`break-words font-semibold text-[#0D0D0D] transition-colors group-hover:text-[#800020] ${
              compact ? "text-sm" : "text-base sm:text-lg"
            }`}
          >
            {brand.name}
          </h3>

          {/* DESCRIPTION */}

          {showDescription && !compact && (
            <p className="line-clamp-2 min-h-10 text-xs leading-5 text-[#77716B] sm:text-sm">
              {brand.description || `Explore the ${brand.name} collection.`}
            </p>
          )}

          {/* PRODUCT COUNT */}

          {showProductCount && productCount !== undefined && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#800020]">
              <Package size={14} />
              {productCount.toLocaleString("en-IN")}{" "}
              {productCount === 1 ? "Product" : "Products"}
            </div>
          )}

          {/* CATEGORIES */}

          {showCategories && !compact && categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {categories.slice(0, 3).map((category) => (
                <span
                  key={category}
                  className="rounded-full bg-[#F5F1EC] px-2.5 py-1 text-[10px] text-[#77716B]"
                >
                  {category}
                </span>
              ))}

              {categories.length > 3 && (
                <span className="rounded-full bg-[#F5F1EC] px-2.5 py-1 text-[10px] text-[#77716B]">
                  +{categories.length - 3}
                </span>
              )}
            </div>
          )}

          {/* EXPLORE BUTTON */}

          {!compact && (
            <div className="mt-auto pt-2">
              <div className="flex items-center justify-between gap-2 border-t border-[#DED9D3] pt-4 text-xs font-semibold text-[#800020] sm:text-sm">
                Explore Brand
                <ArrowRight
                  size={17}
                  className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                />
              </div>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

export { BrandCard };
