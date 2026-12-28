
"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import {
  Home,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

import AccountSidebar from "./AccountSidebar";

import AuthGuard from "@/components/auth/AuthGuard";

import { useAppSelector } from "@/store/hooks";

import {
  selectUser,
} from "@/store/slices/authSlice";

// ==========================================
// COMPONENT TYPES
// ==========================================

interface AccountLayoutProps {
  children: ReactNode;
}

// ==========================================
// ACCOUNT LAYOUT
// ==========================================

export default function AccountLayout({
  children,
}: AccountLayoutProps) {

  return (
    <AuthGuard allowedRoles={["customer"]}>

      <AccountContent>

        {children}

      </AccountContent>

    </AuthGuard>
  );
}

// ==========================================
// ACCOUNT CONTENT
// ==========================================

function AccountContent({
  children,
}: AccountLayoutProps) {

  const user = useAppSelector(selectUser);

  const firstName =
    user?.firstName?.trim() || "Customer";

  return (
    <div className="w-full min-w-0 bg-[#F5F1EC] text-[#333333]">

      {/* ================================= */}
      {/* MAIN CONTAINER                    */}
      {/* ================================= */}

      <div className="mx-auto w-full max-w-[1280px] px-3 py-3 sm:px-5 sm:py-5 lg:px-6 lg:py-6">

        {/* =============================== */}
        {/* BREADCRUMB                      */}
        {/* =============================== */}

        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] sm:text-xs"
        >

          <Link
            href="/"
            className="inline-flex min-h-8 items-center gap-1 text-[#777777] transition-colors hover:text-[#800020]"
          >

            <Home
              size={13}
              strokeWidth={1.8}
              className="shrink-0"
            />

            Home

          </Link>

          <ChevronRight
            size={13}
            aria-hidden="true"
            className="shrink-0 text-[#A69C92]"
          />

          <Link
            href="/account"
            className="inline-flex min-h-8 items-center font-semibold text-[#800020]"
          >
            My Account
          </Link>

        </nav>

        {/* =============================== */}
        {/* ACCOUNT HEADER                  */}
        {/* =============================== */}

        <div className="mb-3 rounded-xl border border-[#E4D9CA] bg-white px-3 py-3 shadow-sm sm:mb-4 sm:px-4 sm:py-3.5">

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">

            {/* PAGE TITLE */}

            <div className="min-w-0 flex-1">

              <div className="mb-1 flex items-center gap-1.5">

                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]"
                />

                <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9C762A]">
                  Ruby Watch
                </p>

              </div>

              <h1 className="text-lg font-bold leading-tight tracking-tight text-[#800020] sm:text-xl">
                My Account
              </h1>

              <p className="mt-1 break-words text-[11px] leading-relaxed text-[#777777] sm:text-xs">

                Welcome back,{" "}

                <span className="font-semibold text-[#333333]">
                  {firstName}
                </span>

              </p>

            </div>

            {/* CONTINUE SHOPPING */}

            <Link
              href="/products"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#E4D9CA] bg-[#FAF8F5] px-2.5 text-[10px] font-semibold text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#F8F0F2] sm:px-3 sm:text-xs"
            >

              <ShoppingBag
                size={15}
                strokeWidth={1.8}
                className="shrink-0"
              />

              <span className="hidden sm:inline">
                Continue Shopping
              </span>

              <span className="sm:hidden">
                Shop
              </span>

            </Link>

          </div>

        </div>

        {/* =============================== */}
        {/* ACCOUNT GRID                    */}
        {/* =============================== */}

        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">

          {/* ACCOUNT SIDEBAR */}

          <aside
            aria-label="Account navigation"
            className="w-full min-w-0 lg:sticky lg:top-[calc(var(--site-header-height,80px)+12px)] lg:self-start"
          >

            <AccountSidebar />

          </aside>

          {/* ACCOUNT PAGE CONTENT */}

          <section
            aria-label="Account content"
            className="w-full min-w-0 max-w-full"
          >

            {children}

          </section>

        </div>

      </div>

    </div>
  );
}
