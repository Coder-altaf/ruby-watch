"use client";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, Sparkles, Crown } from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

// ==========================================
// TYPES
// ==========================================

export type PromotionalBannerLayout = "single" | "double" | "triple" | "auto";

export type PromotionalBannerTheme = "light" | "dark" | "burgundy" | "gold";

export type PromotionalBannerAlignment = "left" | "center" | "right";

export interface PromotionalBannerItem {
  id: string;

  title: string;

  subtitle?: string;

  description?: string;

  image?: string;

  mobileImage?: string;

  badge?: string;

  discountText?: string;

  buttonText?: string;

  href?: string;

  theme?: PromotionalBannerTheme;

  alignment?: PromotionalBannerAlignment;

  overlayOpacity?: number;

  isActive?: boolean;

  sortOrder?: number;
}

export interface PromotionalBannerProps {
  banners?: PromotionalBannerItem[];

  title?: string;

  subtitle?: string;

  description?: string;

  layout?: PromotionalBannerLayout;

  limit?: number;

  showTitle?: boolean;

  showDescription?: boolean;

  showBadge?: boolean;

  showButton?: boolean;

  animated?: boolean;

  background?: "white" | "cream";

  spacing?: "small" | "medium" | "large";

  className?: string;
}

// ==========================================
// DEFAULT PROMOTIONAL BANNERS
// ==========================================

const defaultBanners: PromotionalBannerItem[] = [
  {
    id: "promo-watches",

    title: "Timeless Elegance",

    subtitle: "Premium Watch Collection",

    description: "Discover watches designed for every moment.",

    badge: "Explore Collection",

    buttonText: "Shop Watches",

    href: "/watches",

    theme: "dark",

    alignment: "left",

    isActive: true,

    sortOrder: 1,
  },

  {
    id: "promo-accessories",

    title: "Elevate Your Everyday Style",

    subtitle: "Lifestyle Essentials",

    description: "Discover accessories that complete your look.",

    badge: "Discover More",

    buttonText: "Shop Accessories",

    href: "/categories",

    theme: "burgundy",

    alignment: "left",

    isActive: true,

    sortOrder: 2,
  },
];

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    background: "bg-[#F5F1EC]",

    text: "text-[#0D0D0D]",

    subtitle: "text-[#800020]",

    description: "text-gray-600",

    badge: "border-[#800020]/20 bg-white text-[#800020]",

    button: "bg-[#800020] text-white hover:bg-[#600018]",

    overlay: "#F5F1EC",
  },

  dark: {
    background: "bg-[#0D0D0D]",

    text: "text-white",

    subtitle: "text-[#D4A64E]",

    description: "text-gray-300",

    badge: "border-[#D4A64E]/30 bg-black/30 text-[#D4A64E]",

    button: "bg-[#D4A64E] text-black hover:bg-[#E5BB70]",

    overlay: "#0D0D0D",
  },

  burgundy: {
    background: "bg-[#800020]",

    text: "text-white",

    subtitle: "text-[#E8C780]",

    description: "text-white/80",

    badge: "border-white/20 bg-white/10 text-white",

    button: "bg-white text-[#800020] hover:bg-[#F5F1EC]",

    overlay: "#800020",
  },

  gold: {
    background: "bg-[#D4A64E]",

    text: "text-[#0D0D0D]",

    subtitle: "text-[#600018]",

    description: "text-black/70",

    badge: "border-black/10 bg-white/40 text-black",

    button: "bg-[#0D0D0D] text-white hover:bg-[#252525]",

    overlay: "#D4A64E",
  },
};

// ==========================================
// LAYOUT CONFIGURATION
// ==========================================

const layoutClasses = {
  single: "grid-cols-1",

  double: "grid-cols-1 md:grid-cols-2",

  triple: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
};

const spacingClasses = {
  small: "py-6 sm:py-8",

  medium: "py-10 sm:py-12",

  large: "py-12 sm:py-16 lg:py-20",
};

const alignmentClasses = {
  left: "items-start text-left",

  center: "items-center text-center",

  right: "items-end text-right",
};

// ==========================================
// PREPARE PROMOTIONAL BANNERS
// ==========================================

export function preparePromotionalBanners(
  banners: PromotionalBannerItem[],

  limit = 3,
): PromotionalBannerItem[] {
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 3;

  const activeBanners = banners.filter(
    (banner) => banner.isActive !== false && Boolean(banner.title?.trim()),
  );

  const uniqueBanners = Array.from(
    new Map(activeBanners.map((banner) => [banner.id, banner])).values(),
  );

  return uniqueBanners
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
    .slice(0, safeLimit);
}

// ==========================================
// RESOLVE BANNER LAYOUT
// ==========================================

export function resolveBannerLayout(
  layout: PromotionalBannerLayout,

  count: number,
): "single" | "double" | "triple" {
  if (layout !== "auto") {
    return layout;
  }

  if (count <= 1) {
    return "single";
  }

  if (count === 2) {
    return "double";
  }

  return "triple";
}

// ==========================================
// BANNER CARD TYPES
// ==========================================

export interface PromotionalBannerCardProps {
  banner: PromotionalBannerItem;

  index?: number;

  large?: boolean;

  showBadge?: boolean;

  showButton?: boolean;

  animated?: boolean;
}

// ==========================================
// PROMOTIONAL BANNER CARD
// ==========================================

export function PromotionalBannerCard({
  banner,

  index = 0,

  large = false,

  showBadge = true,

  showButton = true,

  animated = true,
}: PromotionalBannerCardProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation = animated && !reducedMotion;

  const theme = themeConfig[banner.theme ?? "dark"];

  const alignment = banner.alignment ?? "left";

  const desktopImage = banner.image || banner.mobileImage;

  const mobileImage = banner.mobileImage || banner.image;

  const hasImage = Boolean(desktopImage);

  const rawOpacity = banner.overlayOpacity ?? 0.8;

  const overlayOpacity = Number.isFinite(rawOpacity)
    ? Math.min(1, Math.max(0, rawOpacity))
    : 0.8;

  const gradientDirection =
    alignment === "right"
      ? "to left"
      : alignment === "center"
        ? "to bottom"
        : "to right";

  return (
    <motion.article
      initial={
        enableAnimation
          ? {
              opacity: 0,
              y: 25,
            }
          : false
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: enableAnimation ? 0.5 : 0,

        delay: enableAnimation ? Math.min(index * 0.12, 0.4) : 0,
      }}
      className={`
        group relative isolate
        flex h-full min-w-0
        overflow-hidden rounded-2xl

        ${theme.background}

        ${
          large
            ? "min-h-[340px] sm:min-h-[420px] lg:min-h-[480px]"
            : "min-h-[320px] sm:min-h-[360px]"
        }
      `}
    >
      {/* ==================================
          DESKTOP BACKGROUND IMAGE
      ================================== */}

      {hasImage && (
        <>
          <div
            className="
              absolute inset-0
              hidden overflow-hidden
              md:block
            "
          >
            <SafeImage
              src={desktopImage}
              alt=""
              fill
              objectFit="cover"
              rounded="none"
              showSkeleton={false}
              showFallbackText={false}
              showBrand={false}
              sizes={large ? "100vw" : "50vw"}
              containerClassName="
                h-full w-full
              "
              className="
                transition-transform
                duration-700
                group-hover:scale-105
                motion-reduce:transform-none
              "
            />
          </div>

          {/* Mobile Background Image */}

          <div
            className="
              absolute inset-0
              overflow-hidden md:hidden
            "
          >
            <SafeImage
              src={mobileImage}
              alt=""
              fill
              objectFit="cover"
              rounded="none"
              showSkeleton={false}
              showFallbackText={false}
              showBrand={false}
              sizes="100vw"
              containerClassName="
                h-full w-full
              "
            />
          </div>
        </>
      )}

      {/* ==================================
          GRADIENT OVERLAY
      ================================== */}

      {hasImage && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                ${gradientDirection},
                ${theme.overlay} 0%,
                ${theme.overlay} 35%,
                transparent 100%
              )
            `,

            opacity: overlayOpacity,
          }}
        />
      )}

      {/* ==================================
          DECORATIVE ELEMENTS
      ================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -right-20 -top-20
          h-64 w-64 rounded-full
          border border-[#D4A64E]/20
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -bottom-24 -right-12
          h-80 w-80 rounded-full
          border border-[#D4A64E]/10
        "
      />

      {!hasImage && (
        <Crown
          aria-hidden="true"
          strokeWidth={0.6}
          className="
            pointer-events-none
            absolute bottom-8 right-8
            h-32 w-32 rotate-[-12deg]
            text-white/10
            sm:h-44 sm:w-44
          "
        />
      )}

      {/* ==================================
          BANNER CONTENT
      ================================== */}

      <div
        className={`
          relative z-10
          flex w-full flex-col
          justify-center

          ${alignmentClasses[alignment]}

          ${theme.text}

          ${large ? "p-6 sm:p-12 lg:p-16" : "p-6 sm:p-8 lg:p-10"}
        `}
      >
        {/* Badge */}

        {showBadge && banner.badge && (
          <span
            className={`
              mb-5 inline-flex
              items-center gap-2
              rounded-full border
              px-3 py-1.5
              text-[10px] font-semibold
              uppercase tracking-widest
              backdrop-blur-sm

              ${theme.badge}
            `}
          >
            <Sparkles size={13} />

            {banner.badge}
          </span>
        )}

        {/* Subtitle */}

        {banner.subtitle && (
          <p
            className={`
              mb-3 text-xs
              font-semibold uppercase
              tracking-[0.2em]

              ${theme.subtitle}
            `}
          >
            {banner.subtitle}
          </p>
        )}

        {/* Banner Title */}

        <h3
          className={`
            max-w-xl font-serif
            font-semibold leading-tight

            ${
              large
                ? "text-4xl sm:text-5xl lg:text-6xl"
                : "text-3xl sm:text-4xl"
            }
          `}
        >
          {banner.title}
        </h3>

        {/* Discount Text */}

        {banner.discountText && (
          <p
            className={`
              mt-4 text-2xl
              font-bold sm:text-3xl

              ${theme.subtitle}
            `}
          >
            {banner.discountText}
          </p>
        )}

        {/* Description */}

        {banner.description && (
          <p
            className={`
              mt-4 max-w-sm
              text-sm leading-7
              sm:text-base

              ${theme.description}
            `}
          >
            {banner.description}
          </p>
        )}

        {/* Shop Now Button */}

        {showButton && banner.href && (
          <Link
            href={banner.href}
            className={`
              mt-6 inline-flex
              min-h-11 items-center
              justify-center gap-3
              rounded-md px-6 py-3
              text-sm font-semibold
              transition-colors
              sm:mt-8

              ${theme.button}
            `}
          >
            {banner.buttonText ?? "Shop Now"}

            <ArrowRight
              size={17}
              className="
                transition-transform
                group-hover:translate-x-1
                motion-reduce:transform-none
              "
            />
          </Link>
        )}
      </div>
    </motion.article>
  );
}

// ==========================================
// MAIN PROMOTIONAL BANNER COMPONENT
// ==========================================

export function PromotionalBanner({
  banners = defaultBanners,

  title = "Exclusive Collections",

  subtitle = "Discover Something Special",

  description = "Explore our curated collections and discover your next favourite accessory.",

  layout = "auto",

  limit = 3,

  showTitle = false,

  showDescription = false,

  showBadge = true,

  showButton = true,

  animated = true,

  background = "white",

  spacing = "medium",

  className = "",
}: PromotionalBannerProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation = animated && !reducedMotion;

  const visibleBanners = preparePromotionalBanners(banners, limit);

  const resolvedLayout = resolveBannerLayout(layout, visibleBanners.length);

  if (visibleBanners.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className={`
        w-full

        ${background === "cream" ? "bg-[#F5F1EC]" : "bg-white"}

        ${spacingClasses[spacing]}

        ${className}
      `}
    >
      <div
        className="
          mx-auto max-w-[1440px]
          px-4 sm:px-6 lg:px-8
        "
      >
        {/* =================================
            SECTION HEADING
        ================================= */}

        {(showTitle || showDescription) && (
          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 15,
                  }
                : false
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true }}
            transition={{
              duration: enableAnimation ? 0.45 : 0,
            }}
            className="
              mx-auto mb-8
              max-w-2xl text-center
              sm:mb-10
            "
          >
            {showTitle && (
              <>
                {subtitle && (
                  <p
                    className="
                      mb-3 text-xs
                      font-semibold uppercase
                      tracking-[0.2em]
                      text-[#800020]
                    "
                  >
                    {subtitle}
                  </p>
                )}

                <h2
                  className="
                    font-serif text-3xl
                    font-semibold
                    text-[#0D0D0D]
                    sm:text-4xl lg:text-5xl
                  "
                >
                  {title}
                </h2>

                <div
                  className="
                    mx-auto mt-4
                    h-0.5 w-16
                    bg-[#D4A64E]
                  "
                />
              </>
            )}

            {showDescription && description && (
              <p
                className="
                    mt-4 text-sm
                    leading-7 text-gray-600
                    sm:text-base
                  "
              >
                {description}
              </p>
            )}
          </motion.div>
        )}

        {/* =================================
            PROMOTIONAL BANNER GRID
        ================================= */}

        <div
          className={`
            grid items-stretch
            gap-4 sm:gap-6

            ${layoutClasses[resolvedLayout]}
          `}
        >
          {visibleBanners.map((banner, index) => (
            <PromotionalBannerCard
              key={banner.id}
              banner={banner}
              index={index}
              large={resolvedLayout === "single"}
              showBadge={showBadge}
              showButton={showButton}
              animated={animated}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default PromotionalBanner;
