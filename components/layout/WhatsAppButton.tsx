"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import { X, ArrowUpRight } from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  tooltipText?: string;

  position?: "left" | "right";
  size?: "sm" | "md" | "lg";

  showTooltip?: boolean;
  showChatPreview?: boolean;
  showOnlineIndicator?: boolean;

  animated?: boolean;
  hidden?: boolean;

  hideOnPaths?: string[];

  bottomOffset?: number;
  mobileBottomOffset?: number;
  sideOffset?: number;

  zIndex?: number;
  className?: string;
}

// ==========================================
// CONFIGURATION
// ==========================================

const defaultHiddenPaths = [
  "/checkout",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/admin",
];

const sizeConfig = {
  sm: {
    button: "h-12 w-12",
    icon: 23,
  },

  md: {
    button: "h-14 w-14",
    icon: 28,
  },

  lg: {
    button: "h-16 w-16",
    icon: 32,
  },
};

// ==========================================
// PHONE NUMBER VALIDATION
// ==========================================

export function normalizeWhatsAppNumber(
  phoneNumber: string,
): string {
  return phoneNumber.replace(/[\s()+-]/g, "");
}

export function isValidWhatsAppNumber(
  phoneNumber: string,
): boolean {
  const normalized =
    normalizeWhatsAppNumber(phoneNumber);

  return /^[1-9]\d{7,14}$/.test(normalized);
}

// ==========================================
// GENERATE WHATSAPP URL
// ==========================================

export function createWhatsAppUrl(
  phoneNumber: string,
  message = "",
): string | null {
  const normalized =
    normalizeWhatsAppNumber(phoneNumber);

  if (!isValidWhatsAppNumber(normalized)) {
    return null;
  }

  const baseUrl = `https://wa.me/${normalized}`;

  return message.trim()
    ? `${baseUrl}?text=${encodeURIComponent(message)}`
    : baseUrl;
}

// ==========================================
// ROUTE MATCHING
// ==========================================

function matchesPath(
  pathname: string,
  path: string,
): boolean {
  const normalizedPath =
    path.replace(/\/+$/, "") || "/";

  const normalizedPathname =
    pathname.replace(/\/+$/, "") || "/";

  if (normalizedPath === "/") {
    return normalizedPathname === "/";
  }

  return (
    normalizedPathname === normalizedPath ||
    normalizedPathname.startsWith(
      `${normalizedPath}/`,
    )
  );
}

// ==========================================
// WHATSAPP ICON
// ==========================================

export function WhatsAppIcon({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.437-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.898 9.82 9.82 0 0 1 2.894 6.99c-.002 5.45-4.437 9.884-9.886 9.884zM20.463 3.488A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.89 11.89 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function WhatsAppButtonContent({
  phoneNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",

  message = "Hello Ruby Watch! I would like to know more about your products.",

  title = "Ruby Watch Support",

  description = "Hello! How can we help you today?",

  buttonText = "Start Chat",

  tooltipText = "Chat with us",

  position = "left",

  size = "md",

  showTooltip = true,

  showChatPreview = true,

  showOnlineIndicator = false,

  animated = true,

  hidden = false,

  hideOnPaths = defaultHiddenPaths,

  bottomOffset = 24,

  mobileBottomOffset = 84,

  sideOffset = 20,

  zIndex = 45,

  className = "",
}: WhatsAppButtonProps) {
  const pathname = usePathname() ?? "/";

  const prefersReducedMotion =
    useReducedMotion();

  const [isOpen, setIsOpen] =
    useState(false);

  const [isHovered, setIsHovered] =
    useState(false);

  const enableAnimation =
    animated && !prefersReducedMotion;

  const currentSize = sizeConfig[size];

  const whatsappUrl = createWhatsAppUrl(
    phoneNumber,
    message,
  );

  // ========================================
  // CONDITIONAL VISIBILITY
  // ========================================

  const shouldHide =
    hidden ||
    !whatsappUrl ||
    hideOnPaths.some((path) =>
      matchesPath(pathname, path),
    );

  if (shouldHide) {
    return null;
  }

  // ========================================
  // BUTTON CONTENT
  // ========================================

  const buttonContent = (
    <>
      {isOpen && showChatPreview ? (
        <X size={currentSize.icon} />
      ) : (
        <WhatsAppIcon size={currentSize.icon} />
      )}

      {showOnlineIndicator && !isOpen && (
        <span
          className="
            absolute right-0 top-0
            h-3.5 w-3.5 rounded-full
            border-2 border-white
            bg-green-400
          "
        />
      )}
    </>
  );

  const buttonClassName = [
    "relative flex shrink-0",

    "items-center justify-center",

    "rounded-full bg-[#25D366]",

    "text-white shadow-lg",

    "transition-colors duration-200",

    "hover:bg-[#1EBE5D]",

    "focus-visible:outline-2",

    "focus-visible:outline-offset-4",

    "focus-visible:outline-[#128C7E]",

    currentSize.button,
  ].join(" ");

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      style={
        {
          zIndex,

          "--whatsapp-bottom": `${bottomOffset}px`,

          "--whatsapp-mobile-bottom": `${mobileBottomOffset}px`,

          [position]: `${sideOffset}px`,
        } as React.CSSProperties
      }
      className={`
        fixed
        bottom-[calc(var(--whatsapp-mobile-bottom)+env(safe-area-inset-bottom,0px))]
        lg:bottom-[var(--whatsapp-bottom)]
        ${className}
      `}
    >
      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* =================================
            CHAT PREVIEW
        ================================= */}

        <AnimatePresence>
          {isOpen && showChatPreview && (
            <motion.section
              id="ruby-whatsapp-preview"
              aria-label="WhatsApp support"
              initial={
                enableAnimation
                  ? {
                      opacity: 0,
                      y: 15,
                      scale: 0.95,
                    }
                  : false
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: enableAnimation ? 10 : 0,
              }}
              transition={{
                duration: enableAnimation
                  ? 0.25
                  : 0,
              }}
              className={[
                "absolute bottom-full mb-4",

                "w-[300px]",

                "max-w-[calc(100vw-40px)]",

                "overflow-hidden rounded-2xl",

                "border border-gray-200",

                "bg-white shadow-2xl",

                position === "left"
                  ? "left-0"
                  : "right-0",
              ].join(" ")}
            >
              {/* =================================
                  CHAT HEADER
              ================================= */}

              <div
                className="
                  flex items-center gap-3
                  bg-[#075E54]
                  px-4 py-4 text-white
                "
              >
                <div
                  className="
                    flex h-11 w-11
                    shrink-0 items-center
                    justify-center rounded-full
                    bg-white/15
                  "
                >
                  <WhatsAppIcon size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    className="
                      truncate text-sm
                      font-semibold
                    "
                  >
                    {title}
                  </h3>

                  <p
                    className="
                      mt-1 text-xs
                      text-white/75
                    "
                  >
                    Customer Support
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close support chat"
                  onClick={() =>
                    setIsOpen(false)
                  }
                  className="
                    rounded-full p-1.5
                    hover:bg-white/10
                  "
                >
                  <X size={19} />
                </button>
              </div>

              {/* =================================
                  CHAT BODY
              ================================= */}

              <div
                className="
                  min-h-[130px]
                  bg-[#ECE5DD]
                  px-4 py-6
                "
              >
                <div
                  className="
                    max-w-[90%]
                    rounded-xl rounded-tl-none
                    bg-white p-3 shadow-sm
                  "
                >
                  <p
                    className="
                      mb-2 text-xs
                      font-semibold
                      text-[#075E54]
                    "
                  >
                    Ruby Watch
                  </p>

                  <p
                    className="
                      text-sm leading-relaxed
                      text-gray-700
                    "
                  >
                    {description}
                  </p>

                  <p
                    className="
                      mt-2 text-right
                      text-[10px]
                      text-gray-400
                    "
                  >
                    Welcome message
                  </p>
                </div>
              </div>

              {/* =================================
                  START CHAT BUTTON
              ================================= */}

              <div className="p-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    setIsOpen(false)
                  }
                  className="
                    flex w-full
                    items-center justify-center
                    gap-2 rounded-full
                    bg-[#25D366]
                    px-4 py-3
                    text-sm font-semibold
                    text-white
                    transition-colors
                    hover:bg-[#1EBE5D]
                  "
                >
                  <WhatsAppIcon size={20} />

                  {buttonText}

                  <ArrowUpRight size={16} />
                </a>

                <p
                  className="
                    mt-3 text-center
                    text-[10px]
                    text-gray-500
                  "
                >
                  Opens WhatsApp in a new window
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* =================================
            TOOLTIP
        ================================= */}

        <AnimatePresence>
          {showTooltip &&
            isHovered &&
            !isOpen && (
              <motion.div
                initial={{
                  opacity: 0,
                }}
                animate={{
                  opacity: 1,
                }}
                exit={{
                  opacity: 0,
                }}
                className={[
                  "pointer-events-none",

                  "absolute top-1/2",

                  "-translate-y-1/2",

                  "hidden whitespace-nowrap",

                  "rounded-lg bg-[#0D0D0D]",

                  "px-3 py-2 text-xs",

                  "font-medium text-white",

                  "shadow-md lg:block",

                  position === "left"
                    ? "left-full ml-3"
                    : "right-full mr-3",
                ].join(" ")}
              >
                {tooltipText}
              </motion.div>
            )}
        </AnimatePresence>

        {/* =================================
            FLOATING BUTTON
        ================================= */}

        {showChatPreview ? (
          <motion.button
            type="button"
            aria-label={
              isOpen
                ? "Close WhatsApp support"
                : "Open WhatsApp support"
            }
            aria-expanded={isOpen}
            aria-controls={
              isOpen
                ? "ruby-whatsapp-preview"
                : undefined
            }
            onClick={() =>
              setIsOpen(
                (previous) => !previous,
              )
            }
            whileHover={
              enableAnimation
                ? { scale: 1.07 }
                : undefined
            }
            whileTap={
              enableAnimation
                ? { scale: 0.93 }
                : undefined
            }
            className={buttonClassName}
          >
            {buttonContent}
          </motion.button>
        ) : (
          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact us on WhatsApp"
            whileHover={
              enableAnimation
                ? { scale: 1.07 }
                : undefined
            }
            whileTap={
              enableAnimation
                ? { scale: 0.93 }
                : undefined
            }
            className={buttonClassName}
          >
            {buttonContent}
          </motion.a>
        )}
      </div>
    </div>
  );
}

// ==========================================
// SUSPENSE WRAPPER
// ==========================================

export function WhatsAppButton(
  props: WhatsAppButtonProps,
) {
  return (
    <Suspense fallback={null}>
      <WhatsAppButtonContent {...props} />
    </Suspense>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default WhatsAppButton;