"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import { motion, useReducedMotion } from "framer-motion";

import { X } from "lucide-react";

// ==========================================
// DRAWER TYPES
// ==========================================

export type DrawerPosition = "left" | "right" | "top" | "bottom";

export type DrawerSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";

export interface DrawerProps {
  isOpen: boolean;

  onClose: () => void;

  title?: ReactNode;

  description?: ReactNode;

  children: ReactNode;

  footer?: ReactNode;

  position?: DrawerPosition;

  size?: DrawerSize;

  showCloseButton?: boolean;

  closeOnEscape?: boolean;

  closeOnOutsideClick?: boolean;

  preventClose?: boolean;

  hideHeader?: boolean;

  ariaLabel?: string;

  className?: string;

  headerClassName?: string;

  bodyClassName?: string;

  footerClassName?: string;
}

// ==========================================
// DRAWER POSITION STYLES
// ==========================================

const positionStyles: Record<DrawerPosition, string> = {
  left: `
    inset-y-0 left-0
    h-full
    border-r
  `,

  right: `
    inset-y-0 right-0
    h-full
    border-l
  `,

  top: `
    inset-x-0 top-0
    w-full
    rounded-b-xl
    border-b
  `,

  bottom: `
    inset-x-0 bottom-0
    w-full
    rounded-t-xl
    border-t
  `,
};

// ==========================================
// DRAWER WIDTH
// ==========================================

const widthStyles: Record<DrawerSize, string> = {
  xs: "w-full max-w-[280px]",

  sm: "w-full max-w-sm",

  md: "w-full max-w-md",

  lg: "w-full max-w-lg",

  xl: "w-full max-w-xl",

  full: "w-full max-w-none",
};

// ==========================================
// DRAWER HEIGHT
// ==========================================

const heightStyles: Record<DrawerSize, string> = {
  xs: "h-[25dvh]",

  sm: "h-[35dvh]",

  md: "h-[50dvh]",

  lg: "h-[65dvh]",

  xl: "h-[85dvh]",

  full: "h-[100dvh]",
};

// ==========================================
// DRAWER ANIMATIONS
// ==========================================

const animationStyles: Record<
  DrawerPosition,
  {
    x: string | number;
    y: string | number;
  }
> = {
  left: {
    x: "-100%",
    y: 0,
  },

  right: {
    x: "100%",
    y: 0,
  },

  top: {
    x: 0,
    y: "-100%",
  },

  bottom: {
    x: 0,
    y: "100%",
  },
};

// ==========================================
// BODY SCROLL LOCK
// ==========================================

let scrollLockCount = 0;

let originalOverflow = "";

let originalPaddingRight = "";

function lockBodyScroll() {
  if (scrollLockCount === 0) {
    originalOverflow = document.body.style.overflow;

    originalPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    const currentPadding =
      parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }
  }

  scrollLockCount += 1;
}

function unlockBodyScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);

  if (scrollLockCount === 0) {
    document.body.style.overflow = originalOverflow;

    document.body.style.paddingRight = originalPaddingRight;
  }
}

// ==========================================
// DRAWER COMPONENT
// ==========================================

export function Drawer({
  isOpen,

  onClose,

  title,

  description,

  children,

  footer,

  position = "right",

  size = "md",

  showCloseButton = true,

  closeOnEscape = true,

  closeOnOutsideClick = true,

  preventClose = false,

  hideHeader = false,

  ariaLabel = "Drawer",

  className = "",

  headerClassName = "",

  bodyClassName = "",

  footerClassName = "",
}: DrawerProps) {
  // ========================================
  // REFERENCES & IDENTIFIERS
  // ========================================

  const drawerId = useId();

  const titleId = `${drawerId}-title`;

  const descriptionId = `${drawerId}-description`;

  const dialogRef = useRef<HTMLDialogElement>(null);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  const backdropPointerRef = useRef(false);

  const reduceMotion = useReducedMotion();

  const isHorizontal = position === "left" || position === "right";

  const hasTitle = !hideHeader && Boolean(title);

  const hasDescription = !hideHeader && Boolean(description);

  // ========================================
  // OPEN & CLOSE DRAWER
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (!dialog.open) {
      dialog.showModal();
    }

    lockBodyScroll();

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      unlockBodyScroll();

      const previousElement = previousFocusRef.current;

      if (previousElement?.isConnected) {
        previousElement.focus({
          preventScroll: true,
        });
      }
    };
  }, [isOpen]);

  // ========================================
  // CLOSE HANDLER
  // ========================================

  const handleClose = () => {
    if (preventClose) {
      return;
    }

    onClose();
  };

  // ========================================
  // DRAWER CLASSES
  // ========================================

  const drawerClasses = [
    "absolute flex flex-col",

    "max-h-[100dvh]",

    "overflow-hidden",

    "border-[#DED9D3]",

    "bg-white",

    "text-[#0D0D0D]",

    "shadow-2xl",

    positionStyles[position],

    isHorizontal ? widthStyles[size] : heightStyles[size],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // RENDER
  // ========================================

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={hasTitle ? undefined : ariaLabel}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();

        if (closeOnEscape) {
          handleClose();
        }
      }}
      onPointerDown={(event) => {
        backdropPointerRef.current = event.target === event.currentTarget;
      }}
      onPointerCancel={() => {
        backdropPointerRef.current = false;
      }}
      onClick={(event) => {
        const isBackdropClick =
          event.target === event.currentTarget && backdropPointerRef.current;

        backdropPointerRef.current = false;

        if (isBackdropClick && closeOnOutsideClick) {
          handleClose();
        }
      }}
      className="
        fixed inset-0 m-0
        h-full max-h-none
        w-full max-w-none
        overflow-hidden
        border-0 bg-transparent p-0
        backdrop:bg-black/60
        backdrop:backdrop-blur-sm
      "
    >
      {isOpen && (
        <motion.div
          initial={reduceMotion ? false : animationStyles[position]}
          animate={{
            x: 0,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,

            ease: [0.22, 1, 0.36, 1],
          }}
          className={drawerClasses}
        >
          {/* ============================
              DRAWER HEADER
          ============================ */}

          {!hideHeader && (
            <div
              className={[
                "flex shrink-0",
                "items-start justify-between",
                "gap-4",
                "border-b border-[#DED9D3]",
                "bg-white",
                "px-5 py-4 sm:px-6",

                headerClassName,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="min-w-0 flex-1">
                {title && (
                  <h2
                    id={titleId}
                    className="
                      text-lg font-semibold
                      leading-snug
                      text-[#800020]
                      sm:text-xl
                    "
                  >
                    {title}
                  </h2>
                )}

                {description && (
                  <div
                    id={descriptionId}
                    className="
                      mt-1.5 text-sm
                      leading-relaxed
                      text-gray-500
                    "
                  >
                    {description}
                  </div>
                )}
              </div>

              {/* Close button */}

              {showCloseButton && (
                <button
                  type="button"
                  disabled={preventClose}
                  onClick={handleClose}
                  aria-label="Close drawer"
                  className="
                    inline-flex h-9 w-9
                    shrink-0
                    items-center justify-center
                    rounded-full
                    text-gray-500
                    transition-colors
                    hover:bg-[#F5F1EC]
                    hover:text-[#800020]
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#D4A64E]
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <X size={22} strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Floating close button */}

          {hideHeader && showCloseButton && (
            <button
              type="button"
              disabled={preventClose}
              onClick={handleClose}
              aria-label="Close drawer"
              className="
                absolute right-3 top-3 z-20
                inline-flex h-9 w-9
                items-center justify-center
                rounded-full
                border border-[#DED9D3]
                bg-white text-gray-500
                shadow-sm
                transition-colors
                hover:bg-[#F5F1EC]
                hover:text-[#800020]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}

          {/* ============================
              DRAWER BODY
          ============================ */}

          <div
            className={[
              "min-h-0 flex-1",
              "overflow-y-auto",
              "overscroll-contain",
              "px-5 py-5 sm:px-6",

              bodyClassName,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {children}
          </div>

          {/* ============================
              DRAWER FOOTER
          ============================ */}

          {footer && (
            <div
              className={[
                "shrink-0",
                "border-t border-[#DED9D3]",
                "bg-[#FAF8F5]",
                "px-5 py-4 sm:px-6",
                "pb-[max(1rem,env(safe-area-inset-bottom))]",

                footerClassName,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {footer}
            </div>
          )}
        </motion.div>
      )}
    </dialog>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Drawer;
