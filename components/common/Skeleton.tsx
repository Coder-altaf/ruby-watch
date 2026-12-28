"use client";

import type { CSSProperties, HTMLAttributes } from "react";

import { motion, useReducedMotion } from "framer-motion";

// ==========================================
// SKELETON TYPES
// ==========================================

export type SkeletonVariant = "text" | "rectangular" | "rounded" | "circular";

export type SkeletonAnimation = "shimmer" | "pulse" | "none";

export type SkeletonColor = "default" | "light" | "dark";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  width?: string | number;

  height?: string | number;

  aspectRatio?: string | number;

  duration?: number;
}

// ==========================================
// VARIANT STYLES
// ==========================================

const variantStyles: Record<SkeletonVariant, string> = {
  text: "h-4 rounded-sm",

  rectangular: "rounded-none",

  rounded: "rounded-lg",

  circular: "aspect-square rounded-full",
};

// ==========================================
// COLOR CONFIGURATION
// ==========================================

const colorConfig: Record<
  SkeletonColor,
  {
    background: string;
    highlight: string;
  }
> = {
  default: {
    background: "#E5E0DA",

    highlight: "rgba(255,255,255,0.65)",
  },

  light: {
    background: "#F0EDE9",

    highlight: "rgba(255,255,255,0.85)",
  },

  dark: {
    background: "#292929",

    highlight: "rgba(255,255,255,0.12)",
  },
};

// ==========================================
// MAIN SKELETON COMPONENT
// ==========================================

export function Skeleton({
  variant = "rounded",

  animation = "shimmer",

  color = "default",

  width,

  height,

  aspectRatio,

  duration = 1.5,

  className = "",

  style,

  ...props
}: SkeletonProps) {
  const reduceMotion = useReducedMotion();

  const config = colorConfig[color];

  const shouldAnimate = !reduceMotion && animation !== "none";

  const animationDuration =
    Number.isFinite(duration) && duration > 0 ? duration : 1.5;

  // ========================================
  // DYNAMIC DIMENSIONS
  // ========================================

  const skeletonStyle: CSSProperties = {
    backgroundColor: config.background,

    width: width ?? (variant === "circular" ? (height ?? 48) : undefined),

    height: height ?? (variant === "circular" ? (width ?? 48) : undefined),

    aspectRatio,

    ...style,
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      {...props}
      aria-hidden="true"
      style={skeletonStyle}
      className={[
        "relative overflow-hidden",

        "select-none",

        variant !== "circular" ? "w-full" : "shrink-0",

        variantStyles[variant],

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          SHIMMER ANIMATION
      ================================ */}

      {shouldAnimate && animation === "shimmer" && (
        <motion.div
          initial={{
            x: "-100%",
          }}
          animate={{
            x: "100%",
          }}
          transition={{
            duration: animationDuration,

            repeat: Infinity,

            ease: "linear",
          }}
          style={{
            background: `
                linear-gradient(
                  90deg,
                  transparent 0%,
                  ${config.highlight} 50%,
                  transparent 100%
                )
              `,
          }}
          className="
              pointer-events-none
              absolute inset-0
            "
        />
      )}

      {/* ================================
          PULSE ANIMATION
      ================================ */}

      {shouldAnimate && animation === "pulse" && (
        <motion.div
          animate={{
            opacity: [0, 0.65, 0],
          }}
          transition={{
            duration: animationDuration,

            repeat: Infinity,

            ease: "easeInOut",
          }}
          style={{
            backgroundColor: config.highlight,
          }}
          className="
              pointer-events-none
              absolute inset-0
            "
        />
      )}
    </div>
  );
}

// ==========================================
// TEXT SKELETON
// ==========================================

export interface TextSkeletonProps {
  lines?: number;

  lineHeight?: string | number;

  lastLineWidth?: string | number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function TextSkeleton({
  lines = 3,

  lineHeight = 12,

  lastLineWidth = "65%",

  animation = "shimmer",

  color = "default",

  className = "",
}: TextSkeletonProps) {
  const totalLines = Number.isFinite(lines)
    ? Math.min(100, Math.max(1, Math.floor(lines)))
    : 3;

  return (
    <div
      aria-hidden="true"
      className={["w-full space-y-3", className].filter(Boolean).join(" ")}
    >
      {Array.from({
        length: totalLines,
      }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          height={lineHeight}
          width={index === totalLines - 1 ? lastLineWidth : "100%"}
          animation={animation}
          color={color}
        />
      ))}
    </div>
  );
}

// ==========================================
// IMAGE SKELETON
// ==========================================

export interface ImageSkeletonProps {
  aspectRatio?: string | number;

  width?: string | number;

  height?: string | number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function ImageSkeleton({
  aspectRatio = "1 / 1",

  width = "100%",

  height,

  animation = "shimmer",

  color = "default",

  className = "",
}: ImageSkeletonProps) {
  return (
    <Skeleton
      variant="rounded"
      width={width}
      height={height}
      aspectRatio={height === undefined ? aspectRatio : undefined}
      animation={animation}
      color={color}
      className={className}
    />
  );
}

// ==========================================
// AVATAR SKELETON
// ==========================================

export interface AvatarSkeletonProps {
  size?: number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function AvatarSkeleton({
  size = 48,

  animation = "shimmer",

  color = "default",

  className = "",
}: AvatarSkeletonProps) {
  return (
    <Skeleton
      variant="circular"
      width={size}
      height={size}
      animation={animation}
      color={color}
      className={className}
    />
  );
}

// ==========================================
// BUTTON SKELETON
// ==========================================

export interface ButtonSkeletonProps {
  width?: string | number;

  height?: string | number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function ButtonSkeleton({
  width = "100%",

  height = 44,

  animation = "shimmer",

  color = "default",

  className = "",
}: ButtonSkeletonProps) {
  return (
    <Skeleton
      variant="rounded"
      width={width}
      height={height}
      animation={animation}
      color={color}
      className={className}
    />
  );
}

// ==========================================
// PROFILE SKELETON
// ==========================================

export interface ProfileSkeletonProps {
  avatarSize?: number;

  lines?: number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function ProfileSkeleton({
  avatarSize = 64,

  lines = 3,

  animation = "shimmer",

  color = "default",

  className = "",
}: ProfileSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={["flex w-full items-center gap-4", className]
        .filter(Boolean)
        .join(" ")}
    >
      <AvatarSkeleton size={avatarSize} animation={animation} color={color} />

      <div className="min-w-0 flex-1 space-y-3">
        <Skeleton
          variant="text"
          width="55%"
          height={16}
          animation={animation}
          color={color}
        />

        <TextSkeleton
          lines={lines}
          lineHeight={10}
          lastLineWidth="45%"
          animation={animation}
          color={color}
        />
      </div>
    </div>
  );
}

// ==========================================
// CARD SKELETON
// ==========================================

export interface CardSkeletonProps {
  showImage?: boolean;

  imageAspectRatio?: string | number;

  showButton?: boolean;

  lines?: number;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export function CardSkeleton({
  showImage = true,

  imageAspectRatio = "4 / 3",

  showButton = true,

  lines = 3,

  animation = "shimmer",

  color = "default",

  className = "",
}: CardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        "w-full overflow-hidden",

        "rounded-lg border",

        color === "dark"
          ? "border-white/10 bg-[#0D0D0D]"
          : "border-[#DED9D3] bg-white",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Image placeholder */}

      {showImage && (
        <ImageSkeleton
          aspectRatio={imageAspectRatio}
          animation={animation}
          color={color}
          className="!rounded-none"
        />
      )}

      {/* Content placeholder */}

      <div className="space-y-4 p-4">
        <Skeleton
          variant="text"
          width="70%"
          height={18}
          animation={animation}
          color={color}
        />

        <TextSkeleton lines={lines} animation={animation} color={color} />

        {showButton && <ButtonSkeleton animation={animation} color={color} />}
      </div>
    </div>
  );
}

// ==========================================
// SKELETON GROUP
// ==========================================

export interface SkeletonGroupProps {
  count?: number;

  columns?: 1 | 2 | 3 | 4 | 5 | 6;

  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

const gridStyles = {
  1: "grid-cols-1",

  2: "grid-cols-1 sm:grid-cols-2",

  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",

  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",

  5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",

  6: "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
};

export function SkeletonGroup({
  count = 4,

  columns = 4,

  animation = "shimmer",

  color = "default",

  className = "",
}: SkeletonGroupProps) {
  const totalCards = Number.isFinite(count)
    ? Math.min(100, Math.max(0, Math.floor(count)))
    : 4;

  return (
    <div
      role="status"
      aria-label="Loading content"
      className={["grid w-full gap-4", gridStyles[columns], className]
        .filter(Boolean)
        .join(" ")}
    >
      {Array.from({
        length: totalCards,
      }).map((_, index) => (
        <CardSkeleton key={index} animation={animation} color={color} />
      ))}
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Skeleton;
