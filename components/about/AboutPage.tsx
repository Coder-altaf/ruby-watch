import Link from "next/link";

import {
  ArrowRight,
  Crown,
  ChevronRight,
  MessageCircle,
  Home,
} from "lucide-react";

import AboutBanner from "./AboutBanner";
import OurStory from "./OurStory";
import OurValues from "./OurValues";

import ShopByCategory from "@/components/home/ShopByCategory";

// ==========================================
// ABOUT PAGE
// ==========================================

export default function AboutPage() {
  return (
    <div className="w-full min-w-0 overflow-hidden bg-[#F5F1EC] text-[#171717]">
      {/* ==================================
          BREADCRUMB NAVIGATION
      ================================== */}

      <div className="border-b border-[#DED9D3] bg-white">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-xs sm:px-6 sm:text-sm lg:px-10"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-[#6B6560] transition-colors hover:text-[#800020]"
          >
            <Home size={14} aria-hidden="true" />
            Home
          </Link>

          <ChevronRight
            size={13}
            aria-hidden="true"
            className="shrink-0 text-gray-400"
          />

          <span aria-current="page" className="font-semibold text-[#800020]">
            About Us
          </span>
        </nav>
      </div>

      {/* ==================================
          MAIN ABOUT BANNER
      ================================== */}

      <AboutBanner />

      {/* ==================================
          BRAND STORY, OWNER,
          MISSION & VISION
      ================================== */}

      <OurStory />

      {/* ==================================
          CORE VALUES
      ================================== */}

      <OurValues />

      {/* ==================================
          SHOP BY CATEGORY
      ================================== */}

      <div className="min-w-0 bg-white">
        <ShopByCategory />
      </div>

      {/* ==================================
          BOTTOM CALL TO ACTION
      ================================== */}

      <section
        aria-labelledby="about-cta-title"
        className="px-3 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10"
      >
        <div className="relative isolate mx-auto flex min-h-[220px] max-w-7xl items-center justify-center overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#210009] via-[#590016] to-[#800020] px-4 py-7 text-center text-white shadow-md sm:min-h-[240px] sm:rounded-2xl sm:px-6 lg:min-h-[260px] lg:px-10">
          {/* ==================================
              BACKGROUND DECORATION
          ================================== */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full border border-[#D4AF37]/20 sm:h-80 sm:w-80"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 -top-36 h-80 w-80 rounded-full border border-[#D4AF37]/10 sm:h-96 sm:w-96"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full border border-[#D4AF37]/20 sm:h-80 sm:w-80"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-36 -left-28 h-80 w-80 rounded-full border border-[#D4AF37]/10 sm:h-96 sm:w-96"
          />

          {/* INNER GOLD FRAME */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-lg border border-[#D4AF37]/20 sm:inset-4 sm:rounded-xl"
          />

          {/* ==================================
              CTA CONTENT
          ================================== */}

          <div className="relative z-10 mx-auto w-full min-w-0 max-w-3xl">
            {/* PREMIUM LABEL */}

            <div className="mb-3 inline-flex items-center justify-center gap-2 rounded-full border border-[#D4AF37]/40 bg-white/5 px-3 py-1.5">
              <Crown
                size={15}
                strokeWidth={1.8}
                className="shrink-0 text-[#D4AF37]"
              />

              <span className="text-[9px] font-semibold tracking-[0.18em] text-[#D4AF37] sm:text-[10px]">
                DISCOVER YOUR STYLE
              </span>
            </div>

            {/* CTA HEADING */}

            <h2
              id="about-cta-title"
              className="break-words font-serif text-[28px] font-semibold leading-tight tracking-tight sm:text-[36px] lg:text-[42px]"
            >
              Your Style.{" "}
              <span className="text-[#D4AF37]">Your Statement.</span>
            </h2>

            {/* GOLD DIVIDER */}

            <div
              aria-hidden="true"
              className="mx-auto my-4 h-[2px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent sm:w-20"
            />

            {/* DESCRIPTION */}

            <p className="mx-auto max-w-xl text-xs leading-6 text-white/85 sm:text-sm sm:leading-7">
              Explore the Ruby Watch collection and discover watches and
              accessories that complement your everyday lifestyle.
            </p>

            {/* ==================================
                CTA BUTTONS
            ================================== */}

            <div className="mx-auto mt-5 grid w-full max-w-[340px] grid-cols-2 gap-2.5 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-3">
              {/* SHOP NOW */}

              <Link
                href="/products"
                className="group inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37] px-3 py-2.5 text-xs font-semibold text-[#28000B] shadow-sm transition-colors duration-200 hover:border-white hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:px-6 sm:text-sm"
              >
                Shop Now
                <ArrowRight
                  size={16}
                  className="shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                />
              </Link>

              {/* CONTACT US */}

              <Link
                href="/contact"
                className="inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#800020] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:px-6 sm:text-sm"
              >
                <MessageCircle size={16} className="shrink-0" />
                Contact Us
              </Link>
            </div>
          </div>

          {/* BOTTOM GOLD ACCENT */}

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />
        </div>
      </section>
    </div>
  );
}
