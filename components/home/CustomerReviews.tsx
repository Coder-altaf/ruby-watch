"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  UserRound,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export interface CustomerReview {
  id: string | number;

  name?: string;
  customerName?: string;
  userName?: string;

  title?: string;
  review?: string;
  comment?: string;
  message?: string;
  description?: string;

  rating: number;

  image?: string;
  avatar?: string;

  location?: string;
  productName?: string;

  date?: string;
  createdAt?: string;

  verified?: boolean;
  isVerified?: boolean;
  verifiedPurchase?: boolean;

  isActive?: boolean;
  sortOrder?: number;
}

export interface CustomerReviewsProps {
  reviews?: CustomerReview[];

  title?: string;
  subtitle?: string;
  description?: string;

  limit?: number;

  autoPlay?: boolean;
  interval?: number;

  showArrows?: boolean;
  showDots?: boolean;

  showTitle?: boolean;
  showDescription?: boolean;

  showRating?: boolean;
  showAvatar?: boolean;
  showVerified?: boolean;

  animated?: boolean;

  background?: "white" | "cream";

  spacing?: "small" | "medium" | "large";

  className?: string;
}

// ==========================================
// SPACING CONFIGURATION
// ==========================================

const spacingClasses = {
  small: "py-6 sm:py-8",

  medium: "py-10 sm:py-12",

  large: "py-12 sm:py-16 lg:py-20",
};

// ==========================================
// PREPARE CUSTOMER REVIEWS
// ==========================================

export function prepareCustomerReviews(
  reviews: CustomerReview[],
  limit = 8,
): CustomerReview[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.floor(limit))
    : 8;

  const activeReviews = reviews.filter(
    (review) => review.isActive !== false,
  );

  const uniqueReviews = Array.from(
    new Map(
      activeReviews.map((review) => [review.id, review]),
    ).values(),
  );

  return uniqueReviews
    .sort(
      (a, b) =>
        (a.sortOrder ?? 999) - (b.sortOrder ?? 999),
    )
    .slice(0, safeLimit);
}

// ==========================================
// CUSTOMER AVATAR
// ==========================================

interface CustomerAvatarProps {
  avatar?: string;
  customerName: string;
}

function CustomerAvatar({
  avatar,
  customerName,
}: CustomerAvatarProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className="
        relative flex h-12 w-12 shrink-0
        items-center justify-center
        overflow-hidden rounded-full
        border border-[#D4A64E]/30
        bg-[#F5F1EC]
      "
    >
      {avatar && !imageError ? (
        <Image
          src={avatar}
          alt={customerName}
          width={48}
          height={48}
          loading="lazy"
          unoptimized
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <UserRound
          size={23}
          strokeWidth={1.5}
          className="text-[#800020]"
        />
      )}
    </div>
  );
}

// ==========================================
// REVIEW CARD TYPES
// ==========================================

export interface CustomerReviewCardProps {
  review: CustomerReview;

  showRating?: boolean;
  showAvatar?: boolean;
  showVerified?: boolean;
}

// ==========================================
// REVIEW CARD
// ==========================================

export function CustomerReviewCard({
  review,
  showRating = true,
  showAvatar = true,
  showVerified = true,
}: CustomerReviewCardProps) {
  const customerName =
    review.customerName ||
    review.name ||
    review.userName ||
    "Customer";

  const reviewText =
    review.review ||
    review.comment ||
    review.message ||
    review.description ||
    "";

  const verified =
    review.isVerified ??
    review.verified ??
    review.verifiedPurchase ??
    false;

  const rating = Number.isFinite(review.rating)
    ? Math.max(0, Math.min(5, review.rating))
    : 0;

  const avatar = review.avatar || review.image;

  return (
    <article
      className="
        relative flex h-full flex-col
        overflow-hidden rounded-2xl
        border border-gray-200
        bg-white p-6
        shadow-sm
        transition-all duration-300
        hover:border-[#D4A64E]/50
        hover:shadow-lg
        sm:p-8
      "
    >
      {/* Decorative Quote */}

      <Quote
        size={64}
        strokeWidth={1}
        aria-hidden="true"
        className="
          pointer-events-none
          absolute right-5 top-5
          text-[#D4A64E]/10
        "
      />

      {/* Star Rating */}

      {showRating && (
        <div
          aria-label={`${rating} out of 5 stars`}
          className="mb-5 flex items-center gap-1"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              size={19}
              aria-hidden="true"
              className={
                index < Math.round(rating)
                  ? "fill-[#D4A64E] text-[#D4A64E]"
                  : "fill-gray-100 text-gray-300"
              }
            />
          ))}

          <span
            className="
              ml-2 text-xs font-semibold
              text-gray-500
            "
          >
            {rating.toFixed(1)}
          </span>
        </div>
      )}

      {/* Review Title */}

      {review.title && (
        <h3
          className="
            relative mb-3
            text-lg font-semibold
            text-[#0D0D0D]
          "
        >
          {review.title}
        </h3>
      )}

      {/* Review Description */}

      <p
        className="
          relative flex-1
          text-sm leading-7
          text-gray-600
        "
      >
        {reviewText}
      </p>

      {/* Product Information */}

      {review.productName && (
        <p
          className="
            mt-4 text-xs
            font-medium text-[#800020]
          "
        >
          Purchased: {review.productName}
        </p>
      )}

      {/* Customer Information */}

      <div
        className="
          mt-6 flex items-center
          gap-4 border-t
          border-gray-100 pt-5
        "
      >
        {/* Customer Avatar */}

        {showAvatar && (
          <CustomerAvatar
            key={avatar || "default-avatar"}
            avatar={avatar}
            customerName={customerName}
          />
        )}

        {/* Customer Details */}

        <div className="min-w-0 flex-1">
          <h4
            className="
              truncate text-sm
              font-semibold text-[#0D0D0D]
            "
          >
            {customerName}
          </h4>

          {review.location && (
            <p className="mt-1 text-xs text-gray-500">
              {review.location}
            </p>
          )}

          {showVerified && verified && (
            <div
              className="
                mt-1 flex items-center
                gap-1 text-xs
                font-medium text-green-600
              "
            >
              <BadgeCheck size={14} />

              Verified Purchase
            </div>
          )}
        </div>

        {/* Review Date */}

        {(review.date || review.createdAt) && (
          <span
            className="
              shrink-0 text-[10px]
              text-gray-400
            "
          >
            {review.date || review.createdAt}
          </span>
        )}
      </div>
    </article>
  );
}

// ==========================================
// MAIN CUSTOMER REVIEWS COMPONENT
// ==========================================

export function CustomerReviews({
  reviews = [],

  title = "What Our Customers Say",

  subtitle = "Customer Testimonials",

  description =
    "Discover what our customers love about Ruby Watch.",

  limit = 8,

  autoPlay = true,

  interval = 5000,

  showArrows = true,

  showDots = true,

  showTitle = true,

  showDescription = true,

  showRating = true,

  showAvatar = true,

  showVerified = true,

  animated = true,

  background = "cream",

  spacing = "large",

  className = "",
}: CustomerReviewsProps) {
  const reducedMotion = useReducedMotion();

  const enableAnimation = animated && !reducedMotion;

  const visibleReviews = prepareCustomerReviews(
    reviews,
    limit,
  );

  const reviewCount = visibleReviews.length;

  const [activeIndex, setActiveIndex] = useState(0);

  const [isHovered, setIsHovered] = useState(false);

  const [isFocused, setIsFocused] = useState(false);

  const [cardsPerView, setCardsPerView] = useState(1);

  const isPaused = isHovered || isFocused;

  // ========================================
  // RESPONSIVE CARDS
  // ========================================

  useEffect(() => {
    function updateCardsPerView() {
      if (window.innerWidth >= 1024) {
        setCardsPerView(3);
      } else if (window.innerWidth >= 640) {
        setCardsPerView(2);
      } else {
        setCardsPerView(1);
      }
    }

    const frameId = window.requestAnimationFrame(
      updateCardsPerView,
    );

    window.addEventListener(
      "resize",
      updateCardsPerView,
    );

    return () => {
      window.cancelAnimationFrame(frameId);

      window.removeEventListener(
        "resize",
        updateCardsPerView,
      );
    };
  }, []);

  // ========================================
  // SAFE PAGE CALCULATION
  // ========================================

  const pageCount = Math.max(
    1,
    Math.ceil(reviewCount / cardsPerView),
  );

  const currentPage = Math.max(
    0,
    Math.min(activeIndex, pageCount - 1),
  );

  // ========================================
  // CAROUSEL NAVIGATION
  // ========================================

  function nextSlide() {
    setActiveIndex((previous) => {
      const safePage = Math.min(
        previous,
        pageCount - 1,
      );

      return (safePage + 1) % pageCount;
    });
  }

  function previousSlide() {
    setActiveIndex((previous) => {
      const safePage = Math.min(
        previous,
        pageCount - 1,
      );

      return (
        (safePage - 1 + pageCount) % pageCount
      );
    });
  }

  // ========================================
  // AUTO PLAY
  // ========================================

  useEffect(() => {
    if (
      !autoPlay ||
      isPaused ||
      pageCount <= 1 ||
      reducedMotion
    ) {
      return;
    }

    const safeInterval = Number.isFinite(interval)
      ? Math.max(2000, interval)
      : 5000;

    const timer = window.setInterval(() => {
      if (document.hidden) return;

      setActiveIndex((previous) => {
        const safePage = Math.min(
          previous,
          pageCount - 1,
        );

        return (safePage + 1) % pageCount;
      });
    }, safeInterval);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    autoPlay,
    interval,
    isPaused,
    pageCount,
    reducedMotion,
  ]);

  // ========================================
  // CURRENT REVIEWS
  // ========================================

  const startIndex = currentPage * cardsPerView;

  const currentReviews = visibleReviews.slice(
    startIndex,
    startIndex + cardsPerView,
  );

  // ========================================
  // EMPTY STATE
  // ========================================

  if (reviewCount === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className={`
        relative w-full overflow-hidden

        ${
          background === "cream"
            ? "bg-[#F5F1EC]"
            : "bg-white"
        }

        ${spacingClasses[spacing]}

        ${className}
      `}
    >
      <div
        className="
          mx-auto max-w-[1440px]
          px-4 sm:px-6 lg:px-8
        "
      >
        {/* ==================================
            SECTION HEADING
        ================================== */}

        {(showTitle || showDescription) && (
          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,
                    y: 20,
                  }
                : false
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: enableAnimation ? 0.5 : 0,
            }}
            className="
              mx-auto mb-10
              max-w-2xl text-center
              sm:mb-12
            "
          >
            {showTitle && (
              <>
                {subtitle && (
                  <p
                    className="
                      mb-3 text-xs
                      font-semibold uppercase
                      tracking-[0.2em]
                      text-[#800020]
                    "
                  >
                    {subtitle}
                  </p>
                )}

                <h2
                  className="
                    font-serif text-3xl
                    font-semibold
                    text-[#0D0D0D]
                    sm:text-4xl
                    lg:text-5xl
                  "
                >
                  {title}
                </h2>

                <div
                  className="
                    mx-auto mt-4
                    h-0.5 w-16
                    bg-[#D4A64E]
                  "
                />
              </>
            )}

            {showDescription && description && (
              <p
                className="
                  mt-4 text-sm
                  leading-7 text-gray-600
                  sm:text-base
                "
              >
                {description}
              </p>
            )}
          </motion.div>
        )}

        {/* ==================================
            REVIEWS CAROUSEL
        ================================== */}

        <div
          className="relative"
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
        >
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={`${currentPage}-${cardsPerView}`}
              initial={
                enableAnimation
                  ? {
                      opacity: 0,
                      x: 20,
                    }
                  : false
              }
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: enableAnimation ? 0 : 1,
                x: enableAnimation ? -20 : 0,
              }}
              transition={{
                duration: enableAnimation ? 0.3 : 0,
              }}
              className="
                grid grid-cols-1
                items-stretch gap-5
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {currentReviews.map((review) => (
                <CustomerReviewCard
                  key={review.id}
                  review={review}
                  showRating={showRating}
                  showAvatar={showAvatar}
                  showVerified={showVerified}
                />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* ==================================
              CAROUSEL ARROWS
          ================================== */}

          {showArrows && pageCount > 1 && (
            <div
              className="
                mt-8 flex items-center
                justify-center gap-3
              "
            >
              {/* Previous Button */}

              <button
                type="button"
                onClick={previousSlide}
                aria-label="Previous reviews"
                className="
                  flex h-11 w-11
                  items-center justify-center
                  rounded-full
                  border border-[#D4A64E]/40
                  bg-white
                  text-[#800020]
                  transition-all
                  hover:border-[#800020]
                  hover:bg-[#800020]
                  hover:text-white
                  focus-visible:outline-2
                  focus-visible:outline-[#800020]
                "
              >
                <ChevronLeft size={21} />
              </button>

              {/* Page Counter */}

              <span
                className="
                  min-w-12 text-center
                  text-xs font-medium
                  text-gray-500
                "
              >
                {currentPage + 1} / {pageCount}
              </span>

              {/* Next Button */}

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next reviews"
                className="
                  flex h-11 w-11
                  items-center justify-center
                  rounded-full
                  border border-[#D4A64E]/40
                  bg-white
                  text-[#800020]
                  transition-all
                  hover:border-[#800020]
                  hover:bg-[#800020]
                  hover:text-white
                  focus-visible:outline-2
                  focus-visible:outline-[#800020]
                "
              >
                <ChevronRight size={21} />
              </button>
            </div>
          )}

          {/* ==================================
              CAROUSEL DOTS
          ================================== */}

          {showDots && pageCount > 1 && (
            <div
              className="
                mt-5 flex flex-wrap
                items-center
                justify-center gap-2
              "
            >
              {Array.from({
                length: pageCount,
              }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Go to review page ${index + 1}`}
                  aria-current={
                    currentPage === index
                      ? "true"
                      : undefined
                  }
                  className={`
                    h-2.5 rounded-full
                    transition-all
                    duration-300

                    ${
                      currentPage === index
                        ? "w-7 bg-[#800020]"
                        : "w-2.5 bg-gray-300 hover:bg-[#D4A64E]"
                    }
                  `}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CustomerReviews;