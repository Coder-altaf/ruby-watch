"use client";

import { useState } from "react";

import Link from "next/link";
import Image from "next/image";

import {
  Search,
  X,
  ChevronRight,
  CircleHelp,
  LayoutGrid,
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw,
  UserRound,
  Watch,
  Headphones,
  ArrowRight,
  MessageCircle,
  Home,
} from "lucide-react";

import {
  faqCategories,
  getActiveFAQs,
  searchFAQs,
  type FAQCategory,
} from "@/data/faq";

import FAQAccordion from "./FAQAccordion";

// ==========================================
// TYPES
// ==========================================

type SelectedCategory = FAQCategory | "all";

// ==========================================
// CATEGORY ICONS
// ==========================================

const categoryIcons = {
  all: LayoutGrid,
  general: CircleHelp,
  orders: ShoppingBag,
  payment: CreditCard,
  shipping: Truck,
  returns: RotateCcw,
  account: UserRound,
  products: Watch,
};

// ==========================================
// FAQ PAGE
// ==========================================

export default function FAQPage() {
  const [search, setSearch] = useState("");

  const [category, setCategory] = useState<SelectedCategory>("all");

  const allFAQs = getActiveFAQs();

  const filteredFAQs = searchFAQs(search, category);

  const activeCategory = faqCategories.find((item) => item.id === category);

  // ==========================================
  // RESET FILTERS
  // ==========================================

  function resetFilters() {
    setSearch("");
    setCategory("all");
  }

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#F5F1EC] text-[#171717]">
      {/* ==================================
          BREADCRUMB
      ================================== */}

      <div className="border-b border-[#DED9D3] bg-white">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-xs sm:px-6 sm:text-sm lg:px-10"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-gray-500 transition-colors hover:text-[#800020]"
          >
            <Home size={14} />
            Home
          </Link>

          <ChevronRight size={14} className="shrink-0 text-gray-400" />

          <span aria-current="page" className="font-semibold text-[#800020]">
            Help & Support
          </span>
        </nav>
      </div>

      {/* ==================================
          PREMIUM HELP CENTRE BANNER
      ================================== */}

      <section
        aria-labelledby="faq-banner-title"
        className="relative isolate flex min-h-[240px] w-full items-center overflow-hidden border-b-2 border-[#D4AF37] bg-[#210009] px-4 py-6 text-white sm:min-h-[260px] sm:px-6 lg:min-h-[280px] lg:px-10"
      >
        {/* BACKGROUND IMAGE */}

        <Image
          src="/images/faq/faq-banner.png?v=1"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="pointer-events-none z-0 object-cover object-left sm:object-center"
        />

        {/* RUBY RED OVERLAY */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-l from-[#210009]/95 via-[#590016]/40 to-transparent"
        />

        {/* MOBILE OVERLAY */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-black/60 md:bg-transparent"
        />

        {/* GOLD BORDER */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-[3] rounded-xl border border-[#D4AF37]/25 sm:inset-3"
        />

        {/* DECORATION */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 z-[3] h-72 w-72 rounded-full border border-[#D4AF37]/15"
        />

        {/* BANNER CONTENT */}

        <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl">
          <div className="mx-auto max-w-xl text-center md:ml-auto md:mr-0 md:w-[48%] md:text-left">
            {/* PREMIUM LABEL */}

            <div className="mb-3 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-[#D4AF37]/40 bg-black/20 px-3 py-1.5 backdrop-blur-sm">
              <Headphones size={15} className="shrink-0 text-[#D4AF37]" />

              <span className="text-[9px] font-semibold tracking-[0.16em] text-[#D4AF37] sm:text-[10px]">
                RUBY WATCH HELP CENTRE
              </span>
            </div>

            {/* HEADING */}

            <h1
              id="faq-banner-title"
              className="break-words font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[42px]"
            >
              How Can We <span className="text-[#D4AF37]">Help You?</span>
            </h1>

            {/* GOLD DIVIDER */}

            <div
              aria-hidden="true"
              className="mx-auto my-3 h-[2px] w-16 rounded-full bg-gradient-to-r from-[#D4AF37] to-transparent md:mx-0"
            />

            {/* DESCRIPTION */}

            <p className="mx-auto max-w-md text-xs leading-5 text-white/85 sm:text-sm sm:leading-6 md:mx-0">
              Find answers to frequently asked questions about shopping, orders,
              payments and delivery.
            </p>

            {/* ==================================
                SEARCH INPUT
            ================================== */}

            <div className="relative mt-4 w-full min-w-0">
              <Search
                size={19}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#800020]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your questions..."
                aria-label="Search frequently asked questions"
                className="min-h-12 w-full min-w-0 rounded-lg border border-[#D4AF37]/50 bg-white py-3 pl-11 pr-11 text-sm text-[#171717] shadow-md outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#D4AF37] [&::-webkit-search-cancel-button]:hidden"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-[#F5F1EC] hover:text-[#800020]"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* FAQ COUNT */}

            <p className="mt-3 text-[11px] text-white/75 sm:text-xs">
              Explore {allFAQs.length} frequently asked questions
            </p>
          </div>
        </div>
      </section>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <div className="mx-auto w-full min-w-0 max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          {/* ==================================
              CATEGORY SIDEBAR
          ================================== */}

          <aside className="min-w-0 overflow-hidden rounded-xl border border-[#DED9D3] bg-white shadow-sm lg:sticky lg:top-28">
            {/* SIDEBAR HEADER */}

            <div className="flex items-center gap-3 border-b border-[#D4AF37]/30 bg-gradient-to-r from-[#28000B] to-[#800020] px-4 py-3.5 text-white">
              <LayoutGrid size={19} className="shrink-0 text-[#D4AF37]" />

              <h2 className="text-sm font-semibold sm:text-base">
                Browse Topics
              </h2>
            </div>

            {/* CATEGORY GRID */}

            <div className="grid grid-cols-2 gap-2 p-2.5 sm:grid-cols-3 sm:gap-3 sm:p-4 lg:grid-cols-1 lg:gap-2 lg:p-3">
              {faqCategories.map((item) => {
                const Icon = categoryIcons[item.id];

                const count =
                  item.id === "all"
                    ? allFAQs.length
                    : allFAQs.filter((faq) => faq.category === item.id).length;

                const active = category === item.id;

                if (count === 0) return null;

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(item.id)}
                    className={`group flex min-h-[52px] min-w-0 items-center gap-2 rounded-lg border px-2 py-2.5 text-left transition-colors sm:gap-3 sm:px-3 ${
                      active
                        ? "border-[#800020] bg-[#800020] text-white shadow-sm"
                        : "border-[#DED9D3] bg-[#FAF8F5] text-gray-600 hover:border-[#D4AF37] hover:text-[#800020]"
                    }`}
                  >
                    {/* CATEGORY ICON */}

                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md sm:h-8 sm:w-8 ${
                        active
                          ? "bg-white/10 text-[#D4AF37]"
                          : "bg-[#800020]/5 text-[#800020]"
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.8} />
                    </span>

                    {/* CATEGORY NAME */}

                    <span className="min-w-0 flex-1 break-words text-[11px] font-medium leading-4 sm:text-xs lg:text-sm">
                      {item.name}
                    </span>

                    {/* QUESTION COUNT */}

                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2 ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#800020]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ==================================
                DESKTOP SUPPORT BOX
            ================================== */}

            <div className="mx-3 mb-3 hidden rounded-xl border border-[#D4AF37]/25 bg-[#F5F1EC] p-4 lg:block">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#800020] text-[#D4AF37]">
                <Headphones size={22} />
              </div>

              <h3 className="text-sm font-semibold">Need More Help?</h3>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Visit our customer support page for additional assistance.
              </p>

              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#800020] hover:underline"
              >
                Contact Us
                <ArrowRight size={15} />
              </Link>
            </div>
          </aside>

          {/* ==================================
              FAQ QUESTIONS SECTION
          ================================== */}

          <section
            aria-labelledby="faq-questions-title"
            className="w-full min-w-0"
          >
            {/* SECTION HEADER */}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DED9D3] bg-white p-3 shadow-sm sm:p-5">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-[0.16em] text-[#800020] sm:text-[10px]">
                  FREQUENTLY ASKED QUESTIONS
                </p>

                <h2
                  id="faq-questions-title"
                  className="mt-1 break-words font-serif text-xl font-semibold sm:text-2xl lg:text-3xl"
                >
                  {activeCategory?.name || "All Questions"}
                </h2>

                <p
                  aria-live="polite"
                  className="mt-2 text-xs text-gray-500 sm:text-sm"
                >
                  Showing{" "}
                  <span className="font-semibold text-[#800020]">
                    {filteredFAQs.length}
                  </span>{" "}
                  of {allFAQs.length} questions
                </p>
              </div>

              {/* RESET FILTERS */}

              {(search || category !== "all") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#DED9D3] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#800020] transition-colors hover:border-[#800020] sm:text-sm"
                >
                  <RotateCcw size={14} className="shrink-0" />
                  Reset Filters
                </button>
              )}
            </div>

            {/* ==================================
                FAQ ACCORDION
            ================================== */}

            <div className="w-full min-w-0">
              <FAQAccordion
                key={`${category}-${search}`}
                faqs={filteredFAQs}
                onReset={resetFilters}
              />
            </div>
          </section>
        </div>

        {/* ==================================
            CUSTOMER SUPPORT CTA BANNER
        ================================== */}

        <section
          aria-labelledby="support-cta-title"
          className="relative isolate mt-6 overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#210009] via-[#590016] to-[#800020] px-4 py-7 text-center text-white shadow-md sm:mt-8 sm:px-6 sm:py-9 lg:mt-10 lg:py-10"
        >
          {/* GOLD FRAME */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4AF37]/20 sm:inset-3"
          />

          {/* BACKGROUND DECORATIONS */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-[#D4AF37]/20"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-[#D4AF37]/20"
          />

          {/* CTA CONTENT */}

          <div className="relative z-10 mx-auto max-w-2xl">
            {/* SUPPORT ICON */}

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-white/10 text-[#D4AF37] sm:h-14 sm:w-14">
              <Headphones size={26} strokeWidth={1.7} />
            </div>

            {/* LABEL */}

            <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37]">
              RUBY WATCH CUSTOMER CARE
            </p>

            {/* HEADING */}

            <h2
              id="support-cta-title"
              className="mt-2 font-serif text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl"
            >
              Still Have <span className="text-[#D4AF37]">Questions?</span>
            </h2>

            {/* DIVIDER */}

            <div
              aria-hidden="true"
              className="mx-auto my-3 h-[2px] w-16 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
            />

            {/* DESCRIPTION */}

            <p className="mx-auto max-w-lg text-xs leading-6 text-white/85 sm:text-sm">
              Can&apos;t find the answer you are looking for? Explore our
              customer support options for additional assistance.
            </p>

            {/* CTA BUTTONS */}

            <div className="mx-auto mt-5 grid w-full max-w-[380px] grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 sm:flex sm:max-w-none sm:justify-center sm:gap-3">
              {/* CONTACT US */}

              <Link
                href="/contact"
                className="inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37] px-3 py-2.5 text-xs font-semibold text-[#28000B] transition-colors hover:border-white hover:bg-white sm:px-6 sm:text-sm"
              >
                <MessageCircle size={16} className="shrink-0" />
                Contact Us
              </Link>

              {/* CONTINUE SHOPPING */}

              <Link
                href="/products"
                className="group inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#800020] sm:px-6 sm:text-sm"
              >
                Continue Shopping
                <ArrowRight
                  size={16}
                  className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
