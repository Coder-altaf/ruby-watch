import { Watch } from "lucide-react";

export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-[75vh] bg-[#F5F1EC] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">

        {/* Brand Loader */}

        <div className="flex flex-col items-center justify-center py-10">

          <div className="relative flex h-24 w-24 items-center justify-center">

            {/* Outer Circle */}

            <div className="absolute inset-0 rounded-full border-2 border-[#800020]/10" />

            {/* Animated Circle */}

            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#800020] border-r-[#D4AF37] motion-safe:animate-spin" />

            {/* Watch Icon */}

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#800020] text-[#D4AF37] shadow-lg">
              <Watch size={32} strokeWidth={1.5} />
            </div>

          </div>

          <h2 className="mt-6 font-serif text-2xl font-bold tracking-widest text-[#800020]">
            RUBY WATCH
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Loading your experience...
          </p>

          {/* Loading Dots */}

          <div
            aria-hidden="true"
            className="mt-4 flex items-center gap-1.5"
          >
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-2 w-2 rounded-full bg-[#800020] motion-safe:animate-bounce"
                style={{
                  animationDelay: `${delay}ms`,
                }}
              />
            ))}
          </div>

        </div>

        {/* Skeleton Content */}

        <div
          aria-hidden="true"
          className="space-y-6 motion-safe:animate-pulse"
        >

          {/* Section Heading */}

          <div className="flex items-center justify-between">

            <div className="space-y-3">
              <div className="h-7 w-40 rounded-md bg-[#DED9D3] sm:w-56" />

              <div className="h-3 w-28 rounded-md bg-[#DED9D3] sm:w-40" />
            </div>

            <div className="h-9 w-20 rounded-md bg-[#DED9D3]" />

          </div>

          {/* Product Skeleton Cards */}

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 sm:gap-5">

            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
              >

                {/* Product Image */}

                <div className="relative flex aspect-square items-center justify-center bg-[#EAE5DF]">

                  <Watch
                    size={48}
                    strokeWidth={1}
                    className="text-[#C8C0B8]"
                  />

                  <div className="absolute left-3 top-3 h-5 w-12 rounded bg-[#DED9D3]" />

                  <div className="absolute right-3 top-3 h-8 w-8 rounded-full bg-white/70" />

                </div>

                {/* Product Information */}

                <div className="space-y-3 p-3 sm:p-4">

                  <div className="h-3 w-16 rounded bg-[#EAE5DF]" />

                  <div className="h-4 w-full rounded bg-[#DED9D3]" />

                  <div className="h-3 w-3/4 rounded bg-[#EAE5DF]" />

                  <div className="flex items-center gap-2">

                    <div className="h-5 w-16 rounded bg-[#DED9D3]" />

                    <div className="h-3 w-10 rounded bg-[#EAE5DF]" />

                  </div>

                  <div className="h-9 w-full rounded-lg bg-[#800020]/10" />

                </div>

              </div>
            ))}

          </div>

        </div>

      </div>
    </section>
  );
}