"use client";

import Link from "next/link";

import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Gift,
  ShieldCheck,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

export interface EmptyWishlistProps {
  title?: string;
  description?: string;
  shoppingHref?: string;
  buttonText?: string;
  showBenefits?: boolean;
  animated?: boolean;
  className?: string;
}

const benefits = [
  {
    icon: Heart,
    title: "Save Your Favourites",
    description: "Keep everything you love in one place.",
  },
  {
    icon: Gift,
    title: "Shop Anytime",
    description: "Find your saved products whenever you return.",
  },
  {
    icon: ShieldCheck,
    title: "Premium Shopping",
    description: "Discover watches and lifestyle accessories.",
  },
];

export default function EmptyWishlist({
  title = "Your Wishlist Is Empty",
  description = "Something special is waiting for you. Explore our collections and save your favourite products for later.",
  shoppingHref = "/categories",
  buttonText = "Explore Collection",
  showBenefits = true,
  animated = true,
  className = "",
}: EmptyWishlistProps) {
  const prefersReducedMotion = useReducedMotion();

  const enableAnimation =
    animated && !prefersReducedMotion;

  return (
    <motion.section
      initial={
        enableAnimation
          ? { opacity: 0, y: 16 }
          : false
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: enableAnimation ? 0.4 : 0,
      }}
      className={[
        "relative isolate overflow-hidden rounded-2xl",
        "border border-[#DED9D3] bg-white",
        "px-4 py-10 text-center sm:px-8 sm:py-14",
        "lg:py-16",
        className,
      ].join(" ")}
    >
      {/* Background Decoration */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-28 -top-28 h-64 w-64 rounded-full bg-[#800020]/5 blur-3xl" />

        <div className="absolute -bottom-28 -right-28 h-64 w-64 rounded-full bg-[#D4A64E]/10 blur-3xl" />
      </div>

      {/* Wishlist Illustration */}

      <div className="relative mx-auto mb-7 flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40">
        <div className="absolute inset-0 rounded-full border border-dashed border-[#D4A64E]/60" />

        <div className="absolute inset-3 rounded-full bg-[#F5F1EC]" />

        <div className="absolute inset-6 rounded-full border border-[#800020]/10 bg-white shadow-sm" />

        <Heart
          size={54}
          strokeWidth={1.3}
          className="relative text-[#800020]"
        />

        <div className="absolute right-0 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#800020] text-white shadow-md">
          <Sparkles size={17} />
        </div>

        <div className="absolute bottom-2 left-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#D4A64E] text-white">
          <ShoppingBag size={16} />
        </div>
      </div>

      {/* Brand Label */}

      <span className="inline-flex items-center gap-2 rounded-full border border-[#D4A64E]/30 bg-[#D4A64E]/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#916C28]">
        <Sparkles size={13} />

        Ruby Watch Favourites
      </span>

      {/* Heading */}

      <h2 className="mt-5 font-serif text-2xl font-semibold tracking-tight text-[#0D0D0D] sm:text-3xl lg:text-4xl">
        {title}
      </h2>

      <div className="mx-auto my-4 h-0.5 w-14 rounded-full bg-[#D4A64E]" />

      {/* Description */}

      <p className="mx-auto max-w-lg text-sm leading-relaxed text-gray-500 sm:text-base">
        {description}
      </p>

      {/* Shopping Button */}

      <Link
        href={shoppingHref}
        className="group mt-7 inline-flex items-center justify-center gap-3 rounded-lg bg-[#800020] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#600018] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020]"
      >
        <ShoppingBag size={18} />

        {buttonText}

        <ArrowRight
          size={17}
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>

      {/* Benefits */}

      {showBenefits && (
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-3 border-t border-[#DED9D3] pt-7 sm:grid-cols-3 sm:gap-4">
          {benefits.map(
            ({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-center gap-4 rounded-xl border border-[#DED9D3] bg-[#FAF8F5] p-4 text-left transition-colors hover:border-[#D4A64E]/60 sm:flex-col sm:text-center"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#800020]/10 text-[#800020]">
                  <Icon size={21} strokeWidth={1.7} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#0D0D0D]">
                    {title}
                  </h3>

                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                    {description}
                  </p>
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </motion.section>
  );
}