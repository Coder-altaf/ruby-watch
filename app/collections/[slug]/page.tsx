import type { Metadata } from "next";

import { Suspense } from "react";

import { connection } from "next/server";

import CollectionPage from "@/components/collections/CollectionPage";

import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";

import {
  createMetadata,
  createNoIndexMetadata,
  getSeoCollection,
  getSeoCatalog,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// ROUTE TYPES
// ==========================================

interface CollectionRouteProps {
  params: Promise<{
    slug: string;
  }>;
}

// ==========================================
// GENERATE STATIC COLLECTION PARAMS
// ==========================================

export async function generateStaticParams() {
  const catalog = await getSeoCatalog();

  return catalog.collections.map((collection) => ({
    slug: collection.slug,
  }));
}

// ==========================================
// DYNAMIC METADATA MARKER
// ==========================================

async function DynamicMetadataMarker() {
  await connection();

  return null;
}

// ==========================================
// COLLECTION METADATA
// ==========================================

export async function generateMetadata({
  params,
}: CollectionRouteProps): Promise<Metadata> {

  const { slug } = await params;

  const collection = await getSeoCollection(slug);

  if (!collection) {
    return createNoIndexMetadata("Product Collection");
  }

  return createMetadata({
    title: collection.seoTitle || collection.name,

    description:
      collection.seoDescription ||
      collection.description ||
      `Explore ${collection.name} at Ruby Watch.`,

    path: seoPaths.collection(collection.slug),

    image: collection.banner || collection.image,

    keywords: [collection.name],
  });
}

// ==========================================
// COLLECTION CONTENT
// ==========================================

async function CollectionContent({ params }: CollectionRouteProps) {
  const { slug } = await params;

  const collection = await getSeoCollection(slug);

  return (
    <>
      {collection && (
        <BreadcrumbSchema
          items={[
            {
              name: "Home",
              href: "/",
            },
            {
              name: "Collections",
              href: "/collections",
            },
            {
              name: collection.name,
              href: seoPaths.collection(collection.slug),
            },
          ]}
        />
      )}

      <CollectionPage
        key={slug}
        slug={slug}
        pageSize={12}
        showFilters={true}
        showSorting={true}
        showSearch={true}
        showRelatedCollections={true}
        animated={true}
      />
    </>
  );
}

// ==========================================
// LOADING COMPONENT
// ==========================================

function CollectionLoading() {
  return (
    <div
      role="status"
      className="
        flex min-h-48
        items-center
        justify-center
        bg-[#F5F1EC]
      "
    >
      <div className="text-center">
        <div
          className="
            mx-auto h-8 w-8
            animate-spin
            rounded-full
            border-2
            border-gray-200
            border-t-[#800020]
          "
        />

        <p
          className="
            mt-3 text-sm
            text-gray-500
          "
        >
          Loading collection...
        </p>
      </div>
    </div>
  );
}

// ==========================================
// MAIN COLLECTION ROUTE
// ==========================================

export default function Page({ params }: CollectionRouteProps) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMetadataMarker />
      </Suspense>

      <Suspense fallback={<CollectionLoading />}>
        <CollectionContent params={params} />
      </Suspense>
    </>
  );
}

// ROUTE SEGMENT CONFIGURATION

