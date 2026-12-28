"use client";

import {
  useEffect,
  useState,
  useId,
} from "react";

import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Pause,
  Play,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

// ==========================================
// TYPES
// ==========================================

export interface HeroBanner {
  id: string | number;

  title: string;

  subtitle?: string;

  description?: string;

  image: string;

  mobileImage?: string;

  buttonText?: string;

  buttonLink?: string;

  secondaryButtonText?: string;

  secondaryButtonLink?: string;

  textAlign?: "left" | "center" | "right";

  theme?: "light" | "dark";

  overlayOpacity?: number;

  isActive?: boolean;

  sortOrder?: number;
}

export interface HeroSliderProps {
  banners?: HeroBanner[];

  autoPlay?: boolean;

  interval?: number;

  showArrows?: boolean;

  showDots?: boolean;

  showCounter?: boolean;

  showProgress?: boolean;

  showPauseButton?: boolean;

  className?: string;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export function HeroSlider({
  banners = [],

  autoPlay = true,

  interval = 6000,

  showArrows = true,

  showDots = true,

  showCounter = true,

  showProgress = true,

  showPauseButton = true,

  className = "",
}: HeroSliderProps) {
  // ========================================
  // SLIDER STATE
  // ========================================

  const sliderId = useId();

  const reducedMotion = useReducedMotion();

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [isHovered, setIsHovered] =
    useState(false);

  const [isFocused, setIsFocused] =
    useState(false);

  const [isPaused, setIsPaused] =
    useState(false);

  // ========================================
  // ACTIVE BANNERS
  // ========================================

  const activeBanners = banners
    .filter(
      (banner) =>
        banner.isActive !== false &&
        banner.image?.trim(),
    )
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) -
        (b.sortOrder ?? 0),
    );

  const totalBanners = activeBanners.length;

  const safeIndex =
    totalBanners > 0
      ? currentIndex % totalBanners
      : 0;

  const currentBanner =
    activeBanners[safeIndex];

  const slideDuration = Number.isFinite(interval)
    ? Math.max(3000, interval)
    : 6000;

  const shouldPlay =
    autoPlay &&
    !isHovered &&
    !isFocused &&
    !isPaused &&
    !reducedMotion &&
    totalBanners > 1;

  // ========================================
  // AUTOMATIC SLIDE
  // ========================================

  useEffect(() => {
    if (!shouldPlay) return;

    const timer = window.setTimeout(() => {
      setCurrentIndex(
        (previous) =>
          (previous + 1) % totalBanners,
      );
    }, slideDuration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    shouldPlay,
    safeIndex,
    totalBanners,
    slideDuration,
  ]);

  // ========================================
  // SLIDER NAVIGATION
  // ========================================

  function nextSlide() {
    if (totalBanners < 2) return;

    setCurrentIndex(
      (previous) =>
        (previous + 1) % totalBanners,
    );
  }

  function previousSlide() {
    if (totalBanners < 2) return;

    setCurrentIndex(
      (previous) =>
        ((previous % totalBanners) -
          1 +
          totalBanners) %
        totalBanners,
    );
  }

  function goToSlide(index: number) {
    if (
      index >= 0 &&
      index < totalBanners
    ) {
      setCurrentIndex(index);
    }
  }

  // ========================================
  // EMPTY BANNER FALLBACK
  // ========================================

  if (!currentBanner) {
    return (
      <section
        className={`
          ruby-hero-slider
          bg-[#0D0D0D]
          text-center text-white
          ${className}
        `}
      >
        <div
          className="
            ruby-hero-viewport
            flex items-center
            justify-center
          "
        >
          <div
            className="
              ruby-hero-content
              mx-auto flex w-full
              max-w-2xl flex-col
              items-center justify-center
              px-6
            "
          >
            <Crown
              size={36}
              strokeWidth={1.3}
              className="
                mb-4 text-[#D4A64E]
              "
            />

            <p
              className="
                mb-3 text-xs
                uppercase
                tracking-[0.25em]
                text-[#D4A64E]
              "
            >
              Welcome to Ruby Watch
            </p>

            <h1 className="ruby-hero-title">
              Timeless Style. Everyday Elegance.
            </h1>

            <p
              className="
                ruby-hero-description
                mx-auto mt-4 max-w-lg
                text-gray-300
              "
            >
              Discover premium watches and
              lifestyle accessories for every
              occasion.
            </p>

            <Link
              href="/watches"
              className="
                ruby-hero-button
                mt-5 inline-flex
                items-center gap-2
                rounded-md
                bg-[#D4A64E]
                font-semibold
                text-black
                transition-colors
                hover:bg-[#E5BB70]
              "
            >
              Explore Collection

              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ========================================
  // DYNAMIC STYLES
  // ========================================

  const alignment =
    currentBanner.textAlign ?? "left";

  const isDark =
    currentBanner.theme !== "light";

  const overlayOpacity = Math.min(
    1,
    Math.max(
      0,
      currentBanner.overlayOpacity ?? 0.4,
    ),
  );

  const alignmentClasses = {
    left: "items-start text-left",

    center: "items-center text-center",

    right: "items-end text-right",
  };

  const containerAlignment = {
    left: "justify-start",

    center: "justify-center",

    right: "justify-end",
  };

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <section
      aria-label="Ruby Watch collections"
      aria-roledescription="carousel"
      onMouseEnter={() =>
        setIsHovered(true)
      }
      onMouseLeave={() =>
        setIsHovered(false)
      }
      onFocusCapture={() =>
        setIsFocused(true)
      }
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          setIsFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();

          previousSlide();
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();

          nextSlide();
        }
      }}
      className={`
        ruby-hero-slider
        relative isolate w-full
        overflow-hidden
        bg-[#0D0D0D]
        ${className}
      `}
    >
      {/* ==================================
          RESPONSIVE SLIDER VIEWPORT
      ================================== */}

      <div
        id={sliderId}
        className="
          ruby-hero-viewport
          relative w-full
        "
      >
        {/* =================================
            BANNER BACKGROUND
        ================================= */}

        <AnimatePresence
          mode="sync"
          initial={false}
        >
          <motion.div
            key={currentBanner.id}
            initial={
              reducedMotion
                ? false
                : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion
                ? 0
                : 0.7,
            }}
            className="absolute inset-0"
          >
            {/* ============================
                DESKTOP BANNER IMAGE
            ============================ */}

            <div
              className={
                currentBanner.mobileImage
                  ? "absolute inset-0 hidden md:block"
                  : "absolute inset-0"
              }
            >
              <SafeImage
                src={currentBanner.image}
                alt={currentBanner.title}
                fill
                priority={safeIndex === 0}
                sizes="100vw"
                objectFit="cover"
                rounded="none"
                showSkeleton={false}
                showFallbackText={false}
                containerClassName="
                  h-full w-full
                "
              />
            </div>

            {/* ============================
                MOBILE BANNER IMAGE
            ============================ */}

            {currentBanner.mobileImage && (
              <div
                className="
                  absolute inset-0
                  md:hidden
                "
              >
                <SafeImage
                  src={currentBanner.mobileImage}
                  alt={currentBanner.title}
                  fill
                  priority={safeIndex === 0}
                  sizes="100vw"
                  objectFit="cover"
                  rounded="none"
                  showSkeleton={false}
                  showFallbackText={false}
                  containerClassName="
                    h-full w-full
                  "
                />
              </div>
            )}

            {/* ============================
                IMAGE OVERLAY
            ============================ */}

            <div
              className="
                pointer-events-none
                absolute inset-0
              "
              style={{
                backgroundColor: isDark
                  ? `rgba(0,0,0,${overlayOpacity})`
                  : `rgba(255,255,255,${overlayOpacity})`,
              }}
            />

            {/* ============================
                GRADIENT OVERLAY
            ============================ */}

            <div
              className={`
                pointer-events-none
                absolute inset-0

                ${
                  isDark
                    ? alignment === "right"
                      ? "bg-gradient-to-l from-black/70 to-transparent"
                      : alignment === "center"
                        ? "bg-black/20"
                        : "bg-gradient-to-r from-black/70 to-transparent"
                    : ""
                }
              `}
            />
          </motion.div>
        </AnimatePresence>

        {/* =================================
            RESPONSIVE BANNER CONTENT
        ================================= */}

        <div
          className={`
            ruby-hero-content
            relative z-10
            mx-auto flex
            w-full max-w-[1440px]
            items-center
            px-6
            sm:px-12
            lg:px-20

            ${containerAlignment[alignment]}
          `}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentBanner.id}
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 15,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: reducedMotion
                  ? 0
                  : -8,
              }}
              transition={{
                duration: reducedMotion
                  ? 0
                  : 0.4,
              }}
              className={`
                flex w-full
                max-w-[650px]
                flex-col

                ${alignmentClasses[alignment]}

                ${
                  isDark
                    ? "text-white"
                    : "text-[#0D0D0D]"
                }
              `}
            >
              {/* ==========================
                  BRAND LABEL
              ========================== */}

              <div
                className={`
                  mb-3 inline-flex
                  items-center gap-2

                  ${
                    isDark
                      ? "text-[#D4A64E]"
                      : "text-[#800020]"
                  }
                `}
              >
                <Crown
                  size={17}
                  strokeWidth={1.5}
                />

                <span
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.2em]
                    sm:text-[11px]
                  "
                >
                  Ruby Watch Collection
                </span>
              </div>

              {/* ==========================
                  BANNER SUBTITLE
              ========================== */}

              {currentBanner.subtitle && (
                <p
                  className="
                    mb-2
                    text-[11px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                    sm:text-xs
                  "
                >
                  {currentBanner.subtitle}
                </p>
              )}

              {/* ==========================
                  MAIN HEADING
              ========================== */}

              <h1 className="ruby-hero-title">
                {currentBanner.title}
              </h1>

              {/* ==========================
                  GOLD DIVIDER
              ========================== */}

              <div
                className="
                  my-3 h-[2px]
                  w-12 bg-[#D4A64E]
                  sm:my-4
                "
              />

              {/* ==========================
                  DESCRIPTION
              ========================== */}

              {currentBanner.description && (
                <p
                  className={`
                    ruby-hero-description
                    max-w-lg

                    ${
                      isDark
                        ? "text-white/85"
                        : "text-gray-700"
                    }
                  `}
                >
                  {currentBanner.description}
                </p>
              )}

              {/* ==========================
                  ACTION BUTTONS
              ========================== */}

              {(currentBanner.buttonLink ||
                currentBanner.secondaryButtonLink) && (
                <div
                  className={`
                    ruby-hero-actions

                    ${containerAlignment[alignment]}
                  `}
                >
                  {/* PRIMARY BUTTON */}

                  {currentBanner.buttonLink && (
                    <Link
                      href={currentBanner.buttonLink}
                      className="
                        ruby-hero-button
                        group inline-flex
                        items-center
                        justify-center gap-2
                        rounded-md
                        bg-[#D4A64E]
                        font-semibold
                        text-[#0D0D0D]
                        transition-colors
                        hover:bg-[#E5BB70]
                      "
                    >
                      {currentBanner.buttonText ??
                        "Shop Now"}

                      <ArrowRight
                        size={16}
                        className="
                          transition-transform
                          group-hover:translate-x-1
                          motion-reduce:transform-none
                        "
                      />
                    </Link>
                  )}

                  {/* SECONDARY BUTTON */}

                  {currentBanner.secondaryButtonLink && (
                    <Link
                      href={
                        currentBanner.secondaryButtonLink
                      }
                      className={`
                        ruby-hero-button
                        inline-flex
                        items-center
                        justify-center
                        rounded-md border
                        font-semibold
                        transition-colors

                        ${
                          isDark
                            ? "border-white/70 text-white hover:bg-white hover:text-black"
                            : "border-[#800020] text-[#800020] hover:bg-[#800020] hover:text-white"
                        }
                      `}
                    >
                      {currentBanner.secondaryButtonText ??
                        "Explore More"}
                    </Link>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ==================================
          PREVIOUS & NEXT ARROWS
      ================================== */}

      {showArrows && totalBanners > 1 && (
        <>
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous banner"
            aria-controls={sliderId}
            className="
              absolute left-3 top-1/2
              z-20 hidden h-9 w-9
              -translate-y-1/2
              items-center justify-center
              rounded-full
              border border-white/30
              bg-black/30
              text-white
              backdrop-blur-md
              transition-colors
              hover:bg-[#800020]
              lg:flex
            "
          >
            <ChevronLeft size={19} />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banner"
            aria-controls={sliderId}
            className="
              absolute right-3 top-1/2
              z-20 hidden h-9 w-9
              -translate-y-1/2
              items-center justify-center
              rounded-full
              border border-white/30
              bg-black/30
              text-white
              backdrop-blur-md
              transition-colors
              hover:bg-[#800020]
              lg:flex
            "
          >
            <ChevronRight size={19} />
          </button>
        </>
      )}

      {/* ==================================
          BOTTOM SLIDER CONTROLS
      ================================== */}

      {totalBanners > 1 && (
        <div
          className="
            absolute inset-x-0 bottom-3
            z-20 mx-auto
            grid max-w-[1440px]
            grid-cols-[1fr_auto_1fr]
            items-center
            gap-2 px-4
            sm:px-12 lg:px-20
          "
        >
          {/* ==============================
              SLIDE COUNTER
          ============================== */}

          <div className="justify-self-start">
            {showCounter && (
              <div
                className="
                  flex items-center gap-1.5
                  rounded-full bg-black/40
                  px-3 py-1.5 text-white
                  backdrop-blur-sm
                "
              >
                <span
                  className="
                    text-xs font-semibold
                    text-[#D4A64E]
                  "
                >
                  {String(safeIndex + 1).padStart(
                    2,
                    "0",
                  )}
                </span>

                <span className="text-white/50">
                  /
                </span>

                <span className="text-[11px]">
                  {String(totalBanners).padStart(
                    2,
                    "0",
                  )}
                </span>
              </div>
            )}
          </div>

          {/* ==============================
              NAVIGATION DOTS
          ============================== */}

          <div className="justify-self-center">
            {showDots && (
              <div
                className="
                  flex max-w-[45vw]
                  items-center
                  justify-center gap-1.5
                  overflow-x-auto
                  hide-scrollbar
                "
              >
                {activeBanners.map(
                  (banner, index) => (
                    <button
                      key={banner.id}
                      type="button"
                      onClick={() =>
                        goToSlide(index)
                      }
                      aria-label={`Go to banner ${index + 1}`}
                      aria-current={
                        safeIndex === index
                          ? "true"
                          : undefined
                      }
                      className={`
                        flex h-7 shrink-0
                        items-center
                        justify-center
                        transition-all

                        ${
                          safeIndex === index
                            ? "w-7"
                            : "w-3"
                        }
                      `}
                    >
                      <span
                        className={`
                          h-1.5 w-full
                          rounded-full
                          transition-colors

                          ${
                            safeIndex === index
                              ? "bg-[#D4A64E]"
                              : "bg-white/60 hover:bg-white"
                          }
                        `}
                      />
                    </button>
                  ),
                )}
              </div>
            )}
          </div>

          {/* ==============================
              PLAY / PAUSE
          ============================== */}

          <div className="justify-self-end">
            {showPauseButton &&
              autoPlay &&
              !reducedMotion && (
                <button
                  type="button"
                  onClick={() =>
                    setIsPaused(
                      (previous) => !previous,
                    )
                  }
                  aria-label={
                    isPaused
                      ? "Play banner slideshow"
                      : "Pause banner slideshow"
                  }
                  className="
                    flex h-8 w-8
                    items-center
                    justify-center
                    rounded-full
                    border border-white/30
                    bg-black/40 text-white
                    backdrop-blur-sm
                    transition-colors
                    hover:bg-[#800020]
                  "
                >
                  {isPaused ? (
                    <Play size={14} />
                  ) : (
                    <Pause size={14} />
                  )}
                </button>
              )}
          </div>
        </div>
      )}

      {/* ==================================
          AUTOPLAY PROGRESS BAR
      ================================== */}

      {showProgress && shouldPlay && (
        <div
          className="
            absolute inset-x-0 bottom-0
            z-20 h-[2px]
            bg-white/20
          "
        >
          <motion.div
            key={currentBanner.id}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: slideDuration / 1000,
              ease: "linear",
            }}
            className="
              h-full bg-[#D4A64E]
            "
          />
        </div>
      )}

      {/* ==================================
          SCREEN READER STATUS
      ================================== */}

      <span
        className="sr-only"
        aria-live={
          shouldPlay ? "off" : "polite"
        }
      >
        Banner {safeIndex + 1} of {totalBanners}:
        {" "}
        {currentBanner.title}
      </span>
    </section>
  );
}

export default HeroSlider;