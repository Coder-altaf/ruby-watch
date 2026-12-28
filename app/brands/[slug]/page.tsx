import type { Metadata } from "next";
import { Suspense } from "react";

import BrandDetailsPage from "@/components/brands/BrandDetailsPage";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";

import { allBrands } from "@/data/brands";

import {
  createMetadata,
  getSeoBrand,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// PAGE PROPS
// ==========================================

interface BrandPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ==========================================
// STATIC SEO METADATA
// ==========================================

export const metadata: Metadata = createMetadata({
  title: "Premium Brand Collection",

  description:
    "Explore premium brands, watches, clocks, bags, belts, wallets and accessories at Ruby Watch.",

  keywords: [
    "Ruby Watch",
    "Premium Brands",
    "Branded Watches",
    "Fashion Accessories",
    "Online Shopping",
  ],
});

// ==========================================
// STATIC BRAND PARAMS
// ==========================================

export function generateStaticParams() {
  return allBrands
    .filter((brand) => brand.isActive)
    .map((brand) => ({
      slug: brand.slug,
    }));
}

// ==========================================
// LOADING SKELETON
// ==========================================

function BrandPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading brand collection"
      className="min-h-screen bg-neutral-50"
    >
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-6 sm:px-6 lg:px-8">

        <div className="mb-6 h-4 w-48 rounded bg-neutral-200" />

        <div className="mb-8 h-64 rounded-2xl bg-neutral-200 md:h-80" />

        <div className="mb-3 h-8 w-64 rounded bg-neutral-200" />

        <div className="mb-8 h-4 w-48 rounded bg-neutral-200" />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

          {Array.from({ length: 8 }).map(
            (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-neutral-100 bg-white"
              >
                <div className="aspect-square bg-neutral-200" />

                <div className="space-y-3 p-4">

                  <div className="h-4 w-3/4 rounded bg-neutral-200" />

                  <div className="h-4 w-1/2 rounded bg-neutral-200" />

                  <div className="h-9 rounded-lg bg-neutral-200" />

                </div>
              </div>
            )
          )}

        </div>
      </div>
    </div>
  );
}

// ==========================================
// DYNAMIC BRAND CONTENT
// ==========================================

async function BrandContent({
  params,
}: BrandPageProps) {
  const { slug } = await params;

  const brand = await getSeoBrand(slug);

  return (
    <>
      {brand && (
        <BreadcrumbSchema
          items={[
            {
              name: "Home",
              href: "/",
            },
            {
              name: "Brands",
              href: "/brands",
            },
            {
              name: brand.name,
              href: seoPaths.brand(brand.slug),
            },
          ]}
        />
      )}

      <BrandDetailsPage
        key={slug}
        slug={slug}
      />
    </>
  );
}

// ==========================================
// MAIN BRAND PAGE
// ==========================================

export default function Page({
  params,
}: BrandPageProps) {
  return (
    <Suspense fallback={<BrandPageSkeleton />}>
      <BrandContent params={params} />
    </Suspense>
  );
}