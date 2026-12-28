import Link from "next/link";

import {
  Home,
  ShoppingBag,
  ArrowRight,
  Search,
  Watch,
  Headphones,
} from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#F5F1EC] px-4 py-16 sm:py-24">

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full border border-[#800020]/10" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full border border-[#800020]/10" />

      <div className="relative mx-auto w-full max-w-3xl text-center">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#800020] text-[#D4AF37] shadow-xl">
          <Watch size={40} strokeWidth={1.5} />
        </div>

        <p className="text-xs font-semibold tracking-[0.3em] text-[#800020]">
          RUBY WATCH
        </p>

        <div
          aria-hidden="true"
          className="bg-gradient-to-b from-[#800020] to-[#590016] bg-clip-text font-serif text-[110px] font-bold leading-none text-transparent sm:text-[180px]"
        >
          404
        </div>

        <h1 className="mt-5 font-serif text-3xl font-bold text-[#171717] sm:text-5xl">
          Looks Like You Lost Track of Time!
        </h1>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-600 sm:text-base">
          The page you are looking for may have been moved,
          removed or is temporarily unavailable.
          Let us help you find your way back.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#590016]"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#800020] bg-white px-7 py-3.5 text-sm font-semibold text-[#800020] transition hover:bg-[#800020] hover:text-white"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>

        </div>

        <div className="mt-12 border-t border-[#DED9D3] pt-8">

          <p className="mb-5 text-sm font-semibold text-gray-600">
            You might find these helpful
          </p>

          <div className="grid gap-3 sm:grid-cols-3">

            {[
              {
                title: "Explore Categories",
                href: "/categories",
                icon: Search,
              },
              {
                title: "New Arrivals",
                href: "/new-arrivals",
                icon: Watch,
              },
              {
                title: "Customer Support",
                href: "/contact",
                icon: Headphones,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-[#DED9D3] bg-white p-4 text-left transition hover:border-[#800020] hover:shadow-md"
                >
                  <Icon
                    size={20}
                    className="shrink-0 text-[#800020]"
                  />

                  <span className="flex-1 text-sm font-medium text-[#171717]">
                    {item.title}
                  </span>

                  <ArrowRight
                    size={15}
                    className="shrink-0 text-gray-400 group-hover:text-[#800020]"
                  />
                </Link>
              );
            })}

          </div>
        </div>

      </div>
    </section>
  );
}