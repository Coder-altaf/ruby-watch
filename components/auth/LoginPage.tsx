
import Link from "next/link";

import {
  Crown,
  ArrowLeft,
  PackageCheck,
  Heart,
} from "lucide-react";

import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="min-w-0 bg-[#F5F1EC] px-3 py-5 sm:px-5 sm:py-8">

      <div className="mx-auto w-full max-w-[340px]">

        {/* BACK TO HOME */}

        <Link
          href="/"
          className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#6B625C] transition-colors hover:text-[#800020]"
        >
          <ArrowLeft size={14} />

          Back to Home
        </Link>

        {/* LOGIN CARD */}

        <div className="overflow-hidden rounded-2xl border border-[#E4D9CA] bg-white shadow-sm">

          {/* PREMIUM ACCENT */}

          <div className="h-[3px] bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]" />

          <div className="p-4 sm:p-5">

            {/* BRAND */}

            <div className="flex items-center justify-center gap-2">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#800020]">

                <Crown
                  size={21}
                  strokeWidth={1.7}
                  className="text-[#D4AF37]"
                />

              </div>

              <div className="min-w-0">

                <p className="text-lg font-bold leading-tight tracking-tight text-[#800020]">
                  Ruby Watch
                </p>

                <p className="mt-0.5 text-[8px] font-semibold tracking-[0.16em] text-[#9C762A]">
                  PREMIUM LIFESTYLE
                </p>

              </div>

            </div>

            {/* PAGE TITLE */}

            <div className="mb-4 mt-5 text-center">

              <h1 className="text-xl font-bold tracking-tight text-[#333333]">
                Welcome Back
              </h1>

              <p className="mt-1 text-xs leading-relaxed text-[#777777]">
                Sign in to your Ruby Watch account.
              </p>

            </div>

            {/* LOGIN FORM */}

            <LoginForm />

          </div>

          {/* CARD FOOTER */}

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#E9E1D9] bg-[#FAF8F5] px-3 py-3">

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#6B625C]">

              <PackageCheck
                size={14}
                className="text-[#800020]"
              />

              Easy Order Tracking

            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#6B625C]">

              <Heart
                size={14}
                className="text-[#800020]"
              />

              Personal Wishlist

            </div>

          </div>

        </div>

        {/* HELP LINKS */}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[10px] text-[#777777]">

          <Link
            href="/privacy-policy"
            className="hover:text-[#800020]"
          >
            Privacy Policy
          </Link>

          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[#D4AF37]"
          />

          <Link
            href="/terms-conditions"
            className="hover:text-[#800020]"
          >
            Terms & Conditions
          </Link>

          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[#D4AF37]"
          />

          <Link
            href="/contact"
            className="hover:text-[#800020]"
          >
            Help & Support
          </Link>

        </div>

      </div>

    </main>
  );
}
