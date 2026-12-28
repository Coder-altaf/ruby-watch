"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export interface AnnouncementBarItem {
  id: string | number;
  message: string;
  href?: string;
  isActive?: boolean;
}

export interface AnnouncementBarProps {
  announcements?: AnnouncementBarItem[];
  autoPlay?: boolean;
  interval?: number;
  showArrows?: boolean;
  showCloseButton?: boolean;
  showIcon?: boolean;
  className?: string;
}

// ==========================================
// DEFAULT ANNOUNCEMENTS
// ==========================================

const defaultAnnouncements: AnnouncementBarItem[] = [
  {
    id: "announcement-01",
    message: "Discover Our Premium Watch Collection",
    isActive: true,
  },
  {
    id: "announcement-02",
    message: "Explore the Latest Arrivals",
    isActive: true,
  },
  {
    id: "announcement-03",
    message: "Shop Your Favourite Lifestyle Accessories",
    isActive: true,
  },
];

// ==========================================
// MAIN COMPONENT
// ==========================================

export function AnnouncementBar({
  announcements = defaultAnnouncements,
  autoPlay = true,
  interval = 5000,
  showArrows = true,
  showCloseButton = true,
  showIcon = true,
  className = "",
}: AnnouncementBarProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const [isVisible, setIsVisible] = useState(true);

  const [isHovered, setIsHovered] = useState(false);

  const [isFocused, setIsFocused] = useState(false);

  const prefersReducedMotion = useReducedMotion();

  // ========================================
  // ACTIVE ANNOUNCEMENTS
  // ========================================

  const activeAnnouncements = announcements.filter(
    (item) =>
      item.isActive !== false &&
      item.message.trim().length > 0,
  );

  const totalAnnouncements = activeAnnouncements.length;

  const safeIndex =
    totalAnnouncements > 0
      ? activeIndex % totalAnnouncements
      : 0;

  const currentAnnouncement =
    activeAnnouncements[safeIndex];

  const safeInterval = Number.isFinite(interval)
    ? Math.max(3000, interval)
    : 5000;

  // ========================================
  // PREVIOUS ANNOUNCEMENT
  // ========================================

  function handlePrevious() {
    if (totalAnnouncements <= 1) return;

    setActiveIndex(
      (previous) =>
        ((previous % totalAnnouncements) -
          1 +
          totalAnnouncements) %
        totalAnnouncements,
    );
  }

  // ========================================
  // NEXT ANNOUNCEMENT
  // ========================================

  function handleNext() {
    if (totalAnnouncements <= 1) return;

    setActiveIndex(
      (previous) =>
        (previous + 1) % totalAnnouncements,
    );
  }

  // ========================================
  // AUTOMATIC ROTATION
  // ========================================

  useEffect(() => {
    if (
      !autoPlay ||
      !isVisible ||
      isHovered ||
      isFocused ||
      prefersReducedMotion ||
      totalAnnouncements <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex(
        (previous) =>
          (previous + 1) % totalAnnouncements,
      );
    }, safeInterval);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    autoPlay,
    isVisible,
    isHovered,
    isFocused,
    prefersReducedMotion,
    totalAnnouncements,
    safeInterval,
  ]);

  // ========================================
  // EMPTY ANNOUNCEMENTS
  // ========================================

  if (!currentAnnouncement) {
    return null;
  }

  // ========================================
  // SHARED BUTTON STYLE
  // ========================================

  const buttonClassName = `
    flex h-7 w-7 shrink-0
    items-center justify-center
    rounded-full
    text-white/80
    transition-colors duration-200
    hover:bg-white/10
    hover:text-white
    focus-visible:outline-2
    focus-visible:outline-[#D4AF37]
  `;

  // ========================================
  // ANNOUNCEMENT CONTENT
  // ========================================

  const announcementContent = (
    <span
      className="
        inline-flex max-w-full min-w-0
        items-center justify-center
        gap-1.5
      "
    >
      {showIcon && (
        <Sparkles
          size={12}
          aria-hidden="true"
          className="shrink-0 text-[#D4AF37]"
        />
      )}

      <span className="min-w-0 break-words">
        {currentAnnouncement.message}
      </span>
    </span>
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <motion.section
          aria-label="Store announcements"
          initial={false}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { height: 0, opacity: 0 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.2,
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget,
              )
            ) {
              setIsFocused(false);
            }
          }}
          className={`
            relative w-full min-w-0
            overflow-hidden
            bg-[#F0EAE2]
            ${className}
          `}
        >
          {/* FLOATING CONTAINER */}

          <div
            className="
              mx-auto w-full max-w-[1440px]
              px-2.5 pt-1
              sm:px-5
              lg:px-8
            "
          >
            <div
              className="
                relative flex min-h-[28px]
                w-full min-w-0
                items-center justify-center
                gap-0.5
                rounded-lg
                bg-[#800020]
                px-1 text-white
                sm:gap-1 sm:px-2
              "
            >
              {/* PREVIOUS BUTTON */}

              {showArrows &&
                totalAnnouncements > 1 && (
                  <button
                    type="button"
                    aria-label="Previous announcement"
                    onClick={handlePrevious}
                    className={buttonClassName}
                  >
                    <ChevronLeft size={14} />
                  </button>
                )}

              {/* ANNOUNCEMENT MESSAGE */}

              <div
                aria-live={
                  autoPlay &&
                  !prefersReducedMotion &&
                  !isFocused &&
                  !isHovered
                    ? "off"
                    : "polite"
                }
                className="
                  min-w-0 flex-1
                  overflow-hidden
                  text-center
                "
              >
                <AnimatePresence
                  mode="wait"
                  initial={false}
                >
                  <motion.div
                    key={currentAnnouncement.id}
                    initial={
                      prefersReducedMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 5,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: prefersReducedMotion ? 0 : -5,
                    }}
                    transition={{
                      duration: prefersReducedMotion
                        ? 0
                        : 0.15,
                    }}
                    className="
                      py-1
                      text-[10px]
                      font-medium
                      leading-tight
                      tracking-normal
                      sm:text-[11px]
                      lg:text-xs
                    "
                  >
                    {currentAnnouncement.href ? (
                      <Link
                        href={currentAnnouncement.href}
                        className="
                          transition-colors
                          hover:text-[#D4AF37]
                          focus-visible:underline
                        "
                      >
                        {announcementContent}
                      </Link>
                    ) : (
                      announcementContent
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* NEXT BUTTON */}

              {showArrows &&
                totalAnnouncements > 1 && (
                  <button
                    type="button"
                    aria-label="Next announcement"
                    onClick={handleNext}
                    className={buttonClassName}
                  >
                    <ChevronRight size={14} />
                  </button>
                )}

              {/* CLOSE BUTTON */}

              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close announcement bar"
                  onClick={() => setIsVisible(false)}
                  className={buttonClassName}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default AnnouncementBar;