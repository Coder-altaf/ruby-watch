import { allBrands } from "@/data/brands";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import {
  getCategories,
  getAdminCategoryById,
} from "@/services/category.service";

import { generateSlug } from "@/utils/generateSlug";

import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";

// ==========================================
// INPUT TYPES
// ==========================================

export type CreateBrandInput = Omit<
  Brand,
  "id" | "slug"
> & {
  slug?: string;
};

export type UpdateBrandInput = Partial<
  Omit<Brand, "id">
>;

// ==========================================
// COMMON CRUD CONNECTION
// ==========================================

const crud = createCrudService<Brand>({
  storageKey: STORAGE_KEYS.BRANDS,

  endpoint: apiConfig.endpoints.brands,

  initialData: allBrands,
});

// ==========================================
// VALIDATION
// ==========================================

function validateSortOrder(
  sortOrder: number
): void {
  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0
  ) {
    throw new Error("Invalid brand sort order.");
  }
}

async function validateCategoryIds(
  categoryIds: string[]
): Promise<void> {
  for (const categoryId of categoryIds) {
    const category =
      await getAdminCategoryById(categoryId);

    if (!category) {
      throw new Error(
        `Category not found: ${categoryId}`
      );
    }
  }
}

async function validateUniqueBrand(
  name: string,
  slug: string,
  excludeId?: string
): Promise<void> {
  const records = await crud.getAll();

  const duplicateName = records.some(
    (brand) =>
      brand.name.toLowerCase() ===
        name.toLowerCase() &&
      brand.id !== excludeId
  );

  if (duplicateName) {
    throw new Error(
      "A brand with this name already exists."
    );
  }

  const duplicateSlug = records.some(
    (brand) =>
      brand.slug === slug &&
      brand.id !== excludeId
  );

  if (duplicateSlug) {
    throw new Error(
      "A brand with this slug already exists."
    );
  }
}

async function validateBrand(
  brand: Omit<Brand, "id">,
  excludeId?: string
): Promise<void> {
  if (!brand.name.trim()) {
    throw new Error("Brand name is required.");
  }

  if (!brand.slug.trim()) {
    throw new Error("Brand slug is required.");
  }

  if (!brand.logo.trim()) {
    throw new Error("Brand logo is required.");
  }

  validateSortOrder(brand.sortOrder);

  await validateUniqueBrand(
    brand.name,
    brand.slug,
    excludeId
  );

  await validateCategoryIds(
    brand.categoryIds ?? []
  );
}

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeBrands(): void {
  crud.initialize();
}

// ==========================================
// FETCH ALL BRANDS
// ==========================================

// Admin: active and inactive brands
export async function getAllBrands(): Promise<
  Brand[]
> {
  const records = await crud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

// Customer: active brands
export async function getBrands(): Promise<
  Brand[]
> {
  const [records, categories] =
    await Promise.all([
      getAllBrands(),
      getCategories(),
    ]);

  const activeCategoryIds = new Set(
    categories.map((category) => category.id)
  );

  return records.filter((brand) => {
    if (!brand.isActive) {
      return false;
    }

    const categoryIds = brand.categoryIds ?? [];

    // Brands without assigned categories
    // remain available on the main brands page.
    if (categoryIds.length === 0) {
      return true;
    }

    return categoryIds.some(
      (id) => activeCategoryIds.has(id)
    );
  });
}

// ==========================================
// FEATURED BRANDS
// ==========================================

export async function getFeaturedBrands(): Promise<
  Brand[]
> {
  const records = await getBrands();

  return records.filter(
    (brand) => brand.isFeatured
  );
}

// ==========================================
// FETCH BRAND BY ID
// ==========================================

export async function getBrandById(
  id: string
): Promise<Brand | null> {
  const records = await getBrands();

  return (
    records.find((brand) => brand.id === id) ??
    null
  );
}

export async function getAdminBrandById(
  id: string
): Promise<Brand | null> {
  return crud.getById(id);
}

// ==========================================
// FETCH BRAND BY SLUG
// ==========================================

export async function getBrandBySlug(
  slug: string
): Promise<Brand | null> {
  const records = await getBrands();

  return (
    records.find(
      (brand) => brand.slug === slug
    ) ?? null
  );
}

// ==========================================
// CATEGORY-WISE BRANDS
// ==========================================

export async function getBrandsByCategoryId(
  categoryId: string
): Promise<Brand[]> {
  const [records, categories] =
    await Promise.all([
      getBrands(),
      getCategories(),
    ]);

  const categoryExists = categories.some(
    (category) => category.id === categoryId
  );

  if (!categoryExists) {
    return [];
  }

  return records.filter((brand) =>
    brand.categoryIds?.includes(categoryId)
  );
}

export async function getBrandsByCategorySlug(
  categorySlug: string
): Promise<Brand[]> {
  const categories = await getCategories();

  const category = categories.find(
    (item) => item.slug === categorySlug
  );

  if (!category) {
    return [];
  }

  return getBrandsByCategoryId(category.id);
}

// ==========================================
// SEARCH BRANDS
// ==========================================

export async function searchBrands(
  query: string
): Promise<Brand[]> {
  const records = await getBrands();

  const search = query.trim().toLowerCase();

  if (!search) {
    return records;
  }

  return records.filter((brand) =>
    [
      brand.name,
      brand.slug,
      brand.description ?? "",
    ].some((value) =>
      value.toLowerCase().includes(search)
    )
  );
}

// ==========================================
// CREATE BRAND
// ==========================================

export async function createBrand(
  input: CreateBrandInput
): Promise<Brand> {
  const name = input.name.trim();

  const slug = generateSlug(
    input.slug || name
  );

  const normalized = {
    ...input,

    name,
    slug,

    logo: input.logo.trim(),

    categoryIds: [
      ...new Set(input.categoryIds ?? []),
    ],
  };

  await validateBrand(normalized);

  const brand: Brand = {
    ...normalized,

    id: localDatabase.generateId("brand"),
  };

  return crud.create(brand);
}

// ==========================================
// UPDATE BRAND
// ==========================================

export async function updateBrand(
  id: string,
  changes: UpdateBrandInput
): Promise<Brand> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error("Brand not found.");
  }

  const updated: Brand = {
    ...existing,
    ...changes,
    id,
  };

  updated.name = updated.name.trim();

  updated.logo = updated.logo.trim();

  updated.slug = generateSlug(updated.slug);

  updated.categoryIds = [
    ...new Set(updated.categoryIds ?? []),
  ];

  // Protect existing brand URLs
  if (updated.slug !== existing.slug) {
    throw new Error(
      "Changing an existing brand slug requires a URL migration."
    );
  }

  await validateBrand(updated, id);

  // Prevent removing categories that contain
  // products linked to this brand.
  if (
    isLocalMode &&
    changes.categoryIds !== undefined
  ) {
    if (
      !localDatabase.exists(STORAGE_KEYS.PRODUCTS)
    ) {
      throw new Error(
        "Initialize the product catalog before changing brand categories."
      );
    }

    const products = localDatabase.getAll<Product>(
      STORAGE_KEYS.PRODUCTS
    );

    const hasInvalidProducts = products.some(
      (product) =>
        product.brandId === id &&
        !updated.categoryIds?.includes(
          product.categoryId
        )
    );

    if (hasInvalidProducts) {
      throw new Error(
        "Reassign linked products before removing their categories from this brand."
      );
    }
  }

  const { id: recordId, ...payload } = updated;

  return crud.update(recordId, payload);
}

// ==========================================
// DELETE BRAND
// ==========================================

export async function deleteBrand(
  id: string
): Promise<boolean> {
  if (isLocalMode) {
    if (
      !localDatabase.exists(STORAGE_KEYS.PRODUCTS)
    ) {
      throw new Error(
        "Initialize the product catalog before deleting brands."
      );
    }

    const products = localDatabase.getAll<Product>(
      STORAGE_KEYS.PRODUCTS
    );

    const hasLinkedProducts = products.some(
      (product) => product.brandId === id
    );

    if (hasLinkedProducts) {
      throw new Error(
        "Remove or reassign linked products before deleting this brand."
      );
    }
  }

  return crud.remove(id);
}

// ==========================================
// ACTIVE / INACTIVE STATUS
// ==========================================

export async function setBrandStatus(
  id: string,
  isActive: boolean
): Promise<Brand> {
  return updateBrand(id, {
    isActive,
  });
}

export async function toggleBrandStatus(
  id: string
): Promise<Brand> {
  const brand = await crud.getById(id);

  if (!brand) {
    throw new Error("Brand not found.");
  }

  return setBrandStatus(
    id,
    !brand.isActive
  );
}

// ==========================================
// FEATURED BRAND STATUS
// ==========================================

export async function setFeaturedBrand(
  id: string,
  isFeatured: boolean
): Promise<Brand> {
  return updateBrand(id, {
    isFeatured,
  });
}

export async function toggleFeaturedBrand(
  id: string
): Promise<Brand> {
  const brand = await crud.getById(id);

  if (!brand) {
    throw new Error("Brand not found.");
  }

  return setFeaturedBrand(
    id,
    !brand.isFeatured
  );
}

// ==========================================
// UPDATE BRAND CATEGORIES
// ==========================================

export async function updateBrandCategories(
  id: string,
  categoryIds: string[]
): Promise<Brand> {
  return updateBrand(id, {
    categoryIds,
  });
}

// ==========================================
// DISPLAY ORDER
// ==========================================

export async function updateBrandOrder(
  id: string,
  sortOrder: number
): Promise<Brand> {
  validateSortOrder(sortOrder);

  return updateBrand(id, {
    sortOrder,
  });
}

// ==========================================
// COUNT BRANDS
// ==========================================

export async function countBrands(): Promise<number> {
  return crud.count();
}

export async function countActiveBrands(): Promise<number> {
  const records = await getBrands();

  return records.length;
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeBrands(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.BRANDS ||
      key === STORAGE_KEYS.CATEGORIES ||
      key === "*"
    ) {
      callback();
    }
  });
}

// ==========================================
// EXPORT SERVICE
// ==========================================

export const brandService = {
  initializeBrands,

  getAllBrands,
  getBrands,
  getFeaturedBrands,

  getBrandById,
  getAdminBrandById,
  getBrandBySlug,

  getBrandsByCategoryId,
  getBrandsByCategorySlug,

  searchBrands,

  createBrand,
  updateBrand,
  deleteBrand,

  setBrandStatus,
  toggleBrandStatus,

  setFeaturedBrand,
  toggleFeaturedBrand,

  updateBrandCategories,
  updateBrandOrder,

  countBrands,
  countActiveBrands,

  subscribeBrands,
};

export default brandService;