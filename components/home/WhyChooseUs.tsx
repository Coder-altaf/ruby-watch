"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Award,
  CreditCard,
  PackageCheck,
  Gift,
  Clock3,
  HeartHandshake,
  Crown,
  CheckCircle2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export type BenefitIcon =
  | "delivery"
  | "security"
  | "return"
  | "support"
  | "quality"
  | "payment"
  | "packaging"
  | "gift"
  | "time"
  | "trust"
  | "premium"
  | "check";

export interface StoreBenefit {
  id: string;
  title: string;
  description: string;
  icon: BenefitIcon;
  href?: string;
  linkText?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface WhyChooseUsProps {
  benefits?: StoreBenefit[];
  title?: string;
  subtitle?: string;
  description?: string;
  limit?: number;
  columns?: 2 | 3 | 4 | 6;
  mobileColumns?: 1 | 2;
  variant?: "card" | "minimal" | "bordered";
  background?: "white" | "cream" | "dark";
  iconStyle?: "circle" | "rounded" | "plain";
  alignment?: "left" | "center";
  showTitle?: boolean;
  showDescription?: boolean;
  showBenefitDescription?: boolean;
  showLinks?: boolean;
  animated?: boolean;
  spacing?: "small" | "medium" | "large";
  className?: string;
}

// ==========================================
// ICON CONFIGURATION
// ==========================================

const benefitIcons: Record<BenefitIcon, LucideIcon> = {
  delivery: Truck,
  security: ShieldCheck,
  return: RotateCcw,
  support: Headphones,
  quality: Award,
  payment: CreditCard,
  packaging: PackageCheck,
  gift: Gift,
  time: Clock3,
  trust: HeartHandshake,
  premium: Crown,
  check: CheckCircle2,
};

// ==========================================
// DEFAULT BENEFITS
// ==========================================

export const defaultStoreBenefits: StoreBenefit[] = [
  {
    id: "product-quality",
    title: "Premium Collections",
    description:
      "Explore carefully selected watches and lifestyle accessories.",
    icon: "quality",
    href: "/categories",
    linkText: "Explore Products",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "delivery-information",
    title: "Delivery Information",
    description:
      "Check delivery availability and applicable charges for your location.",
    icon: "delivery",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "payment-options",
    title: "Payment Options",
    description:
      "Review available payment methods during checkout.",
    icon: "payment",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "return-policy",
    title: "Return Policy",
    description:
      "Check product return eligibility and applicable return conditions.",
    icon: "return",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "customer-support",
    title: "Customer Support",
    description:
      "Contact our team for assistance with products and orders.",
    icon: "support",
    href: "/contact",
    linkText: "Contact Us",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "shopping-experience",
    title: "Easy Shopping",
    description:
      "Explore collections, save your favourites and manage your shopping cart.",
    icon: "trust",
    href: "/categories",
    linkText: "Start Shopping",
    isActive: true,
    sortOrder: 6,
  },
];

// ==========================================
// RESPONSIVE GRID CONFIGURATION
// ==========================================

const desktopGrid = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  6: "lg:grid-cols-3 xl:grid-cols-6",
};

const mobileGrid = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

// ==========================================
// SECTION SPACING
// ==========================================

const spacingClasses = {
  small: "py-8 sm:py-10",
  medium: "py-10 sm:py-14",
  large: "py-12 sm:py-16 lg:py-20",
};

const compactSpacingClasses = {
  small: "py-3 lg:py-4",
  medium: "py-4 lg:py-5",
  large: "py-5 lg:py-6",
};

// ==========================================
// PREPARE STORE BENEFITS
// ==========================================

export function prepareStoreBenefits(
  benefits: StoreBenefit[],
  limit = 6,
): StoreBenefit[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.floor(limit))
    : 6;

  const activeBenefits = benefits.filter(
    (benefit) =>
      benefit.isActive !== false &&
      Boolean(benefit.title?.trim()) &&
      Boolean(benefit.description?.trim()),
  );

  const uniqueBenefits = Array.from(
    new Map(
      activeBenefits.map((benefit) => [
        benefit.id,
        benefit,
      ]),
    ).values(),
  );

  return uniqueBenefits
    .sort(
      (a, b) =>
        (a.sortOrder ?? 999) -
        (b.sortOrder ?? 999),
    )
    .slice(0, safeLimit);
}

// ==========================================
// BENEFIT CARD TYPES
// ==========================================

export interface BenefitCardProps {
  benefit: StoreBenefit;
  index?: number;
  variant?: "card" | "minimal" | "bordered";
  theme?: "light" | "dark";
  iconStyle?: "circle" | "rounded" | "plain";
  alignment?: "left" | "center";
  showDescription?: boolean;
  showLinks?: boolean;
  animated?: boolean;
}

// ==========================================
// BENEFIT CARD COMPONENT
// ==========================================

export function BenefitCard({
  benefit,
  index = 0,
  variant = "card",
  theme = "light",
  iconStyle = "circle",
  alignment = "center",
  showDescription = true,
  showLinks = true,
  animated = true,
}: BenefitCardProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !reducedMotion;

  const isDark = theme === "dark";

  const isCompact = variant === "minimal";

  const Icon =
    benefitIcons[benefit.icon] ?? CheckCircle2;

  // ========================================
  // CARD STYLES
  // ========================================

  const cardClasses = {
    card: isDark
      ? "border border-white/10 bg-white/5 hover:border-[#D4A64E]/50"
      : "border border-[#DED9D3] bg-white shadow-sm hover:border-[#D4A64E] hover:shadow-md",

    minimal: "bg-transparent",

    bordered: isDark
      ? "border border-white/15 hover:border-[#D4A64E]"
      : "border border-[#DED9D3] hover:border-[#800020]",
  };

  // ========================================
  // ICON STYLES
  // ========================================

  const iconClasses = {
    circle: isDark
      ? "rounded-full bg-[#D4A64E]/10 text-[#D4A64E]"
      : "rounded-full bg-[#800020]/5 text-[#800020]",

    rounded: isDark
      ? "rounded-xl bg-[#D4A64E]/10 text-[#D4A64E]"
      : "rounded-xl bg-[#F5F1EC] text-[#800020]",

    plain: isDark
      ? "text-[#D4A64E]"
      : "text-[#800020]",
  };

  return (
    <motion.article
      initial={
        enableAnimation
          ? {
              opacity: 0,
              y: isCompact ? 8 : 20,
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
        duration: enableAnimation ? 0.35 : 0,
        delay: enableAnimation
          ? Math.min(index * 0.06, 0.3)
          : 0,
      }}
      className={`
        group flex h-full min-w-0
        rounded-xl transition-all duration-300

        ${cardClasses[variant]}

        ${
          isCompact
            ? "flex-row items-center gap-2.5 px-1 py-2 text-left sm:gap-3 sm:px-2"
            : `flex-col p-4 sm:p-6 ${
                alignment === "center"
                  ? "items-center text-center"
                  : "items-start text-left"
              }`
        }
      `}
    >
      {/* ==================================
          BENEFIT ICON
      ================================== */}

      <div
        className={`
          flex shrink-0
          items-center justify-center
          transition-transform duration-300

          ${
            isCompact
              ? "h-9 w-9 sm:h-10 sm:w-10"
              : "mb-4 h-14 w-14 sm:h-16 sm:w-16"
          }

          ${
            enableAnimation
              ? "group-hover:-translate-y-0.5"
              : ""
          }

          ${iconClasses[iconStyle]}
        `}
      >
        <Icon
          size={isCompact ? 20 : 30}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </div>

      {/* ==================================
          BENEFIT CONTENT
      ================================== */}

      <div
        className={`
          flex min-w-0 flex-1 flex-col

          ${
            isCompact
              ? "justify-center"
              : alignment === "center"
                ? "items-center"
                : "items-start"
          }
        `}
      >
        {/* TITLE */}

        <h3
          className={`
            font-semibold leading-snug

            ${
              isCompact
                ? "text-xs sm:text-sm"
                : "text-sm sm:text-base"
            }

            ${
              isDark
                ? "text-white"
                : "text-[#0D0D0D]"
            }
          `}
        >
          {benefit.title}
        </h3>

        {/* DESCRIPTION */}

        {showDescription && (
          <p
            className={`
              [overflow-wrap:anywhere]

              ${
                isCompact
                  ? "mt-0.5 text-[10px] leading-4 sm:text-xs"
                  : "mt-2 flex-1 text-xs leading-6 sm:text-sm"
              }

              ${
                isDark
                  ? "text-gray-300"
                  : "text-gray-600"
              }
            `}
          >
            {benefit.description}
          </p>
        )}

        {/* OPTIONAL LINK */}

        {showLinks && benefit.href && (
          <Link
            href={benefit.href}
            className={`
              inline-flex items-center gap-1.5
              text-xs font-semibold hover:underline

              ${isCompact ? "mt-1.5" : "mt-4"}

              ${
                isDark
                  ? "text-[#D4A64E]"
                  : "text-[#800020]"
              }
            `}
          >
            {benefit.linkText ?? "Learn More"}

            <ArrowRight
              size={14}
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    </motion.article>
  );
}

// ==========================================
// MAIN WHY CHOOSE US COMPONENT
// ==========================================

export function WhyChooseUs({
  benefits = defaultStoreBenefits,

  title = "Why Choose Ruby Watch?",

  subtitle = "The Ruby Watch Experience",

  description = "Discover a shopping experience designed around style, convenience and customer care.",

  limit = 6,

  columns = 3,

  mobileColumns = 2,

  variant = "card",

  background = "white",

  iconStyle = "circle",

  alignment = "center",

  showTitle = true,

  showDescription = true,

  showBenefitDescription = true,

  showLinks = true,

  animated = true,

  spacing = "large",

  className = "",
}: WhyChooseUsProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !reducedMotion;

  const isDark = background === "dark";

  const isCompact = variant === "minimal";

  // ========================================
  // PREPARE BENEFITS
  // ========================================

  const visibleBenefits =
    prepareStoreBenefits(benefits, limit);

  // ========================================
  // BACKGROUND CONFIGURATION
  // ========================================

  const backgroundClasses = {
    white: "bg-white",
    cream: "bg-[#F5F1EC]",
    dark: "bg-[#0D0D0D]",
  };

  // ========================================
  // EMPTY SECTION
  // ========================================

  if (visibleBenefits.length === 0) {
    return null;
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`
        relative isolate w-full overflow-hidden

        ${backgroundClasses[background]}

        ${
          isCompact
            ? compactSpacingClasses[spacing]
            : spacingClasses[spacing]
        }

        ${
          isCompact
            ? isDark
              ? "border-b border-white/10"
              : "border-b border-[#E7E0D9]"
            : ""
        }

        ${className}
      `}
    >
      {/* ==================================
          DECORATIVE BACKGROUND
      ================================== */}

      {isDark && !isCompact && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -right-40 -top-40
            h-96 w-96 rounded-full
            bg-[#800020]/20
            blur-[120px]
          "
        />
      )}

      {/* ==================================
          MAIN CONTAINER
      ================================== */}

      <div
        className="
          relative z-10 mx-auto
          w-full max-w-[1440px]
          px-3 sm:px-6 lg:px-8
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
              duration: enableAnimation ? 0.4 : 0,
            }}
            className={`
              mx-auto max-w-3xl text-center

              ${
                isCompact
                  ? "mb-4"
                  : "mb-8 sm:mb-12"
              }
            `}
          >
            {showTitle && (
              <>
                {/* SUBTITLE */}

                <div
                  className={`
                    inline-flex items-center gap-2
                    text-xs font-semibold uppercase
                    tracking-[0.2em]

                    ${isCompact ? "mb-2" : "mb-4"}

                    ${
                      isDark
                        ? "text-[#D4A64E]"
                        : "text-[#800020]"
                    }
                  `}
                >
                  <Crown
                    size={isCompact ? 14 : 17}
                    aria-hidden="true"
                  />

                  {subtitle}
                </div>

                {/* TITLE */}

                <h2
                  className={`
                    font-serif font-semibold

                    ${
                      isCompact
                        ? "text-xl sm:text-2xl"
                        : "text-3xl sm:text-4xl lg:text-5xl"
                    }

                    ${
                      isDark
                        ? "text-white"
                        : "text-[#0D0D0D]"
                    }
                  `}
                >
                  {title}
                </h2>

                {/* GOLD LINE */}

                <div
                  className={`
                    mx-auto h-0.5 bg-[#D4A64E]

                    ${
                      isCompact
                        ? "mt-2 w-10"
                        : "mt-4 w-16"
                    }
                  `}
                />
              </>
            )}

            {/* SECTION DESCRIPTION */}

            {showDescription && description && (
              <p
                className={`
                  mx-auto max-w-xl

                  ${
                    isCompact
                      ? "mt-2 text-xs leading-5 sm:text-sm"
                      : "mt-4 text-sm leading-7 sm:text-base"
                  }

                  ${
                    isDark
                      ? "text-gray-300"
                      : "text-gray-600"
                  }
                `}
              >
                {description}
              </p>
            )}
          </motion.div>
        )}

        {/* =================================
            BENEFITS GRID
        ================================= */}

        <div
          className={`
            grid items-stretch

            ${mobileGrid[mobileColumns]}

            sm:grid-cols-2

            ${desktopGrid[columns]}

            ${
              isCompact
                ? "gap-x-2 gap-y-2 sm:gap-3 lg:gap-4"
                : "gap-3 sm:gap-5 lg:gap-6"
            }
          `}
        >
          {visibleBenefits.map((benefit, index) => (
            <div
              key={benefit.id}
              className={`
                min-w-0

                ${
                  isCompact &&
                  columns === 4 &&
                  index % 4 !== 0
                    ? isDark
                      ? "lg:border-l lg:border-white/10 lg:pl-3"
                      : "lg:border-l lg:border-[#DED9D3] lg:pl-3"
                    : ""
                }
              `}
            >
              <BenefitCard
                benefit={benefit}
                index={index}
                variant={variant}
                theme={isDark ? "dark" : "light"}
                iconStyle={iconStyle}
                alignment={alignment}
                showDescription={
                  showBenefitDescription
                }
                showLinks={showLinks}
                animated={animated}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;