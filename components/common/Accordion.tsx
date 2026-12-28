"use client";

import { useId, useState, type ReactNode } from "react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { Plus, Minus, ChevronDown } from "lucide-react";

// ==========================================
// ACCORDION TYPES
// ==========================================

export type AccordionVariant = "default" | "bordered" | "separated" | "minimal";

export type AccordionIcon = "plus" | "chevron";

export interface AccordionItem {
  id: string;

  title: ReactNode;

  content: ReactNode;

  icon?: ReactNode;

  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];

  variant?: AccordionVariant;

  iconType?: AccordionIcon;

  allowMultiple?: boolean;

  collapsible?: boolean;

  defaultOpenItems?: string[];

  openItems?: string[];

  onChange?: (openItems: string[]) => void;

  className?: string;

  itemClassName?: string;

  triggerClassName?: string;

  contentClassName?: string;
}

// ==========================================
// VARIANT STYLES
// ==========================================

const wrapperStyles: Record<AccordionVariant, string> = {
  default: `
    divide-y divide-[#DED9D3]
  `,

  bordered: `
    overflow-hidden
    rounded-lg
    border border-[#DED9D3]
    divide-y divide-[#DED9D3]
    bg-white
  `,

  separated: `
    space-y-3
  `,

  minimal: `
    space-y-1
  `,
};

const itemStyles: Record<AccordionVariant, string> = {
  default: "",

  bordered: "",

  separated: `
    overflow-hidden
    rounded-lg
    border border-[#DED9D3]
    bg-white
  `,

  minimal: "",
};

// ==========================================
// ACCORDION COMPONENT
// ==========================================

export function Accordion({
  items,

  variant = "default",

  iconType = "plus",

  allowMultiple = false,

  collapsible = true,

  defaultOpenItems = [],

  openItems,

  onChange,

  className = "",

  itemClassName = "",

  triggerClassName = "",

  contentClassName = "",
}: AccordionProps) {
  // ========================================
  // STATE & IDENTIFIERS
  // ========================================

  const accordionId = useId();

  const reduceMotion = useReducedMotion();

  const [internalOpenItems, setInternalOpenItems] = useState<string[]>(() => {
    const validItems = defaultOpenItems.filter((id) =>
      items.some((item) => item.id === id && !item.disabled),
    );

    const uniqueItems = [...new Set(validItems)];

    if (!collapsible && uniqueItems.length === 0) {
      const firstItem = items.find((item) => !item.disabled);

      return firstItem ? [firstItem.id] : [];
    }

    return allowMultiple ? uniqueItems : uniqueItems.slice(0, 1);
  });

  const isControlled = openItems !== undefined;

  const validOpenItems = [
    ...new Set(
      (openItems ?? internalOpenItems).filter((id) =>
        items.some((item) => item.id === id && !item.disabled),
      ),
    ),
  ];

  const activeItems = allowMultiple
    ? validOpenItems
    : validOpenItems.slice(0, 1);

  // ========================================
  // TOGGLE ACCORDION ITEM
  // ========================================

  const handleToggle = (itemId: string) => {
    const item = items.find((entry) => entry.id === itemId);

    if (!item || item.disabled) {
      return;
    }

    const isOpen = activeItems.includes(itemId);

    let nextOpenItems: string[];

    if (isOpen) {
      if (!collapsible && activeItems.length === 1) {
        return;
      }

      nextOpenItems = activeItems.filter((id) => id !== itemId);
    } else {
      nextOpenItems = allowMultiple ? [...activeItems, itemId] : [itemId];
    }

    if (!isControlled) {
      setInternalOpenItems(nextOpenItems);
    }

    onChange?.(nextOpenItems);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      className={["w-full", wrapperStyles[variant], className]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item, index) => {
        const isOpen = activeItems.includes(item.id);

        const triggerId = `${accordionId}-trigger-${index}`;

        const contentId = `${accordionId}-content-${index}`;

        const preventCollapse =
          isOpen && !collapsible && activeItems.length === 1;

        return (
          <div
            key={item.id}
            className={[itemStyles[variant], itemClassName]
              .filter(Boolean)
              .join(" ")}
          >
            {/* Accordion heading */}

            <h3>
              <button
                id={triggerId}
                type="button"
                disabled={item.disabled}
                aria-expanded={isOpen}
                aria-controls={contentId}
                aria-disabled={preventCollapse || undefined}
                onClick={() => handleToggle(item.id)}
                className={[
                  "group flex w-full",
                  "items-center justify-between",
                  "gap-4 text-left",
                  "px-4 py-4 sm:px-5",
                  "text-sm font-medium",
                  "transition-colors duration-200",

                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-inset",
                  "focus-visible:ring-[#D4A64E]",

                  "disabled:cursor-not-allowed",
                  "disabled:opacity-50",

                  "motion-reduce:transition-none",

                  isOpen
                    ? "text-[#800020]"
                    : `
                      text-[#0D0D0D]
                      enabled:hover:text-[#800020]
                    `,

                  triggerClassName,
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {/* Title & optional icon */}

                <span className="flex min-w-0 flex-1 items-center gap-3">
                  {item.icon && (
                    <span
                      aria-hidden="true"
                      className="flex shrink-0 items-center text-[#800020]"
                    >
                      {item.icon}
                    </span>
                  )}

                  <span className="min-w-0">{item.title}</span>
                </span>

                {/* Expand / collapse icon */}

                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    rotate: iconType === "chevron" && isOpen ? 180 : 0,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  className="flex shrink-0 items-center justify-center text-[#800020]"
                >
                  {iconType === "chevron" ? (
                    <ChevronDown size={19} strokeWidth={1.8} />
                  ) : isOpen ? (
                    <Minus size={18} strokeWidth={1.8} />
                  ) : (
                    <Plus size={18} strokeWidth={1.8} />
                  )}
                </motion.span>
              </button>
            </h3>

            {/* Accordion content */}

            <div
              id={contentId}
              aria-labelledby={triggerId}
              aria-hidden={!isOpen}
              inert={!isOpen}
            >
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    initial={{
                      height: 0,
                      opacity: 0,
                    }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,

                      ease: "easeInOut",
                    }}
                    className="overflow-hidden"
                  >
                    <div
                      className={[
                        "px-4 pb-5 sm:px-5",

                        "text-sm leading-relaxed",

                        "text-[#666666]",

                        contentClassName,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {item.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Accordion;
