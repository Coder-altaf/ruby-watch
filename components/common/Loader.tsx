"use client";

import type { ReactNode } from "react";

import { motion, useReducedMotion } from "framer-motion";

import { Crown } from "lucide-react";

// ==========================================
// LOADER TYPES
// ==========================================

export type LoaderVariant = "spinner" | "dots" | "bars" | "pulse" | "branded";

export type LoaderSize = "xs" | "sm" | "md" | "lg" | "xl";

export type LoaderMode = "inline" | "section" | "fullscreen" | "overlay";

export type LoaderColor = "primary" | "gold" | "white" | "black" | "current";

export interface LoaderProps {
  variant?: LoaderVariant;

  size?: LoaderSize;

  mode?: LoaderMode;

  color?: LoaderColor;

  text?: string;

  description?: string;

  showText?: boolean;

  dark?: boolean;

  className?: string;

  ariaLabel?: string;
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  LoaderSize,
  {
    spinner: number;
    dot: number;
    barWidth: number;
    barHeight: number;
    crown: number;
  }
> = {
  xs: {
    spinner: 16,
    dot: 4,
    barWidth: 3,
    barHeight: 14,
    crown: 20,
  },

  sm: {
    spinner: 24,
    dot: 6,
    barWidth: 4,
    barHeight: 20,
    crown: 28,
  },

  md: {
    spinner: 36,
    dot: 8,
    barWidth: 5,
    barHeight: 30,
    crown: 36,
  },

  lg: {
    spinner: 48,
    dot: 10,
    barWidth: 6,
    barHeight: 40,
    crown: 48,
  },

  xl: {
    spinner: 64,
    dot: 12,
    barWidth: 8,
    barHeight: 52,
    crown: 64,
  },
};

// ==========================================
// COLOR CONFIGURATION
// ==========================================

const colorStyles: Record<LoaderColor, string> = {
  primary: "text-[#800020]",

  gold: "text-[#D4A64E]",

  white: "text-white",

  black: "text-[#0D0D0D]",

  current: "text-current",
};

// ==========================================
// MODE CONFIGURATION
// ==========================================

const modeStyles: Record<LoaderMode, string> = {
  inline: `
    inline-flex
    items-center justify-center
  `,

  section: `
    flex w-full min-h-[240px]
    items-center justify-center
    px-4 py-10
  `,

  fullscreen: `
    fixed inset-0 z-[9999]
    flex items-center justify-center
    p-6
  `,

  overlay: `
    absolute inset-0 z-40
    flex items-center justify-center
    rounded-[inherit]
    backdrop-blur-sm
    p-4
  `,
};

// ==========================================
// MAIN LOADER COMPONENT
// ==========================================

export function Loader({
  variant = "spinner",

  size = "md",

  mode = "section",

  color,

  text = "Loading...",

  description,

  showText = true,

  dark = false,

  className = "",

  ariaLabel,
}: LoaderProps) {
  // ========================================
  // CONFIGURATION
  // ========================================

  const reduceMotion = useReducedMotion();

  const config = sizeConfig[size];

  const resolvedColor =
    color ?? (variant === "branded" || dark ? "gold" : "primary");

  const loaderColor = colorStyles[resolvedColor];

  const shouldAnimate = !reduceMotion;

  // ========================================
  // SPINNER LOADER
  // ========================================

  const renderSpinner = () => (
    <motion.span
      aria-hidden="true"
      animate={shouldAnimate ? { rotate: 360 } : { rotate: 0 }}
      transition={{
        duration: 0.9,

        repeat: shouldAnimate ? Infinity : 0,

        ease: "linear",
      }}
      style={{
        width: config.spinner,

        height: config.spinner,

        borderWidth: Math.max(2, Math.round(config.spinner / 12)),
      }}
      className={[
        "block shrink-0 rounded-full",

        "border-current/20",

        "border-t-current",

        loaderColor,
      ].join(" ")}
    />
  );

  // ========================================
  // DOTS LOADER
  // ========================================

  const renderDots = () => (
    <div aria-hidden="true" className="flex items-center gap-1.5">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          animate={
            shouldAnimate
              ? {
                  y: [0, -8, 0],

                  opacity: [0.5, 1, 0.5],
                }
              : {
                  y: 0,

                  opacity: 1,
                }
          }
          transition={{
            duration: 0.8,

            repeat: shouldAnimate ? Infinity : 0,

            delay: shouldAnimate ? index * 0.15 : 0,

            ease: "easeInOut",
          }}
          style={{
            width: config.dot,

            height: config.dot,
          }}
          className={["block rounded-full bg-current", loaderColor].join(" ")}
        />
      ))}
    </div>
  );

  // ========================================
  // BARS LOADER
  // ========================================

  const renderBars = () => (
    <div aria-hidden="true" className="flex items-center gap-1">
      {[0, 1, 2, 3, 4].map((index) => (
        <motion.span
          key={index}
          animate={
            shouldAnimate
              ? {
                  scaleY: [0.4, 1, 0.4],
                }
              : {
                  scaleY: 0.7,
                }
          }
          transition={{
            duration: 0.9,

            repeat: shouldAnimate ? Infinity : 0,

            delay: shouldAnimate ? index * 0.1 : 0,

            ease: "easeInOut",
          }}
          style={{
            width: config.barWidth,

            height: config.barHeight,
          }}
          className={["block rounded-full bg-current", loaderColor].join(" ")}
        />
      ))}
    </div>
  );

  // ========================================
  // PULSE LOADER
  // ========================================

  const renderPulse = () => (
    <div
      aria-hidden="true"
      style={{
        width: config.spinner,

        height: config.spinner,
      }}
      className={[
        "relative flex shrink-0",

        "items-center justify-center",

        loaderColor,
      ].join(" ")}
    >
      <motion.span
        animate={
          shouldAnimate
            ? {
                scale: [0.5, 1.1, 0.5],

                opacity: [0.5, 0.1, 0.5],
              }
            : {
                scale: 1,

                opacity: 0.2,
              }
        }
        transition={{
          duration: 1.4,

          repeat: shouldAnimate ? Infinity : 0,

          ease: "easeInOut",
        }}
        className="
          absolute inset-0
          rounded-full bg-current
        "
      />

      <span
        className="
          h-1/2 w-1/2
          rounded-full bg-current
        "
      />
    </div>
  );

  // ========================================
  // RUBY WATCH BRANDED LOADER
  // ========================================

  const renderBranded = () => (
    <div
      aria-hidden="true"
      className={[
        "flex flex-col",

        "items-center justify-center",

        "gap-4 text-center",

        loaderColor,
      ].join(" ")}
    >
      {/* Crown icon */}

      <motion.div
        animate={
          shouldAnimate
            ? {
                y: [0, -5, 0],

                opacity: [0.7, 1, 0.7],
              }
            : {
                y: 0,

                opacity: 1,
              }
        }
        transition={{
          duration: 1.8,

          repeat: shouldAnimate ? Infinity : 0,

          ease: "easeInOut",
        }}
      >
        <Crown size={config.crown} strokeWidth={1.5} />
      </motion.div>

      {/* Brand name */}

      <div className="space-y-1.5">
        <span
          className="
            block font-serif
            text-2xl font-semibold
            tracking-[0.18em]
            sm:text-3xl
          "
        >
          RUBY WATCH
        </span>

        <span
          className={[
            "block text-[10px]",

            "tracking-[0.3em]",

            dark ? "text-[#C5B8A3]" : "text-gray-500",
          ].join(" ")}
        >
          TIMELESS ELEGANCE
        </span>
      </div>

      {/* Animated loading bar */}

      <div
        className="
          relative mt-2
          h-1 w-40
          overflow-hidden
          rounded-full bg-current/20
        "
      >
        <motion.span
          initial={{
            x: "0%",
          }}
          animate={
            shouldAnimate
              ? {
                  x: ["0%", "185%", "0%"],
                }
              : {
                  x: "0%",
                }
          }
          transition={{
            duration: 1.8,

            repeat: shouldAnimate ? Infinity : 0,

            ease: "easeInOut",
          }}
          className="
            absolute left-0 top-0
            h-full w-[35%]
            rounded-full bg-current
          "
        />
      </div>
    </div>
  );

  // ========================================
  // SELECT LOADER VARIANT
  // ========================================

  const renderLoader = (): ReactNode => {
    switch (variant) {
      case "dots":
        return renderDots();

      case "bars":
        return renderBars();

      case "pulse":
        return renderPulse();

      case "branded":
        return renderBranded();

      case "spinner":
      default:
        return renderSpinner();
    }
  };

  // ========================================
  // BACKGROUND STYLES
  // ========================================

  const backgroundClass =
    mode === "fullscreen"
      ? dark
        ? "bg-[#0D0D0D]"
        : "bg-[#F5F1EC]"
      : mode === "overlay"
        ? dark
          ? "bg-black/70"
          : "bg-white/80"
        : "";

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label={ariaLabel ?? (showText ? undefined : text)}
      className={[modeStyles[mode], backgroundClass, className]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={[
          "flex items-center justify-center",

          "gap-3",

          mode === "inline" && variant !== "branded"
            ? "flex-row"
            : "flex-col text-center",
        ].join(" ")}
      >
        {/* Loading animation */}

        {renderLoader()}

        {/* Loading text */}

        {showText && (
          <div className="space-y-1">
            {text && (
              <p
                className={[
                  "font-medium",

                  size === "xs" || size === "sm" ? "text-xs" : "text-sm",

                  dark ? "text-white" : "text-[#0D0D0D]",
                ].join(" ")}
              >
                {text}
              </p>
            )}

            {description && (
              <p
                className={[
                  "max-w-xs",

                  "text-xs leading-relaxed",

                  dark ? "text-gray-400" : "text-gray-500",
                ].join(" ")}
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// FULL PAGE LOADER
// ==========================================

export function PageLoader({
  text = "Preparing your experience...",

  description,

  dark = true,
}: {
  text?: string;

  description?: string;

  dark?: boolean;
}) {
  return (
    <Loader
      variant="branded"
      mode="fullscreen"
      size="lg"
      dark={dark}
      text={text}
      description={description}
    />
  );
}

// ==========================================
// SECTION LOADER
// ==========================================

export function SectionLoader({
  text = "Loading...",

  className = "",
}: {
  text?: string;

  className?: string;
}) {
  return (
    <Loader
      variant="spinner"
      mode="section"
      size="lg"
      text={text}
      className={className}
    />
  );
}

// ==========================================
// INLINE LOADER
// ==========================================

export function InlineLoader({
  text = "Loading...",

  size = "sm",

  color = "primary",

  showText = true,
}: {
  text?: string;

  size?: LoaderSize;

  color?: LoaderColor;

  showText?: boolean;
}) {
  return (
    <Loader
      variant="spinner"
      mode="inline"
      size={size}
      color={color}
      text={text}
      showText={showText}
    />
  );
}

// ==========================================
// OVERLAY LOADER
// ==========================================

export function OverlayLoader({
  text = "Please wait...",

  description,

  dark = false,
}: {
  text?: string;

  description?: string;

  dark?: boolean;
}) {
  return (
    <Loader
      variant="spinner"
      mode="overlay"
      size="lg"
      dark={dark}
      text={text}
      description={description}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Loader;
