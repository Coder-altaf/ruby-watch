"use client";

import type { ReactNode } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// FADE IN TYPES
// ==========================================

export type FadeInDirection = "up" | "down" | "left" | "right" | "none";

export interface FadeInProps {
  children: ReactNode;

  direction?: FadeInDirection;

  duration?: number;

  delay?: number;

  distance?: number;

  once?: boolean;

  inView?: boolean;

  amount?: number | "some" | "all";

  disabled?: boolean;

  className?: string;
}

// ==========================================
// ANIMATION OFFSET
// ==========================================

export function getFadeOffset(direction: FadeInDirection, distance: number) {
  const safeDistance = Number.isFinite(distance) ? Math.max(0, distance) : 24;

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
// FADE IN COMPONENT
// ==========================================

export function FadeIn({
  children,

  direction = "up",

  duration = 0.6,

  delay = 0,

  distance = 24,

  once = true,

  inView = true,

  amount = 0.15,

  disabled = false,

  className = "",
}: FadeInProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // SAFE ANIMATION VALUES
  // ========================================

  const safeDuration = Number.isFinite(duration) ? Math.max(0, duration) : 0.6;

  const safeDelay = Number.isFinite(delay) ? Math.max(0, delay) : 0;

  const safeAmount =
    typeof amount === "number"
      ? Number.isFinite(amount)
        ? Math.max(0, Math.min(1, amount))
        : 0.15
      : amount;

  const offset = getFadeOffset(direction, distance);

  // ========================================
  // ANIMATION VARIANTS
  // ========================================

  const variants: Variants = {
    hidden: {
      opacity: 0,

      x: offset.x,

      y: offset.y,
    },

    visible: {
      opacity: 1,

      x: 0,

      y: 0,

      transition: {
        duration: safeDuration,

        delay: safeDelay,

        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  // ========================================
  // DISABLED ANIMATION
  // ========================================

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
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
  );
}

// ==========================================
// FADE UP
// ==========================================

export function FadeUp(props: FadeInProps) {
  return <FadeIn {...props} direction="up" />;
}

// ==========================================
// FADE DOWN
// ==========================================

export function FadeDown(props: FadeInProps) {
  return <FadeIn {...props} direction="down" />;
}

// ==========================================
// FADE LEFT
// ==========================================

export function FadeLeft(props: FadeInProps) {
  return <FadeIn {...props} direction="left" />;
}

// ==========================================
// FADE RIGHT
// ==========================================

export function FadeRight(props: FadeInProps) {
  return <FadeIn {...props} direction="right" />;
}

// ==========================================
// FADE ONLY
// ==========================================

export function FadeOnly(props: FadeInProps) {
  return <FadeIn {...props} direction="none" />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default FadeIn;
