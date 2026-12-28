"use client";

import type { ReactNode } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// ANIMATION TYPES
// ==========================================

export type ScrollRevealVariant =
  | "fade"
  | "slide"
  | "scale"
  | "blur"
  | "clip"
  | "fade-slide"
  | "fade-scale"
  | "blur-slide";

export type ScrollRevealDirection = "up" | "down" | "left" | "right" | "none";

export type ScrollRevealEasing =
  | "smooth"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "linear";

export interface ScrollRevealProps {
  children: ReactNode;

  variant?: ScrollRevealVariant;

  direction?: ScrollRevealDirection;

  duration?: number;

  delay?: number;

  distance?: number;

  initialScale?: number;

  blurAmount?: number;

  initialOpacity?: number;

  threshold?: number | "some" | "all";

  viewportMargin?: number;

  easing?: ScrollRevealEasing;

  once?: boolean;

  inView?: boolean;

  overflowHidden?: boolean;

  disabled?: boolean;

  className?: string;

  wrapperClassName?: string;
}

// ==========================================
// EASING CONFIGURATION
// ==========================================

const easingConfig: Record<
  ScrollRevealEasing,
  [number, number, number, number]
> = {
  smooth: [0.22, 1, 0.36, 1],

  "ease-in": [0.42, 0, 1, 1],

  "ease-out": [0, 0, 0.58, 1],

  "ease-in-out": [0.42, 0, 0.58, 1],

  linear: [0, 0, 1, 1],
};

// ==========================================
// CLIP PATH CONFIGURATION
// ==========================================

const clipPathConfig: Record<ScrollRevealDirection, string> = {
  up: "inset(100% 0% 0% 0%)",

  down: "inset(0% 0% 100% 0%)",

  left: "inset(0% 0% 0% 100%)",

  right: "inset(0% 100% 0% 0%)",

  none: "inset(50% 50% 50% 50%)",
};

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
// GET REVEAL OFFSET
// ==========================================

export function getRevealOffset(
  direction: ScrollRevealDirection,
  distance: number,
) {
  const safeDistance = normalizeNumber(distance, 30);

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
// GET CLIP PATH
// ==========================================

export function getRevealClipPath(direction: ScrollRevealDirection): string {
  return clipPathConfig[direction];
}

// ==========================================
// MAIN SCROLL REVEAL COMPONENT
// ==========================================

export function ScrollReveal({
  children,

  variant = "fade-slide",

  direction = "up",

  duration = 0.7,

  delay = 0,

  distance = 30,

  initialScale = 0.95,

  blurAmount = 8,

  initialOpacity = 0,

  threshold = 0.15,

  viewportMargin = 0,

  easing = "smooth",

  once = true,

  inView = true,

  overflowHidden = false,

  disabled = false,

  className = "",

  wrapperClassName = "",
}: ScrollRevealProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // SAFE ANIMATION SETTINGS
  // ========================================

  const safeDuration = normalizeNumber(duration, 0.7);

  const safeDelay = normalizeNumber(delay, 0);

  const safeScale = normalizeNumber(initialScale, 0.95, 0, 3);

  const safeBlur = normalizeNumber(blurAmount, 8, 0, 30);

  const safeOpacity = normalizeNumber(initialOpacity, 0, 0, 1);

  const safeThreshold =
    typeof threshold === "number"
      ? normalizeNumber(threshold, 0.15, 0, 1)
      : threshold;

  const safeViewportMargin = Number.isFinite(viewportMargin)
    ? Math.max(-200, Math.min(200, viewportMargin))
    : 0;

  const margin = `${safeViewportMargin}px` as const;

  // ========================================
  // ANIMATION FLAGS
  // ========================================

  const shouldFade =
    variant === "fade" ||
    variant === "fade-slide" ||
    variant === "fade-scale" ||
    variant === "blur" ||
    variant === "blur-slide";

  const shouldSlide =
    variant === "slide" || variant === "fade-slide" || variant === "blur-slide";

  const shouldScale = variant === "scale" || variant === "fade-scale";

  const shouldBlur = variant === "blur" || variant === "blur-slide";

  const shouldClip = variant === "clip";

  // ========================================
  // DIRECTION OFFSET
  // ========================================

  const offset = getRevealOffset(direction, distance);

  // ========================================
  // ANIMATION VARIANTS
  // ========================================

  const variants: Variants = {
    hidden: {
      opacity: shouldFade ? safeOpacity : 1,

      x: shouldSlide ? offset.x : 0,

      y: shouldSlide ? offset.y : 0,

      scale: shouldScale ? safeScale : 1,

      ...(shouldBlur
        ? {
            filter: `blur(${safeBlur}px)`,
          }
        : {}),

      ...(shouldClip
        ? {
            clipPath: getRevealClipPath(direction),
          }
        : {}),
    },

    visible: {
      opacity: 1,

      x: 0,

      y: 0,

      scale: 1,

      ...(shouldBlur
        ? {
            filter: "blur(0px)",
          }
        : {}),

      ...(shouldClip
        ? {
            clipPath: "inset(0% 0% 0% 0%)",
          }
        : {}),

      transition: {
        duration: safeDuration,

        delay: safeDelay,

        ease: easingConfig[easing],
      },

      transitionEnd: {
        ...(shouldBlur ? { filter: "none" } : {}),

        ...(shouldClip ? { clipPath: "none" } : {}),
      },
    },
  };

  // ========================================
  // CONTENT RENDERING
  // ========================================

  const content = shouldAnimate ? (
    <motion.div
      variants={variants}
      initial="hidden"
      animate={inView ? undefined : "visible"}
      whileInView={inView ? "visible" : undefined}
      viewport={{
        once,

        amount: safeThreshold,

        margin,
      }}
      className={className}
    >
      {children}
    </motion.div>
  ) : (
    <div className={className}>{children}</div>
  );

  // ========================================
  // OPTIONAL OVERFLOW WRAPPER
  // ========================================

  if (overflowHidden || wrapperClassName) {
    return (
      <div
        className={[overflowHidden ? "overflow-hidden" : "", wrapperClassName]
          .filter(Boolean)
          .join(" ")}
      >
        {content}
      </div>
    );
  }

  return content;
}

// ==========================================
// FADE REVEAL
// ==========================================

export function FadeReveal(props: ScrollRevealProps) {
  return <ScrollReveal {...props} variant="fade" />;
}

// ==========================================
// SLIDE REVEAL
// ==========================================

export function SlideReveal(props: ScrollRevealProps) {
  return <ScrollReveal {...props} variant="fade-slide" />;
}

// ==========================================
// BLUR REVEAL
// ==========================================

export function BlurReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal blurAmount={8} duration={0.8} {...props} variant="blur" />
  );
}

// ==========================================
// BLUR SLIDE REVEAL
// ==========================================

export function BlurSlideReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal
      blurAmount={6}
      distance={24}
      duration={0.7}
      {...props}
      variant="blur-slide"
    />
  );
}

// ==========================================
// CLIP REVEAL
// ==========================================

export function ClipReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal direction="right" duration={0.9} {...props} variant="clip" />
  );
}

// ==========================================
// SCALE REVEAL
// ==========================================

export function ScaleReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal
      initialScale={0.94}
      duration={0.6}
      {...props}
      variant="fade-scale"
    />
  );
}

// ==========================================
// SECTION REVEAL
// ==========================================

export function SectionReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal
      variant="fade-slide"
      direction="up"
      distance={24}
      duration={0.6}
      threshold={0.1}
      once
      {...props}
    />
  );
}

// ==========================================
// BANNER REVEAL
// ==========================================

export function BannerReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal
      variant="clip"
      direction="right"
      duration={1}
      threshold={0.1}
      once
      {...props}
    />
  );
}

// ==========================================
// PRODUCT REVEAL
// ==========================================

export function ProductReveal(props: ScrollRevealProps) {
  return (
    <ScrollReveal
      variant="fade-scale"
      initialScale={0.96}
      duration={0.45}
      threshold={0.1}
      once
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ScrollReveal;
