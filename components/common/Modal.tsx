"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import { motion, useReducedMotion } from "framer-motion";

import { X } from "lucide-react";

// ==========================================
// MODAL TYPES
// ==========================================

export type ModalSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export interface ModalProps {
  isOpen: boolean;

  onClose: () => void;

  title?: ReactNode;

  description?: ReactNode;

  children: ReactNode;

  footer?: ReactNode;

  size?: ModalSize;

  showCloseButton?: boolean;

  closeOnEscape?: boolean;

  closeOnOutsideClick?: boolean;

  preventClose?: boolean;

  hideHeader?: boolean;

  className?: string;

  headerClassName?: string;

  bodyClassName?: string;

  footerClassName?: string;

  ariaLabel?: string;
}

// ==========================================
// MODAL SIZES
// ==========================================

const sizeStyles: Record<ModalSize, string> = {
  xs: "max-w-xs",

  sm: "max-w-sm",

  md: "max-w-md",

  lg: "max-w-lg",

  xl: "max-w-xl",

  "2xl": "max-w-2xl",

  full: "max-w-[95vw]",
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
// MODAL COMPONENT
// ==========================================

export function Modal({
  isOpen,

  onClose,

  title,

  description,

  children,

  footer,

  size = "md",

  showCloseButton = true,

  closeOnEscape = true,

  closeOnOutsideClick = true,

  preventClose = false,

  hideHeader = false,

  className = "",

  headerClassName = "",

  bodyClassName = "",

  footerClassName = "",

  ariaLabel = "Dialog",
}: ModalProps) {
  // ========================================
  // REFERENCES & IDENTIFIERS
  // ========================================

  const modalId = useId();

  const titleId = `${modalId}-title`;

  const descriptionId = `${modalId}-description`;

  const dialogRef = useRef<HTMLDialogElement>(null);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  const reduceMotion = useReducedMotion();

  const hasTitle = !hideHeader && Boolean(title);

  const hasDescription = !hideHeader && Boolean(description);

  // ========================================
  // OPEN & CLOSE MODAL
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
  // RENDER
  // ========================================

  return (
    <dialog
      ref={dialogRef}
      aria-label={hasTitle ? undefined : ariaLabel}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();

        if (closeOnEscape) {
          handleClose();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && closeOnOutsideClick) {
          handleClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        h-full max-h-none
        w-full max-w-none
        overflow-hidden
        border-0 bg-transparent p-0
        text-[#0D0D0D]
        backdrop:bg-black/60
        backdrop:backdrop-blur-sm
      "
    >
      {isOpen && (
        <div
          className="
            pointer-events-none
            flex min-h-full
            items-center justify-center
            p-3 sm:p-6
          "
        >
          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 15,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,

              ease: "easeOut",
            }}
            className={[
              "pointer-events-auto",
              "relative flex w-full flex-col",
              "max-h-[calc(100dvh-24px)]",
              "sm:max-h-[calc(100dvh-48px)]",
              "overflow-hidden",
              "rounded-xl",
              "border border-[#DED9D3]",
              "bg-white",
              "shadow-2xl",

              sizeStyles[size],

              className,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {/* ============================
                MODAL HEADER
            ============================ */}

            {!hideHeader && (
              <div
                className={[
                  "flex shrink-0",
                  "items-start justify-between",
                  "gap-4",
                  "border-b border-[#DED9D3]",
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
                        mt-1.5
                        text-sm leading-relaxed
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
                    aria-label="Close modal"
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
                    <X size={21} strokeWidth={1.8} aria-hidden="true" />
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
                aria-label="Close modal"
                className="
                  absolute right-3 top-3 z-20
                  inline-flex h-9 w-9
                  items-center justify-center
                  rounded-full
                  border border-[#DED9D3]
                  bg-white
                  text-gray-500 shadow-sm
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
                MODAL BODY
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
                MODAL FOOTER
            ============================ */}

            {footer && (
              <div
                className={[
                  "flex shrink-0",
                  "flex-wrap items-center",
                  "justify-end gap-3",
                  "border-t border-[#DED9D3]",
                  "bg-[#FAF8F5]",
                  "px-5 py-4 sm:px-6",

                  footerClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </dialog>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Modal;
