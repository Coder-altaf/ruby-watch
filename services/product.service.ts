import { allProducts } from "@/data/products";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import {
  getCategories,
  getAdminCategoryById,
} from "@/services/category.service";

import {
  getSubcategories,
  getAdminSubcategoryById,
} from "@/services/subcategory.service";

import {
  getBrands,
  getAdminBrandById,
} from "@/services/brand.service";

import {
  getAllAttributes,
} from "@/services/filter.service";

import { generateSlug } from "@/utils/generateSlug";
import { calculateDiscount } from "@/utils/calculateDiscount";
import { filterProducts } from "@/utils/filterProducts";
import { sortProducts } from "@/utils/sortProducts";

import type { Product } from "@/types/product";
import type { ProductFilters } from "@/types/filter";
import type { PaginatedResponse } from "@/types/api";

// ==========================================
// INPUT TYPES
// ==========================================

export type CreateProductInput = Omit<
  Product,
  | "id"
  | "slug"
  | "category"
  | "subcategory"
  | "brand"
  | "discount"
  | "inStock"
  | "createdAt"
  | "updatedAt"
> & {
  slug?: string;
  brand?: string;
};

export type UpdateProductInput = Partial<
  CreateProductInput
>;

// ==========================================
// CRUD CONNECTION
// ==========================================

const crud = createCrudService<Product>({
  storageKey: STORAGE_KEYS.PRODUCTS,
  endpoint: apiConfig.endpoints.products,
  initialData: allProducts,
});

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeProducts(): void {
  crud.initialize();
}

// ==========================================
// FETCH PRODUCTS
// ==========================================

export async function getAllProducts(): Promise<Product[]> {
  return crud.getAll();
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<Product[]> {
  const [
    records,
    categories,
    subcategories,
    brands,
  ] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getSubcategories(),
    getBrands(),
  ]);

  const categoryMap = new Map(
    categories.map((item) => [item.id, item])
  );

  const subcategoryMap = new Map(
    subcategories.map((item) => [item.id, item])
  );

  const brandMap = new Map(
    brands.map((item) => [item.id, item])
  );

  const visibleProducts = records
    .filter((product) => {
      if (!product.isActive) return false;

      if (!categoryMap.has(product.categoryId)) {
        return false;
      }

      if (product.subcategoryId) {
        const subcategory = subcategoryMap.get(
          product.subcategoryId
        );

        if (
          !subcategory ||
          subcategory.categoryId !== product.categoryId
        ) {
          return false;
        }
      }

      if (
        product.brandId &&
        !brandMap.has(product.brandId)
      ) {
        return false;
      }

      return true;
    })
    .map((product) => ({
      ...product,

      category:
        categoryMap.get(product.categoryId)?.slug ??
        product.category,

      subcategory: product.subcategoryId
        ? subcategoryMap.get(product.subcategoryId)?.slug
        : undefined,

      brand: product.brandId
        ? brandMap.get(product.brandId)?.name ??
          product.brand
        : product.brand,
    }));

  return sortProducts(
    filterProducts(visibleProducts, filters),
    filters.sort
  );
}

// ==========================================
// PAGINATION
// ==========================================

export async function getPaginatedProducts(
  filters: ProductFilters = {}
): Promise<PaginatedResponse<Product>> {
  const records = await getProducts(filters);

  const page =
    Number.isInteger(filters.page) &&
    (filters.page ?? 0) > 0
      ? filters.page!
      : 1;

  const limit =
    Number.isInteger(filters.limit) &&
    (filters.limit ?? 0) > 0
      ? Math.min(filters.limit!, 100)
      : 12;

  const start = (page - 1) * limit;

  return {
    success: true,

    data: records.slice(start, start + limit),

    pagination: {
      currentPage: page,
      totalPages: Math.ceil(records.length / limit),
      totalItems: records.length,
      perPage: limit,
    },
  };
}

// ==========================================
// SINGLE PRODUCT
// ==========================================

export async function getProductById(
  id: string
): Promise<Product | null> {
  const records = await getProducts();

  return records.find(
    (item) => item.id === id
  ) ?? null;
}

export async function getAdminProductById(
  id: string
): Promise<Product | null> {
  return crud.getById(id);
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const records = await getProducts();

  return records.find(
    (item) => item.slug === slug
  ) ?? null;
}

// ==========================================
// CATEGORY / SUBCATEGORY / BRAND
// ==========================================

export async function getProductsByCategory(
  category: string
): Promise<Product[]> {
  return getProducts({ category });
}

export async function getProductsBySubcategory(
  category: string,
  subcategory: string
): Promise<Product[]> {
  return getProducts({
    category,
    subcategory,
  });
}

export async function getProductsByBrand(
  brand: string
): Promise<Product[]> {
  return getProducts({
    brands: [brand],
  });
}

// ==========================================
// BALANCED HOMEPAGE PRODUCTS
// ==========================================

function balanceCategories(
  products: Product[],
  limit: number
): Product[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const group =
      groups.get(product.categoryId) ?? [];

    group.push(product);

    groups.set(product.categoryId, group);
  }

  const queues = Array.from(groups.values());

  const result: Product[] = [];

  let index = 0;

  while (result.length < limit) {
    let added = false;

    for (const group of queues) {
      const product = group[index];

      if (product) {
        result.push(product);
        added = true;
      }

      if (result.length >= limit) {
        break;
      }
    }

    if (!added) break;

    index++;
  }

  return result;
}

export async function getFeaturedProducts(
  limit = 8
): Promise<Product[]> {
  const records = await getProducts();

  return balanceCategories(
    records.filter((item) => item.isFeatured),
    limit
  );
}

export async function getTrendingProducts(
  limit = 8
): Promise<Product[]> {
  const records = await getProducts();

  return balanceCategories(
    records.filter((item) => item.isTrending),
    limit
  );
}

export async function getNewArrivals(
  limit = 8
): Promise<Product[]> {
  const records = await getProducts({
    sort: "newest",
  });

  return balanceCategories(
    records.filter((item) => item.isNewArrival),
    limit
  );
}

export async function getBestSellers(
  limit = 8
): Promise<Product[]> {
  const records = await getProducts({
    sort: "best-selling",
  });

  return balanceCategories(
    records.filter((item) => item.isBestSeller),
    limit
  );
}

export async function getOfferProducts(
  limit = 16
): Promise<Product[]> {
  const records = await getProducts();

  return balanceCategories(
    records
      .filter((item) => item.discount > 0)
      .sort((a, b) => b.discount - a.discount),
    limit
  );
}

// ==========================================
// RELATED PRODUCTS
// ==========================================

export async function getRelatedProducts(
  productId: string,
  limit = 8
): Promise<Product[]> {
  const product = await getProductById(productId);

  if (!product) return [];

  const records = await getProducts({
    category: product.categoryId,
  });

  return records
    .filter((item) => item.id !== productId)
    .sort((a, b) => {
      const score = (item: Product) =>
        Number(
          Boolean(product.subcategoryId) &&
          item.subcategoryId === product.subcategoryId
        ) * 2 +
        Number(
          Boolean(product.brandId) &&
          item.brandId === product.brandId
        );

      return score(b) - score(a);
    })
    .slice(0, limit);
}

// ==========================================
// SEARCH PRODUCTS
// ==========================================

export async function searchProducts(
  query: string,
  limit = 20
): Promise<Product[]> {
  if (!query.trim()) return [];

  const records = await getProducts({
    search: query,
  });

  return records.slice(0, limit);
}

// ==========================================
// VALIDATE PRODUCT
// ==========================================

async function validateProduct(
  product: Product
): Promise<void> {
  if (!product.name.trim()) {
    throw new Error("Product name is required.");
  }

  if (!product.slug.trim()) {
    throw new Error("Product slug is required.");
  }

  if (!product.sku.trim()) {
    throw new Error("Product SKU is required.");
  }

  if (!product.image.trim()) {
    throw new Error("Product image is required.");
  }

  if (
    !Number.isFinite(product.price) ||
    product.price < 0
  ) {
    throw new Error("Invalid product price.");
  }

  if (
    !Number.isFinite(product.originalPrice) ||
    product.originalPrice < product.price
  ) {
    throw new Error("Invalid original price.");
  }

  if (
    !Number.isInteger(product.stock) ||
    product.stock < 0
  ) {
    throw new Error("Invalid product stock.");
  }

  if (
    !Number.isFinite(product.rating) ||
    product.rating < 0 ||
    product.rating > 5
  ) {
    throw new Error("Invalid product rating.");
  }

  if (
    !Number.isInteger(product.reviewCount) ||
    product.reviewCount < 0
  ) {
    throw new Error("Invalid review count.");
  }

  const records = await crud.getAll();

  const duplicate = records.some(
    (item) =>
      item.id !== product.id &&
      (
        item.slug === product.slug ||
        item.sku.toLowerCase() ===
          product.sku.toLowerCase()
      )
  );

  if (duplicate) {
    throw new Error(
      "Product SKU or slug already exists."
    );
  }

  const category = await getAdminCategoryById(
    product.categoryId
  );

  if (!category) {
    throw new Error("Category not found.");
  }

  if (product.subcategoryId) {
    const subcategory =
      await getAdminSubcategoryById(
        product.subcategoryId
      );

    if (
      !subcategory ||
      subcategory.categoryId !== product.categoryId
    ) {
      throw new Error("Invalid subcategory.");
    }
  }

  if (product.brandId) {
    const brand = await getAdminBrandById(
      product.brandId
    );

    if (!brand) {
      throw new Error("Brand not found.");
    }

    if (
      !brand.categoryIds?.includes(
        product.categoryId
      )
    ) {
      throw new Error(
        "Brand is not assigned to this category."
      );
    }
  }

  const definitions = (
    await getAllAttributes()
  ).filter((item) =>
    item.categoryIds.includes(product.categoryId)
  );

  for (const [key, value] of Object.entries(
    product.attributes
  )) {
    const definition = definitions.find(
      (item) => item.slug === key
    );

    if (!definition) {
      throw new Error(
        `Unknown product attribute: ${key}`
      );
    }

    if (definition.type === "range") {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < (definition.min ?? -Infinity) ||
        value > (definition.max ?? Infinity)
      ) {
        throw new Error(
          `Invalid range value for ${key}`
        );
      }
    } else {
      const allowed = new Set(
        definition.options?.map(
          (option) => option.value
        ) ?? []
      );

      const values = Array.isArray(value)
        ? value
        : [value];

      if (
        values.some(
          (item) => !allowed.has(String(item))
        )
      ) {
        throw new Error(
          `Invalid attribute value for ${key}`
        );
      }
    }
  }
}

// ==========================================
// NORMALIZE RELATIONSHIPS
// ==========================================

async function normalizeProduct(
  product: Product
): Promise<Product> {
  const category = await getAdminCategoryById(
    product.categoryId
  );

  const subcategory = product.subcategoryId
    ? await getAdminSubcategoryById(
        product.subcategoryId
      )
    : null;

  const brand = product.brandId
    ? await getAdminBrandById(product.brandId)
    : null;

  return {
    ...product,

    name: product.name.trim(),

    sku: product.sku.trim().toUpperCase(),

    category: category?.slug ?? "",

    subcategory: subcategory?.slug,

    brand: brand?.name ?? product.brand,

    discount: calculateDiscount(
      product.originalPrice,
      product.price
    ),

    inStock: product.stock > 0,
  };
}

// ==========================================
// CREATE PRODUCT
// ==========================================

export async function createProduct(
  input: CreateProductInput
): Promise<Product> {
  const now = new Date().toISOString();

  const product = await normalizeProduct({
    ...input,

    id: localDatabase.generateId("prod"),

    slug: generateSlug(
      input.slug || input.name
    ),

    category: "",
    brand: input.brand ?? "Unbranded",

    discount: 0,
    inStock: false,

    createdAt: now,
    updatedAt: now,
  });

  await validateProduct(product);

  return crud.create(product);
}

// ==========================================
// UPDATE PRODUCT
// ==========================================

export async function updateProduct(
  id: string,
  changes: UpdateProductInput
): Promise<Product> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error("Product not found.");
  }

  const slug = generateSlug(
    changes.slug ?? existing.slug
  );

  if (slug !== existing.slug) {
    throw new Error(
      "Changing product slug requires URL migration."
    );
  }

  const updated = await normalizeProduct({
    ...existing,
    ...changes,

    id,
    slug,

    updatedAt: new Date().toISOString(),
  });

  await validateProduct(updated);

  const { id: recordId, ...payload } = updated;

  return crud.update(recordId, payload);
}

// ==========================================
// DELETE PRODUCT
// ==========================================

export async function deleteProduct(
  id: string
): Promise<boolean> {
  if (isLocalMode) {
    // Soft delete preserves references in
    // carts, wishlists and historical orders.
    const existing = await crud.getById(id);

    if (!existing) return false;

    await crud.update(id, {
      isActive: false,
      updatedAt: new Date().toISOString(),
    });

    return true;
  }

  return crud.remove(id);
}

// ==========================================
// STOCK MANAGEMENT
// ==========================================

export async function updateProductStock(
  id: string,
  stock: number
): Promise<Product> {
  return updateProduct(id, { stock });
}

export async function setProductStatus(
  id: string,
  isActive: boolean
): Promise<Product> {
  return updateProduct(id, { isActive });
}

// ==========================================
// HOMEPAGE FLAGS
// ==========================================

export async function setProductFeatured(
  id: string,
  isFeatured: boolean
): Promise<Product> {
  return updateProduct(id, { isFeatured });
}

export async function setProductTrending(
  id: string,
  isTrending: boolean
): Promise<Product> {
  return updateProduct(id, { isTrending });
}

export async function setProductNewArrival(
  id: string,
  isNewArrival: boolean
): Promise<Product> {
  return updateProduct(id, { isNewArrival });
}

export async function setProductBestSeller(
  id: string,
  isBestSeller: boolean
): Promise<Product> {
  return updateProduct(id, { isBestSeller });
}

// ==========================================
// COUNT PRODUCTS
// ==========================================

export async function countProducts(): Promise<number> {
  return crud.count();
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeProducts(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.PRODUCTS ||
      key === STORAGE_KEYS.CATEGORIES ||
      key === STORAGE_KEYS.SUBCATEGORIES ||
      key === STORAGE_KEYS.BRANDS ||
      key === STORAGE_KEYS.ATTRIBUTES ||
      key === "*"
    ) {
      callback();
    }
  });
}

// ==========================================
// EXPORT SERVICE
// ==========================================

export const productService = {
  initializeProducts,

  getAllProducts,
  getProducts,
  getPaginatedProducts,

  getProductById,
  getAdminProductById,
  getProductBySlug,

  getProductsByCategory,
  getProductsBySubcategory,
  getProductsByBrand,

  getFeaturedProducts,
  getTrendingProducts,
  getNewArrivals,
  getBestSellers,
  getOfferProducts,

  getRelatedProducts,
  searchProducts,

  createProduct,
  updateProduct,
  deleteProduct,

  updateProductStock,
  setProductStatus,

  setProductFeatured,
  setProductTrending,
  setProductNewArrival,
  setProductBestSeller,

  countProducts,
  subscribeProducts,
};

export default productService;