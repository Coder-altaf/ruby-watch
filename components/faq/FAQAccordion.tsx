"use client";

import { useState } from "react";

import { SearchX, CircleHelp, RotateCcw } from "lucide-react";

import Accordion from "@/components/common/Accordion";
import FAQItem from "./FAQItem";

import type { FAQ } from "@/data/faq";

// ==========================================
// TYPES
// ==========================================

interface FAQAccordionProps {
  faqs: FAQ[];
  onReset?: () => void;
}

// ==========================================
// FAQ ACCORDION
// ==========================================

export default function FAQAccordion({ faqs, onReset }: FAQAccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);

  // ==========================================
  // EMPTY SEARCH RESULT
  // ==========================================

  if (faqs.length === 0) {
    return (
      <div
        role="status"
        className="relative isolate w-full min-w-0 overflow-hidden rounded-xl border border-[#DED9D3] bg-white px-4 py-8 text-center shadow-sm sm:px-6 sm:py-12 lg:py-14"
      >
        {/* TOP GOLD ACCENT */}

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#800020] via-[#D4AF37] to-[#800020]"
        />

        {/* BACKGROUND DECORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full border border-[#D4AF37]/15"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full border border-[#800020]/10"
        />

        {/* EMPTY STATE CONTENT */}

        <div className="relative z-10 mx-auto max-w-md">
          {/* SEARCH ICON */}

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-gradient-to-br from-[#28000B] to-[#800020] text-[#D4AF37] shadow-md sm:h-20 sm:w-20">
            <SearchX size={32} strokeWidth={1.6} aria-hidden="true" />
          </div>

          {/* LABEL */}

          <p className="mt-4 text-[10px] font-semibold tracking-[0.18em] text-[#800020]">
            SEARCH RESULTS
          </p>

          {/* HEADING */}

          <h3 className="mt-2 break-words font-serif text-xl font-semibold text-[#171717] sm:text-2xl lg:text-3xl">
            No Questions Found
          </h3>

          {/* GOLD DIVIDER */}

          <div
            aria-hidden="true"
            className="mx-auto my-3 h-[2px] w-12 rounded-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />

          {/* DESCRIPTION */}

          <p className="mx-auto max-w-xs text-xs leading-6 text-gray-500 sm:text-sm">
            Try a different keyword or select another category.
          </p>

          {/* RESET BUTTON */}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="group mt-5 inline-flex min-h-11 w-full max-w-[220px] items-center justify-center gap-2 rounded-lg border border-[#800020] bg-[#800020] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#590016] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:w-auto sm:text-sm"
            >
              <RotateCcw
                size={16}
                className="shrink-0 transition-transform duration-300 motion-safe:group-hover:-rotate-45"
              />
              Clear Filters
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // ACCORDION ITEMS
  // ==========================================

  const items = faqs.map((faq) => ({
    id: faq.id,

    title: faq.question,

    icon: (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#D4AF37]/25 bg-[#800020]/5 text-[#800020] sm:h-9 sm:w-9">
        <CircleHelp size={17} strokeWidth={1.8} aria-hidden="true" />
      </span>
    ),

    content: <FAQItem faq={faq} />,
  }));

  // ==========================================
  // FAQ ACCORDION LIST
  // ==========================================

  return (
    <div className="w-full min-w-0">
      <Accordion
        items={items}
        variant="separated"
        iconType="plus"
        allowMultiple={false}
        collapsible={true}
        openItems={openItems}
        onChange={setOpenItems}
        itemClassName="
          !min-w-0
          !rounded-xl
          !border-[#DED9D3]
          !bg-white
          shadow-sm
          transition-colors
          duration-200
          hover:!border-[#D4AF37]
        "
        triggerClassName="
          !min-w-0
          !gap-2
          !px-3
          !py-3
          !text-left
          !text-xs
          !font-medium
          !leading-5
          [overflow-wrap:anywhere]
          sm:!gap-3
          sm:!px-4
          sm:!py-4
          sm:!text-sm
          lg:!px-5
          lg:!text-base
        "
        contentClassName="
          !min-w-0
          !px-3
          !pb-4
          !text-xs
          [overflow-wrap:anywhere]
          sm:!px-5
          sm:!pb-5
          sm:!pl-14
          sm:!text-sm
          lg:!pl-16
        "
      />
    </div>
  );
}
