import { allSubcategories } from "@/data/subcategories";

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

import type { Subcategory } from "@/types/subcategory";
import type { Product } from "@/types/product";

// ==========================================
// CREATE INPUT
// ==========================================

export type CreateSubcategoryInput = Omit<
  Subcategory,
  | "id"
  | "slug"
  | "categorySlug"
  | "createdAt"
  | "updatedAt"
> & {
  slug?: string;
};

// ==========================================
// UPDATE INPUT
// ==========================================

export type UpdateSubcategoryInput = Partial<
  Omit<
    Subcategory,
    | "id"
    | "categoryId"
    | "categorySlug"
    | "createdAt"
    | "updatedAt"
  >
>;

// ==========================================
// COMMON CRUD CONNECTION
// ==========================================

const crud = createCrudService<Subcategory>({
  storageKey: STORAGE_KEYS.SUBCATEGORIES,

  endpoint: apiConfig.endpoints.subcategories,

  initialData: allSubcategories,
});

// ==========================================
// DEFAULT SUBCATEGORY MAP
// ==========================================

const defaultSubcategoryMap = new Map(
  allSubcategories.map((subcategory) => [
    subcategory.id,
    subcategory,
  ])
);

// ==========================================
// RESOLVE MISSING SUBCATEGORY BANNER
// ==========================================

function resolveSubcategoryBanner(
  subcategory: Subcategory
): Subcategory {
  // Do not modify API records

  if (!isLocalMode) {
    return subcategory;
  }

  const defaultSubcategory =
    defaultSubcategoryMap.get(subcategory.id);

  // Restore banner missing from old LocalStorage data

  if (
    subcategory.banner === undefined &&
    defaultSubcategory?.banner
  ) {
    return {
      ...subcategory,
      banner: defaultSubcategory.banner,
    };
  }

  return subcategory;
}

// ==========================================
// VALIDATE PARENT CATEGORY
// ==========================================

async function validateCategory(categoryId: string) {
  const category =
    await getAdminCategoryById(categoryId);

  if (!category) {
    throw new Error("Parent category not found.");
  }

  return category;
}

// ==========================================
// VALIDATE DISPLAY ORDER
// ==========================================

function validateSortOrder(sortOrder: number): void {
  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0
  ) {
    throw new Error("Invalid subcategory sort order.");
  }
}

// ==========================================
// VALIDATE UNIQUE SLUG
// ==========================================

async function validateSlug(
  categoryId: string,
  slug: string,
  excludeId?: string
): Promise<void> {
  if (!slug) {
    throw new Error("Subcategory slug is required.");
  }

  const records = await crud.getAll();

  const duplicate = records.some(
    (item) =>
      item.categoryId === categoryId &&
      item.slug === slug &&
      item.id !== excludeId
  );

  if (duplicate) {
    throw new Error(
      "This subcategory slug already exists in the selected category."
    );
  }
}

// ==========================================
// INITIALIZE SUBCATEGORY DATA
// ==========================================

export function initializeSubcategories(): void {
  crud.initialize();
}

// ==========================================
// FETCH ALL SUBCATEGORIES FOR ADMIN
// ==========================================

export async function getAllSubcategories(): Promise<
  Subcategory[]
> {
  const records = await crud.getAll();

  const resolvedRecords = records.map(
    resolveSubcategoryBanner
  );

  return [...resolvedRecords].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

// ==========================================
// FETCH ACTIVE SUBCATEGORIES
// ==========================================

export async function getSubcategories(): Promise<
  Subcategory[]
> {
  const [records, categories] = await Promise.all([
    getAllSubcategories(),
    getCategories(),
  ]);

  const activeCategoryIds = new Set(
    categories.map((category) => category.id)
  );

  return records.filter(
    (item) =>
      item.isActive &&
      activeCategoryIds.has(item.categoryId)
  );
}

// ==========================================
// FETCH BY CATEGORY ID
// ==========================================

export async function getSubcategoriesByCategoryId(
  categoryId: string
): Promise<Subcategory[]> {
  const records = await getSubcategories();

  return records.filter(
    (item) => item.categoryId === categoryId
  );
}

// ==========================================
// FETCH BY CATEGORY SLUG
// ==========================================

export async function getSubcategoriesByCategorySlug(
  categorySlug: string
): Promise<Subcategory[]> {
  const records = await getSubcategories();

  return records.filter(
    (item) => item.categorySlug === categorySlug
  );
}

// ==========================================
// FETCH CATEGORY SUBCATEGORIES FOR ADMIN
// ==========================================

export async function getAdminSubcategoriesByCategoryId(
  categoryId: string
): Promise<Subcategory[]> {
  const records = await getAllSubcategories();

  return records.filter(
    (item) => item.categoryId === categoryId
  );
}

// ==========================================
// FETCH ACTIVE SUBCATEGORY BY ID
// ==========================================

export async function getSubcategoryById(
  id: string
): Promise<Subcategory | null> {
  const records = await getSubcategories();

  return (
    records.find((item) => item.id === id) ?? null
  );
}

// ==========================================
// FETCH SUBCATEGORY BY ADMIN ID
// ==========================================

export async function getAdminSubcategoryById(
  id: string
): Promise<Subcategory | null> {
  const record = await crud.getById(id);

  return record
    ? resolveSubcategoryBanner(record)
    : null;
}

// ==========================================
// FETCH SUBCATEGORY BY DYNAMIC URL
// ==========================================

export async function getSubcategoryBySlug(
  categorySlug: string,
  subcategorySlug: string
): Promise<Subcategory | null> {
  const records = await getSubcategories();

  return (
    records.find(
      (item) =>
        item.categorySlug === categorySlug &&
        item.slug === subcategorySlug
    ) ?? null
  );
}

// ==========================================
// CREATE SUBCATEGORY
// ==========================================

export async function createSubcategory(
  input: CreateSubcategoryInput
): Promise<Subcategory> {
  const name = input.name.trim();

  if (!name) {
    throw new Error("Subcategory name is required.");
  }

  const category = await validateCategory(
    input.categoryId
  );

  const slug = generateSlug(input.slug || name);

  validateSortOrder(input.sortOrder);

  await validateSlug(category.id, slug);

  const now = new Date().toISOString();

  const subcategory: Subcategory = {
    ...input,

    id: localDatabase.generateId("sub"),

    categoryId: category.id,
    categorySlug: category.slug,

    name,
    slug,

    createdAt: now,
    updatedAt: now,
  };

  return crud.create(subcategory);
}

// ==========================================
// UPDATE SUBCATEGORY
// ==========================================

export async function updateSubcategory(
  id: string,
  changes: UpdateSubcategoryInput
): Promise<Subcategory> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error("Subcategory not found.");
  }

  const updated = { ...changes };

  // Validate name

  if (updated.name !== undefined) {
    updated.name = updated.name.trim();

    if (!updated.name) {
      throw new Error(
        "Subcategory name is required."
      );
    }
  }

  // Validate display order

  if (updated.sortOrder !== undefined) {
    validateSortOrder(updated.sortOrder);
  }

  // Validate slug

  if (updated.slug !== undefined) {
    updated.slug = generateSlug(updated.slug);

    await validateSlug(
      existing.categoryId,
      updated.slug,
      id
    );

    // Protect existing URLs

    if (updated.slug !== existing.slug) {
      throw new Error(
        "Changing an existing subcategory slug requires a URL migration."
      );
    }
  }

  // Validate existing parent category

  const category = await validateCategory(
    existing.categoryId
  );

  return crud.update(id, {
    ...updated,

    categoryId: category.id,
    categorySlug: category.slug,

    updatedAt: new Date().toISOString(),
  });
}

// ==========================================
// SET SUBCATEGORY STATUS
// ==========================================

export async function setSubcategoryStatus(
  id: string,
  isActive: boolean
): Promise<Subcategory> {
  return updateSubcategory(id, {
    isActive,
  });
}

// ==========================================
// TOGGLE SUBCATEGORY STATUS
// ==========================================

export async function toggleSubcategoryStatus(
  id: string
): Promise<Subcategory> {
  const subcategory = await crud.getById(id);

  if (!subcategory) {
    throw new Error("Subcategory not found.");
  }

  return updateSubcategory(id, {
    isActive: !subcategory.isActive,
  });
}

// ==========================================
// UPDATE DISPLAY ORDER
// ==========================================

export async function updateSubcategoryOrder(
  id: string,
  sortOrder: number
): Promise<Subcategory> {
  validateSortOrder(sortOrder);

  return updateSubcategory(id, {
    sortOrder,
  });
}

// ==========================================
// DELETE SUBCATEGORY
// ==========================================

export async function deleteSubcategory(
  id: string
): Promise<boolean> {
  if (isLocalMode) {
    // Prevent deletion before product initialization

    if (
      !localDatabase.exists(STORAGE_KEYS.PRODUCTS)
    ) {
      throw new Error(
        "Initialize the product catalog before deleting subcategories."
      );
    }

    const products = localDatabase.getAll<Product>(
      STORAGE_KEYS.PRODUCTS
    );

    const hasLinkedProducts = products.some(
      (product) => product.subcategoryId === id
    );

    if (hasLinkedProducts) {
      throw new Error(
        "Remove or reassign linked products before deleting this subcategory."
      );
    }
  }

  return crud.remove(id);
}

// ==========================================
// COUNT ALL SUBCATEGORIES
// ==========================================

export async function countSubcategories(): Promise<number> {
  return crud.count();
}

// ==========================================
// COUNT ACTIVE SUBCATEGORIES BY CATEGORY
// ==========================================

export async function countSubcategoriesByCategory(
  categoryId: string
): Promise<number> {
  const records =
    await getSubcategoriesByCategoryId(categoryId);

  return records.length;
}

// ==========================================
// SUBSCRIBE TO DATA CHANGES
// ==========================================

export function subscribeSubcategories(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.SUBCATEGORIES ||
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

export const subcategoryService = {
  initializeSubcategories,

  getAllSubcategories,
  getSubcategories,

  getSubcategoriesByCategoryId,
  getSubcategoriesByCategorySlug,
  getAdminSubcategoriesByCategoryId,

  getSubcategoryById,
  getAdminSubcategoryById,
  getSubcategoryBySlug,

  createSubcategory,
  updateSubcategory,
  deleteSubcategory,

  setSubcategoryStatus,
  toggleSubcategoryStatus,
  updateSubcategoryOrder,

  countSubcategories,
  countSubcategoriesByCategory,

  subscribeSubcategories,
};

export default subcategoryService;