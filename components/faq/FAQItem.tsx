import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { FAQ } from "@/data/faq";

// ==========================================
// TYPES
// ==========================================

interface FAQItemProps {
  faq: FAQ;
}

// ==========================================
// FAQ ITEM
// ==========================================

export default function FAQItem({ faq }: FAQItemProps) {
  return (
    <div className="w-full min-w-0 space-y-3 sm:space-y-4">
      {/* ==================================
          FAQ ANSWER
      ================================== */}

      <div className="relative min-w-0 rounded-lg border border-[#DED9D3]/70 border-l-[3px] border-l-[#D4AF37] bg-[#FAF8F5] px-3 py-3 sm:px-4 sm:py-4">
        <p className="whitespace-pre-line break-words text-xs leading-6 text-[#6B6560] [overflow-wrap:anywhere] sm:text-sm sm:leading-7 lg:text-[15px]">
          {faq.answer}
        </p>
      </div>

      {/* ==================================
          OPTIONAL ACTION LINK
      ================================== */}

      {faq.link && (
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
          <Link
            href={faq.link.href}
            className="group inline-flex min-h-10 max-w-full items-center justify-center gap-2 rounded-lg border border-[#800020]/20 bg-[#800020]/5 px-3 py-2 text-xs font-semibold text-[#800020] transition-colors duration-200 hover:border-[#800020] hover:bg-[#800020] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:px-4 sm:text-sm"
          >
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              {faq.link.label}
            </span>

            <ArrowRight
              size={15}
              strokeWidth={1.8}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>
      )}
    </div>
  );
}
