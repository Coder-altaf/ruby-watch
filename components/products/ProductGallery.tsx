"use client";

import { useRef, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Heart,
  ImageOff,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";
import ProductImageZoom from "./ProductImageZoom";

import type { Product, ProductVariant } from "@/types/product";

// ==========================================
// RUBY WATCH - COMPACT PRODUCT GALLERY
// ==========================================

export interface ProductGalleryProps {
  product: Product;
  selectedVariant?: ProductVariant | null;
  thumbnailPosition?: "left" | "bottom";
  enableZoom?: boolean;
  enableSwipe?: boolean;
  showThumbnails?: boolean;
  showNavigation?: boolean;
  showCounter?: boolean;
  showDiscount?: boolean;
  showWishlist?: boolean;
  isWishlisted?: boolean;
  onWishlistToggle?: () => void;
  onImageChange?: (image: string) => void;
  className?: string;
}

// ==========================================
// PRODUCT IMAGE HELPERS
// ==========================================

export function getProductGalleryImages(
  product: Product,
  selectedVariant?: ProductVariant | null,
): string[] {
  return Array.from(
    new Set(
      [selectedVariant?.image, product.image, ...(product.images ?? [])].filter(
        (image): image is string =>
          typeof image === "string" && image.trim().length > 0,
      ),
    ),
  );
}

// ==========================================
// GALLERY WRAPPER
// ==========================================

export default function ProductGallery(props: ProductGalleryProps) {
  return (
    <GalleryContent
      key={JSON.stringify([
        props.product.id,
        props.selectedVariant?.id,
        props.selectedVariant?.image,
      ])}
      {...props}
    />
  );
}

// ==========================================
// GALLERY CONTENT
// ==========================================

function GalleryContent({
  product,
  selectedVariant = null,
  thumbnailPosition = "left",
  enableZoom = true,
  enableSwipe = true,
  showThumbnails = true,
  showNavigation = true,
  showCounter = true,
  showDiscount = true,
  showWishlist = true,
  isWishlisted = false,
  onWishlistToggle,
  onImageChange,
  className = "",
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const [zoomOpen, setZoomOpen] = useState(false);

  const touchStart = useRef<number | null>(null);

  const zoomButtonRef = useRef<HTMLButtonElement>(null);

  // ========================================
  // DYNAMIC IMAGE DATA
  // ========================================

  const images = getProductGalleryImages(product, selectedVariant);

  const safeIndex = Math.min(activeIndex, Math.max(0, images.length - 1));

  const currentImage = images[safeIndex] ?? "";

  const hasMultipleImages = images.length > 1;

  const verticalThumbnails = thumbnailPosition === "left";

  const productName = selectedVariant
    ? `${product.name} - ${selectedVariant.name}`
    : product.name;

  // ========================================
  // VARIANT DISCOUNT
  // ========================================

  const price = selectedVariant?.price ?? product.price;

  const originalPrice = selectedVariant
    ? (selectedVariant.originalPrice ?? selectedVariant.price)
    : product.originalPrice;

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.floor(((originalPrice - price) / originalPrice) * 100)
      : 0;

  // ========================================
  // IMAGE NAVIGATION
  // ========================================

  const changeImage = (index: number) => {
    if (!images.length) return;

    const nextIndex = ((index % images.length) + images.length) % images.length;

    setActiveIndex(nextIndex);

    onImageChange?.(images[nextIndex]);
  };

  // ========================================
  // THUMBNAILS
  // ========================================

  const renderThumbnails = () => {
    if (!showThumbnails || !hasMultipleImages) {
      return null;
    }

    return (
      <div
        className={`
          flex min-w-0 gap-2
          overflow-x-auto pb-2

          ${
            verticalThumbnails
              ? `
                lg:max-h-[460px]
                lg:w-16 lg:shrink-0
                lg:flex-col
                lg:overflow-x-hidden
                lg:overflow-y-auto
                lg:pb-0 lg:pr-1
              `
              : ""
          }
        `}
      >
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => changeImage(index)}
            aria-label={`Select image ${index + 1}`}
            aria-pressed={safeIndex === index}
            className={`
              relative aspect-square
              w-14 shrink-0
              overflow-hidden rounded-lg
              border-2 bg-[#F5F1EC]
              transition-all
              sm:w-16

              ${verticalThumbnails ? "lg:w-full" : ""}

              ${
                safeIndex === index
                  ? "border-[#800020] shadow-sm"
                  : `
                    border-[#DED9D3]
                    hover:border-[#D4A64E]
                  `
              }
            `}
          >
            <SafeImage
              src={image}
              alt={`${productName} thumbnail ${index + 1}`}
              fill
              sizes="64px"
              className="object-contain p-1.5"
            />
          </button>
        ))}
      </div>
    );
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        min-w-0 space-y-2
        ${className}
      `}
    >
      <div
        className={`
          flex min-w-0 flex-col gap-3

          ${verticalThumbnails ? "lg:flex-row" : ""}
        `}
      >
        {/* ===============================
            THUMBNAILS
        =============================== */}

        {showThumbnails && hasMultipleImages && (
          <div
            className={`
              order-2 min-w-0

              ${verticalThumbnails ? "lg:order-1" : ""}
            `}
          >
            {renderThumbnails()}
          </div>
        )}

        {/* ===============================
            MAIN PRODUCT IMAGE
        =============================== */}

        <div
          role="group"
          aria-label="Product image gallery"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) {
              return;
            }

            if (event.key === "ArrowLeft") {
              event.preventDefault();

              changeImage(safeIndex - 1);
            }

            if (event.key === "ArrowRight") {
              event.preventDefault();

              changeImage(safeIndex + 1);
            }
          }}
          onTouchStart={(event) => {
            if (!enableSwipe) return;

            touchStart.current = event.touches[0].clientX;
          }}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
          onTouchEnd={(event) => {
            if (!enableSwipe || touchStart.current === null) {
              return;
            }

            const distance =
              touchStart.current - event.changedTouches[0].clientX;

            touchStart.current = null;

            if (distance > 50) {
              changeImage(safeIndex + 1);
            }

            if (distance < -50) {
              changeImage(safeIndex - 1);
            }
          }}
          className="
            group relative order-1
            aspect-square
            min-w-0 w-full
            max-h-[460px]
            touch-pan-y overflow-hidden
            rounded-xl
            border border-[#DED9D3]
            bg-[#F5F1EC]
            outline-none
            focus-visible:ring-2
            focus-visible:ring-[#800020]
            lg:order-2 lg:flex-1
          "
        >
          {currentImage ? (
            <SafeImage
              key={currentImage}
              src={currentImage}
              alt={productName}
              fill
              priority
              sizes="
                (max-width: 640px) 100vw,
                (max-width: 1024px) 80vw,
                460px
              "
              className="
                object-contain
                p-3 sm:p-5
                transition-transform
                duration-500
                motion-reduce:transition-none
              "
            />
          ) : (
            <div
              className="
                absolute inset-0
                flex flex-col
                items-center justify-center
                gap-2 text-[#77716B]
              "
            >
              <ImageOff size={36} />

              <p className="text-xs">No product image available</p>
            </div>
          )}

          {/* ===============================
              DISCOUNT BADGE
          =============================== */}

          {showDiscount && discount > 0 && (
            <span
              className="
                absolute left-3 top-3
                rounded-md
                bg-[#800020]
                px-2.5 py-1
                text-[11px]
                font-semibold text-white
              "
            >
              {discount}% OFF
            </span>
          )}

          {/* ===============================
              WISHLIST AND ZOOM
          =============================== */}

          <div
            className="
              absolute right-3 top-3
              flex flex-col gap-2
            "
          >
            {showWishlist && onWishlistToggle && (
              <button
                type="button"
                onClick={onWishlistToggle}
                aria-pressed={isWishlisted}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                disabled={!product.isActive && !isWishlisted}
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-full
                  border border-[#DED9D3]
                  bg-white text-[#800020]
                  shadow-sm
                  transition-all
                  hover:scale-105
                  hover:border-[#800020]
                  disabled:opacity-50
                "
              >
                <Heart
                  size={18}
                  className={isWishlisted ? "fill-current" : ""}
                />
              </button>
            )}

            {enableZoom && currentImage && (
              <button
                ref={zoomButtonRef}
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Open fullscreen image"
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-full
                  border border-[#DED9D3]
                  bg-white text-[#800020]
                  shadow-sm
                  transition-all
                  hover:scale-105
                  hover:border-[#800020]
                "
              >
                <Maximize2 size={16} />
              </button>
            )}
          </div>

          {/* ===============================
              PREVIOUS IMAGE
          =============================== */}

          {showNavigation && hasMultipleImages && (
            <button
              type="button"
              onClick={() => changeImage(safeIndex - 1)}
              aria-label="Previous product image"
              className="
                absolute left-2 top-1/2
                flex h-9 w-9
                -translate-y-1/2
                items-center justify-center
                rounded-full
                border border-[#DED9D3]
                bg-white text-[#800020]
                shadow-sm transition-colors
                hover:bg-[#800020]
                hover:text-white
              "
            >
              <ChevronLeft size={20} />
            </button>
          )}

          {/* ===============================
              NEXT IMAGE
          =============================== */}

          {showNavigation && hasMultipleImages && (
            <button
              type="button"
              onClick={() => changeImage(safeIndex + 1)}
              aria-label="Next product image"
              className="
                absolute right-2 top-1/2
                flex h-9 w-9
                -translate-y-1/2
                items-center justify-center
                rounded-full
                border border-[#DED9D3]
                bg-white text-[#800020]
                shadow-sm transition-colors
                hover:bg-[#800020]
                hover:text-white
              "
            >
              <ChevronRight size={20} />
            </button>
          )}

          {/* ===============================
              IMAGE COUNTER
          =============================== */}

          {showCounter && images.length > 0 && (
            <span
              aria-live="polite"
              className="
                absolute bottom-3 left-1/2
                -translate-x-1/2
                rounded-full
                bg-white/90
                px-2.5 py-1
                text-[11px]
                font-semibold
                text-[#800020]
                shadow-sm
              "
            >
              {safeIndex + 1} / {images.length}
            </span>
          )}
        </div>
      </div>

      {/* ===============================
          SELECTED VARIANT
      =============================== */}

      {selectedVariant && (
        <div
          className="
            flex flex-wrap
            items-center justify-center
            gap-2 rounded-lg
            border border-[#DED9D3]
            bg-white px-3 py-2
          "
        >
          <p className="text-xs text-[#77716B]">Selected Variant:</p>

          <p
            className="
              text-xs font-semibold
              text-[#800020]
            "
          >
            {selectedVariant.name}
          </p>
        </div>
      )}

      {/* ===============================
          ZOOM INFORMATION
      =============================== */}

      {enableZoom && currentImage && (
        <p
          className="
            text-center text-[11px]
            text-[#77716B]
          "
        >
          Click the expand icon to view the image in detail.
        </p>
      )}

      {/* ===============================
          FULLSCREEN IMAGE ZOOM
      =============================== */}

      {enableZoom && images.length > 0 && (
        <ProductImageZoom
          images={images}
          productName={productName}
          activeIndex={safeIndex}
          open={zoomOpen}
          onChange={changeImage}
          onClose={() => {
            setZoomOpen(false);

            requestAnimationFrame(() => {
              zoomButtonRef.current?.focus();
            });
          }}
        />
      )}
    </div>
  );
}
