"use client";

import Link from "next/link";

import {
  ShoppingBag,
  ArrowRight,
  Heart,
  Watch,
  Clock,
  Glasses,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

// ==========================================
// TYPES
// ==========================================

export type EmptyCartVariant =
  | "default"
  | "compact";

export interface EmptyCartProps {
  title?: string;

  description?: string;

  buttonText?: string;

  shoppingHref?: string;

  wishlistHref?: string;

  variant?: EmptyCartVariant;

  showWishlist?: boolean;

  showCategories?: boolean;

  showBenefits?: boolean;

  animated?: boolean;

  onContinueShopping?: () => void;

  onNavigate?: () => void;

  className?: string;
}

// ==========================================
// POPULAR CATEGORIES
// ==========================================

const popularCategories = [
  {
    id: "watches",
    name: "Watches",
    href: "/watches",
    icon: Watch,
  },

  {
    id: "clocks",
    name: "Clocks",
    href: "/clocks",
    icon: Clock,
  },

  {
    id: "goggles",
    name: "Goggles",
    href: "/goggles",
    icon: Glasses,
  },

  {
    id: "bags",
    name: "Bags",
    href: "/bags",
    icon: ShoppingBag,
  },
];

// ==========================================
// SHOPPING BENEFITS
// ==========================================

const shoppingBenefits = [
  {
    id: "secure",
    title: "Secure Shopping",
    description: "Shop with confidence",
    icon: ShieldCheck,
  },

  {
    id: "delivery",
    title: "Delivery Options",
    description: "Explore at checkout",
    icon: Truck,
  },

  {
    id: "returns",
    title: "Return Options",
    description: "On eligible products",
    icon: RotateCcw,
  },
];

// ==========================================
// EMPTY CART COMPONENT
// ==========================================

export function EmptyCart({
  title = "Your cart is empty",

  description = "Discover timeless watches and premium accessories. Find something you love and make it yours.",

  buttonText = "Continue Shopping",

  shoppingHref = "/categories",

  wishlistHref = "/wishlist",

  variant = "default",

  showWishlist = true,

  showCategories = true,

  showBenefits = true,

  animated = true,

  onContinueShopping,

  onNavigate,

  className = "",
}: EmptyCartProps) {
  // ========================================
  // ANIMATION CONFIGURATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  const isCompact = variant === "compact";

  // ========================================
  // NAVIGATION HANDLERS
  // ========================================

  const handleContinueShopping = () => {
    onContinueShopping?.();

    onNavigate?.();
  };

  // ========================================
  // BUTTON STYLES
  // ========================================

  const primaryButtonClassName = [
    "inline-flex items-center justify-center",
    "gap-2.5 rounded-lg",
    "bg-[#800020] text-white",
    "px-6 py-3.5",
    "text-sm font-semibold",
    "transition-colors duration-300",
    "hover:bg-[#600018]",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-[#D4A64E]",
    "focus-visible:ring-offset-2",
    "motion-reduce:transition-none",

    isCompact
      ? "w-full"
      : "w-full sm:w-auto",
  ].join(" ");

  const secondaryButtonClassName = [
    "inline-flex items-center justify-center",
    "gap-2.5 rounded-lg",
    "border border-[#800020]",
    "bg-white text-[#800020]",
    "px-6 py-3.5",
    "text-sm font-semibold",
    "transition-colors duration-300",
    "hover:bg-[#800020]/5",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-[#D4A64E]",
    "focus-visible:ring-offset-2",
    "motion-reduce:transition-none",

    isCompact
      ? "w-full"
      : "w-full sm:w-auto",
  ].join(" ");

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <motion.section
      initial={
        enableAnimation
          ? {
              opacity: 0,
              y: 15,
            }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: enableAnimation ? 0.4 : 0,
      }}
      className={[
        "relative w-full overflow-hidden",

        isCompact
          ? "px-4 py-10"
          : `
            rounded-2xl
            border border-[#DED9D3]
            bg-white
            px-5 py-12
            sm:px-8 sm:py-16
            lg:px-12 lg:py-20
          `,

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          BACKGROUND DECORATION
      ================================== */}

      {!isCompact && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            overflow-hidden
          "
        >
          <div
            className="
              absolute -right-24 -top-24
              h-64 w-64 rounded-full
              bg-[#D4A64E]/5
            "
          />

          <div
            className="
              absolute -bottom-24 -left-24
              h-64 w-64 rounded-full
              bg-[#800020]/5
            "
          />
        </div>
      )}

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <div
        className="
          relative z-10
          mx-auto flex
          max-w-3xl flex-col
          items-center text-center
        "
      >
        {/* ==================================
            SHOPPING BAG ILLUSTRATION
        ================================== */}

        <div
          className={[
            "relative flex items-center",
            "justify-center",

            isCompact
              ? "mb-6 h-32 w-32"
              : "mb-8 h-44 w-44 sm:h-52 sm:w-52",
          ].join(" ")}
        >
          {/* Outer circle */}

          <div
            aria-hidden="true"
            className="
              absolute inset-0
              rounded-full
              border border-dashed
              border-[#D4A64E]/40
            "
          />

          {/* Middle circle */}

          <div
            aria-hidden="true"
            className="
              absolute inset-3
              rounded-full
              bg-[#F5F1EC]
            "
          />

          {/* Inner circle */}

          <div
            aria-hidden="true"
            className="
              absolute inset-7
              rounded-full
              bg-white shadow-sm
            "
          />

          {/* Animated shopping bag */}

          <motion.div
            aria-hidden="true"
            animate={
              enableAnimation
                ? {
                    y: [0, -7, 0],
                  }
                : {
                    y: 0,
                  }
            }
            transition={
              enableAnimation
                ? {
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : {
                    duration: 0,
                  }
            }
            className="
              relative z-10
              flex items-center
              justify-center
              text-[#800020]
            "
          >
            <ShoppingBag
              size={isCompact ? 48 : 72}
              strokeWidth={1.35}
            />
          </motion.div>

          {/* Gold sparkle */}

          <motion.div
            aria-hidden="true"
            animate={
              enableAnimation
                ? {
                    scale: [1, 1.15, 1],
                    opacity: [0.7, 1, 0.7],
                  }
                : {
                    scale: 1,
                    opacity: 1,
                  }
            }
            transition={
              enableAnimation
                ? {
                    duration: 2.5,
                    repeat: Infinity,
                  }
                : {
                    duration: 0,
                  }
            }
            className="
              absolute right-3 top-3
              text-[#D4A64E]
            "
          >
            <Sparkles
              size={isCompact ? 20 : 28}
              strokeWidth={1.6}
            />
          </motion.div>

          {/* Small decorative circle */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-5 left-2
              h-3 w-3 rounded-full
              bg-[#D4A64E]/70
            "
          />

          <span
            aria-hidden="true"
            className="
              absolute right-1 top-1/2
              h-2 w-2 rounded-full
              bg-[#800020]/30
            "
          />
        </div>

        {/* ==================================
            EMPTY CART BADGE
        ================================== */}

        <span
          className="
            mb-4 inline-flex
            items-center gap-2
            rounded-full
            border border-[#D4A64E]/30
            bg-[#F5F1EC]
            px-4 py-1.5
            text-[10px] font-semibold
            uppercase tracking-[0.2em]
            text-[#800020]
          "
        >
          <span
            aria-hidden="true"
            className="
              h-1.5 w-1.5 rounded-full
              bg-[#D4A64E]
            "
          />

          Your Shopping Bag
        </span>

        {/* ==================================
            HEADING
        ================================== */}

        <h2
          className={[
            "font-serif font-semibold",
            "tracking-tight text-[#0D0D0D]",

            isCompact
              ? "text-2xl"
              : "text-3xl sm:text-4xl lg:text-5xl",
          ].join(" ")}
        >
          {title}
        </h2>

        {/* Gold divider */}

        <div
          aria-hidden="true"
          className="
            my-5 h-0.5 w-14
            rounded-full bg-[#D4A64E]
          "
        />

        {/* ==================================
            DESCRIPTION
        ================================== */}

        <p
          className={[
            "max-w-lg leading-relaxed",
            "text-gray-500",

            isCompact
              ? "text-sm"
              : "text-sm sm:text-base",
          ].join(" ")}
        >
          {description}
        </p>

        {/* ==================================
            ACTION BUTTONS
        ================================== */}

        <div
          className={[
            "mt-8 flex w-full gap-3",

            isCompact
              ? "flex-col"
              : `
                max-w-xl flex-col
                justify-center
                sm:flex-row
              `,
          ].join(" ")}
        >
          {/* Continue Shopping */}

          <Link
            href={shoppingHref}
            onClick={handleContinueShopping}
            className={primaryButtonClassName}
          >
            <ShoppingBag
              size={18}
              aria-hidden="true"
            />

            <span>{buttonText}</span>

            <ArrowRight
              size={17}
              aria-hidden="true"
            />
          </Link>

          {/* Wishlist */}

          {showWishlist && (
            <Link
              href={wishlistHref}
              onClick={onNavigate}
              className={secondaryButtonClassName}
            >
              <Heart
                size={18}
                aria-hidden="true"
              />

              <span>Explore Wishlist</span>
            </Link>
          )}
        </div>

        {/* ==================================
            POPULAR CATEGORIES
        ================================== */}

        {showCategories && !isCompact && (
          <div
            className="
              mt-12 w-full
              border-t border-[#DED9D3]
              pt-8
            "
          >
            <p
              className="
                mb-2 text-xs font-semibold
                uppercase tracking-[0.2em]
                text-[#800020]
              "
            >
              Find Your Favorites
            </p>

            <h3
              className="
                mb-6 font-serif
                text-xl font-semibold
                text-[#0D0D0D]
                sm:text-2xl
              "
            >
              Explore Popular Categories
            </h3>

            <div
              className="
                grid grid-cols-2
                gap-3 sm:grid-cols-4
              "
            >
              {popularCategories.map(
                (category) => {
                  const CategoryIcon =
                    category.icon;

                  return (
                    <Link
                      key={category.id}
                      href={category.href}
                      onClick={onNavigate}
                      className="
                        group flex flex-col
                        items-center gap-3
                        rounded-xl
                        border border-[#DED9D3]
                        bg-[#F5F1EC]/50
                        px-3 py-5
                        transition-colors
                        duration-300
                        hover:border-[#D4A64E]
                        hover:bg-white
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#D4A64E]
                        motion-reduce:transition-none
                      "
                    >
                      <div
                        className="
                          flex h-12 w-12
                          items-center
                          justify-center
                          rounded-full
                          bg-white
                          text-[#800020]
                          shadow-sm
                        "
                      >
                        <CategoryIcon
                          size={24}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>

                      <span
                        className="
                          flex items-center
                          justify-center gap-1
                          text-sm font-medium
                          text-[#0D0D0D]
                          group-hover:text-[#800020]
                        "
                      >
                        {category.name}

                        <ChevronRight
                          size={14}
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  );
                },
              )}
            </div>
          </div>
        )}

        {/* ==================================
            SHOPPING BENEFITS
        ================================== */}

        {showBenefits && !isCompact && (
          <div
            className="
              mt-10 grid w-full
              grid-cols-1 gap-5
              border-t border-[#DED9D3]
              pt-8 sm:grid-cols-3
            "
          >
            {shoppingBenefits.map(
              (benefit) => {
                const BenefitIcon =
                  benefit.icon;

                return (
                  <div
                    key={benefit.id}
                    className="
                      flex items-center
                      justify-center gap-3
                      sm:flex-col
                    "
                  >
                    <div
                      className="
                        flex h-11 w-11
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        bg-[#F5F1EC]
                        text-[#800020]
                      "
                    >
                      <BenefitIcon
                        size={21}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </div>

                    <div
                      className="
                        text-left
                        sm:text-center
                      "
                    >
                      <h4
                        className="
                          text-sm font-semibold
                          text-[#0D0D0D]
                        "
                      >
                        {benefit.title}
                      </h4>

                      <p
                        className="
                          mt-1 text-xs
                          text-gray-500
                        "
                      >
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default EmptyCart;