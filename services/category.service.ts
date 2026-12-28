import { categories } from "@/data/categories";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import { generateSlug } from "@/utils/generateSlug";

import type { Category } from "@/types/category";
import type { Subcategory } from "@/types/subcategory";
import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export type CreateCategoryInput = Omit<
  Category,
  "id" | "slug" | "createdAt" | "updatedAt"
> & {
  slug?: string;
};

export type UpdateCategoryInput = Partial<
  Omit<Category, "id" | "createdAt">
>;

// ==========================================
// CRUD SERVICE
// ==========================================

const crud = createCrudService<Category>({
  storageKey: STORAGE_KEYS.CATEGORIES,

  endpoint: apiConfig.endpoints.categories,

  initialData: categories,
});

// ==========================================
// RESERVED WEBSITE ROUTES
// ==========================================

const reservedSlugs = new Set([
  "admin",
  "api",
  "images",
  "logo",
  "icons",
  "fonts",
  "categories",
  "products",
  "product",
  "brands",
  "collections",
  "search",
  "offers",
  "cart",
  "wishlist",
  "checkout",
  "login",
  "register",
  "forgot-password",
  "reset-password",
  "account",
  "about",
  "contact",
  "faq",
  "privacy-policy",
  "terms-conditions",
  "return-policy",
  "shipping-policy",
]);

// ==========================================
// VALIDATE UNIQUE CATEGORY SLUG
// ==========================================

async function validateSlug(
  slug: string,
  excludeId?: string
): Promise<void> {
  if (!slug) {
    throw new Error(
      "Category slug is required."
    );
  }

  if (reservedSlugs.has(slug)) {
    throw new Error(
      "This category URL is reserved."
    );
  }

  const records = await crud.getAll();

  const duplicate = records.some(
    (category) =>
      category.slug === slug &&
      category.id !== excludeId
  );

  if (duplicate) {
    throw new Error(
      "Category slug already exists."
    );
  }
}

// ==========================================
// MIGRATE EXISTING CATEGORY IMAGE PATHS
// ==========================================

function migrateCategoryImagePaths(): void {
  if (
    !isLocalMode ||
    typeof window === "undefined"
  ) {
    return;
  }

  if (
    !localDatabase.exists(
      STORAGE_KEYS.CATEGORIES
    )
  ) {
    return;
  }

  const existingCategories =
    localDatabase.getAll<Category>(
      STORAGE_KEYS.CATEGORIES
    );

  let hasChanges = false;

  const updatedCategories =
    existingCategories.map((category) => {
      const defaultCategory = categories.find(
        (item) =>
          item.id === category.id &&
          item.slug === category.slug
      );

      if (!defaultCategory) {
        return category;
      }

      const oldImagePath =
        `/images/categories/${category.slug}/category.png`;

      if (
        category.image === oldImagePath &&
        category.image !== defaultCategory.image
      ) {
        hasChanges = true;

        return {
          ...category,

          image: defaultCategory.image,
        };
      }

      return category;
    });

  if (hasChanges) {
    localDatabase.write(
      STORAGE_KEYS.CATEGORIES,
      updatedCategories
    );
  }
}

// ==========================================
// INITIALIZE CATEGORY DATA
// ==========================================

export function initializeCategories(): void {
  crud.initialize();

  migrateCategoryImagePaths();
}

// ==========================================
// GET ALL CATEGORIES
// ==========================================

export async function getAllCategories(): Promise<
  Category[]
> {
  // Migrate legacy paths before reading
  // existing local category records.

  migrateCategoryImagePaths();

  const records = await crud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

// ==========================================
// GET ACTIVE CATEGORIES
// ==========================================

export async function getCategories(): Promise<
  Category[]
> {
  const records = await getAllCategories();

  return records.filter(
    (category) => category.isActive
  );
}

// ==========================================
// GET CATEGORY BY ID
// ==========================================

export async function getCategoryById(
  id: string
): Promise<Category | null> {
  migrateCategoryImagePaths();

  const category = await crud.getById(id);

  return category?.isActive
    ? category
    : null;
}

// ==========================================
// GET ADMIN CATEGORY BY ID
// ==========================================

export async function getAdminCategoryById(
  id: string
): Promise<Category | null> {
  migrateCategoryImagePaths();

  return crud.getById(id);
}

// ==========================================
// GET CATEGORY BY SLUG
// ==========================================

export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const records = await getCategories();

  return (
    records.find(
      (category) => category.slug === slug
    ) ?? null
  );
}

// ==========================================
// NAVBAR CATEGORIES
// ==========================================

export async function getNavbarCategories(): Promise<
  Category[]
> {
  const records = await getCategories();

  return records.filter(
    (category) => category.showInNavbar
  );
}

// ==========================================
// HOMEPAGE CATEGORIES
// ==========================================

export async function getHomepageCategories(): Promise<
  Category[]
> {
  const records = await getCategories();

  return records.filter(
    (category) => category.showOnHomepage
  );
}

// ==========================================
// CREATE CATEGORY
// ==========================================

export async function createCategory(
  input: CreateCategoryInput
): Promise<Category> {
  const name = input.name.trim();

  if (!name) {
    throw new Error(
      "Category name is required."
    );
  }

  const slug = generateSlug(
    input.slug || name
  );

  await validateSlug(slug);

  const now = new Date().toISOString();

  const category: Category = {
    ...input,

    id: localDatabase.generateId("cat"),

    name,
    slug,

    createdAt: now,
    updatedAt: now,
  };

  return crud.create(category);
}

// ==========================================
// UPDATE CATEGORY
// ==========================================

export async function updateCategory(
  id: string,
  changes: UpdateCategoryInput
): Promise<Category> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error(
      "Category not found."
    );
  }

  const updated = { ...changes };

  if (updated.name !== undefined) {
    updated.name = updated.name.trim();

    if (!updated.name) {
      throw new Error(
        "Category name is required."
      );
    }
  }

  if (updated.slug !== undefined) {
    updated.slug = generateSlug(
      updated.slug
    );

    await validateSlug(
      updated.slug,
      id
    );

    if (updated.slug !== existing.slug) {
      throw new Error(
        "Changing an existing category slug requires a URL migration."
      );
    }
  }

  return crud.update(id, {
    ...updated,
    updatedAt: new Date().toISOString(),
  });
}

// ==========================================
// TOGGLE CATEGORY STATUS
// ==========================================

export async function toggleCategoryStatus(
  id: string
): Promise<Category> {
  const category = await crud.getById(id);

  if (!category) {
    throw new Error(
      "Category not found."
    );
  }

  return updateCategory(id, {
    isActive: !category.isActive,
  });
}

// ==========================================
// NAVBAR VISIBILITY
// ==========================================

export async function setNavbarVisibility(
  id: string,
  visible: boolean
): Promise<Category> {
  return updateCategory(id, {
    showInNavbar: visible,
  });
}

// ==========================================
// HOMEPAGE VISIBILITY
// ==========================================

export async function setHomepageVisibility(
  id: string,
  visible: boolean
): Promise<Category> {
  return updateCategory(id, {
    showOnHomepage: visible,
  });
}

// ==========================================
// UPDATE CATEGORY ORDER
// ==========================================

export async function updateCategoryOrder(
  id: string,
  sortOrder: number
): Promise<Category> {
  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0
  ) {
    throw new Error(
      "Invalid category sort order."
    );
  }

  return updateCategory(id, {
    sortOrder,
  });
}

// ==========================================
// DELETE CATEGORY
// ==========================================

export async function deleteCategory(
  id: string
): Promise<boolean> {
  if (isLocalMode) {
    if (
      !localDatabase.exists(
        STORAGE_KEYS.SUBCATEGORIES
      ) ||
      !localDatabase.exists(
        STORAGE_KEYS.PRODUCTS
      )
    ) {
      throw new Error(
        "Initialize the complete catalog before deleting categories."
      );
    }

    const subcategories =
      localDatabase.getAll<Subcategory>(
        STORAGE_KEYS.SUBCATEGORIES
      );

    const products =
      localDatabase.getAll<Product>(
        STORAGE_KEYS.PRODUCTS
      );

    const hasSubcategories =
      subcategories.some(
        (item) => item.categoryId === id
      );

    const hasProducts =
      products.some(
        (item) => item.categoryId === id
      );

    if (hasSubcategories || hasProducts) {
      throw new Error(
        "Remove or reassign linked products and subcategories first."
      );
    }
  }

  return crud.remove(id);
}

// ==========================================
// SUBSCRIBE TO CATEGORY CHANGES
// ==========================================

export function subscribeCategories(
  callback: () => void
): () => void {
  return crud.subscribe(callback);
}

// ==========================================
// SERVICE EXPORT
// ==========================================

export const categoryService = {
  initializeCategories,

  getAllCategories,

  getCategories,

  getCategoryById,

  getAdminCategoryById,

  getCategoryBySlug,

  getNavbarCategories,

  getHomepageCategories,

  createCategory,

  updateCategory,

  deleteCategory,

  toggleCategoryStatus,

  setNavbarVisibility,

  setHomepageVisibility,

  updateCategoryOrder,

  subscribeCategories,
};

export default categoryService;