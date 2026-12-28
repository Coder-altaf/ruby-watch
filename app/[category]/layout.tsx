import type { Metadata } from "next";

import { Suspense, type ReactNode } from "react";

import { connection } from "next/server";

import { categories } from "@/data/categories";

import {
  createMetadata,
  createNoIndexMetadata,
  getSeoCategory,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// LAYOUT TYPES
// ==========================================

interface CategoryLayoutProps {
  children: ReactNode;

  params: Promise<{
    category: string;
  }>;
}

// ==========================================
// GENERATE STATIC CATEGORY PARAMS
// ==========================================

export function generateStaticParams() {
  return categories
    .filter((category) => category.isActive)
    .map((category) => ({
      category: category.slug,
    }));
}

// ==========================================
// DYNAMIC CATEGORY METADATA
// ==========================================

export async function generateMetadata({
  params,
}: CategoryLayoutProps): Promise<Metadata> {

  const { category: slug } = await params;

  const category = await getSeoCategory(slug);

  if (!category) {
    return createNoIndexMetadata("Product Category");
  }

  return createMetadata({
    title: category.seoTitle || `Shop ${category.name}`,

    description:
      category.seoDescription ||
      category.description ||
      `Discover premium ${category.name} at Ruby Watch.`,

    path: seoPaths.category(category.slug),

    image: category.banner || category.image,

    keywords: [
      category.name,
      `Shop ${category.name}`,
      `${category.name} Online`,
    ],
  });
}

// ==========================================
// DYNAMIC RUNTIME MARKER
// ==========================================

async function CategoryRuntimeMarker() {
  await connection();

  return null;
}

// ==========================================
// CATEGORY LAYOUT
// ==========================================

export default function CategoryLayout({ children }: CategoryLayoutProps) {
  return (
    <>
      <Suspense fallback={null}>
        <CategoryRuntimeMarker />
      </Suspense>

      {children}
    </>
  );
}

// ROUTE SEGMENT CONFIGURATION

