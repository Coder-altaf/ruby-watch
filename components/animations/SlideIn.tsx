"use client";

import type { ReactNode } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// SLIDE ANIMATION TYPES
// ==========================================

export type SlideInDirection = "left" | "right" | "top" | "bottom";

export type SlideInEasing =
  | "smooth"
  | "ease-in"
  | "ease-out"
  | "ease-in-out"
  | "linear";

export interface SlideInProps {
  children: ReactNode;

  direction?: SlideInDirection;

  distance?: number;

  duration?: number;

  delay?: number;

  fade?: boolean;

  initialOpacity?: number;

  easing?: SlideInEasing;

  spring?: boolean;

  stiffness?: number;

  damping?: number;

  mass?: number;

  inView?: boolean;

  once?: boolean;

  amount?: number | "some" | "all";

  overflowHidden?: boolean;

  disabled?: boolean;

  className?: string;

  wrapperClassName?: string;
}

// ==========================================
// EASING CONFIGURATION
// ==========================================

const easingConfig: Record<SlideInEasing, [number, number, number, number]> = {
  smooth: [0.22, 1, 0.36, 1],

  "ease-in": [0.42, 0, 1, 1],

  "ease-out": [0, 0, 0.58, 1],

  "ease-in-out": [0.42, 0, 0.58, 1],

  linear: [0, 0, 1, 1],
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

  return Math.min(
    maximum,

    Math.max(minimum, value),
  );
}

// ==========================================
// GET SLIDE OFFSET
// ==========================================

export function getSlideOffset(direction: SlideInDirection, distance: number) {
  const safeDistance = normalizeNumber(distance, 60);

  switch (direction) {
    case "left":
      return {
        x: -safeDistance,
        y: 0,
      };

    case "right":
      return {
        x: safeDistance,
        y: 0,
      };

    case "top":
      return {
        x: 0,
        y: -safeDistance,
      };

    case "bottom":
      return {
        x: 0,
        y: safeDistance,
      };

    default:
      return {
        x: 0,
        y: safeDistance,
      };
  }
}

// ==========================================
// MAIN SLIDE IN COMPONENT
// ==========================================

export function SlideIn({
  children,

  direction = "bottom",

  distance = 60,

  duration = 0.6,

  delay = 0,

  fade = true,

  initialOpacity = 0,

  easing = "smooth",

  spring = false,

  stiffness = 180,

  damping = 24,

  mass = 1,

  inView = true,

  once = true,

  amount = 0.15,

  overflowHidden = false,

  disabled = false,

  className = "",

  wrapperClassName = "",
}: SlideInProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // SAFE ANIMATION SETTINGS
  // ========================================

  const safeDuration = normalizeNumber(duration, 0.6);

  const safeDelay = normalizeNumber(delay, 0);

  const safeOpacity = normalizeNumber(initialOpacity, 0, 0, 1);

  const safeStiffness = normalizeNumber(stiffness, 180, 1);

  const safeDamping = normalizeNumber(damping, 24, 1);

  const safeMass = normalizeNumber(mass, 1, 0.1);

  const safeAmount =
    typeof amount === "number" ? normalizeNumber(amount, 0.15, 0, 1) : amount;

  // ========================================
  // DIRECTION OFFSET
  // ========================================

  const offset = getSlideOffset(direction, distance);

  // ========================================
  // ANIMATION VARIANTS
  // ========================================

  const variants: Variants = {
    hidden: {
      x: offset.x,

      y: offset.y,

      opacity: fade ? safeOpacity : 1,
    },

    visible: {
      x: 0,

      y: 0,

      opacity: 1,

      transition: spring
        ? {
            type: "spring",

            stiffness: safeStiffness,

            damping: safeDamping,

            mass: safeMass,

            delay: safeDelay,
          }
        : {
            type: "tween",

            duration: safeDuration,

            delay: safeDelay,

            ease: easingConfig[easing],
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

        amount: safeAmount,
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
// SLIDE FROM LEFT
// ==========================================

export function SlideFromLeft(props: SlideInProps) {
  return <SlideIn {...props} direction="left" />;
}

// ==========================================
// SLIDE FROM RIGHT
// ==========================================

export function SlideFromRight(props: SlideInProps) {
  return <SlideIn {...props} direction="right" />;
}

// ==========================================
// SLIDE FROM TOP
// ==========================================

export function SlideFromTop(props: SlideInProps) {
  return <SlideIn {...props} direction="top" />;
}

// ==========================================
// SLIDE FROM BOTTOM
// ==========================================

export function SlideFromBottom(props: SlideInProps) {
  return <SlideIn {...props} direction="bottom" />;
}

// ==========================================
// SPRING SLIDE
// ==========================================

export function SpringSlide(props: SlideInProps) {
  return <SlideIn stiffness={200} damping={22} {...props} spring />;
}

// ==========================================
// REVEAL SLIDE
// ==========================================

export function RevealSlide(props: SlideInProps) {
  return (
    <SlideIn
      direction="bottom"
      distance={40}
      duration={0.7}
      fade={false}
      {...props}
      overflowHidden
    />
  );
}

// ==========================================
// HERO SLIDE
// ==========================================

export function HeroSlide(props: SlideInProps) {
  return (
    <SlideIn
      direction="bottom"
      distance={40}
      duration={0.8}
      inView={false}
      once
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default SlideIn;
