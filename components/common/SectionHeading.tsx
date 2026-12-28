"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, Diamond } from "lucide-react";

import Button from "@/components/common/Button";

// ==========================================
// SECTION HEADING TYPES
// ==========================================

export type SectionHeadingAlignment = "left" | "center" | "right";

export type SectionHeadingVariant = "premium" | "simple" | "modern" | "minimal";

export type SectionHeadingSize = "sm" | "md" | "lg" | "xl";

export type SectionHeadingTheme = "light" | "dark";

export type SectionHeadingElement = "h1" | "h2" | "h3" | "h4";

export interface SectionHeadingAction {
  label?: string;

  href?: string;

  onClick?: () => void;

  variant?: "link" | "outline" | "primary";

  icon?: ReactNode;

  disabled?: boolean;
}

export interface SectionHeadingProps {
  title: ReactNode;

  subtitle?: ReactNode;

  description?: ReactNode;

  eyebrow?: ReactNode;

  icon?: ReactNode;

  align?: SectionHeadingAlignment;

  variant?: SectionHeadingVariant;

  size?: SectionHeadingSize;

  theme?: SectionHeadingTheme;

  as?: SectionHeadingElement;

  showDivider?: boolean;

  animated?: boolean;

  action?: SectionHeadingAction;

  viewAllHref?: string;

  viewAllText?: string;

  onViewAll?: () => void;

  children?: ReactNode;

  className?: string;

  titleClassName?: string;

  subtitleClassName?: string;

  descriptionClassName?: string;

  actionClassName?: string;
}

// ==========================================
// ALIGNMENT CONFIGURATION
// ==========================================

const alignmentStyles: Record<SectionHeadingAlignment, string> = {
  left: "items-start text-left",

  center: "items-center text-center",

  right: "items-end text-right",
};

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  SectionHeadingSize,
  {
    title: string;

    subtitle: string;

    description: string;

    eyebrow: string;

    divider: string;

    spacing: string;
  }
> = {
  sm: {
    title: "text-xl sm:text-2xl",

    subtitle: "text-sm",

    description: "text-xs sm:text-sm",

    eyebrow: "text-[10px]",

    divider: "w-6",

    spacing: "gap-2",
  },

  md: {
    title: "text-2xl sm:text-3xl lg:text-4xl",

    subtitle: "text-sm sm:text-base",

    description: "text-sm",

    eyebrow: "text-[10px] sm:text-xs",

    divider: "w-9",

    spacing: "gap-3",
  },

  lg: {
    title: "text-3xl sm:text-4xl lg:text-5xl",

    subtitle: "text-base sm:text-lg",

    description: "text-sm sm:text-base",

    eyebrow: "text-xs",

    divider: "w-12",

    spacing: "gap-4",
  },

  xl: {
    title: "text-4xl sm:text-5xl lg:text-6xl",

    subtitle: "text-base sm:text-xl",

    description: "text-sm sm:text-base",

    eyebrow: "text-xs sm:text-sm",

    divider: "w-16",

    spacing: "gap-5",
  },
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig: Record<
  SectionHeadingTheme,
  {
    title: string;

    subtitle: string;

    description: string;

    eyebrow: string;

    divider: string;

    icon: string;
  }
> = {
  light: {
    title: "text-[#0D0D0D]",

    subtitle: "text-[#800020]",

    description: "text-gray-500",

    eyebrow: "text-[#926A28]",

    divider: "bg-[#D4A64E]",

    icon: "text-[#D4A64E]",
  },

  dark: {
    title: "text-white",

    subtitle: "text-[#D4A64E]",

    description: "text-gray-300",

    eyebrow: "text-[#D4A64E]",

    divider: "bg-[#D4A64E]",

    icon: "text-[#D4A64E]",
  },
};

// ==========================================
// ACTION STYLES
// ==========================================

const actionStyles = {
  light: {
    link: `
      text-[#800020]
      hover:text-[#590016]
      hover:underline
    `,

    outline: `
      min-h-10 rounded-md
      border border-[#800020]
      px-5
      text-[#800020]
      hover:bg-[#800020]/5
    `,

    primary: `
      min-h-10 rounded-md
      bg-[#800020]
      px-5 text-white
      hover:bg-[#590016]
    `,
  },

  dark: {
    link: `
      text-[#D4A64E]
      hover:text-[#E8C47D]
      hover:underline
    `,

    outline: `
      min-h-10 rounded-md
      border border-[#D4A64E]
      px-5
      text-[#D4A64E]
      hover:bg-[#D4A64E]/10
    `,

    primary: `
      min-h-10 rounded-md
      bg-[#D4A64E]
      px-5 text-[#0D0D0D]
      hover:bg-[#BF913B]
    `,
  },
};

// ==========================================
// DECORATIVE DIVIDER
// ==========================================

export interface SectionDividerProps {
  variant?: SectionHeadingVariant;

  size?: SectionHeadingSize;

  theme?: SectionHeadingTheme;

  className?: string;
}

export function SectionDivider({
  variant = "premium",

  size = "md",

  theme = "light",

  className = "",
}: SectionDividerProps) {
  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  if (variant === "minimal") {
    return null;
  }

  if (variant === "modern") {
    return (
      <span
        aria-hidden="true"
        className={[
          "block h-[3px] rounded-full",

          styles.divider,

          theme === "dark" ? "bg-[#D4A64E]" : "bg-[#800020]",

          className,
        ].join(" ")}
      />
    );
  }

  if (variant === "simple") {
    return (
      <span
        aria-hidden="true"
        className={[
          "block h-px",

          styles.divider,

          colors.divider,

          className,
        ].join(" ")}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={["flex items-center gap-2.5", className].join(" ")}
    >
      <span
        className={["block h-px", styles.divider, colors.divider].join(" ")}
      />

      <Diamond size={10} strokeWidth={1.5} className={colors.icon} />

      <span
        className={["block h-px", styles.divider, colors.divider].join(" ")}
      />
    </div>
  );
}

// ==========================================
// SECTION ACTION
// ==========================================

function SectionAction({
  action,

  theme,

  className = "",
}: {
  action: SectionHeadingAction;

  theme: SectionHeadingTheme;

  className?: string;
}) {
  const variant = action.variant ?? "link";

  const label = action.label ?? "View All";

  const actionIcon = action.icon ?? (
    <ArrowRight
      size={16}
      aria-hidden="true"
      className="
          transition-transform
          group-hover:translate-x-1
          motion-reduce:transform-none
        "
    />
  );

  const classes = [
    "group inline-flex shrink-0",

    "items-center justify-center gap-2",

    "text-sm font-medium",

    "transition-colors",

    "focus-visible:outline-none",

    "focus-visible:ring-2",

    "focus-visible:ring-[#D4A64E]",

    "focus-visible:ring-offset-2",

    actionStyles[theme][variant],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Navigation action

  if (action.href && !action.disabled) {
    return (
      <Link href={action.href} onClick={action.onClick} className={classes}>
        {label}

        {actionIcon}
      </Link>
    );
  }

  // Callback action

  if (variant === "primary" || variant === "outline") {
    return (
      <Button
        type="button"
        size="sm"
        variant={theme === "dark" && variant === "primary" ? "gold" : variant}
        disabled={action.disabled || !action.onClick}
        onClick={action.onClick}
        rightIcon={actionIcon}
        className={[
          theme === "dark" && variant === "outline"
            ? "!border-[#D4A64E] !text-[#D4A64E]"
            : "",

          className,
        ].join(" ")}
      >
        {label}
      </Button>
    );
  }

  return (
    <button
      type="button"
      disabled={action.disabled || !action.onClick}
      onClick={action.onClick}
      className={[
        classes,

        "disabled:cursor-not-allowed",

        "disabled:opacity-50",
      ].join(" ")}
    >
      {label}

      {actionIcon}
    </button>
  );
}

// ==========================================
// MAIN SECTION HEADING COMPONENT
// ==========================================

export function SectionHeading({
  title,

  subtitle,

  description,

  eyebrow,

  icon,

  align = "center",

  variant = "premium",

  size = "md",

  theme = "light",

  as: Heading = "h2",

  showDivider = true,

  animated = true,

  action,

  viewAllHref,

  viewAllText = "View All",

  onViewAll,

  children,

  className = "",

  titleClassName = "",

  subtitleClassName = "",

  descriptionClassName = "",

  actionClassName = "",
}: SectionHeadingProps) {
  // ========================================
  // CONFIGURATION
  // ========================================

  const reduceMotion = useReducedMotion();

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const shouldAnimate = animated && !reduceMotion;

  const resolvedAction =
    action ??
    (viewAllHref || onViewAll
      ? {
          label: viewAllText,

          href: viewAllHref,

          onClick: onViewAll,
        }
      : undefined);

  const hasSideAction = align === "left" && Boolean(resolvedAction);

  // ========================================
  // RENDER
  // ========================================

  return (
    <motion.div
      initial={
        shouldAnimate
          ? {
              opacity: 0,

              y: 14,
            }
          : false
      }
      whileInView={{
        opacity: 1,

        y: 0,
      }}
      viewport={{
        once: true,

        amount: 0.1,
      }}
      transition={{
        duration: shouldAnimate ? 0.4 : 0,

        ease: "easeOut",
      }}
      className={["mb-6 w-full sm:mb-8 lg:mb-10", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={[
          "flex w-full flex-col",

          hasSideAction
            ? "gap-4 sm:flex-row sm:items-end sm:justify-between"
            : alignmentStyles[align],
        ].join(" ")}
      >
        {/* ================================
            HEADING CONTENT
        ================================ */}

        <div
          className={[
            "flex min-w-0 flex-col",

            alignmentStyles[align],

            styles.spacing,

            hasSideAction ? "flex-1" : "w-full",
          ].join(" ")}
        >
          {/* Custom icon */}

          {icon && (
            <div aria-hidden="true" className={colors.icon}>
              {icon}
            </div>
          )}

          {/* Eyebrow text */}

          {eyebrow && (
            <div
              className={[
                "font-semibold uppercase",

                "tracking-[0.22em]",

                styles.eyebrow,

                colors.eyebrow,
              ].join(" ")}
            >
              {eyebrow}
            </div>
          )}

          {/* Main heading */}

          <Heading
            className={[
              "break-words font-semibold",

              "leading-tight tracking-tight",

              variant === "premium" ? "font-serif" : "font-sans",

              styles.title,

              colors.title,

              titleClassName,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {title}
          </Heading>

          {/* Decorative divider */}

          {showDivider && (
            <SectionDivider variant={variant} size={size} theme={theme} />
          )}

          {/* Subtitle */}

          {subtitle && (
            <div
              className={[
                "font-medium leading-relaxed",

                styles.subtitle,

                colors.subtitle,

                subtitleClassName,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {subtitle}
            </div>
          )}

          {/* Description */}

          {description && (
            <div
              className={[
                "max-w-2xl leading-relaxed",

                styles.description,

                colors.description,

                descriptionClassName,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {description}
            </div>
          )}

          {/* Additional content */}

          {children && <div className="mt-1">{children}</div>}
        </div>

        {/* ================================
            VIEW ALL ACTION
        ================================ */}

        {resolvedAction && (
          <div
            className={[
              "flex shrink-0",

              hasSideAction
                ? "justify-start sm:pb-1"
                : align === "center"
                  ? "mt-5 justify-center"
                  : align === "right"
                    ? "mt-5 justify-end"
                    : "mt-5 justify-start",
            ].join(" ")}
          >
            <SectionAction
              action={resolvedAction}
              theme={theme}
              className={actionClassName}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ==========================================
// PAGE HEADING
// ==========================================

export function PageHeading(props: SectionHeadingProps) {
  return (
    <SectionHeading
      as="h1"
      size="lg"
      align="left"
      variant="simple"
      {...props}
    />
  );
}

// ==========================================
// COLLECTION HEADING
// ==========================================

export function CollectionHeading(props: SectionHeadingProps) {
  return (
    <SectionHeading size="lg" align="center" variant="premium" {...props} />
  );
}

// ==========================================
// PRODUCT SECTION HEADING
// ==========================================

export function ProductSectionHeading(props: SectionHeadingProps) {
  return <SectionHeading size="md" align="left" variant="modern" {...props} />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default SectionHeading;
