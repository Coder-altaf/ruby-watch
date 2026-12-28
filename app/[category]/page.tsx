import { Suspense } from "react";

import { notFound } from "next/navigation";

import { connection } from "next/server";

import WatchesPage from "@/components/categories/watches/WatchesPage";
import ClocksPage from "@/components/categories/clocks/ClocksPage";
import GogglesPage from "@/components/categories/goggles/GogglesPage";
import CapsPage from "@/components/categories/caps/CapsPage";
import BeltsPage from "@/components/categories/belts/BeltsPage";
import WalletsPage from "@/components/categories/wallets/WalletsPage";
import BagsPage from "@/components/categories/bags/BagsPage";
import LightsPage from "@/components/categories/lights/LightsPage";

// ==========================================
// PAGE PROPS
// ==========================================

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

// ==========================================
// CATEGORY REGISTRY
// ==========================================

const categoryComponents = {
  watches: WatchesPage,
  clocks: ClocksPage,
  goggles: GogglesPage,
  caps: CapsPage,
  belts: BeltsPage,
  wallets: WalletsPage,
  bags: BagsPage,
  lights: LightsPage,
};

type CategorySlug = keyof typeof categoryComponents;

// ==========================================
// VALIDATE CATEGORY
// ==========================================

function isValidCategory(
  slug: string,
): slug is CategorySlug {
  return Object.prototype.hasOwnProperty.call(
    categoryComponents,
    slug,
  );
}

// ==========================================
// DYNAMIC ROUTE MARKER
// ==========================================

async function DynamicRouteMarker() {
  await connection();

  return null;
}

// ==========================================
// LOADING FALLBACK
// ==========================================

function CategoryLoading() {
  return (
    <div
      role="status"
      aria-label="Loading collection"
      className="flex min-h-48 items-center justify-center px-4"
    >

      <div className="text-center">

        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-[#800020]" />

        <p className="mt-3 text-xs text-gray-500 sm:text-sm">
          Loading collection...
        </p>

      </div>

    </div>
  );
}

// ==========================================
// CATEGORY CONTENT
// ==========================================

async function CategoryContent({
  params,
}: CategoryPageProps) {
  const { category } = await params;

  const slug = category.trim().toLowerCase();

  if (!isValidCategory(slug)) {
    notFound();
  }

  const CategoryComponent =
    categoryComponents[slug];

  return <CategoryComponent />;
}

// ==========================================
// CATEGORY PAGE
// ==========================================

export default function CategoryPage({
  params,
}: CategoryPageProps) {
  return (
    <>
      {/* Dynamic SEO Metadata Support */}

      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>

      {/* Category Content */}

      <Suspense fallback={<CategoryLoading />}>

        <CategoryContent params={params} />

      </Suspense>
    </>
  );
}