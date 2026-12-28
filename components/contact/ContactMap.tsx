import {
  MapPin,
  Navigation,
  ExternalLink,
  Compass,
  ArrowUpRight,
} from "lucide-react";

interface ContactMapProps {
  address: string;
}

// ==========================================
// RUBY WATCH - STORE LOCATION
// ==========================================

export default function ContactMap({ address }: ContactMapProps) {
  const storeAddress = address?.trim() || "";

  if (!storeAddress) return null;

  const location = encodeURIComponent(storeAddress);

  // ========================================
  // GOOGLE MAPS URLS
  // ========================================

  const mapEmbedUrl = `https://maps.google.com/maps?q=${location}&z=16&output=embed`;

  const mapSearchUrl = `https://www.google.com/maps/search/?api=1&query=${location}`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location}`;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      id="store-location"
      aria-labelledby="store-location-heading"
      className="min-w-0 scroll-mt-28"
    >
      {/* ===================================
          SECTION HEADING
      =================================== */}

      <div className="mb-6 text-center">
        <div className="mb-3 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#B89555]" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
            Visit Our Store
          </p>

          <span className="h-px w-8 bg-[#B89555]" />
        </div>

        <h2
          id="store-location-heading"
          className="font-serif text-3xl leading-tight text-[#171717] sm:text-4xl"
        >
          Find Ruby Watch
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#77716B]">
          Discover our collection and experience Ruby Watch in person.
        </p>
      </div>

      {/* ===================================
          LOCATION CONTAINER
      =================================== */}

      <div
        className="
          grid min-w-0 grid-cols-1
          overflow-hidden rounded-2xl
          border border-[#DED9D3]
          bg-white shadow-sm
          lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]
        "
      >
        {/* =================================
            STORE INFORMATION
        ================================= */}

        <div
          className="
            relative isolate flex min-w-0
            flex-col justify-center
            overflow-hidden
            bg-gradient-to-br
            from-[#101010]
            via-[#211719]
            to-[#35000E]
            p-5 text-white
            sm:p-7 lg:p-8
          "
        >
          {/* DECORATIVE CIRCLES */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-24 -top-24
              h-64 w-64 rounded-full
              border border-[#D4AF37]/15
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -bottom-28 -left-24
              h-72 w-72 rounded-full
              border border-[#D4AF37]/10
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              bottom-8 right-8
              h-24 w-24 rounded-full
              border border-[#D4AF37]/10
            "
          />

          <div className="relative">
            {/* STORE ICON */}

            <div
              className="
                mb-5 flex h-14 w-14
                items-center justify-center
                rounded-xl
                border border-[#D4AF37]/30
                bg-[#D4AF37]/10
                text-[#D4AF37]
              "
            >
              <MapPin size={27} strokeWidth={1.6} aria-hidden="true" />
            </div>

            {/* STORE BRAND */}

            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
              Discover Our Location
            </p>

            <h3 className="mt-2 font-serif text-2xl sm:text-3xl">Ruby Watch</h3>

            <p className="mt-2 text-xs leading-6 text-white/60">
              Timeless style. Personal service.
            </p>

            <div className="my-5 h-px bg-[#D4AF37]/20" />

            {/* STORE ADDRESS */}

            <div className="flex items-start gap-3">
              <MapPin
                size={19}
                strokeWidth={1.7}
                className="mt-0.5 shrink-0 text-[#D4AF37]"
                aria-hidden="true"
              />

              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#D4AF37]">
                  Store Address
                </p>

                <address
                  className="
                    mt-2 whitespace-pre-line
                    break-words text-sm
                    not-italic leading-7
                    text-white/80
                  "
                >
                  {storeAddress}
                </address>
              </div>
            </div>

            {/* =================================
                LOCATION ACTIONS
            ================================= */}

            <div className="mt-6 flex flex-col gap-3">
              {/* GET DIRECTIONS */}

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  group inline-flex min-h-11
                  w-full items-center
                  justify-center gap-2.5
                  rounded-lg bg-[#D4AF37]
                  px-4 py-3 text-sm
                  font-semibold text-[#171717]
                  transition-all duration-300
                  hover:bg-[#E5C568]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-white
                "
              >
                <Navigation size={17} strokeWidth={1.8} aria-hidden="true" />
                Get Directions
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="
                    transition-transform
                    duration-300
                    group-hover:-translate-y-0.5
                    group-hover:translate-x-0.5
                  "
                />
              </a>

              {/* OPEN GOOGLE MAPS */}

              <a
                href={mapSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex min-h-11
                  w-full items-center
                  justify-center gap-2
                  rounded-lg
                  border border-white/20
                  px-4 py-3 text-xs
                  font-medium text-white/85
                  transition-all duration-300
                  hover:border-[#D4AF37]
                  hover:text-[#D4AF37]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4AF37]
                "
              >
                <ExternalLink size={15} aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* =================================
            GOOGLE MAP
        ================================= */}

        <div
          className="
            relative min-w-0
            overflow-hidden
            bg-[#EAE7E1]
          "
        >
          <iframe
            title="Ruby Watch store location on Google Maps"
            src={mapEmbedUrl}
            className="
              block h-[300px]
              w-full border-0
              sm:h-[360px]
              lg:absolute lg:inset-0
              lg:h-full
            "
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer"
          />

          {/* MAP QUICK ACTION */}

          <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
            <a
              href={mapSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Ruby Watch location in Google Maps"
              className="
                flex items-center gap-2
                rounded-lg
                border border-[#DED9D3]
                bg-white px-3 py-2.5
                text-xs font-semibold
                text-[#171717]
                shadow-md
                transition-colors duration-200
                hover:text-[#800020]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#800020]
              "
            >
              <Compass
                size={16}
                className="text-[#800020]"
                aria-hidden="true"
              />

              <span className="hidden sm:inline">Explore Location</span>

              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* ===================================
          LOCATION FOOTER
      =================================== */}

      <div
        className="
          mt-4 flex flex-wrap
          items-center justify-center
          gap-2 text-center
          text-xs leading-5
          text-[#77716B]
        "
      >
        <Navigation
          size={13}
          className="shrink-0 text-[#A67C32]"
          aria-hidden="true"
        />
        Use Google Maps for navigation and directions to our store.
      </div>
    </section>
  );
}
