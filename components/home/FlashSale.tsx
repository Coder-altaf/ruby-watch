"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import { Zap, ArrowRight, Clock3, Crown, Tag } from "lucide-react";

import { allProducts } from "@/data/products";

import CountdownTimer from "@/components/common/CountdownTimer";

import {
  HomeProductCard,
  prepareHomeProducts,
  getHomeProductDiscount,
  type HomeProductSettings,
} from "@/components/home/FeaturedProducts";

import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface FlashSaleProps extends HomeProductSettings {
  products?: Product[];

  title?: string;
  subtitle?: string;
  description?: string;

  startDate?: string | number | Date;
  endDate?: string | number | Date;

  minimumDiscount?: number;

  onlyInStock?: boolean;

  showCountdown?: boolean;
  showMaximumDiscount?: boolean;
  hideOnExpire?: boolean;

  isActive?: boolean;

  viewAllHref?: string;
  viewAllText?: string;

  productHref?: (product: Product) => string;

  onExpire?: () => void;

  className?: string;
}

// ==========================================
// GRID CONFIGURATION
// ==========================================

const desktopGrid = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const tabletGrid = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const mobileGrid = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

const spacingClasses = {
  small: "py-8 sm:py-10",
  medium: "py-10 sm:py-14",
  large: "py-12 sm:py-16 lg:py-20",
};

// ==========================================
// SALE STATUS
// ==========================================

export type FlashSaleStatus = "upcoming" | "active" | "expired" | "invalid";

// ==========================================
// DATE PARSER
// ==========================================

function parseSaleDate(value?: string | number | Date): number | null {
  if (value === undefined) {
    return null;
  }

  const timestamp =
    value instanceof Date ? value.getTime() : new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
}

// ==========================================
// GET SALE STATUS
// ==========================================

export function getFlashSaleStatus(
  currentTime: number,

  startDate?: string | number | Date,

  endDate?: string | number | Date,
): FlashSaleStatus {
  const startTime = parseSaleDate(startDate);

  const endTime = parseSaleDate(endDate);

  if (startDate !== undefined && startTime === null) {
    return "invalid";
  }

  if (endDate !== undefined && endTime === null) {
    return "invalid";
  }

  if (startTime !== null && endTime !== null && startTime >= endTime) {
    return "invalid";
  }

  if (endTime !== null && currentTime >= endTime) {
    return "expired";
  }

  if (startTime !== null && currentTime < startTime) {
    return "upcoming";
  }

  return "active";
}

// ==========================================
// GET FLASH SALE PRODUCTS
// ==========================================

export function getFlashSaleProducts(
  products: Product[] = allProducts,

  minimumDiscount = 10,

  onlyInStock = true,
): Product[] {
  const safeMinimumDiscount = Number.isFinite(minimumDiscount)
    ? Math.min(100, Math.max(0, minimumDiscount))
    : 10;

  return products
    .filter((product) => {
      if (!product.isActive) {
        return false;
      }

      if (onlyInStock && (!product.inStock || product.stock <= 0)) {
        return false;
      }

      const discount = getHomeProductDiscount(product);

      return discount > 0 && discount >= safeMinimumDiscount;
    })
    .sort((a, b) => getHomeProductDiscount(b) - getHomeProductDiscount(a));
}

// ==========================================
// GET MAXIMUM DISCOUNT
// ==========================================

export function getMaximumSaleDiscount(products: Product[]): number {
  return products.reduce(
    (maximum, product) => Math.max(maximum, getHomeProductDiscount(product)),
    0,
  );
}

// ==========================================
// MAIN FLASH SALE COMPONENT
// ==========================================

export function FlashSale({
  products = allProducts,

  title = "Flash Sale",

  subtitle = "Exclusive Offers",

  description = "Discover exceptional savings on premium watches and lifestyle accessories.",

  startDate,

  endDate,

  minimumDiscount = 10,

  onlyInStock = true,

  showCountdown = true,

  showMaximumDiscount = true,

  hideOnExpire = true,

  isActive = true,

  viewAllHref = "/offers",

  viewAllText = "View All Offers",

  productHref,

  onExpire,

  limit = 8,

  columns = 4,

  tabletColumns = 3,

  mobileColumns = 2,

  showTitle = true,

  showDescription = true,

  showViewAll = true,

  showPrice = true,

  showRating = true,

  showAddToCart = true,

  showWishlist = true,

  showBadge = true,

  showBrand = true,

  showStock = true,

  balanceCategories = true,

  spacing = "large",

  animated = true,

  className = "",
}: FlashSaleProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation = animated && !reducedMotion;

  // ========================================
  // CURRENT TIME
  // ========================================

  const [currentTime, setCurrentTime] = useState<number | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const updateTime = () => {
      setCurrentTime(Date.now());
    };

    const initialTimer = window.setTimeout(updateTime, 0);

    const timer = window.setInterval(updateTime, 1000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, [isActive]);

  // ========================================
  // SALE STATUS
  // ========================================

  const hasSchedule = startDate !== undefined || endDate !== undefined;

  const saleStatus =
    currentTime === null
      ? null
      : getFlashSaleStatus(currentTime, startDate, endDate);

  const isExpired = saleStatus === "expired";

  // ========================================
  // EXPIRY CALLBACK
  // ========================================

  useEffect(() => {
    if (isActive && isExpired) {
      onExpire?.();
    }
  }, [isActive, isExpired, onExpire]);

  // ========================================
  // PREPARE SALE PRODUCTS
  // ========================================

  const saleProducts = getFlashSaleProducts(
    products,
    minimumDiscount,
    onlyInStock,
  );

  const visibleProducts = prepareHomeProducts(
    saleProducts,
    limit,
    balanceCategories,
  );

  const maximumDiscount = getMaximumSaleDiscount(visibleProducts);

  // ========================================
  // SECTION VISIBILITY
  // ========================================

  if (!isActive || visibleProducts.length === 0) {
    return null;
  }

  if (hasSchedule && currentTime === null) {
    return null;
  }

  if (saleStatus === "invalid" || saleStatus === "upcoming") {
    return null;
  }

  if (isExpired && hideOnExpire) {
    return null;
  }

  // ========================================
  // EXPIRED SALE
  // ========================================

  if (isExpired) {
    return (
      <section
        className="
          bg-[#0D0D0D]
          px-4 py-14
          text-center text-white
        "
      >
        <Clock3
          size={42}
          className="
            mx-auto mb-4
            text-[#D4A64E]
          "
        />

        <h2
          className="
            font-serif text-3xl
            font-semibold
          "
        >
          This Flash Sale Has Ended
        </h2>

        <p className="mt-3 text-gray-400">
          Explore our other available offers.
        </p>

        <Link
          href={viewAllHref}
          className="
            mt-6 inline-flex
            items-center gap-2
            rounded-md bg-[#D4A64E]
            px-6 py-3
            font-semibold text-black
          "
        >
          Explore Offers
          <ArrowRight size={18} />
        </Link>
      </section>
    );
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`
        relative isolate w-full
        overflow-hidden
        bg-[#0D0D0D]
        text-white

        ${spacingClasses[spacing]}

        ${className}
      `}
    >
      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -left-40 -top-40
          h-96 w-96 rounded-full
          bg-[#800020]/30
          blur-[120px]
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -bottom-40 -right-40
          h-96 w-96 rounded-full
          bg-[#D4A64E]/15
          blur-[120px]
        "
      />

      <div
        className="
          relative z-10 mx-auto
          max-w-[1440px]
          px-4 sm:px-6 lg:px-8
        "
      >
        {/* =================================
            FLASH SALE HEADER
        ================================= */}

        <motion.div
          initial={
            enableAnimation
              ? {
                  opacity: 0,
                  y: 20,
                }
              : false
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true }}
          transition={{
            duration: enableAnimation ? 0.5 : 0,
          }}
          className="
            mb-8 flex flex-col
            gap-6 sm:mb-10
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          {/* Section Information */}

          <div className="max-w-2xl">
            {showTitle && (
              <>
                <div
                  className="
                    mb-4 inline-flex
                    items-center gap-2
                    rounded-full
                    border border-[#D4A64E]/30
                    bg-[#D4A64E]/10
                    px-4 py-2
                    text-xs font-semibold
                    uppercase tracking-widest
                    text-[#D4A64E]
                  "
                >
                  <Zap size={15} fill="currentColor" />

                  {subtitle}
                </div>

                <h2
                  className="
                    flex flex-wrap
                    items-center gap-3
                    font-serif text-4xl
                    font-semibold
                    sm:text-5xl
                    lg:text-6xl
                  "
                >
                  {title}

                  <Zap
                    size={36}
                    className="
                      fill-[#D4A64E]
                      text-[#D4A64E]
                    "
                  />
                </h2>

                <div
                  className="
                    mt-4 h-0.5 w-16
                    bg-[#D4A64E]
                  "
                />
              </>
            )}

            {showDescription && description && (
              <p
                className="
                    mt-4 max-w-xl
                    text-sm leading-7
                    text-gray-300
                    sm:text-base
                  "
              >
                {description}
              </p>
            )}

            {/* Maximum Discount */}

            {showMaximumDiscount && maximumDiscount > 0 && (
              <div
                className="
                    mt-5 inline-flex
                    items-center gap-3
                    rounded-lg
                    border border-[#D4A64E]/30
                    bg-[#800020]
                    px-4 py-3
                  "
              >
                <Tag
                  size={22}
                  className="
                      text-[#D4A64E]
                    "
                />

                <span className="text-sm">
                  Save up to
                  <strong
                    className="
                        ml-2 text-xl
                        text-[#D4A64E]
                      "
                  >
                    {maximumDiscount}% OFF
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* =================================
              COUNTDOWN TIMER
          ================================= */}

          {showCountdown && endDate !== undefined && (
            <div
              className="
                  shrink-0 rounded-xl
                  border border-white/15
                  bg-white/5
                  p-4 backdrop-blur-md
                  sm:p-6
                "
            >
              <div
                className="
                    mb-4 flex
                    items-center
                    justify-center gap-2
                    text-xs font-semibold
                    uppercase tracking-widest
                    text-[#D4A64E]
                  "
              >
                <Clock3 size={16} />
                Offer Ends In
              </div>

              <CountdownTimer
                targetDate={endDate}
                startDate={startDate}
                theme="dark"
                variant="premium"
                size="md"
                showDays
                showHours
                showMinutes
                showSeconds
                showLabels
                animated={animated}
                hideOnExpire
              />
            </div>
          )}
        </motion.div>

        {/* =================================
            PRODUCT GRID
        ================================= */}

        <div
          className={`
            grid items-stretch
            gap-3 sm:gap-5 lg:gap-6

            ${mobileGrid[mobileColumns]}

            ${tabletGrid[tabletColumns]}

            ${desktopGrid[columns]}
          `}
        >
          {visibleProducts.map((product, index) => (
            <div
              key={product.id}
              className="
                  min-w-0 text-[#0D0D0D]
                "
            >
              <HomeProductCard
                product={product}
                index={index}
                badge="sale"
                showPrice={showPrice}
                showRating={showRating}
                showAddToCart={showAddToCart}
                showWishlist={showWishlist}
                showBadge={showBadge}
                showBrand={showBrand}
                showStock={showStock}
                animated={animated}
                productHref={productHref}
              />
            </div>
          ))}
        </div>

        {/* =================================
            VIEW ALL OFFERS
        ================================= */}

        {showViewAll && (
          <div
            className="
              mt-8 flex justify-center
              sm:mt-12
            "
          >
            <Link
              href={viewAllHref}
              className="
                group inline-flex
                min-h-12 items-center
                justify-center gap-3
                rounded-md
                bg-[#D4A64E]
                px-7 py-3.5
                text-sm font-semibold
                text-[#0D0D0D]
                transition-colors
                hover:bg-[#E5BB70]
              "
            >
              <Crown size={19} />

              {viewAllText}

              <ArrowRight
                size={18}
                className="
                  transition-transform
                  group-hover:translate-x-1
                  motion-reduce:transform-none
                "
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FlashSale;
