
import Link from "next/link";

import {
  Crown,
  KeyRound,
  ArrowLeft,
} from "lucide-react";

import ForgotPasswordForm from "./ForgotPasswordForm";

// ==========================================
// FORGOT PASSWORD PAGE
// ==========================================

export default function ForgotPasswordPage() {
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

        {/* FORGOT PASSWORD CARD */}

        <div className="min-w-0 rounded-2xl border border-[#E4D9CA] bg-white shadow-sm">

          {/* PREMIUM ACCENT */}

          <div className="h-[3px] rounded-t-2xl bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]" />

          <div className="min-w-0 p-4 sm:p-5">

            {/* BRAND LOGO */}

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

            {/* PAGE HEADER */}

            <div className="mb-5 mt-5 text-center">

              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E1D9] bg-[#F8F0F2]">

                <KeyRound
                  size={21}
                  strokeWidth={1.8}
                  className="text-[#800020]"
                />

              </div>

              <h1 className="text-xl font-bold tracking-tight text-[#333333]">
                Forgot Password?
              </h1>

              <p className="mt-1.5 text-xs leading-relaxed text-[#777777]">
                Enter your registered email address to
                request a password reset link.
              </p>

            </div>

            {/* FORGOT PASSWORD FORM */}

            <ForgotPasswordForm />

          </div>

          {/* CARD FOOTER */}

          <div className="rounded-b-2xl border-t border-[#E9E1D9] bg-[#FAF8F5] px-3 py-3 text-center">

            <p className="text-[11px] leading-relaxed text-[#777777]">

              Need help recovering your account?

              {" "}

              <Link
                href="/contact"
                className="font-semibold text-[#800020] hover:underline"
              >
                Contact Us
              </Link>

            </p>

          </div>

        </div>

        {/* FOOTER LINKS */}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pb-2 text-[10px] text-[#777777]">

          <Link
            href="/privacy-policy"
            className="hover:text-[#800020]"
          >
            Privacy Policy
          </Link>

          <span
            aria-hidden="true"
            className="h-1 w-1 shrink-0 rounded-full bg-[#D4AF37]"
          />

          <Link
            href="/terms-conditions"
            className="hover:text-[#800020]"
          >
            Terms & Conditions
          </Link>

        </div>

      </div>

    </main>
  );
}
