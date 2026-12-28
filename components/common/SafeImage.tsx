"use client";

import { useState, type CSSProperties } from "react";

import Image, { type ImageProps } from "next/image";

import { ImageOff, Crown } from "lucide-react";

// ==========================================
// SAFE IMAGE TYPES
// ==========================================

export type SafeImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";

export type SafeImageHover = "none" | "zoom" | "zoom-out";

export type SafeImageRounded =
  | "none"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "full";

export type SafeImageTheme = "light" | "dark";

export interface SafeImageProps extends Omit<
  ImageProps,
  "src" | "alt" | "fill" | "placeholder"
> {
  src?: ImageProps["src"] | null;

  alt: string;

  fallbackSrc?: ImageProps["src"];

  fill?: boolean;

  aspectRatio?: string | number;

  objectFit?: SafeImageFit;

  objectPosition?: string;

  hoverEffect?: SafeImageHover;

  rounded?: SafeImageRounded;

  theme?: SafeImageTheme;

  showSkeleton?: boolean;

  showFallbackText?: boolean;

  showBrand?: boolean;

  fallbackText?: string;

  containerClassName?: string;

  containerStyle?: CSSProperties;
}

// ==========================================
// STYLE CONFIGURATION
// ==========================================

const roundedConfig: Record<SafeImageRounded, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  full: "rounded-full",
};

const fitConfig: Record<SafeImageFit, string> = {
  cover: "object-cover",
  contain: "object-contain",
  fill: "object-fill",
  none: "object-none",
  "scale-down": "object-scale-down",
};

const hoverConfig: Record<SafeImageHover, string> = {
  none: "",

  zoom: `
    motion-safe:group-hover/safe-image:scale-110
  `,

  "zoom-out": `
    motion-safe:scale-105
    motion-safe:group-hover/safe-image:scale-100
  `,
};

const themeConfig = {
  light: {
    background: "bg-[#F5F1EC]",

    skeleton: "bg-[#E5E0DA]",

    icon: "text-[#A67C32]",

    text: "text-gray-500",

    brand: "text-[#800020]",
  },

  dark: {
    background: "bg-[#171717]",

    skeleton: "bg-[#292929]",

    icon: "text-[#D4A64E]",

    text: "text-gray-400",

    brand: "text-[#D4A64E]",
  },
};

// ==========================================
// GET IMAGE SOURCE KEY
// ==========================================

function getSourceKey(source?: ImageProps["src"] | null): string {
  if (!source) {
    return "";
  }

  if (typeof source === "string") {
    return source.trim();
  }

  if ("default" in source) {
    return source.default.src;
  }

  return source.src;
}

// ==========================================
// VALIDATE IMAGE SOURCE
// ==========================================

export function isValidImageSource(source?: ImageProps["src"] | null): boolean {
  const value = getSourceKey(source);

  if (!value) {
    return false;
  }

  if (value === "undefined" || value === "null") {
    return false;
  }

  return (
    (value.startsWith("/") && !value.startsWith("//")) ||
    /^https?:\/\//i.test(value) ||
    /^data:image\//i.test(value) ||
    value.startsWith("blob:")
  );
}

// ==========================================
// IMAGE SKELETON
// ==========================================

interface SafeImageSkeletonProps {
  theme?: SafeImageTheme;

  className?: string;
}

export function SafeImageSkeleton({
  theme = "light",

  className = "",
}: SafeImageSkeletonProps) {
  const colors = themeConfig[theme];

  return (
    <div
      aria-hidden="true"
      className={[
        "absolute inset-0 z-10",

        "overflow-hidden",

        "motion-safe:animate-pulse",

        colors.skeleton,

        className,
      ].join(" ")}
    >
      <div
        className="
          flex h-full w-full
          items-center justify-center
        "
      >
        <Crown
          size={30}
          strokeWidth={1.2}
          className={["opacity-30", colors.icon].join(" ")}
        />
      </div>
    </div>
  );
}

// ==========================================
// IMAGE FALLBACK
// ==========================================

interface SafeImageFallbackProps {
  alt?: string;

  theme?: SafeImageTheme;

  showText?: boolean;

  showBrand?: boolean;

  text?: string;

  className?: string;
}

export function SafeImageFallback({
  alt = "",

  theme = "light",

  showText = true,

  showBrand = true,

  text = "Image unavailable",

  className = "",
}: SafeImageFallbackProps) {
  const colors = themeConfig[theme];

  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt ? `${alt} — image unavailable` : undefined}
      aria-hidden={!alt || undefined}
      className={[
        "absolute inset-0",

        "flex flex-col",

        "items-center justify-center",

        "gap-2 p-3 text-center",

        colors.background,

        className,
      ].join(" ")}
    >
      <ImageOff
        size={34}
        strokeWidth={1.3}
        aria-hidden="true"
        className={colors.icon}
      />

      {showText && (
        <span className={["text-[10px] sm:text-xs", colors.text].join(" ")}>
          {text}
        </span>
      )}

      {showBrand && (
        <div
          className={[
            "flex items-center gap-1",

            "font-serif text-[10px]",

            "font-semibold tracking-widest",

            colors.brand,
          ].join(" ")}
        >
          <Crown size={12} aria-hidden="true" />
          RUBY WATCH
        </div>
      )}
    </div>
  );
}

// ==========================================
// INTERNAL IMAGE COMPONENT
// ==========================================

function SafeImageContent({
  src,

  alt,

  fallbackSrc,

  fill = true,

  width,

  height,

  sizes,

  aspectRatio,

  objectFit = "cover",

  objectPosition = "center",

  hoverEffect = "none",

  rounded = "md",

  theme = "light",

  showSkeleton = true,

  showFallbackText = true,

  showBrand = true,

  fallbackText = "Image unavailable",

  containerClassName = "",

  containerStyle,

  className = "",

  style,

  loading,

  priority = false,

  preload = false,

  unoptimized = false,

  onLoad,

  onError,

  ...imageProps
}: SafeImageProps) {
  // ========================================
  // IMAGE STATE
  // ========================================

  const [failedSources, setFailedSources] = useState<string[]>([]);

  const [loadedSource, setLoadedSource] = useState<string | null>(null);

  // ========================================
  // IMAGE SOURCE RESOLUTION
  // ========================================

  const originalKey = getSourceKey(src);

  const fallbackKey = getSourceKey(fallbackSrc);

  const canUseOriginal =
    isValidImageSource(src) && !failedSources.includes(originalKey);

  const canUseFallback =
    isValidImageSource(fallbackSrc) && !failedSources.includes(fallbackKey);

  const currentSource = canUseOriginal
    ? src
    : canUseFallback
      ? fallbackSrc
      : null;

  const currentKey = getSourceKey(currentSource);

  const isLoaded = loadedSource === currentKey && Boolean(currentSource);

  const isFallback = !canUseOriginal && canUseFallback;

  const colors = themeConfig[theme];

  // ========================================
  // DIMENSION CONFIGURATION
  // ========================================

  const resolvedWidth = width ?? 600;

  const resolvedHeight = height ?? 600;

  const resolvedAspectRatio =
    aspectRatio ?? `${resolvedWidth} / ${resolvedHeight}`;

  const resolvedSizes =
    sizes ??
    (fill
      ? "(max-width: 640px) 100vw, " + "(max-width: 1024px) 50vw, 33vw"
      : undefined);

  const isSpecialSource =
    currentKey.startsWith("data:") || currentKey.startsWith("blob:");

  const isRemoteSource = /^https?:\/\//i.test(currentKey);

  // Remote images bypass optimization
  // until remotePatterns is configured.

  const shouldSkipOptimization =
    unoptimized || isSpecialSource || isRemoteSource;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      aria-busy={Boolean(currentSource) && !isLoaded}
      className={[
        "group/safe-image",

        "relative w-full",

        "overflow-hidden",

        roundedConfig[rounded],

        colors.background,

        containerClassName,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        aspectRatio: resolvedAspectRatio,

        ...containerStyle,
      }}
    >
      {/* ================================
          IMAGE LOADING SKELETON
      ================================ */}

      {showSkeleton && currentSource && !isLoaded && (
        <SafeImageSkeleton theme={theme} />
      )}

      {/* ================================
          IMAGE DISPLAY
      ================================ */}

      {currentSource ? (
        <Image
          {...imageProps}
          key={currentKey}
          src={currentSource}
          alt={alt}
          fill={fill}
          width={fill ? undefined : resolvedWidth}
          height={fill ? undefined : resolvedHeight}
          sizes={resolvedSizes}
          preload={preload || priority}
          loading={preload || priority ? undefined : (loading ?? "lazy")}
          unoptimized={shouldSkipOptimization}
          onLoad={(event) => {
            setLoadedSource(currentKey);

            onLoad?.(event);
          }}
          onError={(event) => {
            setFailedSources((previous) =>
              previous.includes(currentKey)
                ? previous
                : [...previous, currentKey],
            );

            onError?.(event);
          }}
          className={[
            "h-full w-full",

            "transition-[opacity,transform]",

            "duration-500 ease-out",

            "motion-reduce:transition-none",

            fitConfig[objectFit],

            hoverConfig[hoverEffect],

            isLoaded || !showSkeleton ? "opacity-100" : "opacity-0",

            className,
          ]
            .filter(Boolean)
            .join(" ")}
          style={{
            objectPosition,

            ...style,
          }}
          data-fallback={isFallback || undefined}
        />
      ) : (
        /* Final fallback — no image required */

        <SafeImageFallback
          alt={alt}
          theme={theme}
          showText={showFallbackText}
          showBrand={showBrand}
          text={fallbackText}
        />
      )}
    </div>
  );
}

// ==========================================
// MAIN SAFE IMAGE COMPONENT
// ==========================================

export function SafeImage(props: SafeImageProps) {
  const sourceKey = getSourceKey(props.src);

  const fallbackKey = getSourceKey(props.fallbackSrc);

  // Reset image state automatically
  // whenever the image source changes.

  return (
    <SafeImageContent
      key={JSON.stringify([sourceKey, fallbackKey])}
      {...props}
    />
  );
}

// ==========================================
// PRODUCT IMAGE
// ==========================================

export function ProductImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="1 / 1"
      objectFit="contain"
      hoverEffect="zoom"
      rounded="lg"
      sizes="
        (max-width: 640px) 50vw,
        (max-width: 1024px) 33vw,
        25vw
      "
      {...props}
    />
  );
}

// ==========================================
// BANNER IMAGE
// ==========================================

export function BannerImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="16 / 9"
      objectFit="cover"
      rounded="none"
      sizes="100vw"
      showBrand={false}
      {...props}
    />
  );
}

// ==========================================
// CATEGORY IMAGE
// ==========================================

export function CategoryImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="1 / 1"
      objectFit="cover"
      hoverEffect="zoom"
      rounded="xl"
      sizes="
        (max-width: 640px) 50vw,
        (max-width: 1024px) 25vw,
        15vw
      "
      {...props}
    />
  );
}

// ==========================================
// PRODUCT THUMBNAIL
// ==========================================

export function ThumbnailImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="1 / 1"
      objectFit="contain"
      rounded="md"
      sizes="100px"
      showFallbackText={false}
      showBrand={false}
      {...props}
    />
  );
}

// ==========================================
// AVATAR IMAGE
// ==========================================

export function AvatarImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="1 / 1"
      objectFit="cover"
      rounded="full"
      sizes="96px"
      showFallbackText={false}
      showBrand={false}
      containerClassName="max-w-24"
      {...props}
    />
  );
}

// ==========================================
// BRAND LOGO IMAGE
// ==========================================

export function BrandImage(props: SafeImageProps) {
  return (
    <SafeImage
      fill
      aspectRatio="3 / 2"
      objectFit="contain"
      rounded="md"
      sizes="180px"
      showBrand={false}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default SafeImage;
