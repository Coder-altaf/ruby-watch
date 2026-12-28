"use client";

import type { ReactNode } from "react";

import {
  motion,
  useReducedMotion,
  type TargetAndTransition,
} from "framer-motion";

// ==========================================
// HOVER EFFECT TYPES
// ==========================================

export type HoverEffectVariant =
  | "lift"
  | "scale"
  | "zoom"
  | "glow"
  | "shadow"
  | "tilt"
  | "border"
  | "lift-scale"
  | "none";

export type HoverEffectTheme = "light" | "dark";

export interface HoverEffectProps {
  children: ReactNode;

  variant?: HoverEffectVariant;

  theme?: HoverEffectTheme;

  scale?: number;

  lift?: number;

  rotation?: number;

  duration?: number;

  tapScale?: number;

  glowColor?: string;

  borderColor?: string;

  spring?: boolean;

  stiffness?: number;

  damping?: number;

  enableTap?: boolean;

  enableFocus?: boolean;

  overflowHidden?: boolean;

  disabled?: boolean;

  className?: string;

  wrapperClassName?: string;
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
// HOVER EFFECT CONFIGURATION
// ==========================================

interface HoverTargetOptions {
  variant: HoverEffectVariant;

  theme: HoverEffectTheme;

  scale: number;

  lift: number;

  rotation: number;

  glowColor: string;

  borderColor: string;
}

function getHoverTarget({
  variant,

  theme,

  scale,

  lift,

  rotation,

  glowColor,

  borderColor,
}: HoverTargetOptions): TargetAndTransition {
  const shadow =
    theme === "dark"
      ? "0 16px 35px rgba(0, 0, 0, 0.45)"
      : "0 12px 30px rgba(0, 0, 0, 0.10)";

  switch (variant) {
    case "lift":
      return {
        y: -lift,
        boxShadow: shadow,
      };

    case "scale":
      return {
        scale,
      };

    case "zoom":
      return {
        scale,
      };

    case "glow":
      return {
        boxShadow: `0 0 24px ${glowColor}`,
      };

    case "shadow":
      return {
        boxShadow: shadow,
      };

    case "tilt":
      return {
        rotate: rotation,
        scale,
      };

    case "border":
      return {
        borderColor,
      };

    case "lift-scale":
      return {
        y: -lift,
        scale,
        boxShadow: shadow,
      };

    default:
      return {};
  }
}

// ==========================================
// MAIN HOVER EFFECT COMPONENT
// ==========================================

export function HoverEffect({
  children,

  variant = "lift",

  theme = "light",

  scale = 1.04,

  lift = 6,

  rotation = -2,

  duration = 0.25,

  tapScale = 0.98,

  glowColor = "rgba(212, 166, 78, 0.35)",

  borderColor = "#D4A64E",

  spring = false,

  stiffness = 260,

  damping = 22,

  enableTap = false,

  enableFocus = false,

  overflowHidden = false,

  disabled = false,

  className = "",

  wrapperClassName = "",
}: HoverEffectProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate =
    !disabled && !prefersReducedMotion && variant !== "none";

  // ========================================
  // SAFE ANIMATION VALUES
  // ========================================

  const safeScale = normalizeNumber(scale, 1.04, 0.5, 2);

  const safeLift = normalizeNumber(lift, 6, 0, 40);

  const safeRotation = normalizeNumber(rotation, -2, -15, 15);

  const safeDuration = normalizeNumber(duration, 0.25, 0, 5);

  const safeTapScale = normalizeNumber(tapScale, 0.98, 0.5, 1);

  const safeStiffness = normalizeNumber(stiffness, 260, 1);

  const safeDamping = normalizeNumber(damping, 22, 1);

  // ========================================
  // HOVER TARGET
  // ========================================

  const hoverTarget = getHoverTarget({
    variant,

    theme,

    scale: safeScale,

    lift: safeLift,

    rotation: safeRotation,

    glowColor,

    borderColor,
  });

  // ========================================
  // CONTENT RENDERING
  // ========================================

  const content = shouldAnimate ? (
    <motion.div
      initial={false}
      whileHover={hoverTarget}
      whileFocus={enableFocus ? hoverTarget : undefined}
      whileTap={
        enableTap
          ? {
              scale: safeTapScale,
            }
          : undefined
      }
      transition={
        spring
          ? {
              type: "spring",

              stiffness: safeStiffness,

              damping: safeDamping,
            }
          : {
              type: "tween",

              duration: safeDuration,

              ease: "easeOut",
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  ) : (
    <div className={className}>{children}</div>
  );

  // ========================================
  // OPTIONAL OUTER WRAPPER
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
// LIFT ON HOVER
// ==========================================

export function HoverLift(props: HoverEffectProps) {
  return <HoverEffect lift={6} duration={0.25} {...props} variant="lift" />;
}

// ==========================================
// SCALE ON HOVER
// ==========================================

export function HoverScale(props: HoverEffectProps) {
  return <HoverEffect scale={1.04} {...props} variant="scale" />;
}

// ==========================================
// IMAGE ZOOM
// ==========================================

export function HoverZoom({
  wrapperClassName = "",

  ...props
}: HoverEffectProps) {
  return (
    <HoverEffect
      scale={1.08}
      duration={0.4}
      {...props}
      variant="zoom"
      overflowHidden
      wrapperClassName={["relative", wrapperClassName].join(" ")}
    />
  );
}

// ==========================================
// PREMIUM GOLD GLOW
// ==========================================

export function HoverGlow(props: HoverEffectProps) {
  return (
    <HoverEffect
      glowColor="rgba(212, 166, 78, 0.35)"
      {...props}
      variant="glow"
    />
  );
}

// ==========================================
// SHADOW EFFECT
// ==========================================

export function HoverShadow(props: HoverEffectProps) {
  return <HoverEffect {...props} variant="shadow" />;
}

// ==========================================
// TILT EFFECT
// ==========================================

export function HoverTilt(props: HoverEffectProps) {
  return (
    <HoverEffect rotation={-2} scale={1.03} spring {...props} variant="tilt" />
  );
}

// ==========================================
// BORDER EFFECT
// ==========================================

export function HoverBorder(props: HoverEffectProps) {
  return <HoverEffect borderColor="#D4A64E" {...props} variant="border" />;
}

// ==========================================
// PRODUCT CARD HOVER
// ==========================================

export function ProductHover({
  className = "",

  ...props
}: HoverEffectProps) {
  return (
    <HoverEffect
      variant="lift"
      lift={5}
      duration={0.25}
      {...props}
      className={["h-full rounded-xl", className].join(" ")}
    />
  );
}

// ==========================================
// CATEGORY CARD HOVER
// ==========================================

export function CategoryHover({
  className = "",

  ...props
}: HoverEffectProps) {
  return (
    <HoverEffect
      variant="lift-scale"
      scale={1.02}
      lift={4}
      duration={0.25}
      {...props}
      className={["h-full rounded-xl", className].join(" ")}
    />
  );
}

// ==========================================
// COLLECTION HOVER
// ==========================================

export function CollectionHover(props: HoverEffectProps) {
  return <HoverZoom scale={1.06} duration={0.5} {...props} />;
}

// ==========================================
// BUTTON PRESS ANIMATION
// ==========================================

export function PressEffect({
  className = "",

  ...props
}: HoverEffectProps) {
  return (
    <HoverEffect
      variant="scale"
      scale={1.02}
      tapScale={0.96}
      duration={0.15}
      enableTap
      {...props}
      className={["inline-flex", className].join(" ")}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default HoverEffect;
