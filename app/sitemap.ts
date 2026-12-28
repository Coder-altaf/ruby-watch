import type { MetadataRoute } from "next";

import { seoConfig } from "@/config/seo";

import {
  absoluteUrl,
  getSeoCatalog,
  seoPaths,
} from "@/lib/seo";

// ==========================================
// STATIC PUBLIC PAGES
// ==========================================

const publicPages = [
  "/",
  "/products",
  "/categories",
  "/brands",
  "/new-arrivals",
  "/best-sellers",
  "/trending",
  "/offers",
  "/about",
  "/contact",
  "/faq",
  "/privacy-policy",
  "/terms-conditions",
  "/shipping-policy",
  "/return-policy",
];

// ==========================================
// SITEMAP GENERATION
// ==========================================

export default async function sitemap():
  Promise<MetadataRoute.Sitemap> {
  if (!seoConfig.indexable) {
    return [];
  }

  const catalog = await getSeoCatalog();

  const routes =
    new Map<
      string,
      MetadataRoute.Sitemap[number]
    >();

  function addRoute(
    path: string,
    updatedAt?: string
  ) {
    const url = absoluteUrl(path);

    if (!url) return;

    const lastModified =
      updatedAt &&
      Number.isFinite(Date.parse(updatedAt))
        ? updatedAt
        : undefined;

    routes.set(url, {
      url,

      ...(lastModified
        ? { lastModified }
        : {}),
    });
  }

  // ========================================
  // STATIC PAGES
  // ========================================

  publicPages.forEach((path) => {
    addRoute(path);
  });

  // ========================================
  // PRODUCT PAGES
  // ========================================

  catalog.products.forEach((product) => {
    addRoute(
      seoPaths.product(product.slug),

      product.updatedAt
    );
  });

  // ========================================
  // CATEGORY PAGES
  // ========================================

  catalog.categories.forEach((category) => {
    addRoute(
      seoPaths.category(category.slug)
    );
  });

  // ========================================
  // SUBCATEGORY PAGES
  // ========================================

  const categoryMap = new Map(
    catalog.categories.map((category) => [
      category.id,
      category,
    ])
  );

  catalog.subcategories.forEach(
    (subcategory) => {
      const category = categoryMap.get(
        subcategory.categoryId
      );

      if (!category) return;

      addRoute(
        seoPaths.subcategory(
          category.slug,
          subcategory.slug
        ),

        subcategory.updatedAt
      );
    }
  );

  // ========================================
  // BRAND PAGES
  // ========================================

  catalog.brands.forEach((brand) => {
    addRoute(
      seoPaths.brand(brand.slug)
    );
  });

  // ========================================
  // COLLECTION PAGES
  // ========================================

  const excludedCollections = new Set([
    "new-arrivals",
    "best-sellers",
    "trending",
  ]);

  catalog.collections.forEach(
    (collection) => {
      if (
        excludedCollections.has(
          collection.slug
        )
      ) {
        return;
      }

      addRoute(
        seoPaths.collection(
          collection.slug
        )
      );
    }
  );

  return Array.from(routes.values());
}