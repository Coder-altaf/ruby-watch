"use client";

import { Children, type ReactNode } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// ANIMATION TYPES
// ==========================================

export type StaggerDirection = "up" | "down" | "left" | "right" | "none";

export type StaggerVariant =
  | "fade"
  | "slide"
  | "scale"
  | "fade-slide"
  | "fade-scale";

export type StaggerOrder = "forward" | "reverse";

export type StaggerColumns = 1 | 2 | 3 | 4 | 5 | 6;

export interface StaggerAnimationProps {
  children: ReactNode;

  variant?: StaggerVariant;

  direction?: StaggerDirection;

  order?: StaggerOrder;

  staggerDelay?: number;

  delayChildren?: number;

  duration?: number;

  distance?: number;

  initialScale?: number;

  inView?: boolean;

  once?: boolean;

  amount?: number | "some" | "all";

  disabled?: boolean;

  className?: string;

  itemClassName?: string;
}

export interface StaggerGridProps extends StaggerAnimationProps {
  columns?: StaggerColumns;

  tabletColumns?: StaggerColumns;

  mobileColumns?: StaggerColumns;

  gap?: "sm" | "md" | "lg" | "xl";
}

// ==========================================
// NORMALIZE NUMBER
// ==========================================

function normalizeNumber(
  value: number,
  fallback: number,
  minimum = 0,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

// ==========================================
// DIRECTION OFFSET
// ==========================================

export function getStaggerOffset(
  direction: StaggerDirection,
  distance: number,
) {
  const safeDistance = normalizeNumber(distance, 24);

  switch (direction) {
    case "up":
      return {
        x: 0,
        y: safeDistance,
      };

    case "down":
      return {
        x: 0,
        y: -safeDistance,
      };

    case "left":
      return {
        x: safeDistance,
        y: 0,
      };

    case "right":
      return {
        x: -safeDistance,
        y: 0,
      };

    default:
      return {
        x: 0,
        y: 0,
      };
  }
}

// ==========================================
// RESPONSIVE GRID CONFIGURATION
// ==========================================

const mobileGridConfig: Record<StaggerColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

const tabletGridConfig: Record<StaggerColumns, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
};

const desktopGridConfig: Record<StaggerColumns, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const gapConfig = {
  sm: "gap-2",

  md: "gap-3 md:gap-4",

  lg: "gap-4 md:gap-6",

  xl: "gap-6 md:gap-8",
};

// ==========================================
// MAIN STAGGER COMPONENT
// ==========================================

export function StaggerAnimation({
  children,

  variant = "fade-slide",

  direction = "up",

  order = "forward",

  staggerDelay = 0.08,

  delayChildren = 0,

  duration = 0.5,

  distance = 24,

  initialScale = 0.9,

  inView = true,

  once = true,

  amount = 0.15,

  disabled = false,

  className = "",

  itemClassName = "",
}: StaggerAnimationProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // NORMALIZED SETTINGS
  // ========================================

  const safeStaggerDelay = normalizeNumber(staggerDelay, 0.08);

  const safeDelayChildren = normalizeNumber(delayChildren, 0);

  const safeDuration = normalizeNumber(duration, 0.5);

  const safeInitialScale = normalizeNumber(initialScale, 0.9, 0, 3);

  const safeAmount =
    typeof amount === "number" ? normalizeNumber(amount, 0.15, 0, 1) : amount;

  // ========================================
  // ANIMATION CONFIGURATION
  // ========================================

  const offset = getStaggerOffset(direction, distance);

  const shouldFade =
    variant === "fade" || variant === "fade-slide" || variant === "fade-scale";

  const shouldSlide = variant === "slide" || variant === "fade-slide";

  const shouldScale = variant === "scale" || variant === "fade-scale";

  // ========================================
  // PARENT ANIMATION
  // ========================================

  const containerVariants: Variants = {
    hidden: {},

    visible: {
      transition: {
        delayChildren: safeDelayChildren,

        staggerChildren: safeStaggerDelay,

        staggerDirection: order === "reverse" ? -1 : 1,
      },
    },
  };

  // ========================================
  // CHILD ANIMATION
  // ========================================

  const itemVariants: Variants = {
    hidden: {
      opacity: shouldFade ? 0 : 1,

      x: shouldSlide ? offset.x : 0,

      y: shouldSlide ? offset.y : 0,

      scale: shouldScale ? safeInitialScale : 1,
    },

    visible: {
      opacity: 1,

      x: 0,

      y: 0,

      scale: 1,

      transition: {
        duration: safeDuration,

        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  // ========================================
  // DISABLED ANIMATION
  // ========================================

  if (!shouldAnimate) {
    return (
      <div className={className}>
        {Children.map(children, (child) => {
          if (
            child === null ||
            child === undefined ||
            typeof child === "boolean"
          ) {
            return null;
          }

          return <div className={itemClassName}>{child}</div>;
        })}
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate={inView ? undefined : "visible"}
      whileInView={inView ? "visible" : undefined}
      viewport={{
        once,

        amount: safeAmount,
      }}
      className={className}
    >
      {Children.map(children, (child) => {
        if (
          child === null ||
          child === undefined ||
          typeof child === "boolean"
        ) {
          return null;
        }

        return (
          <motion.div variants={itemVariants} className={itemClassName}>
            {child}
          </motion.div>
        );
      })}
    </motion.div>
  );
}

// ==========================================
// RESPONSIVE STAGGER GRID
// ==========================================

export function StaggerGrid({
  children,

  columns = 4,

  tabletColumns = 3,

  mobileColumns = 2,

  gap = "md",

  className = "",

  itemClassName = "",

  ...props
}: StaggerGridProps) {
  return (
    <StaggerAnimation
      {...props}
      className={[
        "grid",

        mobileGridConfig[mobileColumns],

        tabletGridConfig[tabletColumns],

        desktopGridConfig[columns],

        gapConfig[gap],

        className,
      ]
        .filter(Boolean)
        .join(" ")}
      itemClassName={["min-w-0 h-full", itemClassName]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </StaggerAnimation>
  );
}

// ==========================================
// PRODUCT GRID ANIMATION
// ==========================================

export function ProductStagger(props: StaggerGridProps) {
  return (
    <StaggerGrid
      columns={4}
      tabletColumns={3}
      mobileColumns={2}
      variant="fade-slide"
      direction="up"
      distance={20}
      duration={0.45}
      staggerDelay={0.06}
      amount={0.1}
      once
      {...props}
    />
  );
}

// ==========================================
// CATEGORY GRID ANIMATION
// ==========================================

export function CategoryStagger(props: StaggerGridProps) {
  return (
    <StaggerGrid
      columns={4}
      tabletColumns={4}
      mobileColumns={2}
      variant="fade-scale"
      initialScale={0.92}
      duration={0.5}
      staggerDelay={0.08}
      once
      {...props}
    />
  );
}

// ==========================================
// BRAND GRID ANIMATION
// ==========================================

export function BrandStagger(props: StaggerGridProps) {
  return (
    <StaggerGrid
      columns={6}
      tabletColumns={4}
      mobileColumns={2}
      variant="fade"
      duration={0.4}
      staggerDelay={0.05}
      once
      {...props}
    />
  );
}

// ==========================================
// COLLECTION GRID ANIMATION
// ==========================================

export function CollectionStagger(props: StaggerGridProps) {
  return (
    <StaggerGrid
      columns={3}
      tabletColumns={2}
      mobileColumns={1}
      variant="fade-scale"
      initialScale={0.95}
      duration={0.6}
      staggerDelay={0.12}
      gap="lg"
      once
      {...props}
    />
  );
}

// ==========================================
// LIST ANIMATION
// ==========================================

export function StaggerList({
  className = "",

  ...props
}: StaggerAnimationProps) {
  return (
    <StaggerAnimation
      variant="fade-slide"
      direction="up"
      distance={16}
      duration={0.4}
      staggerDelay={0.06}
      {...props}
      className={["flex flex-col gap-3", className].join(" ")}
    />
  );
}

// ==========================================
// REVERSE STAGGER
// ==========================================

export function ReverseStagger(props: StaggerAnimationProps) {
  return <StaggerAnimation {...props} order="reverse" />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default StaggerAnimation;
