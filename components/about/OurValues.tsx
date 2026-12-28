import {
  Gem,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  ShoppingBag,
  Headphones,
} from "lucide-react";

// ==========================================
// CORE VALUES DATA
// ==========================================

const values = [
  {
    icon: Gem,
    title: "Quality Focus",
    description:
      "A focus on thoughtfully selected products that combine style and everyday usability.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description: "Clear product information and transparent shopping policies.",
  },
  {
    icon: HeartHandshake,
    title: "Customer First",
    description:
      "Putting customer needs at the centre of our shopping experience.",
  },
  {
    icon: Sparkles,
    title: "Timeless Style",
    description:
      "Collections inspired by classic elegance and contemporary trends.",
  },
  {
    icon: ShoppingBag,
    title: "Convenient Shopping",
    description: "A simple and enjoyable way to discover lifestyle products.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Helping customers find answers to their shopping and order-related questions.",
  },
];

// ==========================================
// OUR VALUES COMPONENT
// ==========================================

export default function OurValues() {
  return (
    <section
      aria-labelledby="our-values-title"
      className="relative overflow-hidden border-y border-[#DED9D3] bg-[#FAF8F5] px-3 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-12"
    >
      <div className="relative mx-auto max-w-7xl">
        {/* SECTION HEADER */}

        <div className="mx-auto mb-6 max-w-xl text-center sm:mb-8">
          <div className="mb-3 inline-flex items-center justify-center gap-2 rounded-full border border-[#800020]/15 bg-[#800020]/5 px-3 py-1.5">
            <Sparkles size={13} className="text-[#800020]" />

            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#800020]">
              WHAT WE BELIEVE IN
            </span>
          </div>

          <h2
            id="our-values-title"
            className="font-serif text-2xl font-semibold leading-tight text-[#171717] sm:text-3xl lg:text-[36px]"
          >
            Our Core <span className="text-[#800020]">Values</span>
          </h2>

          {/* GOLD DIVIDER */}

          <div
            aria-hidden="true"
            className="mx-auto my-3 h-[2px] w-16 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />

          <p className="text-xs leading-6 text-[#6B6560] sm:text-sm">
            The principles that guide our brand and shape our customer
            experience.
          </p>
        </div>

        {/* ==================================
            VALUES GRID
        ================================== */}

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group relative h-full min-w-0 overflow-hidden rounded-xl border border-[#DED9D3] bg-white p-3 shadow-sm transition-all duration-300 hover:border-[#D4AF37]/70 hover:shadow-md sm:p-5"
            >
              {/* TOP GOLD ACCENT */}

              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#800020] via-[#D4AF37] to-transparent"
              />

              {/* BACKGROUND DECORATION */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#800020]/[0.03] transition-colors group-hover:bg-[#D4AF37]/10"
              />

              {/* CARD CONTENT */}

              <div className="relative flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                {/* VALUE ICON */}

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-gradient-to-br from-[#28000B] to-[#800020] text-[#D4AF37] shadow-sm transition-transform duration-300 motion-safe:group-hover:scale-105 sm:h-12 sm:w-12">
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                </div>

                {/* VALUE DETAILS */}

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-xs font-semibold leading-5 text-[#171717] transition-colors group-hover:text-[#800020] sm:text-base">
                    {title}
                  </h3>

                  <div
                    aria-hidden="true"
                    className="my-2 h-[2px] w-6 rounded-full bg-[#D4AF37]/70"
                  />

                  <p className="text-[11px] leading-5 text-[#6B6560] sm:text-sm sm:leading-6">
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
