"use client";

import type { ReactNode } from "react";

import { usePathname } from "next/navigation";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// PAGE TRANSITION TYPES
// ==========================================

export type PageTransitionVariant =
  | "fade"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "scale"
  | "blur"
  | "premium"
  | "none";

export interface PageTransitionProps {
  children: ReactNode;

  variant?: PageTransitionVariant;

  duration?: number;

  delay?: number;

  distance?: number;

  initialScale?: number;

  blurAmount?: number;

  animateOnMount?: boolean;

  disabled?: boolean;

  className?: string;
}

export interface RouteTransitionProps extends PageTransitionProps {
  transitionKey?: string;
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
// TRANSITION CONFIGURATION
// ==========================================

interface TransitionOptions {
  variant: PageTransitionVariant;

  duration: number;

  delay: number;

  distance: number;

  initialScale: number;

  blurAmount: number;
}

// ==========================================
// GENERATE PAGE TRANSITION VARIANTS
// ==========================================

export function getPageTransitionVariants({
  variant,

  duration,

  delay,

  distance,

  initialScale,

  blurAmount,
}: TransitionOptions): Variants {
  const hidden = {
    opacity: variant === "none" ? 1 : 0,

    x: 0,

    y: 0,

    scale: 1,

    filter: "blur(0px)",
  };

  switch (variant) {
    case "slide-up":
      hidden.y = distance;
      break;

    case "slide-down":
      hidden.y = -distance;
      break;

    case "slide-left":
      hidden.x = distance;
      break;

    case "slide-right":
      hidden.x = -distance;
      break;

    case "scale":
      hidden.scale = initialScale;
      break;

    case "blur":
      hidden.filter = `blur(${blurAmount}px)`;
      break;

    case "premium":
      hidden.y = distance;

      hidden.scale = initialScale;

      hidden.filter = `blur(${blurAmount}px)`;
      break;

    default:
      break;
  }

  return {
    hidden,

    visible: {
      opacity: 1,

      x: 0,

      y: 0,

      scale: 1,

      filter: "blur(0px)",

      transition: {
        duration,

        delay,

        ease: [0.22, 1, 0.36, 1],
      },

      transitionEnd: {
        filter: "none",

        transform: "none",
      },
    },
  };
}

// ==========================================
// MAIN PAGE TRANSITION COMPONENT
// ==========================================

export function PageTransition({
  children,

  variant = "fade",

  duration = 0.35,

  delay = 0,

  distance = 20,

  initialScale = 0.98,

  blurAmount = 4,

  animateOnMount = true,

  disabled = false,

  className = "",
}: PageTransitionProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate =
    !disabled && !prefersReducedMotion && variant !== "none";

  // ========================================
  // SAFE CONFIGURATION
  // ========================================

  const safeDuration = normalizeNumber(duration, 0.35, 0, 5);

  const safeDelay = normalizeNumber(delay, 0, 0, 5);

  const safeDistance = normalizeNumber(distance, 20, 0, 200);

  const safeScale = normalizeNumber(initialScale, 0.98, 0.5, 1.5);

  const safeBlur = normalizeNumber(blurAmount, 4, 0, 20);

  // ========================================
  // ANIMATION VARIANTS
  // ========================================

  const variants = getPageTransitionVariants({
    variant,

    duration: safeDuration,

    delay: safeDelay,

    distance: safeDistance,

    initialScale: safeScale,

    blurAmount: safeBlur,
  });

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
      initial={animateOnMount ? "hidden" : false}
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ==========================================
// AUTOMATIC ROUTE TRANSITION
// ==========================================

export function RouteTransition({
  children,

  transitionKey,

  ...props
}: RouteTransitionProps) {
  const pathname = usePathname();

  const pageKey = transitionKey ?? pathname ?? "ruby-watch-page";

  return (
    <PageTransition key={pageKey} {...props}>
      {children}
    </PageTransition>
  );
}

// ==========================================
// FADE PAGE TRANSITION
// ==========================================

export function FadePage(props: PageTransitionProps) {
  return <PageTransition duration={0.3} {...props} variant="fade" />;
}

// ==========================================
// SLIDE UP PAGE TRANSITION
// ==========================================

export function SlideUpPage(props: PageTransitionProps) {
  return (
    <PageTransition
      duration={0.4}
      distance={24}
      {...props}
      variant="slide-up"
    />
  );
}

// ==========================================
// SLIDE DOWN PAGE TRANSITION
// ==========================================

export function SlideDownPage(props: PageTransitionProps) {
  return (
    <PageTransition
      duration={0.4}
      distance={24}
      {...props}
      variant="slide-down"
    />
  );
}

// ==========================================
// SLIDE LEFT PAGE TRANSITION
// ==========================================

export function SlideLeftPage(props: PageTransitionProps) {
  return (
    <PageTransition
      duration={0.4}
      distance={30}
      {...props}
      variant="slide-left"
    />
  );
}

// ==========================================
// SLIDE RIGHT PAGE TRANSITION
// ==========================================

export function SlideRightPage(props: PageTransitionProps) {
  return (
    <PageTransition
      duration={0.4}
      distance={30}
      {...props}
      variant="slide-right"
    />
  );
}

// ==========================================
// SCALE PAGE TRANSITION
// ==========================================

export function ScalePage(props: PageTransitionProps) {
  return (
    <PageTransition
      initialScale={0.97}
      duration={0.4}
      {...props}
      variant="scale"
    />
  );
}

// ==========================================
// BLUR PAGE TRANSITION
// ==========================================

export function BlurPage(props: PageTransitionProps) {
  return (
    <PageTransition blurAmount={6} duration={0.45} {...props} variant="blur" />
  );
}

// ==========================================
// PREMIUM PAGE TRANSITION
// ==========================================

export function PremiumPage(props: PageTransitionProps) {
  return (
    <PageTransition
      duration={0.45}
      distance={16}
      initialScale={0.99}
      blurAmount={3}
      {...props}
      variant="premium"
    />
  );
}

// ==========================================
// SHOPPING PAGE TRANSITION
// ==========================================

export function ShoppingPageTransition(props: PageTransitionProps) {
  return <PageTransition variant="fade" duration={0.25} {...props} />;
}

// ==========================================
// ACCOUNT PAGE TRANSITION
// ==========================================

export function AccountPageTransition(props: PageTransitionProps) {
  return (
    <PageTransition
      variant="slide-up"
      duration={0.3}
      distance={12}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default PageTransition;
