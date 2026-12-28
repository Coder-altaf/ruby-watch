"use client";

import { Suspense } from "react";

import SearchResults from "./SearchResults";

// ==========================================
// RUBY WATCH
// STEP 09.12.10 - SEARCH PAGE INTEGRATION
// ==========================================

export function SearchPageSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading search page"
      className="min-h-screen bg-[#F5F1EC] py-6 sm:py-10"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* BREADCRUMB SKELETON */}

        <div className="mb-6 h-4 w-32 animate-pulse rounded bg-[#DED9D3]" />

        {/* SEARCH HEADER SKELETON */}

        <div className="space-y-5 rounded-2xl bg-[#0D0D0D] px-5 py-12 sm:py-16">
          <div className="mx-auto h-3 w-32 animate-pulse rounded bg-white/10" />

          <div className="mx-auto h-9 w-3/4 max-w-lg animate-pulse rounded-lg bg-white/10" />

          <div className="mx-auto h-4 w-2/3 animate-pulse rounded bg-white/10" />

          <div className="mx-auto h-14 max-w-2xl animate-pulse rounded-xl bg-white/20" />
        </div>

        {/* RESULTS HEADER SKELETON */}

        <div className="space-y-3 py-8">
          <div className="h-7 w-48 animate-pulse rounded bg-[#DED9D3]" />

          <div className="h-4 w-32 animate-pulse rounded bg-[#DED9D3]" />
        </div>

        {/* RESULTS LAYOUT */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
          {/* FILTER SKELETON */}

          <aside className="hidden rounded-2xl border border-[#DED9D3] bg-white p-5 lg:block">
            <div className="mb-6 h-6 w-24 animate-pulse rounded bg-[#DED9D3]" />

            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="mb-6 space-y-3">
                <div className="h-4 w-24 animate-pulse rounded bg-[#DED9D3]" />

                <div className="h-3 w-full animate-pulse rounded bg-[#F5F1EC]" />

                <div className="h-3 w-3/4 animate-pulse rounded bg-[#F5F1EC]" />
              </div>
            ))}
          </aside>

          {/* PRODUCT SKELETON */}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
              >
                <div className="aspect-square animate-pulse bg-[#E8E3DD]" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-[#DED9D3]" />

                  <div className="h-4 w-full animate-pulse rounded bg-[#DED9D3]" />

                  <div className="h-5 w-20 animate-pulse rounded bg-[#DED9D3]" />

                  <div className="h-9 w-full animate-pulse rounded-lg bg-[#F5F1EC]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// MAIN SEARCH PAGE
// ==========================================

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchResults />
    </Suspense>
  );
}
