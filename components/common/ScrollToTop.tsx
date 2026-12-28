"use client";

import { useEffect, useState } from "react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { ArrowUp, ChevronUp } from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export type ScrollToTopPosition = "bottom-right" | "bottom-left";

export type ScrollToTopVariant =
  | "primary"
  | "gold"
  | "dark"
  | "outline"
  | "minimal";

export type ScrollToTopSize = "sm" | "md" | "lg";

export type ScrollToTopShape = "circle" | "rounded" | "square";

export type ScrollToTopIcon = "arrow" | "chevron";

export interface ScrollToTopProps {
  threshold?: number;

  position?: ScrollToTopPosition;

  variant?: ScrollToTopVariant;

  size?: ScrollToTopSize;

  shape?: ScrollToTopShape;

  icon?: ScrollToTopIcon;

  showProgress?: boolean;

  showTooltip?: boolean;

  showLabel?: boolean;

  label?: string;

  smooth?: boolean;

  animated?: boolean;

  bottomOffset?: number;

  sideOffset?: number;

  zIndex?: number;

  className?: string;

  onScrollToTop?: () => void;
}

export interface ScrollProgressBarProps {
  height?: number;

  color?: string;

  position?: "top" | "bottom";

  zIndex?: number;

  className?: string;
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig = {
  sm: {
    button: "h-10 w-10",
    icon: 17,
    label: "text-[9px]",
  },

  md: {
    button: "h-12 w-12",
    icon: 21,
    label: "text-[10px]",
  },

  lg: {
    button: "h-14 w-14",
    icon: 25,
    label: "text-xs",
  },
};

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

const variantConfig = {
  primary: `
    border border-[#800020]
    bg-[#800020] text-white
    hover:bg-[#600018]
  `,

  gold: `
    border border-[#D4A64E]
    bg-[#D4A64E] text-[#0D0D0D]
    hover:bg-[#E5BC70]
  `,

  dark: `
    border border-[#333333]
    bg-[#0D0D0D] text-white
    hover:bg-[#292929]
  `,

  outline: `
    border border-[#800020]
    bg-white text-[#800020]
    hover:bg-[#800020]
    hover:text-white
  `,

  minimal: `
    border border-[#DED9D3]
    bg-[#F5F1EC] text-[#800020]
    hover:bg-white
  `,
};

// ==========================================
// SHAPE CONFIGURATION
// ==========================================

const shapeConfig = {
  circle: "rounded-full",

  rounded: "rounded-xl",

  square: "rounded-none",
};

// ==========================================
// NORMALIZE NUMBER
// ==========================================

function normalizeNumber(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}

// ==========================================
// CALCULATE SCROLL PROGRESS
// ==========================================

export function calculateScrollProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  if (
    !Number.isFinite(scrollTop) ||
    !Number.isFinite(scrollHeight) ||
    !Number.isFinite(clientHeight)
  ) {
    return 0;
  }

  const scrollableHeight = scrollHeight - clientHeight;

  if (scrollableHeight <= 0) {
    return 0;
  }

  return Math.max(
    0,

    Math.min(
      100,

      (scrollTop / scrollableHeight) * 100,
    ),
  );
}

// ==========================================
// REUSABLE SCROLL HOOK
// ==========================================

export function useScrollProgress() {
  const [scrollState, setScrollState] = useState({
    scrollY: 0,

    progress: 0,
  });

  useEffect(() => {
    let frameId: number | null = null;

    const updateScroll = () => {
      frameId = null;

      const root = document.scrollingElement ?? document.documentElement;

      const scrollY = Math.max(
        0,

        root.scrollTop,
      );

      const progress = calculateScrollProgress(
        scrollY,

        root.scrollHeight,

        root.clientHeight,
      );

      setScrollState((previous) => {
        if (previous.scrollY === scrollY && previous.progress === progress) {
          return previous;
        }

        return {
          scrollY,

          progress,
        };
      });
    };

    const handleScroll = () => {
      if (frameId !== null) {
        return;
      }

      frameId = window.requestAnimationFrame(updateScroll);
    };

    // Initial scroll calculation.

    handleScroll();

    // Scroll and viewport events.

    window.addEventListener(
      "scroll",

      handleScroll,

      { passive: true },
    );

    window.addEventListener(
      "resize",

      handleScroll,
    );

    // Recalculate when page content changes.

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleScroll)
        : null;

    if (document.body) {
      observer?.observe(document.body);
    }

    observer?.observe(document.documentElement);

    // Cleanup.

    return () => {
      window.removeEventListener(
        "scroll",

        handleScroll,
      );

      window.removeEventListener(
        "resize",

        handleScroll,
      );

      observer?.disconnect();

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return scrollState;
}

// ==========================================
// SCROLL TO TOP UTILITY
// ==========================================

export function scrollPageToTop(smooth = true): void {
  if (typeof window === "undefined") {
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  window.scrollTo({
    top: 0,

    behavior: smooth && !prefersReducedMotion ? "smooth" : "instant",
  });
}

// ==========================================
// CIRCULAR PROGRESS INDICATOR
// ==========================================

interface ScrollProgressRingProps {
  progress: number;

  color?: string;

  trackColor?: string;
}

export function ScrollProgressRing({
  progress,

  color = "#D4A64E",

  trackColor = "rgba(212, 166, 78, 0.25)",
}: ScrollProgressRingProps) {
  const radius = 27;

  const circumference = 2 * Math.PI * radius;

  const safeProgress = Number.isFinite(progress)
    ? Math.max(
        0,

        Math.min(100, progress),
      )
    : 0;

  const offset = circumference - (safeProgress / 100) * circumference;

  return (
    <svg
      viewBox="0 0 60 60"
      aria-hidden="true"
      className="
        pointer-events-none
        absolute -inset-1
        h-[calc(100%+8px)]
        w-[calc(100%+8px)]
        -rotate-90
      "
    >
      {/* Background ring */}

      <circle
        cx="30"
        cy="30"
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth="2.5"
      />

      {/* Dynamic progress ring */}

      <circle
        cx="30"
        cy="30"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="
          transition-[stroke-dashoffset]
          duration-150
          motion-reduce:transition-none
        "
      />
    </svg>
  );
}

// ==========================================
// MAIN SCROLL TO TOP COMPONENT
// ==========================================

export function ScrollToTop({
  threshold = 400,

  position = "bottom-right",

  variant = "primary",

  size = "md",

  shape = "circle",

  icon = "arrow",

  showProgress = true,

  showTooltip = true,

  showLabel = false,

  label = "Back to top",

  smooth = true,

  animated = true,

  bottomOffset = 24,

  sideOffset = 24,

  zIndex = 50,

  className = "",

  onScrollToTop,
}: ScrollToTopProps) {
  const { scrollY, progress } = useScrollProgress();

  const reduceMotion = useReducedMotion();

  const styles = sizeConfig[size];

  const safeThreshold = normalizeNumber(threshold, 400);

  const isVisible = scrollY > safeThreshold;

  const shouldAnimate = animated && !reduceMotion;

  const Icon = icon === "chevron" ? ChevronUp : ArrowUp;

  const handleScrollToTop = () => {
    scrollPageToTop(smooth && !reduceMotion);

    onScrollToTop?.();
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={
            shouldAnimate
              ? {
                  opacity: 0,
                  y: 20,
                  scale: 0.85,
                }
              : false
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={
            shouldAnimate
              ? {
                  opacity: 0,
                  y: 15,
                  scale: 0.85,
                }
              : {
                  opacity: 0,
                }
          }
          transition={{
            duration: shouldAnimate ? 0.25 : 0,
          }}
          className={["group/scroll-top", "fixed", className].join(" ")}
          style={{
            bottom: `calc(
              ${normalizeNumber(bottomOffset, 24)}px +
              env(safe-area-inset-bottom, 0px)
            )`,

            ...(position === "bottom-left"
              ? {
                  left: normalizeNumber(sideOffset, 24),
                }
              : {
                  right: normalizeNumber(sideOffset, 24),
                }),

            zIndex,
          }}
        >
          {/* ==============================
              FLOATING BUTTON
          ============================== */}

          <motion.button
            type="button"
            aria-label={label}
            onClick={handleScrollToTop}
            whileHover={shouldAnimate ? { scale: 1.06 } : undefined}
            whileTap={shouldAnimate ? { scale: 0.94 } : undefined}
            className={[
              "relative inline-flex",

              "flex-col items-center",

              "justify-center",

              "cursor-pointer shadow-lg",

              "transition-colors",

              "focus-visible:outline-none",

              "focus-visible:ring-2",

              "focus-visible:ring-[#D4A64E]",

              "focus-visible:ring-offset-4",

              styles.button,

              variantConfig[variant],

              shapeConfig[shape],
            ].join(" ")}
          >
            {/* Circular scroll progress */}

            {showProgress && shape === "circle" && (
              <ScrollProgressRing
                progress={progress}
                color={variant === "gold" ? "#800020" : "#D4A64E"}
              />
            )}

            {/* Arrow icon */}

            <Icon size={styles.icon} strokeWidth={2} aria-hidden="true" />

            {/* Optional button label */}

            {showLabel && (
              <span
                aria-hidden="true"
                className={[
                  "font-medium",

                  "uppercase leading-none",

                  styles.label,
                ].join(" ")}
              >
                TOP
              </span>
            )}
          </motion.button>

          {/* ==============================
              HOVER TOOLTIP
          ============================== */}

          {showTooltip && (
            <span
              aria-hidden="true"
              className={[
                "pointer-events-none",

                "absolute top-1/2",

                "-translate-y-1/2",

                "hidden whitespace-nowrap",

                "rounded-md bg-[#0D0D0D]",

                "px-3 py-2 text-xs",

                "font-medium text-white",

                "opacity-0 shadow-lg",

                "transition-opacity",

                "sm:block",

                "group-hover/scroll-top:opacity-100",

                "group-focus-within/scroll-top:opacity-100",

                position === "bottom-right"
                  ? "right-full mr-3"
                  : "left-full ml-3",
              ].join(" ")}
            >
              {label}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// PAGE SCROLL PROGRESS BAR
// ==========================================

export function ScrollProgressBar({
  height = 3,

  color = "#800020",

  position = "top",

  zIndex = 60,

  className = "",
}: ScrollProgressBarProps) {
  const { progress } = useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className={[
        "pointer-events-none",

        "fixed left-0 right-0",

        position === "top" ? "top-0" : "bottom-0",

        className,
      ].join(" ")}
      style={{
        height: normalizeNumber(height, 3),

        zIndex,
      }}
    >
      <div
        className="
          h-full origin-left
          transition-transform
          duration-100
          motion-reduce:transition-none
        "
        style={{
          backgroundColor: color,

          transform: `scaleX(${progress / 100})`,
        }}
      />
    </div>
  );
}

// ==========================================
// PREMIUM SCROLL BUTTON
// ==========================================

export function PremiumScrollToTop(props: ScrollToTopProps) {
  return (
    <ScrollToTop
      variant="dark"
      size="lg"
      shape="circle"
      showProgress
      {...props}
    />
  );
}

// ==========================================
// COMPACT SCROLL BUTTON
// ==========================================

export function CompactScrollToTop(props: ScrollToTopProps) {
  return (
    <ScrollToTop
      variant="primary"
      size="sm"
      showProgress={false}
      showTooltip={false}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ScrollToTop;
