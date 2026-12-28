import Image from "next/image";

import { Crown, Target, Eye, UserRound, Sparkles } from "lucide-react";

// ==========================================
// OWNER INFORMATION
// ==========================================

const owner = {
  name: "Mehboob Alam",
  designation: "Owner, Ruby Watch",
  initials: "MA",
};

// ==========================================
// MISSION & VISION DATA
// ==========================================

const brandGoals = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "To make stylish watches and lifestyle accessories accessible through a convenient, customer-focused shopping experience.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description:
      "To build a trusted lifestyle shopping destination where customers can discover products that reflect their individuality.",
  },
];

// ==========================================
// OUR STORY COMPONENT
// ==========================================

export default function OurStory() {
  return (
    <section
      aria-labelledby="our-story-title"
      className="bg-[#F5F1EC] px-3 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10"
    >
      <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6 lg:space-y-8">
        {/* ==================================
            BRAND STORY
        ================================== */}

        <div className="grid min-w-0 items-center gap-5 sm:gap-6 lg:grid-cols-2 lg:gap-10">
          {/* ==================================
              BRAND IMAGE
          ================================== */}

          <div className="group relative isolate min-h-[240px] min-w-0 overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-[#210009] shadow-md sm:min-h-[300px] sm:rounded-2xl lg:min-h-[320px]">
            {/* SHOWROOM IMAGE */}

            <Image
              src="/images/about/our-story.png"
              alt="Ruby Watch premium watches, bags and lifestyle accessories collection"
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-700 motion-safe:group-hover:scale-105"
            />

            {/* PREMIUM GRADIENT OVERLAY */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#210009]/95 via-[#590016]/15 to-transparent"
            />

            {/* GOLD FRAME */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-lg border border-[#D4AF37]/40 sm:inset-4"
            />

            {/* BRAND LABEL */}

            <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#210009]/80 px-3 py-1.5 backdrop-blur-sm sm:left-6 sm:top-6">
              <Crown size={14} className="text-[#D4AF37]" />

              <span className="text-[9px] font-semibold tracking-[0.15em] text-[#D4AF37]">
                PREMIUM COLLECTION
              </span>
            </div>

            {/* BRAND LOGO CONTENT */}

            <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-6 text-center sm:pb-8">
              <h3 className="font-serif text-2xl font-semibold tracking-[0.15em] text-white sm:text-3xl">
                RUBY WATCH
              </h3>

              <div
                aria-hidden="true"
                className="mx-auto my-2 h-[2px] w-12 rounded-full bg-[#D4AF37]"
              />

              <p className="text-[10px] font-medium tracking-[0.22em] text-[#D4AF37]">
                STYLE BEYOND TIME
              </p>
            </div>

            {/* BOTTOM GOLD LINE */}

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
            />
          </div>

          {/* ==================================
              BRAND DESCRIPTION
          ================================== */}

          <div className="min-w-0 py-1 sm:py-2">
            {/* SECTION LABEL */}

            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#800020]/10 bg-[#800020]/5 px-3 py-1.5">
              <Sparkles size={13} className="shrink-0 text-[#800020]" />

              <p className="text-[10px] font-semibold tracking-[0.15em] text-[#800020]">
                WHO WE ARE
              </p>
            </div>

            {/* SECTION HEADING */}

            <h2
              id="our-story-title"
              className="break-words font-serif text-2xl font-semibold leading-tight text-[#171717] sm:text-3xl lg:text-[36px]"
            >
              More Than Just <span className="text-[#800020]">Watches</span>
            </h2>

            {/* GOLD DIVIDER */}

            <div
              aria-hidden="true"
              className="my-4 h-[2px] w-16 rounded-full bg-gradient-to-r from-[#D4AF37] to-transparent"
            />

            {/* STORY CONTENT */}

            <div className="space-y-3 text-sm leading-6 text-[#6B6560] sm:leading-7">
              <p>
                Ruby Watch is a lifestyle shopping destination that brings
                together timeless watches, stylish accessories and everyday
                essentials.
              </p>

              <p>
                From elegant timepieces to bags, belts, wallets, caps and more,
                our collection is focused on helping customers express their
                personal style.
              </p>

              <p>
                We believe that great style should be accessible, meaningful and
                suitable for every occasion.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================
            OWNER SECTION
        ================================== */}

        <div className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white shadow-sm sm:rounded-2xl">
          <div className="grid min-w-0 items-stretch md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
            {/* OWNER PROFILE CARD */}

            <div className="relative isolate flex min-w-0 flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#28000B] via-[#590016] to-[#800020] px-4 py-6 text-center text-white">
              {/* BACKGROUND DECORATION */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-[#D4AF37]/15"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full border border-[#D4AF37]/15"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4AF37]/15"
              />

              {/* OWNER AVATAR */}

              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-white/10 shadow-lg sm:h-24 sm:w-24">
                <span className="font-serif text-3xl text-[#D4AF37] sm:text-4xl">
                  {owner.initials}
                </span>

                {/* CROWN BADGE */}

                <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#800020] bg-[#D4AF37] text-[#28000B]">
                  <Crown size={14} />
                </div>
              </div>

              {/* OWNER INFORMATION */}

              <h3 className="relative mt-3 break-words font-serif text-xl font-semibold sm:text-2xl">
                {owner.name}
              </h3>

              <p className="relative mt-1 text-xs font-medium text-[#D4AF37]">
                {owner.designation}
              </p>

              <div
                aria-hidden="true"
                className="mt-3 h-[2px] w-10 rounded-full bg-[#D4AF37]/60"
              />
            </div>

            {/* ==================================
                OWNER DESCRIPTION
            ================================== */}

            <div className="min-w-0 p-4 sm:p-5 lg:p-6">
              <div className="mb-2 flex items-center gap-1.5 text-[#800020]">
                <UserRound size={15} className="shrink-0" />

                <span className="text-[10px] font-semibold tracking-[0.15em]">
                  MEET OUR OWNER
                </span>
              </div>

              <h2 className="break-words font-serif text-xl font-semibold leading-tight text-[#171717] sm:text-2xl lg:text-[28px]">
                Leadership Behind Ruby Watch
              </h2>

              <p className="mt-2.5 text-xs leading-6 text-[#6B6560] sm:text-sm sm:leading-7">
                {owner.name} is the owner of Ruby Watch. The brand&apos;s focus
                is to bring together stylish products, thoughtful collections
                and a convenient shopping experience.
              </p>

              {/* BRAND PHILOSOPHY */}

              <div className="mt-3 flex min-w-0 items-start gap-3 rounded-lg border border-[#DED9D3] border-l-[3px] border-l-[#D4AF37] bg-[#F5F1EC] p-3 sm:mt-4 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/20 bg-white text-[#800020]">
                  <Sparkles size={18} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#800020]">
                    Our Brand Philosophy
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#6B6560] sm:text-sm sm:leading-6">
                    Combining style, quality and value to make everyday shopping
                    more enjoyable and meaningful.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================
            MISSION & VISION
        ================================== */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {brandGoals.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group relative h-full min-w-0 overflow-hidden rounded-xl border border-[#DED9D3] bg-white p-4 shadow-sm transition-all duration-200 hover:border-[#D4AF37]/60 hover:shadow-md sm:p-5"
            >
              {/* TOP DECORATIVE LINE */}

              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#800020] via-[#D4AF37] to-transparent"
              />

              <div className="flex items-start gap-3 sm:gap-4">
                {/* CARD ICON */}

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#800020]/10 bg-[#800020]/5 text-[#800020] transition-colors duration-200 group-hover:bg-[#800020] group-hover:text-white sm:h-12 sm:w-12">
                  <Icon size={23} strokeWidth={1.7} aria-hidden="true" />
                </div>

                {/* CARD CONTENT */}

                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-semibold text-[#171717] transition-colors group-hover:text-[#800020] sm:text-xl">
                    {title}
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-[#6B6560] sm:text-sm sm:leading-6">
                    {description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
