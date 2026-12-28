"use client";

import type { ReactNode } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// SCALE ANIMATION TYPES
// ==========================================

export type ScaleInVariant = "zoom-in" | "zoom-out" | "pop" | "subtle";

export type ScaleInOrigin =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface ScaleInProps {
  children: ReactNode;

  variant?: ScaleInVariant;

  initialScale?: number;

  finalScale?: number;

  initialOpacity?: number;

  duration?: number;

  delay?: number;

  origin?: ScaleInOrigin;

  inView?: boolean;

  once?: boolean;

  amount?: number | "some" | "all";

  spring?: boolean;

  stiffness?: number;

  damping?: number;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

const variantConfig: Record<
  ScaleInVariant,
  {
    scale: number;
    opacity: number;
  }
> = {
  "zoom-in": {
    scale: 0.85,
    opacity: 0,
  },

  "zoom-out": {
    scale: 1.15,
    opacity: 0,
  },

  pop: {
    scale: 0.65,
    opacity: 0,
  },

  subtle: {
    scale: 0.96,
    opacity: 0,
  },
};

// ==========================================
// TRANSFORM ORIGIN CONFIGURATION
// ==========================================

const originConfig: Record<ScaleInOrigin, string> = {
  center: "center center",

  top: "center top",

  bottom: "center bottom",

  left: "left center",

  right: "right center",

  "top-left": "left top",

  "top-right": "right top",

  "bottom-left": "left bottom",

  "bottom-right": "right bottom",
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
// MAIN SCALE IN COMPONENT
// ==========================================

export function ScaleIn({
  children,

  variant = "zoom-in",

  initialScale,

  finalScale = 1,

  initialOpacity,

  duration = 0.5,

  delay = 0,

  origin = "center",

  inView = true,

  once = true,

  amount = 0.15,

  spring = false,

  stiffness = 220,

  damping = 20,

  disabled = false,

  className = "",
}: ScaleInProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // VARIANT SETTINGS
  // ========================================

  const config = variantConfig[variant];

  const safeInitialScale = normalizeNumber(
    initialScale ?? config.scale,
    config.scale,
    0,
    3,
  );

  const safeFinalScale = normalizeNumber(finalScale, 1, 0, 3);

  const safeOpacity = normalizeNumber(
    initialOpacity ?? config.opacity,
    config.opacity,
    0,
    1,
  );

  const safeDuration = normalizeNumber(duration, 0.5);

  const safeDelay = normalizeNumber(delay, 0);

  const safeStiffness = normalizeNumber(stiffness, 220, 1);

  const safeDamping = normalizeNumber(damping, 20, 1);

  const safeAmount =
    typeof amount === "number" ? normalizeNumber(amount, 0.15, 0, 1) : amount;

  // ========================================
  // ANIMATION VARIANTS
  // ========================================

  const variants: Variants = {
    hidden: {
      scale: safeInitialScale,

      opacity: safeOpacity,
    },

    visible: {
      scale: safeFinalScale,

      opacity: 1,

      transition: spring
        ? {
            type: "spring",

            stiffness: safeStiffness,

            damping: safeDamping,

            delay: safeDelay,
          }
        : {
            type: "tween",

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
      style={{
        transformOrigin: originConfig[origin],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ==========================================
// ZOOM IN ANIMATION
// ==========================================

export function ZoomIn(props: ScaleInProps) {
  return <ScaleIn {...props} variant="zoom-in" />;
}

// ==========================================
// ZOOM OUT ANIMATION
// ==========================================

export function ZoomOut(props: ScaleInProps) {
  return <ScaleIn {...props} variant="zoom-out" />;
}

// ==========================================
// POP ANIMATION
// ==========================================

export function PopIn(props: ScaleInProps) {
  return <ScaleIn spring {...props} variant="pop" />;
}

// ==========================================
// SUBTLE SCALE ANIMATION
// ==========================================

export function SubtleScale(props: ScaleInProps) {
  return <ScaleIn duration={0.4} {...props} variant="subtle" />;
}

// ==========================================
// PRODUCT SCALE ANIMATION
// ==========================================

export function ProductScale(props: ScaleInProps) {
  return (
    <ScaleIn
      variant="subtle"
      duration={0.5}
      initialScale={0.94}
      once
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ScaleIn;
