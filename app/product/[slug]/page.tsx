import type { Metadata } from "next";

import { Suspense } from "react";

import { connection } from "next/server";

import ProductDetailsPage from "@/components/products/ProductDetailsPage";

import ProductSchema from "@/components/seo/ProductSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";

import {
  createMetadata,
  createNoIndexMetadata,
  getSeoProduct,
  getSeoCatalog,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// TYPES
// ==========================================

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ==========================================
// GENERATE STATIC PRODUCT PARAMS
// ==========================================

export async function generateStaticParams() {
  const catalog = await getSeoCatalog();

  return catalog.products
    .filter((product) => product.isActive && Boolean(product.slug))
    .map((product) => ({
      slug: product.slug,
    }));
}

// ==========================================
// PRODUCT METADATA
// ==========================================

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {

  const { slug } = await params;

  const product = await getSeoProduct(slug);

  if (!product) {
    return createNoIndexMetadata("Product Details");
  }

  return createMetadata({
    title: product.seoTitle || product.name,

    description:
      product.seoDescription || product.shortDescription || product.description,

    path: seoPaths.product(product.slug),

    image: product.image,

    keywords: [product.name, product.brand, ...(product.tags ?? [])].filter(
      Boolean,
    ),
  });
}

// ==========================================
// DYNAMIC RUNTIME MARKER
// ==========================================

async function ProductRuntimeMarker() {
  await connection();

  return null;
}

// ==========================================
// PRODUCT CONTENT
// ==========================================

async function ProductContent({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getSeoProduct(slug);

  return (
    <>
      {/* PRODUCT SEO SCHEMA */}

      {product && (
        <>
          <ProductSchema product={product} />

          {/* BREADCRUMB SCHEMA */}

          <BreadcrumbSchema
            items={[
              {
                name: "Home",
                href: "/",
              },
              {
                name: "Products",
                href: "/products",
              },
              {
                name: product.name,

                href: seoPaths.product(product.slug),
              },
            ]}
          />
        </>
      )}

      {/* PRODUCT DETAILS */}

      <ProductDetailsPage key={slug} slug={slug} />
    </>
  );
}

// ==========================================
// PRODUCT PAGE
// ==========================================

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <>
      {/* DYNAMIC METADATA SUPPORT */}

      <Suspense fallback={null}>
        <ProductRuntimeMarker />
      </Suspense>

      {/* PRODUCT CONTENT */}

      <Suspense fallback={null}>
        <ProductContent params={params} />
      </Suspense>
    </>
  );
}

// ROUTE SEGMENT CONFIGURATION

