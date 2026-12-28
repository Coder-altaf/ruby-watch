"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
  AlertTriangle,
  RefreshCw,
  Home,
  Headphones,
  ArrowRight,
} from "lucide-react";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("Ruby Watch Error:", error);
  }, [error]);

  return (
    <section
      role="alert"
      className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#F5F1EC] px-4 py-16"
    >
      {/* Background Decoration */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full border border-[#800020]/10" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full border border-[#800020]/10" />

      <div className="relative mx-auto w-full max-w-xl text-center">

        {/* Error Icon */}

        <div className="mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-full bg-[#800020] text-[#D4AF37] shadow-xl">
          <AlertTriangle size={42} strokeWidth={1.5} />
        </div>

        {/* Heading */}

        <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-[#800020]">
          RUBY WATCH
        </p>

        <h1 className="font-serif text-3xl font-bold text-[#171717] sm:text-5xl">
          Something Went Wrong
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-gray-600 sm:text-base">
          We encountered an unexpected issue while loading
          this page. Please try again or return to our
          homepage to continue shopping.
        </p>

        {/* Error Reference */}

        {error.digest && (
          <div className="mx-auto mt-5 w-fit rounded-lg border border-[#DED9D3] bg-white px-4 py-2">
            <p className="break-all text-xs text-gray-500">
              Error Reference: {error.digest}
            </p>
          </div>
        )}

        {/* Action Buttons */}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#590016]"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#800020] bg-white px-7 py-3.5 text-sm font-semibold text-[#800020] transition hover:bg-[#800020] hover:text-white"
          >
            <Home size={18} />
            Back to Home
          </Link>

        </div>

        {/* Customer Support */}

        <div className="mt-10 rounded-xl border border-[#DED9D3] bg-white p-5 text-left">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5F1EC] text-[#800020]">
              <Headphones size={24} />
            </div>

            <div className="min-w-0 flex-1">

              <h2 className="font-semibold text-[#171717]">
                Need Assistance?
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Contact our customer support team if the
                problem continues.
              </p>

            </div>

            <Link
              href="/contact"
              aria-label="Contact customer support"
              className="rounded-full p-2 text-[#800020] transition hover:bg-[#F5F1EC]"
            >
              <ArrowRight size={21} />
            </Link>

          </div>

        </div>

      </div>
    </section>
  );
}