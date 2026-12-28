import type { Metadata } from "next";

import { Suspense } from "react";

import { connection } from "next/server";


import SubcategoryPage from "@/components/categories/shared/SubcategoryPage";

import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";

import {
  createMetadata,
  createNoIndexMetadata,
  getSeoCategory,
  getSeoSubcategory,
  getSeoCatalog,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// ROUTE TYPES
// ==========================================

interface SubcategoryRouteProps {
  params: Promise<{
    category: string;
    subcategory: string;
  }>;
}

interface StaticParamsProps {
  params: {
    category: string;
  };
}

// ==========================================
// GENERATE STATIC SUBCATEGORY PARAMS
// ==========================================

export async function generateStaticParams({ params }: StaticParamsProps) {
  const categorySlug = params.category.trim().toLowerCase();

  const catalog = await getSeoCatalog();

  const parent = catalog.categories.find(
    (item) => item.slug === categorySlug && item.isActive,
  );

  if (!parent) {
    return [];
  }

  return catalog.subcategories
    .filter((item) => item.isActive && item.categoryId === parent.id)
    .map((item) => ({
      subcategory: item.slug,
    }));
}

// ==========================================
// CACHED SUBCATEGORY METADATA
// ==========================================

async function getSubcategoryMetadata(
  categorySlug: string,
  subcategorySlug: string,
): Promise<Metadata> {


  const item = await getSeoSubcategory(categorySlug, subcategorySlug);

  if (!item) {
    return createNoIndexMetadata("Product Collection");
  }

  return createMetadata({
    title: item.seoTitle || `Shop ${item.name}`,

    description:
      item.seoDescription ||
      item.description ||
      `Explore ${item.name} at Ruby Watch.`,

    path: seoPaths.subcategory(categorySlug, item.slug),

    image: item.banner || item.image,

    keywords: [
      item.name,
      `Shop ${item.name}`,
      `${item.name} Online`,
      "Ruby Watch",
    ],
  });
}

// ==========================================
// GENERATE DYNAMIC METADATA
// ==========================================

export async function generateMetadata({
  params,
}: SubcategoryRouteProps): Promise<Metadata> {

  const { category, subcategory } = await params;

  return getSubcategoryMetadata(
    category.trim().toLowerCase(),
    subcategory.trim().toLowerCase(),
  );
}

// ==========================================
// DYNAMIC RUNTIME MARKER
// ==========================================

async function DynamicRouteMarker() {
  await connection();

  return null;
}

// ==========================================
// LOADING COMPONENT
// ==========================================

function SubcategoryLoading() {
  return (
    <div
      role="status"
      aria-label="Loading collection"
      className="mx-auto w-full max-w-7xl space-y-3 px-3 py-4 sm:px-5"
    >
      <div className="h-3 w-40 animate-pulse rounded bg-gray-200" />

      <div className="h-40 animate-pulse rounded-xl bg-[#F5F1EC] sm:h-48" />

      <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="min-w-0 overflow-hidden rounded-xl border border-[#DED9D3] bg-white"
          >
            <div className="aspect-square animate-pulse bg-[#F5F1EC]" />

            <div className="space-y-2 p-3">
              <div className="h-3 w-3/4 animate-pulse rounded bg-gray-200" />

              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// SUBCATEGORY CONTENT
// ==========================================

async function SubcategoryContent({ params }: SubcategoryRouteProps) {
  await connection();

  const { category, subcategory } = await params;

  const categorySlug = category.trim().toLowerCase();

  const subcategorySlug = subcategory.trim().toLowerCase();

  const [parent, item] = await Promise.all([
    getSeoCategory(categorySlug),

    getSeoSubcategory(categorySlug, subcategorySlug),
  ]);

  return (
    <>
      {/* SEO BREADCRUMB SCHEMA */}

      {parent && item && (
        <BreadcrumbSchema
          items={[
            {
              name: "Home",
              href: "/",
            },
            {
              name: parent.name,
              href: seoPaths.category(parent.slug),
            },
            {
              name: item.name,
              href: seoPaths.subcategory(parent.slug, item.slug),
            },
          ]}
        />
      )}

      {/* SUBCATEGORY PAGE */}

      <SubcategoryPage
        key={`${categorySlug}/${subcategorySlug}`}
        categorySlug={categorySlug}
        subcategorySlug={subcategorySlug}
        bannerHeight="compact"
        showBanner={true}
        showBreadcrumb={true}
        showRelatedSubcategories={true}
        showProductCount={true}
        showProductHeading={true}
      />
    </>
  );
}

// ==========================================
// SUBCATEGORY ROUTE
// ==========================================

export default function SubcategoryRoute({ params }: SubcategoryRouteProps) {
  return (
    <>
      {/* SUBCATEGORY CONTENT */}

      <Suspense fallback={<SubcategoryLoading />}>
        <SubcategoryContent params={params} />
      </Suspense>

      {/* DYNAMIC RUNTIME SUPPORT */}

      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
    </>
  );
}

// ROUTE SEGMENT CONFIGURATION


