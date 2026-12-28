import type { Metadata } from "next";


import { seoConfig } from "@/config/seo";

import { apiConfig } from "@/config/api";

import { isLocalMode } from "@/config/dataSource";

import { allProducts } from "@/data/products";

import { categories } from "@/data/categories";

import { allSubcategories } from "@/data/subcategories";

import { allBrands } from "@/data/brands";

import { allCollections } from "@/data/collections";

// ==========================================
// TYPES
// ==========================================

interface SEOOptions {
  title: string;

  description?: string;

  path?: string;

  image?: string;

  keywords?: string[];

  index?: boolean;
}

interface CatalogRecord {
  id: string;

  name: string;

  slug: string;

  isActive: boolean;
}

type Product =
  (typeof allProducts)[number];

type Category =
  (typeof categories)[number];

type Subcategory =
  (typeof allSubcategories)[number];

type Brand =
  (typeof allBrands)[number];

type Collection =
  (typeof allCollections)[number];

// ==========================================
// ABSOLUTE URL
// ==========================================

export function absoluteUrl(
  path: string,
): string {
  if (!path) {
    return "";
  }

  try {
    const url = seoConfig.siteUrl
      ? new URL(path, seoConfig.siteUrl)
      : new URL(path);

    return [
      "http:",
      "https:",
    ].includes(url.protocol)
      ? url.toString()
      : "";
  } catch {
    return "";
  }
}

// ==========================================
// URL PATHS
// ==========================================

export const seoPaths = {
  // PRODUCT DETAILS

  product: (slug: string) =>
    `/product/${encodeURIComponent(slug)}`,

  // CATEGORY

  category: (slug: string) =>
    `/${encodeURIComponent(slug)}`,

  // SUBCATEGORY

  subcategory: (
    categorySlug: string,
    subcategorySlug: string,
  ) =>
    `/${encodeURIComponent(
      categorySlug,
    )}/${encodeURIComponent(
      subcategorySlug,
    )}`,

  // BRAND

  brand: (slug: string) =>
    `/brands/${encodeURIComponent(slug)}`,

  // COLLECTION WITH SPECIAL ROUTES

  collection: (slug: string) => {
    if (slug === "new-arrivals") {
      return "/new-arrivals";
    }

    if (slug === "exclusive-offers") {
      return "/offers";
    }

    return `/collections/${encodeURIComponent(
      slug,
    )}`;
  },
};

// ==========================================
// CREATE METADATA
// ==========================================

export function createMetadata({
  title,

  description = seoConfig.description,

  path,

  image = seoConfig.ogImage,

  keywords = [],

  index = true,
}: SEOOptions): Metadata {
  const cleanTitle = title.trim();

  const fullTitle = cleanTitle
    .toLowerCase()
    .includes(
      seoConfig.siteName.toLowerCase(),
    )
    ? cleanTitle
    : `${cleanTitle} | ${seoConfig.siteName}`;

  // ========================================
  // CANONICAL URL
  // ========================================

  const canonical = path
    ? absoluteUrl(path)
    : "";

  // ========================================
  // SEO IMAGE
  // ========================================

  const imageUrl =
    absoluteUrl(image);

  // ========================================
  // PAGE INDEXING
  // ========================================

  const indexable =
    seoConfig.indexable && index;

  // ========================================
  // FINAL METADATA
  // ========================================

  return {
    // PAGE TITLE

    title: {
      absolute: fullTitle,
    },

    description,

    // KEYWORDS

    keywords: [
      ...new Set([
        ...seoConfig.keywords,
        ...keywords,
      ]),
    ],

    // CANONICAL

    ...(canonical
      ? {
          alternates: {
            canonical,
          },
        }
      : {}),

    // ======================================
    // OPEN GRAPH
    // ======================================

    openGraph: {
      title: fullTitle,

      description,

      siteName: seoConfig.siteName,

      locale: seoConfig.locale,

      type: "website",

      ...(canonical
        ? {
            url: canonical,
          }
        : {}),

      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,

                alt: cleanTitle,
              },
            ],
          }
        : {}),
    },

    // ======================================
    // TWITTER METADATA
    // ======================================

    twitter: {
      card: "summary_large_image",

      title: fullTitle,

      description,

      ...(imageUrl
        ? {
            images: [imageUrl],
          }
        : {}),
    },

    // ======================================
    // SEARCH ENGINE ROBOTS
    // ======================================

    robots: {
      index: indexable,

      follow: indexable,

      googleBot: {
        index: indexable,

        follow: indexable,
      },
    },
  };
}

// ==========================================
// NO INDEX METADATA
// ==========================================

export function createNoIndexMetadata(
  title: string,
): Metadata {
  return createMetadata({
    title,

    index: false,
  });
}

// ==========================================
// PUBLIC API CATALOG VALIDATION
// ==========================================

function isCatalogRecord(
  value: unknown,
): value is CatalogRecord {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const item =
    value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&

    typeof item.name === "string" &&

    typeof item.slug === "string" &&

    typeof item.isActive === "boolean"
  );
}

// ==========================================
// FETCH SERVER-SIDE CATALOG
// ==========================================

async function fetchSeoRecords<
  T extends CatalogRecord,
>(
  endpoint: string,
): Promise<T[]> {
  if (!apiConfig.baseUrl) {
    return [];
  }

  try {
    // ======================================
    // FETCH API
    // ======================================

    const response = await fetch(
      `${apiConfig.baseUrl}${endpoint}`,
      {
        headers: {
          Accept: "application/json",
        },

        signal: AbortSignal.timeout(
          apiConfig.timeout,
        ),
      },
    );

    // ======================================
    // VALIDATE RESPONSE
    // ======================================

    if (!response.ok) {
      return [];
    }

    const payload =
      await response.json();

    // ======================================
    // NORMALIZE API RESPONSE
    // ======================================

    const records =
      Array.isArray(payload)
        ? payload

        : Array.isArray(payload?.data)
          ? payload.data

          : Array.isArray(
                payload?.data?.data,
              )
            ? payload.data.data

            : [];

    // ======================================
    // VALIDATE RECORDS
    // ======================================

    return records.filter(
      isCatalogRecord,
    ) as T[];
  } catch {
    return [];
  }
}

// ==========================================
// CACHED API CATALOG
// ==========================================

async function getApiSeoCatalog() {


  // ========================================
  // FETCH ALL CATALOG RECORDS
  // ========================================

  const [
    products,

    categoryRecords,

    subcategories,

    brands,

    collections,
  ] = await Promise.all([
    // PRODUCTS

    fetchSeoRecords<Product>(
      apiConfig.endpoints.products,
    ),

    // CATEGORIES

    fetchSeoRecords<Category>(
      apiConfig.endpoints.categories,
    ),

    // SUBCATEGORIES

    fetchSeoRecords<Subcategory>(
      apiConfig.endpoints.subcategories,
    ),

    // BRANDS

    fetchSeoRecords<Brand>(
      apiConfig.endpoints.brands,
    ),

    // COLLECTIONS

    fetchSeoRecords<Collection>(
      apiConfig.endpoints.collections,
    ),
  ]);

  return {
    products,

    categories: categoryRecords,

    subcategories,

    brands,

    collections,
  };
}

// ==========================================
// GET ACTIVE PUBLIC CATALOG
// ==========================================

export async function getSeoCatalog() {
  // ========================================
  // RESOLVE DATA SOURCE
  // ========================================

  const records = isLocalMode
    ? {
        products: allProducts,

        categories,

        subcategories:
          allSubcategories,

        brands:
          allBrands,

        collections:
          allCollections,
      }
    : await getApiSeoCatalog();

  // ========================================
  // ACTIVE CATEGORIES
  // ========================================

  const activeCategories =
    records.categories.filter(
      (item) => item.isActive,
    );

  const categoryMap = new Map(
    activeCategories.map(
      (item) => [
        item.id,
        item,
      ],
    ),
  );

  // ========================================
  // ACTIVE SUBCATEGORIES
  // ========================================

  const activeSubcategories =
    records.subcategories.filter(
      (item) =>
        item.isActive &&

        categoryMap.has(
          item.categoryId,
        ),
    );

  const subcategoryMap = new Map(
    activeSubcategories.map(
      (item) => [
        item.id,
        item,
      ],
    ),
  );

  // ========================================
  // ACTIVE BRANDS
  // ========================================

  const activeBrands =
    records.brands.filter(
      (item) => item.isActive,
    );

  const brandIds = new Set(
    activeBrands.map(
      (item) => item.id,
    ),
  );

  // ========================================
  // ACTIVE PRODUCTS
  // ========================================

  const activeProducts =
    records.products.filter(
      (product) => {
        // PRODUCT STATUS

        if (!product.isActive) {
          return false;
        }

        // CATEGORY VALIDATION

        if (
          !categoryMap.has(
            product.categoryId,
          )
        ) {
          return false;
        }

        // SUBCATEGORY VALIDATION

        if (product.subcategoryId) {
          const subcategory =
            subcategoryMap.get(
              product.subcategoryId,
            );

          if (
            !subcategory ||

            subcategory.categoryId !==
              product.categoryId
          ) {
            return false;
          }
        }

        // BRAND VALIDATION

        if (
          product.brandId &&

          !brandIds.has(
            product.brandId,
          )
        ) {
          return false;
        }

        return true;
      },
    );

  // ========================================
  // ACTIVE COLLECTIONS
  // ========================================

  const activeCollections =
    records.collections.filter(
      (item) => item.isActive,
    );

  // ========================================
  // FINAL SEO CATALOG
  // ========================================

  return {
    products:
      activeProducts,

    categories:
      activeCategories,

    subcategories:
      activeSubcategories,

    brands:
      activeBrands,

    collections:
      activeCollections,
  };
}

// ==========================================
// PRODUCT SEO
// ==========================================

export async function getSeoProduct(
  slug: string,
) {
  const catalog =
    await getSeoCatalog();

  return catalog.products.find(
    (product) =>
      product.slug === slug,
  );
}

// ==========================================
// CATEGORY SEO
// ==========================================

export async function getSeoCategory(
  slug: string,
) {
  const catalog =
    await getSeoCatalog();

  return catalog.categories.find(
    (category) =>
      category.slug === slug,
  );
}

// ==========================================
// SUBCATEGORY SEO
// ==========================================

export async function getSeoSubcategory(
  categorySlug: string,

  subcategorySlug: string,
) {
  const catalog =
    await getSeoCatalog();

  const category =
    catalog.categories.find(
      (item) =>
        item.slug === categorySlug,
    );

  if (!category) {
    return undefined;
  }

  return catalog.subcategories.find(
    (item) =>
      item.categoryId === category.id &&

      item.slug === subcategorySlug,
  );
}

// ==========================================
// BRAND SEO
// ==========================================

export async function getSeoBrand(
  slug: string,
) {
  const catalog =
    await getSeoCatalog();

  return catalog.brands.find(
    (brand) =>
      brand.slug === slug,
  );
}

// ==========================================
// COLLECTION SEO
// ==========================================

export async function getSeoCollection(
  slug: string,
) {
  const catalog =
    await getSeoCatalog();

  return catalog.collections.find(
    (collection) =>
      collection.slug === slug,
  );
}