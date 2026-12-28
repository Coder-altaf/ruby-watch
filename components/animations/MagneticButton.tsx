"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

// ==========================================
// MAGNETIC BUTTON TYPES
// ==========================================

export type MagneticAxis = "both" | "x" | "y";

export interface MagneticButtonProps {
  children: ReactNode;

  strength?: number;

  maxDistance?: number;

  axis?: MagneticAxis;

  stiffness?: number;

  damping?: number;

  mass?: number;

  hoverScale?: number;

  tapScale?: number;

  enableScale?: boolean;

  enableTap?: boolean;

  disabled?: boolean;

  fullWidth?: boolean;

  className?: string;

  contentClassName?: string;
}

// ==========================================
// NORMALIZE NUMBER
// ==========================================

function normalizeNumber(
  value: number,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

// ==========================================
// MAGNETIC POSITION TYPES
// ==========================================

export interface MagneticPosition {
  x: number;

  y: number;
}

export interface MagneticPositionOptions {
  pointerX: number;

  pointerY: number;

  centerX: number;

  centerY: number;

  strength: number;

  maxDistance: number;

  axis: MagneticAxis;
}

// ==========================================
// CALCULATE MAGNETIC POSITION
// ==========================================

export function calculateMagneticPosition({
  pointerX,

  pointerY,

  centerX,

  centerY,

  strength,

  maxDistance,

  axis,
}: MagneticPositionOptions): MagneticPosition {
  const safeStrength = normalizeNumber(strength, 0.35, 0, 1);

  const safeMaxDistance = normalizeNumber(maxDistance, 24, 0, 100);

  let x = axis === "y" ? 0 : (pointerX - centerX) * safeStrength;

  let y = axis === "x" ? 0 : (pointerY - centerY) * safeStrength;

  const distance = Math.hypot(x, y);

  // Limit total movement
  if (distance > safeMaxDistance && distance > 0) {
    const ratio = safeMaxDistance / distance;

    x *= ratio;

    y *= ratio;
  }

  return {
    x,
    y,
  };
}

// ==========================================
// MAIN MAGNETIC BUTTON COMPONENT
// ==========================================

export function MagneticButton({
  children,

  strength = 0.35,

  maxDistance = 24,

  axis = "both",

  stiffness = 180,

  damping = 18,

  mass = 0.5,

  hoverScale = 1.03,

  tapScale = 0.97,

  enableScale = true,

  enableTap = true,

  disabled = false,

  fullWidth = false,

  className = "",

  contentClassName = "",
}: MagneticButtonProps) {
  // ========================================
  // ELEMENT REFERENCE
  // ========================================

  const containerRef = useRef<HTMLDivElement>(null);

  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // SAFE CONFIGURATION
  // ========================================

  const safeStiffness = normalizeNumber(stiffness, 180, 1, 1000);

  const safeDamping = normalizeNumber(damping, 18, 1, 100);

  const safeMass = normalizeNumber(mass, 0.5, 0.1, 10);

  const safeHoverScale = normalizeNumber(hoverScale, 1.03, 1, 1.3);

  const safeTapScale = normalizeNumber(tapScale, 0.97, 0.7, 1);

  // ========================================
  // MOTION VALUES
  // ========================================

  const motionX = useMotionValue(0);

  const motionY = useMotionValue(0);

  // ========================================
  // SPRING CONFIGURATION
  // ========================================

  const springConfig = {
    stiffness: safeStiffness,

    damping: safeDamping,

    mass: safeMass,
  };

  const springX = useSpring(motionX, springConfig);

  const springY = useSpring(motionY, springConfig);

  // ========================================
  // RESET POSITION
  // ========================================

  function resetPosition() {
    motionX.set(0);

    motionY.set(0);
  }

  // ========================================
  // HANDLE POINTER MOVEMENT
  // ========================================

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!shouldAnimate || event.pointerType !== "mouse") {
      resetPosition();

      return;
    }

    const element = containerRef.current;

    if (!element) {
      return;
    }

    const rect = element.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;

    const centerY = rect.top + rect.height / 2;

    const position = calculateMagneticPosition({
      pointerX: event.clientX,

      pointerY: event.clientY,

      centerX,

      centerY,

      strength,

      maxDistance,

      axis,
    });

    motionX.set(position.x);

    motionY.set(position.y);
  }

  // ========================================
  // CONTAINER CLASSES
  // ========================================

  const containerClasses = [
    "relative",

    fullWidth ? "flex w-full" : "inline-flex",

    className,
  ]
    .filter(Boolean)
    .join(" ");

  const contentClasses = [
    fullWidth ? "flex w-full" : "inline-flex",

    contentClassName,
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPosition}
      onPointerCancel={resetPosition}
      className={containerClasses}
    >
      <motion.div
        initial={false}
        style={{
          x: shouldAnimate ? springX : 0,

          y: shouldAnimate ? springY : 0,
        }}
        whileHover={
          shouldAnimate && enableScale
            ? {
                scale: safeHoverScale,
              }
            : undefined
        }
        whileTap={
          shouldAnimate && enableTap
            ? {
                scale: safeTapScale,
              }
            : undefined
        }
        transition={{
          type: "spring",

          stiffness: safeStiffness,

          damping: safeDamping,

          mass: safeMass,
        }}
        className={contentClasses}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ==========================================
// SUBTLE MAGNETIC BUTTON
// ==========================================

export function SubtleMagnetic(props: MagneticButtonProps) {
  return (
    <MagneticButton
      strength={0.2}
      maxDistance={12}
      hoverScale={1.02}
      {...props}
    />
  );
}

// ==========================================
// STRONG MAGNETIC BUTTON
// ==========================================

export function StrongMagnetic(props: MagneticButtonProps) {
  return (
    <MagneticButton
      strength={0.55}
      maxDistance={35}
      hoverScale={1.05}
      stiffness={150}
      damping={16}
      {...props}
    />
  );
}

// ==========================================
// PREMIUM MAGNETIC BUTTON
// ==========================================

export function PremiumMagnetic(props: MagneticButtonProps) {
  return (
    <MagneticButton
      strength={0.35}
      maxDistance={20}
      hoverScale={1.03}
      tapScale={0.96}
      stiffness={200}
      damping={20}
      {...props}
    />
  );
}

// ==========================================
// HORIZONTAL MAGNETIC BUTTON
// ==========================================

export function HorizontalMagnetic(props: MagneticButtonProps) {
  return <MagneticButton {...props} axis="x" />;
}

// ==========================================
// VERTICAL MAGNETIC BUTTON
// ==========================================

export function VerticalMagnetic(props: MagneticButtonProps) {
  return <MagneticButton {...props} axis="y" />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default MagneticButton;
