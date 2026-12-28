import Link from "next/link";
import Image from "next/image";
import { Crown, ArrowRight } from "lucide-react";

export default function AboutBanner() {
  return (
    <section
      aria-labelledby="about-banner-title"
      className="relative isolate flex min-h-[220px] w-full items-center overflow-hidden border-b-2 border-[#D4AF37] bg-[#210009] px-4 py-6 text-white sm:min-h-[250px] sm:px-6 lg:min-h-[280px] lg:px-10"
    >
      {/* ================================
          BACKGROUND BANNER IMAGE
      ================================= */}

      <Image
        src="/images/about/about-banner.png?v=3"
        alt="Ruby Watch Premium Watches and Accessories"
        fill
        priority
        unoptimized
        sizes="100vw"
        className="pointer-events-none z-0 object-cover object-left sm:object-center"
      />

      {/* ================================
          RUBY RED THEME OVERLAY
      ================================= */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-l from-[#210009]/95 via-[#590016]/30 to-transparent"
      />

      {/* MOBILE OVERLAY */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-black/60 md:bg-transparent"
      />

      {/* ================================
          BACKGROUND DECORATION
      ================================= */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-28 z-[3] h-64 w-64 rounded-full border border-[#D4AF37]/20 sm:h-80 sm:w-80 lg:h-96 lg:w-96"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 z-[3] h-64 w-64 rounded-full border border-[#D4AF37]/15 sm:h-80 sm:w-80"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 z-[3] rounded-xl border border-[#D4AF37]/20 sm:inset-3"
      />

      {/* ================================
          BANNER CONTENT
      ================================= */}

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl">
        <div className="mx-auto max-w-xl text-center md:ml-auto md:mr-0 md:w-[45%] md:text-left">
          {/* PREMIUM LABEL */}

          <div className="mb-3 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-[#D4AF37]/40 bg-black/20 px-3 py-1.5 backdrop-blur-sm">
            <Crown
              size={15}
              strokeWidth={1.8}
              className="shrink-0 text-[#D4AF37]"
            />

            <p className="text-[9px] font-semibold tracking-[0.16em] text-[#D4AF37] sm:text-[10px] sm:tracking-[0.22em]">
              THE STORY OF RUBY WATCH
            </p>
          </div>

          {/* MAIN HEADING */}

          <h1
            id="about-banner-title"
            className="break-words font-serif text-[26px] font-semibold leading-tight tracking-tight drop-shadow-md sm:text-[34px] lg:text-[42px]"
          >
            Timeless Elegance.
            <span className="mt-1 block text-[#D4AF37]">
              Exceptional Style.
            </span>
          </h1>

          {/* GOLD DIVIDER */}

          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-[2px] w-12 rounded-full bg-gradient-to-r from-[#D4AF37] to-transparent md:mx-0 md:w-20"
          />

          {/* DESCRIPTION */}

          <p className="mx-auto mt-3 max-w-md text-xs leading-5 text-white/90 sm:text-sm sm:leading-6 md:mx-0">
            Discover a world where timeless design, everyday essentials and
            individual style come together.
          </p>

          {/* EXPLORE BUTTON */}

          <Link
            href="/products"
            className="group mt-4 inline-flex min-h-10 max-w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#28000B] shadow-md transition-colors duration-200 hover:border-white hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] sm:px-5 sm:text-sm"
          >
            Explore Our Collection
            <ArrowRight
              size={15}
              className="shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
