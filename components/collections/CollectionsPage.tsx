import { Suspense } from "react";

import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Crown,
  Home,
  Layers3,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

import { getSeoCatalog, seoPaths } from "@/lib/seo";

import type { Collection } from "@/types/collection";

// ==========================================
// BANNER CONFIGURATION
// ==========================================

const COLLECTIONS_BANNER = "/images/banners/collections-banner.png";

// ==========================================
// COLLECTIONS HERO
// ==========================================

function CollectionsHero() {
  return (
    <section
      aria-labelledby="collections-hero-title"
      className="
        relative isolate
        flex flex-col
        overflow-hidden
        rounded-2xl
        bg-[#10080B]

        md:aspect-[3/1]
        md:min-h-[260px]
        md:items-center
        md:justify-center

        lg:min-h-[320px]
      "
    >
      {/* BANNER IMAGE */}

      <div
        className="
          pointer-events-none
          relative
          aspect-[3/1]
          w-full

          md:absolute
          md:inset-0
          md:h-full
          md:aspect-auto
        "
      >
        <SafeImage
          src={COLLECTIONS_BANNER}
          alt="Ruby Watch premium lifestyle collections"
          fill
          objectFit="contain"
          rounded="none"
          showSkeleton={false}
          showFallbackText={false}
          showBrand={false}
          sizes="100vw"
          containerClassName="h-full w-full"
        />

        {/* MOBILE GRADIENT */}

        <div
          aria-hidden="true"
          className="
            absolute inset-0
            bg-gradient-to-t
            from-[#10080B]
            via-transparent
            to-transparent

            md:hidden
          "
        />
      </div>

      {/* DESKTOP OVERLAY */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          hidden

          bg-black/15

          md:block
        "
      />

      {/* HERO CONTENT */}

      <div
        className="
          relative z-10
          mx-auto
          w-full
          px-5 pb-8 pt-3
          text-center

          sm:px-8 sm:pb-10

          md:max-w-[48%]
          md:px-2 md:py-8

          lg:max-w-[48%]
        "
      >
        {/* BRAND LABEL */}

        <div
          className="
            flex items-center
            justify-center gap-2

            text-[10px]
            font-semibold
            uppercase
            tracking-[0.18em]
            text-[#D4A64E]

            sm:text-xs
          "
        >
          <Crown size={21} className="shrink-0" />
          Ruby Watch Collection
        </div>

        {/* HERO TITLE */}

        <h1
          id="collections-hero-title"
          className="
            mt-4
            font-serif
            text-3xl
            font-semibold
            leading-tight
            text-white

            sm:text-4xl
            md:text-3xl
            lg:text-4xl
            xl:text-5xl
          "
        >
          Discover Your Perfect Style
        </h1>

        {/* GOLD DIVIDER */}

        <div
          aria-hidden="true"
          className="
            mx-auto mt-4
            h-[2px] w-16
            bg-[#D4A64E]

            sm:mt-5
          "
        />

        {/* DESCRIPTION */}

        <p
          className="
            mx-auto mt-4
            max-w-xl

            text-sm
            leading-relaxed
            text-white/85

            lg:text-base
          "
        >
          Explore premium watches, fashion accessories and lifestyle essentials
          for every style and occasion.
        </p>
      </div>
    </section>
  );
}

// ==========================================
// COLLECTION CARD
// ==========================================

function CollectionCard({ collection }: { collection: Collection }) {
  const href = seoPaths.collection(collection.slug);

  const image = collection.image || collection.banner || "";

  return (
    <Link
      href={href}
      className="
        group relative isolate
        block min-h-[300px]
        overflow-hidden
        rounded-2xl
        bg-[#111111]

        transition-shadow duration-300
        hover:shadow-xl

        sm:min-h-[320px]
        lg:min-h-[340px]

        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#800020]
      "
    >
      {/* COLLECTION IMAGE */}

      <div
        className="
          pointer-events-none
          absolute inset-0
        "
      >
        {image ? (
          <SafeImage
            src={image}
            alt={collection.name}
            fill
            objectFit="cover"
            rounded="none"
            showSkeleton={false}
            showFallbackText={false}
            showBrand={false}
            sizes="
              (max-width: 639px) 100vw,
              (max-width: 1023px) 50vw,
              33vw
            "
            containerClassName="
              h-full w-full
              transition-transform
              duration-500
              group-hover:scale-105
              motion-reduce:transform-none
            "
          />
        ) : (
          <div
            className="
              flex h-full w-full
              items-center justify-center

              bg-gradient-to-br
              from-[#151515]
              to-[#590016]
            "
          >
            <Layers3
              size={72}
              strokeWidth={0.7}
              className="text-[#D4A64E]/30"
            />
          </div>
        )}
      </div>

      {/* IMAGE OVERLAY */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0

          bg-gradient-to-t
          from-black/95
          via-black/35
          to-transparent
        "
      />

      {/* NAVIGATION ICON */}

      <div
        aria-hidden="true"
        className="
          absolute right-5 top-5
          z-10

          flex h-11 w-11
          items-center justify-center

          rounded-full
          border border-white/30
          bg-black/20
          text-white
          backdrop-blur-sm

          transition-colors
          group-hover:bg-[#D4A64E]
          group-hover:text-black
        "
      >
        <ArrowUpRight size={19} />
      </div>

      {/* COLLECTION CONTENT */}

      <div
        className="
          relative z-10

          flex min-h-[300px]
          flex-col justify-end

          p-5

          sm:min-h-[320px]
          sm:p-6

          lg:min-h-[340px]
        "
      >
        {/* GOLD LINE */}

        <div
          aria-hidden="true"
          className="
            mb-3 h-[2px] w-10
            bg-[#D4A64E]
          "
        />

        {/* SUBTITLE */}

        {collection.subtitle && (
          <p
            className="
              mb-2 text-[10px]
              font-semibold
              uppercase
              tracking-[0.18em]
              text-[#D4A64E]

              sm:text-xs
            "
          >
            {collection.subtitle}
          </p>
        )}

        {/* COLLECTION NAME */}

        <h2
          className="
            font-serif
            text-2xl
            font-semibold
            leading-tight
            text-white

            sm:text-3xl
          "
        >
          {collection.name}
        </h2>

        {/* DESCRIPTION */}

        {collection.description && (
          <p
            className="
              mt-2
              line-clamp-2
              max-w-xs

              text-sm
              leading-relaxed
              text-white/80
            "
          >
            {collection.description}
          </p>
        )}

        {/* COLLECTION BUTTON */}

        <span
          className="
            mt-5 inline-flex
            min-h-10 w-fit
            items-center justify-center
            gap-2

            rounded-lg
            bg-[#D4A64E]

            px-4 py-2.5
            text-xs
            font-semibold
            text-[#090909]

            transition-colors
            group-hover:bg-[#F2D184]

            sm:text-sm
          "
        >
          {collection.buttonText || "Shop Collection"}

          <ArrowRight
            size={16}
            className="
              shrink-0
              transition-transform
              motion-safe:group-hover:translate-x-1
            "
          />
        </span>
      </div>
    </Link>
  );
}

// ==========================================
// COLLECTIONS CONTENT
// ==========================================

async function CollectionsContent() {
  const catalog = await getSeoCatalog();

  const collections = [...catalog.collections]
    .filter((collection) => collection.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // ========================================
  // EMPTY STATE
  // ========================================

  if (collections.length === 0) {
    return (
      <div
        className="
          rounded-2xl
          border border-[#E6E0D9]
          bg-white

          px-6 py-16
          text-center
        "
      >
        <Layers3 size={48} className="mx-auto text-[#D4A64E]" />

        <h2
          className="
            mt-4 text-xl
            font-semibold
            text-[#171717]
          "
        >
          No Collections Available
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Explore our product categories and discover your favourite styles.
        </p>

        <Link
          href="/categories"
          className="
            mt-5 inline-flex
            items-center gap-2

            rounded-lg
            bg-[#800020]

            px-5 py-3
            text-sm
            font-semibold
            text-white
          "
        >
          Explore Categories
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  // ========================================
  // COLLECTION GRID
  // ========================================

  return (
    <section aria-label="All Collections" className="space-y-5">
      {/* SECTION HEADING */}

      <div
        className="
          flex flex-wrap
          items-center
          justify-between gap-3
        "
      >
        <div>
          <h2
            className="
              text-2xl
              font-semibold
              text-[#171717]

              sm:text-3xl
            "
          >
            Explore Collections
          </h2>

          <p
            className="
              mt-1 text-sm
              text-[#77716B]
            "
          >
            Discover styles for every occasion.
          </p>
        </div>

        {/* COLLECTION COUNT */}

        <span
          className="
            rounded-full
            border border-[#E6E0D9]
            bg-white

            px-4 py-2
            text-xs
            font-semibold
            text-[#800020]

            sm:text-sm
          "
        >
          {collections.length}{" "}
          {collections.length === 1 ? "Collection" : "Collections"}
        </span>
      </div>

      {/* RESPONSIVE GRID */}

      <div
        className="
          grid grid-cols-1
          gap-4

          sm:grid-cols-2
          sm:gap-5

          lg:grid-cols-3
          lg:gap-6
        "
      >
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}

// ==========================================
// COLLECTIONS LOADING
// ==========================================

function CollectionsLoading() {
  return (
    <div
      role="status"
      aria-label="Loading collections"
      className="
        grid grid-cols-1
        gap-5

        sm:grid-cols-2
        lg:grid-cols-3
      "
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="
              h-[300px]
              animate-pulse
              rounded-2xl
              bg-[#E4DED6]

              motion-reduce:animate-none
            "
        />
      ))}
    </div>
  );
}

// ==========================================
// EXPLORE CATEGORIES
// ==========================================

function ExploreCategories() {
  return (
    <section
      className="
        flex flex-col
        items-center
        justify-between
        gap-5

        rounded-2xl
        border border-[#E6E0D9]
        bg-white

        p-6
        text-center

        sm:flex-row
        sm:text-left

        lg:p-8
      "
    >
      <div>
        <h2
          className="
            text-xl
            font-semibold
            text-[#171717]

            sm:text-2xl
          "
        >
          Find Your Perfect Style
        </h2>

        <p
          className="
            mt-2 text-sm
            text-[#77716B]
          "
        >
          Discover more from all our product categories.
        </p>
      </div>

      <Link
        href="/categories"
        className="
          inline-flex
          shrink-0
          items-center
          justify-center gap-2

          rounded-lg
          bg-[#800020]

          px-5 py-3
          text-sm
          font-semibold
          text-white

          transition-colors
          hover:bg-[#600018]
        "
      >
        Explore Categories
        <ArrowRight size={17} />
      </Link>
    </section>
  );
}

// ==========================================
// MAIN COLLECTIONS PAGE
// ==========================================

export default function CollectionsPage() {
  return (
    <main
      className="
        min-h-screen
        bg-[#F5F1EC]
      "
    >
      <div
        className="
          mx-auto
          max-w-[1440px]

          space-y-6
          px-4 py-5

          sm:px-6 sm:py-7
          lg:px-10
        "
      >
        {/* BREADCRUMB */}

        <nav
          aria-label="Breadcrumb"
          className="
            flex flex-wrap
            items-center gap-2

            text-xs
            text-[#77716B]

            sm:text-sm
          "
        >
          <Link
            href="/"
            className="
              inline-flex
              items-center gap-1

              transition-colors
              hover:text-[#800020]
            "
          >
            <Home size={15} />
            Home
          </Link>

          <ChevronRight size={14} aria-hidden="true" />

          <span
            aria-current="page"
            className="
              font-semibold
              text-[#800020]
            "
          >
            Collections
          </span>
        </nav>

        {/* COLLECTIONS BANNER */}

        <CollectionsHero />

        {/* COLLECTIONS GRID */}

        <Suspense fallback={<CollectionsLoading />}>
          <CollectionsContent />
        </Suspense>

        {/* EXPLORE CATEGORIES */}

        <ExploreCategories />
      </div>
    </main>
  );
}
