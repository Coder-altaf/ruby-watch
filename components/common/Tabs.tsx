"use client";

import {
  useId,
  useState,
  useRef,
  type ReactNode,
  type KeyboardEvent,
} from "react";

import { motion, useReducedMotion } from "framer-motion";

// ==========================================
// TAB TYPES
// ==========================================

export type TabsVariant = "underline" | "pills" | "bordered" | "minimal";

export type TabsSize = "sm" | "md" | "lg";

export interface TabItem {
  id: string;

  label: ReactNode;

  content?: ReactNode;

  icon?: ReactNode;

  count?: number;

  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];

  variant?: TabsVariant;

  size?: TabsSize;

  defaultValue?: string;

  value?: string;

  onChange?: (value: string) => void;

  fullWidth?: boolean;

  keepMounted?: boolean;

  showContent?: boolean;

  ariaLabel?: string;

  className?: string;

  tabListClassName?: string;

  tabClassName?: string;

  contentClassName?: string;
}

// ==========================================
// TAB SIZES
// ==========================================

const sizeStyles: Record<TabsSize, string> = {
  sm: "px-3 py-2 text-xs",

  md: "px-4 py-3 text-sm",

  lg: "px-5 py-4 text-base",
};

// ==========================================
// TAB LIST VARIANTS
// ==========================================

const listStyles: Record<TabsVariant, string> = {
  underline: `
    gap-2
    border-b border-[#DED9D3]
  `,

  pills: `
    gap-2
  `,

  bordered: `
    gap-1
    rounded-lg
    border border-[#DED9D3]
    bg-[#F5F1EC]
    p-1
  `,

  minimal: `
    gap-2
  `,
};

// ==========================================
// ACTIVE TAB STYLES
// ==========================================

const activeStyles: Record<TabsVariant, string> = {
  underline: "text-[#800020]",

  pills: "text-white",

  bordered: "text-[#800020]",

  minimal: "text-[#800020] font-semibold",
};

// ==========================================
// INACTIVE TAB STYLES
// ==========================================

const inactiveStyles: Record<TabsVariant, string> = {
  underline: `
    text-gray-500
    enabled:hover:text-[#800020]
  `,

  pills: `
    text-gray-600
    enabled:hover:bg-[#800020]/5
    enabled:hover:text-[#800020]
  `,

  bordered: `
    text-gray-500
    enabled:hover:text-[#800020]
  `,

  minimal: `
    text-gray-500
    enabled:hover:text-[#800020]
  `,
};

// ==========================================
// TABS COMPONENT
// ==========================================

export function Tabs({
  items,

  variant = "underline",

  size = "md",

  defaultValue,

  value,

  onChange,

  fullWidth = false,

  keepMounted = false,

  showContent = true,

  ariaLabel = "Content tabs",

  className = "",

  tabListClassName = "",

  tabClassName = "",

  contentClassName = "",
}: TabsProps) {
  // ========================================
  // STATE & REFERENCES
  // ========================================

  const tabsId = useId();

  const reduceMotion = useReducedMotion();

  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const enabledItems = items.filter((item) => !item.disabled);

  const [internalValue, setInternalValue] = useState<string>(() => {
    const defaultItem = items.find(
      (item) => item.id === defaultValue && !item.disabled,
    );

    return defaultItem?.id ?? items.find((item) => !item.disabled)?.id ?? "";
  });

  const isControlled = value !== undefined;

  const requestedValue = value ?? internalValue;

  const activeValue = enabledItems.some((item) => item.id === requestedValue)
    ? requestedValue
    : (enabledItems[0]?.id ?? "");

  // ========================================
  // CHANGE ACTIVE TAB
  // ========================================

  const handleChange = (tabId: string) => {
    const selectedItem = items.find((item) => item.id === tabId);

    if (!selectedItem || selectedItem.disabled || activeValue === tabId) {
      return;
    }

    if (!isControlled) {
      setInternalValue(tabId);
    }

    onChange?.(tabId);
  };

  // ========================================
  // KEYBOARD NAVIGATION
  // ========================================

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentId: string,
  ) => {
    if (enabledItems.length === 0) {
      return;
    }

    const currentIndex = enabledItems.findIndex(
      (item) => item.id === currentId,
    );

    if (currentIndex === -1) {
      return;
    }

    let nextIndex = currentIndex;

    const isRTL = getComputedStyle(event.currentTarget).direction === "rtl";

    switch (event.key) {
      case "ArrowRight":
        nextIndex =
          (currentIndex + (isRTL ? -1 : 1) + enabledItems.length) %
          enabledItems.length;

        break;

      case "ArrowLeft":
        nextIndex =
          (currentIndex + (isRTL ? 1 : -1) + enabledItems.length) %
          enabledItems.length;

        break;

      case "Home":
        nextIndex = 0;

        break;

      case "End":
        nextIndex = enabledItems.length - 1;

        break;

      default:
        return;
    }

    event.preventDefault();

    const nextTab = enabledItems[nextIndex];

    if (!nextTab) {
      return;
    }

    handleChange(nextTab.id);

    tabRefs.current.get(nextTab.id)?.focus();
  };

  // ========================================
  // EMPTY STATE
  // ========================================

  if (items.length === 0) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={["w-full min-w-0", className].filter(Boolean).join(" ")}>
      {/* Tab navigation */}

      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        className={[
          "flex w-full min-w-0",
          "items-center",
          "overflow-x-auto",
          "overscroll-x-contain",
          "[scrollbar-width:none]",
          "[&::-webkit-scrollbar]:hidden",

          listStyles[variant],

          tabListClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item, index) => {
          const isActive = activeValue === item.id;

          const triggerId = `${tabsId}-tab-${index}`;

          const panelId = `${tabsId}-panel-${index}`;

          return (
            <button
              key={item.id}
              ref={(element) => {
                if (element) {
                  tabRefs.current.set(item.id, element);
                } else {
                  tabRefs.current.delete(item.id);
                }
              }}
              id={triggerId}
              type="button"
              role="tab"
              disabled={item.disabled}
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleChange(item.id)}
              onKeyDown={(event) => handleKeyDown(event, item.id)}
              className={[
                "relative isolate",
                "inline-flex shrink-0",
                "items-center justify-center",
                "gap-2 whitespace-nowrap",
                "font-medium",
                "cursor-pointer",

                "transition-colors duration-200",

                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-inset",
                "focus-visible:ring-[#D4A64E]",

                "disabled:cursor-not-allowed",
                "disabled:opacity-40",

                "motion-reduce:transition-none",

                fullWidth ? "flex-1" : "",

                variant === "pills" ? "rounded-full" : "",

                variant === "bordered" || variant === "minimal"
                  ? "rounded-md"
                  : "",

                sizeStyles[size],

                isActive ? activeStyles[variant] : inactiveStyles[variant],

                tabClassName,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {/* Animated underline */}

              {isActive && variant === "underline" && (
                <motion.span
                  layoutId={`${tabsId}-indicator`}
                  aria-hidden="true"
                  className="
                      pointer-events-none
                      absolute inset-x-0 bottom-0
                      h-[3px] rounded-full
                      bg-[#800020]
                    "
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,

                    ease: "easeInOut",
                  }}
                />
              )}

              {/* Animated pill background */}

              {isActive && variant === "pills" && (
                <motion.span
                  layoutId={`${tabsId}-pill`}
                  aria-hidden="true"
                  className="
                      pointer-events-none
                      absolute inset-0 -z-10
                      rounded-full
                      bg-[#800020]
                    "
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,

                    ease: "easeInOut",
                  }}
                />
              )}

              {/* Animated bordered background */}

              {isActive && variant === "bordered" && (
                <motion.span
                  layoutId={`${tabsId}-bordered`}
                  aria-hidden="true"
                  className="
                      pointer-events-none
                      absolute inset-0 -z-10
                      rounded-md
                      border border-[#DED9D3]
                      bg-white shadow-sm
                    "
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,

                    ease: "easeInOut",
                  }}
                />
              )}

              {/* Optional icon */}

              {item.icon && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center"
                >
                  {item.icon}
                </span>
              )}

              {/* Tab label */}

              <span>{item.label}</span>

              {/* Optional count */}

              {item.count !== undefined && (
                <span
                  className={[
                    "inline-flex min-w-5",
                    "items-center justify-center",
                    "rounded-full px-1.5 py-0.5",
                    "text-[10px] font-semibold",

                    isActive && variant === "pills"
                      ? "bg-white/20 text-white"
                      : isActive
                        ? "bg-[#800020]/10 text-[#800020]"
                        : "bg-gray-100 text-gray-600",
                  ].join(" ")}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}

      {items.map((item, index) => {
        const isActive = activeValue === item.id;

        return (
          <div
            key={item.id}
            id={`${tabsId}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${tabsId}-tab-${index}`}
            hidden={!isActive || !showContent}
            tabIndex={isActive && showContent ? 0 : -1}
            className={[
              "outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-[#D4A64E]",
              "rounded-sm",
            ].join(" ")}
          >
            {showContent && (isActive || keepMounted) && (
              <motion.div
                initial={
                  keepMounted || reduceMotion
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
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
                className={["py-5", contentClassName].filter(Boolean).join(" ")}
              >
                {item.content}
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Tabs;
