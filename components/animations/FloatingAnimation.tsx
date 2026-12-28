"use client";

import { useRef, type ReactNode, type CSSProperties } from "react";

import {
  motion,
  useInView,
  useReducedMotion,
  type TargetAndTransition,
} from "framer-motion";

// ==========================================
// FLOATING ANIMATION TYPES
// ==========================================

export type FloatingVariant =
  | "vertical"
  | "horizontal"
  | "diagonal"
  | "circular"
  | "rotate"
  | "pulse"
  | "wave"
  | "none";

export type FloatingDirection = "normal" | "reverse";

export interface FloatingAnimationProps {
  children: ReactNode;

  variant?: FloatingVariant;

  direction?: FloatingDirection;

  distance?: number;

  duration?: number;

  delay?: number;

  rotation?: number;

  scale?: number;

  repeat?: number;

  repeatDelay?: number;

  pauseWhenHidden?: boolean;

  pauseOnHover?: boolean;

  disabled?: boolean;

  className?: string;

  contentClassName?: string;

  style?: CSSProperties;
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
// ANIMATION CONFIGURATION
// ==========================================

interface FloatingTargetOptions {
  variant: FloatingVariant;

  direction: FloatingDirection;

  distance: number;

  rotation: number;

  scale: number;
}

// ==========================================
// GENERATE FLOATING ANIMATION
// ==========================================

export function getFloatingTarget({
  variant,

  direction,

  distance,

  rotation,

  scale,
}: FloatingTargetOptions): TargetAndTransition {
  const multiplier = direction === "reverse" ? -1 : 1;

  const movement = distance * multiplier;

  const angle = rotation * multiplier;

  switch (variant) {
    case "vertical":
      return {
        y: [0, -movement, 0],
      };

    case "horizontal":
      return {
        x: [0, movement, 0],
      };

    case "diagonal":
      return {
        x: [0, movement, 0],

        y: [0, -movement, 0],
      };

    case "circular":
      return {
        x: [0, movement, 0, -movement, 0],

        y: [-distance, 0, distance, 0, -distance],
      };

    case "rotate":
      return {
        rotate: [0, angle, 0, -angle, 0],
      };

    case "pulse":
      return {
        scale: [1, scale, 1],
      };

    case "wave":
      return {
        y: [0, -movement, 0],

        rotate: [0, angle, 0, -angle, 0],
      };

    default:
      return {};
  }
}

// ==========================================
// RESTING POSITION
// ==========================================

const restingTarget: TargetAndTransition = {
  x: 0,

  y: 0,

  rotate: 0,

  scale: 1,
};

// ==========================================
// MAIN FLOATING ANIMATION COMPONENT
// ==========================================

export function FloatingAnimation({
  children,

  variant = "vertical",

  direction = "normal",

  distance = 12,

  duration = 4,

  delay = 0,

  rotation = 3,

  scale = 1.05,

  repeat = Infinity,

  repeatDelay = 0,

  pauseWhenHidden = true,

  pauseOnHover = false,

  disabled = false,

  className = "",

  contentClassName = "",

  style,
}: FloatingAnimationProps) {
  // ========================================
  // ELEMENT REFERENCE
  // ========================================

  const containerRef = useRef<HTMLDivElement>(null);

  // ========================================
  // VIEWPORT DETECTION
  // ========================================

  const isInView = useInView(containerRef, {
    amount: "some",

    once: false,
  });

  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate =
    !disabled &&
    !prefersReducedMotion &&
    variant !== "none" &&
    (!pauseWhenHidden || isInView);

  // ========================================
  // SAFE CONFIGURATION
  // ========================================

  const safeDistance = normalizeNumber(distance, 12, 0, 150);

  const safeDuration = normalizeNumber(duration, 4, 0.2, 60);

  const safeDelay = normalizeNumber(delay, 0, 0, 30);

  const safeRotation = normalizeNumber(rotation, 3, 0, 180);

  const safeScale = normalizeNumber(scale, 1.05, 0.5, 2);

  const safeRepeat =
    repeat === Infinity
      ? Infinity
      : Math.floor(normalizeNumber(repeat, 0, 0, 10000));

  const safeRepeatDelay = normalizeNumber(repeatDelay, 0, 0, 30);

  // ========================================
  // GENERATE ANIMATION TARGET
  // ========================================

  const floatingTarget = getFloatingTarget({
    variant,

    direction,

    distance: safeDistance,

    rotation: safeRotation,

    scale: safeScale,
  });

  // ========================================
  // ANIMATION TRANSITION
  // ========================================

  const floatingTransition = {
    duration: safeDuration,

    delay: safeDelay,

    repeat: safeRepeat,

    repeatDelay: safeRepeatDelay,

    repeatType: "loop" as const,

    ease: variant === "circular" ? ("linear" as const) : ("easeInOut" as const),
  };

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <div
      ref={containerRef}
      className={["relative", className].filter(Boolean).join(" ")}
      style={style}
    >
      <motion.div
        initial={false}
        animate={shouldAnimate ? floatingTarget : restingTarget}
        transition={
          shouldAnimate
            ? floatingTransition
            : {
                duration: prefersReducedMotion ? 0 : 0.2,
              }
        }
        whileHover={
          shouldAnimate && pauseOnHover
            ? {
                ...restingTarget,

                transition: {
                  duration: 0.2,

                  repeat: 0,

                  delay: 0,
                },
              }
            : undefined
        }
        className={contentClassName}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ==========================================
// VERTICAL FLOATING
// ==========================================

export function VerticalFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      distance={12}
      duration={4}
      {...props}
      variant="vertical"
    />
  );
}

// ==========================================
// HORIZONTAL FLOATING
// ==========================================

export function HorizontalFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      distance={15}
      duration={5}
      {...props}
      variant="horizontal"
    />
  );
}

// ==========================================
// DIAGONAL FLOATING
// ==========================================

export function DiagonalFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      distance={10}
      duration={5}
      {...props}
      variant="diagonal"
    />
  );
}

// ==========================================
// CIRCULAR FLOATING
// ==========================================

export function CircularFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      distance={15}
      duration={8}
      {...props}
      variant="circular"
    />
  );
}

// ==========================================
// ROTATING FLOAT
// ==========================================

export function RotateFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation rotation={5} duration={5} {...props} variant="rotate" />
  );
}

// ==========================================
// PULSE FLOAT
// ==========================================

export function PulseFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation scale={1.05} duration={3} {...props} variant="pulse" />
  );
}

// ==========================================
// WAVE FLOAT
// ==========================================

export function WaveFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      distance={10}
      rotation={3}
      duration={5}
      {...props}
      variant="wave"
    />
  );
}

// ==========================================
// SUBTLE FLOAT
// ==========================================

export function SubtleFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      variant="vertical"
      distance={5}
      duration={5}
      {...props}
    />
  );
}

// ==========================================
// PREMIUM PRODUCT FLOAT
// ==========================================

export function ProductFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      variant="vertical"
      distance={12}
      duration={5}
      pauseWhenHidden
      {...props}
    />
  );
}

// ==========================================
// HERO PRODUCT FLOAT
// ==========================================

export function HeroFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      variant="wave"
      distance={15}
      rotation={2}
      duration={6}
      pauseWhenHidden
      {...props}
    />
  );
}

// ==========================================
// DECORATIVE FLOAT
// ==========================================

export function DecorativeFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      variant="circular"
      distance={10}
      duration={10}
      pauseWhenHidden
      {...props}
    />
  );
}

// ==========================================
// OFFER BADGE FLOAT
// ==========================================

export function BadgeFloat(props: FloatingAnimationProps) {
  return (
    <FloatingAnimation
      variant="vertical"
      distance={5}
      duration={3}
      {...props}
    />
  );
}

// ==========================================
// FLOATING GROUP TYPES
// ==========================================

export interface FloatingGroupItem {
  id: string;

  children: ReactNode;

  variant?: FloatingVariant;

  distance?: number;

  duration?: number;

  delay?: number;

  rotation?: number;

  className?: string;
}

export interface FloatingGroupProps {
  items: FloatingGroupItem[];

  staggerDelay?: number;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// FLOATING GROUP
// ==========================================

export function FloatingGroup({
  items,

  staggerDelay = 0.2,

  disabled = false,

  className = "",
}: FloatingGroupProps) {
  const safeStagger = normalizeNumber(staggerDelay, 0.2, 0, 5);

  return (
    <div className={className}>
      {items.map((item, index) => (
        <FloatingAnimation
          key={item.id}
          variant={item.variant ?? "vertical"}
          distance={item.distance ?? 10}
          duration={item.duration ?? 5}
          rotation={item.rotation ?? 3}
          delay={item.delay ?? index * safeStagger}
          disabled={disabled}
          className={item.className}
        >
          {item.children}
        </FloatingAnimation>
      ))}
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default FloatingAnimation;
