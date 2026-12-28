"use client";

import { useEffect, useRef, useState } from "react";

import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

// ==========================================
// RUBY WATCH
// STEP 09.09.01 - PRODUCT IMAGE ZOOM
// ==========================================

export interface ProductImageZoomProps {
  images: string[];
  productName: string;
  activeIndex: number;
  open: boolean;
  onClose: () => void;
  onChange: (index: number) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

export default function ProductImageZoom({
  images,
  productName,
  activeIndex,
  open,
  onClose,
  onChange,
}: ProductImageZoomProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const touchStart = useRef<number | null>(null);

  const [zoom, setZoom] = useState(1);

  const [position, setPosition] = useState({
    x: 50,
    y: 50,
  });

  const currentImage = images[activeIndex] ?? images[0] ?? "";

  // ========================================
  // RESET ZOOM
  // ========================================

  const resetZoom = () => {
    setZoom(1);

    setPosition({
      x: 50,
      y: 50,
    });
  };

  // ========================================
  // IMAGE NAVIGATION
  // ========================================

  const changeImage = (index: number) => {
    if (images.length === 0) return;

    const nextIndex = (index + images.length) % images.length;

    resetZoom();

    onChange(nextIndex);
  };

  // ========================================
  // MODAL LIFECYCLE
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // ========================================
  // BODY SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // ========================================
  // CLOSE MODAL
  // ========================================

  const handleClose = () => {
    resetZoom();
    onClose();
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${productName} image preview`}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          changeImage(activeIndex - 1);
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          changeImage(activeIndex + 1);
        }

        if (event.key === "+") {
          setZoom((previous) => Math.min(MAX_ZOOM, previous + ZOOM_STEP));
        }

        if (event.key === "-") {
          setZoom((previous) => Math.max(MIN_ZOOM, previous - ZOOM_STEP));
        }
      }}
      className="
        fixed inset-0 m-0
        h-dvh max-h-none
        w-screen max-w-none
        overflow-hidden
        border-0 bg-[#0D0D0D]
        p-0 text-white
        backdrop:bg-black/90
      "
    >
      {open && (
        <div className="flex h-full flex-col">
          {/* HEADER */}

          <header
            className="
              flex shrink-0 items-center
              justify-between gap-3
              border-b border-white/10
              px-4 py-4 sm:px-8
            "
          >
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold sm:text-lg">
                {productName}
              </h2>

              <p className="mt-1 text-xs text-white/50">
                Image {activeIndex + 1} of {images.length}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close image preview"
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-full bg-white/10
                hover:bg-[#800020]
              "
            >
              <X size={22} />
            </button>
          </header>

          {/* MAIN IMAGE AREA */}

          <div
            className="
              relative flex min-h-0
              flex-1 items-center
              justify-center overflow-hidden
            "
          >
            <div
              onPointerMove={(event) => {
                if (zoom <= 1) return;

                const rect = event.currentTarget.getBoundingClientRect();

                if (!rect.width || !rect.height) return;

                setPosition({
                  x: Math.min(
                    100,
                    Math.max(
                      0,
                      ((event.clientX - rect.left) / rect.width) * 100,
                    ),
                  ),

                  y: Math.min(
                    100,
                    Math.max(
                      0,
                      ((event.clientY - rect.top) / rect.height) * 100,
                    ),
                  ),
                });
              }}
              onTouchStart={(event) => {
                touchStart.current = event.touches[0].clientX;
              }}
              onTouchEnd={(event) => {
                if (touchStart.current === null) return;

                const distance =
                  touchStart.current - event.changedTouches[0].clientX;

                touchStart.current = null;

                if (zoom > 1) return;

                if (distance > 50) {
                  changeImage(activeIndex + 1);
                }

                if (distance < -50) {
                  changeImage(activeIndex - 1);
                }
              }}
              className={`
                relative h-full w-full
                max-w-5xl overflow-hidden
                touch-none

                ${zoom > 1 ? "cursor-move" : "cursor-default"}
              `}
            >
              <div
                className="
                  absolute inset-0
                  transition-transform duration-200
                  motion-reduce:transition-none
                "
                style={{
                  transform: `scale(${zoom})`,

                  transformOrigin: `${position.x}% ${position.y}%`,
                }}
              >
                <SafeImage
                  src={currentImage}
                  alt={`${productName} enlarged image`}
                  fill
                  sizes="100vw"
                  className="object-contain p-5 sm:p-10"
                />
              </div>
            </div>

            {/* PREVIOUS IMAGE */}

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => changeImage(activeIndex - 1)}
                aria-label="Previous image"
                className="
                  absolute left-3 top-1/2 z-10
                  flex h-11 w-11
                  -translate-y-1/2
                  items-center justify-center
                  rounded-full bg-white/15
                  backdrop-blur-md
                  hover:bg-[#800020]
                  sm:left-8
                "
              >
                <ChevronLeft size={24} />
              </button>
            )}

            {/* NEXT IMAGE */}

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => changeImage(activeIndex + 1)}
                aria-label="Next image"
                className="
                  absolute right-3 top-1/2 z-10
                  flex h-11 w-11
                  -translate-y-1/2
                  items-center justify-center
                  rounded-full bg-white/15
                  backdrop-blur-md
                  hover:bg-[#800020]
                  sm:right-8
                "
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>

          {/* ZOOM CONTROLS */}

          <div
            className="
              flex shrink-0 items-center
              justify-center gap-4
              border-t border-white/10
              py-4
            "
          >
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= MIN_ZOOM}
              onClick={() =>
                setZoom((previous) => Math.max(MIN_ZOOM, previous - ZOOM_STEP))
              }
              className="
                rounded-full bg-white/10 p-3
                hover:bg-white/20
                disabled:opacity-30
              "
            >
              <ZoomOut size={20} />
            </button>

            <span className="w-16 text-center text-sm font-semibold">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= MAX_ZOOM}
              onClick={() =>
                setZoom((previous) => Math.min(MAX_ZOOM, previous + ZOOM_STEP))
              }
              className="
                rounded-full bg-white/10 p-3
                hover:bg-white/20
                disabled:opacity-30
              "
            >
              <ZoomIn size={20} />
            </button>

            <button
              type="button"
              onClick={resetZoom}
              aria-label="Reset zoom"
              className="
                rounded-full bg-white/10 p-3
                hover:bg-white/20
              "
            >
              <RotateCcw size={20} />
            </button>
          </div>

          {/* THUMBNAILS */}

          {images.length > 1 && (
            <div
              className="
                flex shrink-0 gap-2
                overflow-x-auto
                border-t border-white/10
                px-4 py-3
              "
            >
              <div className="mx-auto flex gap-2">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => changeImage(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={activeIndex === index}
                    className={`
                      relative h-16 w-16
                      shrink-0 overflow-hidden
                      rounded-lg border-2
                      bg-[#F5F1EC]
                      sm:h-20 sm:w-20

                      ${
                        activeIndex === index
                          ? "border-[#D4A64E]"
                          : "border-transparent opacity-60"
                      }
                    `}
                  >
                    <SafeImage
                      src={image}
                      alt={`${productName} ${index + 1}`}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
