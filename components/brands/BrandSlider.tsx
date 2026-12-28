"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

import BrandCard from "./BrandCard";

import type { BrandGridItem } from "./BrandGrid";

// ==========================================
// TYPES
// ==========================================

export interface BrandSliderProps {
  items: BrandGridItem[];

  title?: string;
  subtitle?: string;
  description?: string;

  limit?: number;

  featuredOnly?: boolean;

  autoPlay?: boolean;
  autoPlayInterval?: number;

  showTitle?: boolean;
  showDescription?: boolean;
  showViewAll?: boolean;
  showNavigation?: boolean;
  showProgress?: boolean;
  showProductCount?: boolean;

  animated?: boolean;
  className?: string;
}

// ==========================================
// BRAND SLIDER
// ==========================================

export default function BrandSlider({
  items,

  title = "Shop by Brand",

  subtitle = "Trusted Names",

  description = "Explore collections from your favourite brands.",

  limit = 12,

  featuredOnly = false,

  autoPlay = true,

  autoPlayInterval = 3500,

  showTitle = true,
  showDescription = true,
  showViewAll = true,
  showNavigation = true,
  showProgress = true,
  showProductCount = false,

  animated = true,
  className = "",
}: BrandSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const [canScrollRight, setCanScrollRight] = useState(false);

  const [progress, setProgress] = useState(0);

  const [isHovered, setIsHovered] = useState(false);

  const [isFocused, setIsFocused] = useState(false);

  const [isTouching, setIsTouching] = useState(false);

  const [isPaused, setIsPaused] = useState(false);

  // ========================================
  // FILTER ACTIVE BRANDS
  // ========================================

  const brands = useMemo(() => {
    const unique = new Map<string, BrandGridItem>();

    for (const item of items) {
      if (!item.brand.isActive) {
        continue;
      }

      if (featuredOnly && !item.brand.isFeatured) {
        continue;
      }

      if (!unique.has(item.brand.id)) {
        unique.set(item.brand.id, item);
      }
    }

    const safeLimit = Number.isFinite(limit)
      ? Math.max(0, Math.floor(limit))
      : 12;

    return Array.from(unique.values())
      .sort(
        (a, b) =>
          a.brand.sortOrder - b.brand.sortOrder ||
          a.brand.name.localeCompare(b.brand.name),
      )
      .slice(0, safeLimit);
  }, [items, featuredOnly, limit]);

  // ========================================
  // UPDATE SLIDER STATUS
  // ========================================

  const updateScrollStatus = useCallback(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    const maxScroll = Math.max(0, slider.scrollWidth - slider.clientWidth);

    const currentScroll = Math.max(0, slider.scrollLeft);

    setCanScrollLeft(currentScroll > 5);

    setCanScrollRight(currentScroll < maxScroll - 5);

    setProgress(
      maxScroll > 0 ? Math.min(100, (currentScroll / maxScroll) * 100) : 0,
    );
  }, []);

  // ========================================
  // GET SCROLL DISTANCE
  // ========================================

  const getScrollDistance = useCallback(() => {
    const slider = sliderRef.current;

    if (!slider) return 0;

    const firstCard = slider.firstElementChild;

    if (!firstCard) {
      return slider.clientWidth;
    }

    const styles = window.getComputedStyle(slider);

    const gap = parseFloat(styles.columnGap) || 0;

    return firstCard.getBoundingClientRect().width + gap;
  }, []);

  // ========================================
  // SCROLL LEFT / RIGHT
  // ========================================

  const scrollSlider = useCallback(
    (direction: "left" | "right") => {
      const slider = sliderRef.current;

      if (!slider) return;

      const distance = getScrollDistance();

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      slider.scrollBy({
        left: direction === "left" ? -distance : distance,

        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [getScrollDistance],
  );

  // ========================================
  // SCROLL AND RESIZE EVENTS
  // ========================================

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    updateScrollStatus();

    slider.addEventListener("scroll", updateScrollStatus, { passive: true });

    window.addEventListener("resize", updateScrollStatus);

    const observer = new ResizeObserver(updateScrollStatus);

    observer.observe(slider);

    for (const child of Array.from(slider.children)) {
      observer.observe(child);
    }

    return () => {
      slider.removeEventListener("scroll", updateScrollStatus);

      window.removeEventListener("resize", updateScrollStatus);

      observer.disconnect();
    };
  }, [brands, updateScrollStatus]);

  // ========================================
  // AUTO PLAY
  // ========================================

  useEffect(() => {
    if (
      !autoPlay ||
      isPaused ||
      isHovered ||
      isFocused ||
      isTouching ||
      brands.length <= 1
    ) {
      return;
    }

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const interval = Math.max(
      1500,
      Number.isFinite(autoPlayInterval) ? autoPlayInterval : 3500,
    );

    const timer = window.setInterval(() => {
      if (document.hidden || motionPreference.matches) {
        return;
      }

      const slider = sliderRef.current;

      if (!slider) return;

      const maxScroll = slider.scrollWidth - slider.clientWidth;

      if (maxScroll <= 5) {
        return;
      }

      const reachedEnd = slider.scrollLeft >= maxScroll - 5;

      if (reachedEnd) {
        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        scrollSlider("right");
      }
    }, interval);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    autoPlay,
    autoPlayInterval,
    isPaused,
    isHovered,
    isFocused,
    isTouching,
    brands.length,
    scrollSlider,
  ]);

  // ========================================
  // EMPTY CHECK
  // ========================================

  if (brands.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`w-full space-y-6 py-8 sm:py-10 ${className}`}
    >
      {/* ===============================
          SECTION HEADER
      =============================== */}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          {showTitle && (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C32]">
                {subtitle}
              </p>

              <h2 className="text-2xl font-semibold text-[#0D0D0D] sm:text-3xl lg:text-4xl">
                {title}
              </h2>
            </>
          )}

          {showDescription && (
            <p className="text-sm leading-6 text-[#77716B]">{description}</p>
          )}
        </div>

        {/* HEADER ACTIONS */}

        <div className="flex flex-wrap items-center gap-3">
          {showViewAll && (
            <Link
              href="/brands"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#800020] transition-colors hover:text-[#A67C32] sm:text-sm"
            >
              View All Brands
              <ArrowRight size={17} />
            </Link>
          )}

          {/* NAVIGATION BUTTONS */}

          {showNavigation && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous brands"
                disabled={!canScrollLeft}
                onClick={() => scrollSlider("left")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DED9D3] bg-white text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#800020] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                aria-label="Next brands"
                disabled={!canScrollRight}
                onClick={() => scrollSlider("right")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DED9D3] bg-white text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#800020] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          {/* AUTOPLAY CONTROL */}

          {autoPlay && (
            <button
              type="button"
              aria-label={
                isPaused
                  ? "Resume automatic scrolling"
                  : "Pause automatic scrolling"
              }
              onClick={() => setIsPaused((previous) => !previous)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DED9D3] bg-white text-[#800020] transition-colors hover:border-[#800020]"
            >
              {isPaused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          )}
        </div>
      </div>

      {/* ===============================
          BRAND SLIDER
      =============================== */}

      <div
        ref={sliderRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setIsFocused(false);
          }
        }}
        onTouchStart={() => setIsTouching(true)}
        onTouchEnd={() => setIsTouching(false)}
        onTouchCancel={() => setIsTouching(false)}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-4 sm:gap-4 lg:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {brands.map((item, index) => (
          <div
            key={item.brand.id}
            className="w-[calc((100%-12px)/2)] shrink-0 snap-start sm:w-[calc((100%-32px)/3)] md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-80px)/5)] xl:w-[calc((100%-100px)/6)]"
          >
            <BrandCard
              brand={item.brand}
              productCount={item.productCount}
              categoryNames={item.categoryNames}
              variant="compact"
              showDescription={false}
              showCategories={false}
              showFeaturedBadge={false}
              showProductCount={showProductCount}
              animated={animated}
              index={index}
            />
          </div>
        ))}
      </div>

      {/* ===============================
          SCROLL PROGRESS
      =============================== */}

      {showProgress && (canScrollLeft || canScrollRight) && (
        <div
          role="progressbar"
          aria-label="Brand slider position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="mx-auto h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#DED9D3]"
        >
          <div
            className="h-full rounded-full bg-[#800020] transition-all duration-300"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      )}
    </section>
  );
}

export { BrandSlider };
