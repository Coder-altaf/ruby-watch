import { allCollections } from "@/data/collections";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import {
  getProducts,
  getAdminProductById,
} from "@/services/product.service";

import { generateSlug } from "@/utils/generateSlug";
import { filterProducts } from "@/utils/filterProducts";
import { sortProducts } from "@/utils/sortProducts";

import type {
  Collection,
  CollectionProductFlag,
} from "@/types/collection";

import type { Product } from "@/types/product";
import type { ProductFilters } from "@/types/filter";
import type { PaginatedResponse } from "@/types/api";

// ==========================================
// INPUT TYPES
// ==========================================

export type CreateCollectionInput = Omit<
  Collection,
  "id" | "slug" | "createdAt" | "updatedAt"
> & {
  slug?: string;
};

export type UpdateCollectionInput =
  Partial<CreateCollectionInput>;

// ==========================================
// CRUD CONNECTION
// ==========================================

const crud = createCrudService<Collection>({
  storageKey: STORAGE_KEYS.COLLECTIONS,

  endpoint: apiConfig.endpoints.collections,

  initialData: allCollections,
});

// ==========================================
// LEGACY COLLECTION IMAGE CONFIGURATION
// ==========================================

const LEGACY_COLLECTION_IMAGES: Readonly<
  Record<string, string>
> = {
  "collection-001":
    "/images/collections/men-collection.png",

  "collection-002":
    "/images/collections/women-collection.png",

  "collection-003":
    "/images/collections/kids-collection.png",

  "collection-004":
    "/images/banners/new-arrivals.png",

  "collection-005":
    "/images/collections/best-sellers.png",

  "collection-006":
    "/images/collections/trending.png",

  "collection-007":
    "/images/collections/premium.png",

  "collection-008":
    "/images/banners/exclusive-offers.png",

  "collection-009":
    "/images/collections/featured.png",
};

// ==========================================
// INITIALIZE COLLECTIONS
// ==========================================

export function initializeCollections(): void {
  crud.initialize();
}

// ==========================================
// MIGRATE LEGACY COLLECTION ASSETS
// ==========================================

function migrateLegacyCollectionAssets(
  collection: Collection,
): Collection {
  const legacyPath =
    LEGACY_COLLECTION_IMAGES[collection.id];

  // Preserve custom collections.

  if (!legacyPath) {
    return collection;
  }

  // Find the correct updated collection.

  const defaultCollection = allCollections.find(
    (item) =>
      item.id === collection.id &&
      item.slug === collection.slug,
  );

  if (!defaultCollection) {
    return collection;
  }

  // Update only known legacy card images.

  const image =
    collection.image === legacyPath
      ? defaultCollection.image
      : collection.image;

  // Update only known legacy banners.

  const banner =
    collection.banner === legacyPath
      ? defaultCollection.banner
      : collection.banner;

  // Avoid writing unchanged records.

  if (
    image === collection.image &&
    banner === collection.banner
  ) {
    return collection;
  }

  return {
    ...collection,

    image,
    banner,
  };
}

// ==========================================
// SYNCHRONIZE COLLECTION IMAGES AND BANNERS
// ==========================================

async function synchronizeCollectionAssets(
  records: Collection[],
): Promise<Collection[]> {
  // Never modify API data or server-side storage.

  if (
    !isLocalMode ||
    typeof window === "undefined"
  ) {
    return records;
  }

  // Detect records that require migration.

  const needsMigration = records.some(
    (record) =>
      migrateLegacyCollectionAssets(record) !==
      record,
  );

  if (!needsMigration) {
    return records;
  }

  // Safely update only collection storage.

  return localDatabase.transaction(
    [STORAGE_KEYS.COLLECTIONS],

    (database) => {
      const currentRecords = database.exists(
        STORAGE_KEYS.COLLECTIONS,
      )
        ? database.getAll<Collection>(
            STORAGE_KEYS.COLLECTIONS,
          )
        : allCollections;

      const updatedRecords = currentRecords.map(
        migrateLegacyCollectionAssets,
      );

      const hasChanges = updatedRecords.some(
        (record, index) =>
          record !== currentRecords[index],
      );

      // Commit only when an image path changed.

      if (hasChanges) {
        database.replaceAll<Collection>(
          STORAGE_KEYS.COLLECTIONS,
          updatedRecords,
        );
      }

      return updatedRecords;
    },
  );
}

// ==========================================
// CHECK COLLECTION VISIBILITY
// ==========================================

function isCollectionVisible(
  collection: Collection,
): boolean {
  if (!collection.isActive) {
    return false;
  }

  const now = Date.now();

  // Validate start date.

  if (collection.startDate) {
    const start = Date.parse(
      collection.startDate,
    );

    if (
      !Number.isFinite(start) ||
      now < start
    ) {
      return false;
    }
  }

  // Validate end date.

  if (collection.endDate) {
    const end = Date.parse(
      collection.endDate,
    );

    if (
      !Number.isFinite(end) ||
      now > end
    ) {
      return false;
    }
  }

  return true;
}

// ==========================================
// FETCH ALL COLLECTIONS
// ==========================================

export async function getAllCollections(): Promise<
  Collection[]
> {
  const records = await crud.getAll();

  // Automatically migrate old image paths.

  const synchronizedRecords =
    await synchronizeCollectionAssets(records);

  return [...synchronizedRecords].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

// ==========================================
// FETCH ACTIVE COLLECTIONS
// ==========================================

export async function getCollections(): Promise<
  Collection[]
> {
  const records = await getAllCollections();

  return records.filter(
    isCollectionVisible,
  );
}

// ==========================================
// FETCH COLLECTION BY ID
// ==========================================

export async function getCollectionById(
  id: string,
): Promise<Collection | null> {
  const collection =
    await getAdminCollectionById(id);

  if (
    !collection ||
    !isCollectionVisible(collection)
  ) {
    return null;
  }

  return collection;
}

// ==========================================
// FETCH COLLECTION FOR ADMIN
// ==========================================

export async function getAdminCollectionById(
  id: string,
): Promise<Collection | null> {
  if (
    typeof id !== "string" ||
    !id.trim()
  ) {
    throw new Error(
      "Record ID is required.",
    );
  }

  if (isLocalMode) {
    const records =
      await getAllCollections();

    return (
      records.find(
        (item) => item.id === id,
      ) ?? null
    );
  }

  return crud.getById(id);
}

// ==========================================
// FETCH COLLECTION BY SLUG
// ==========================================

export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  const records =
    await getCollections();

  return (
    records.find(
      (item) => item.slug === slug,
    ) ?? null
  );
}

// ==========================================
// HOMEPAGE COLLECTIONS
// ==========================================

export async function getHomepageCollections(): Promise<
  Collection[]
> {
  const records =
    await getCollections();

  return records.filter(
    (item) => item.showOnHomepage,
  );
}

// ==========================================
// NAVBAR COLLECTIONS
// ==========================================

export async function getNavbarCollections(): Promise<
  Collection[]
> {
  const records =
    await getCollections();

  return records.filter(
    (item) => item.showInNavbar,
  );
}

// ==========================================
// FETCH COLLECTION PRODUCTS
// ==========================================

export async function getCollectionProducts(
  slug: string,

  filters: ProductFilters = {},
): Promise<Product[]> {
  const collection =
    await getCollectionBySlug(slug);

  if (!collection) {
    return [];
  }

  let products: Product[] = [];

  // ========================================
  // MANUAL COLLECTION
  // ========================================

  if (collection.type === "manual") {
    const records =
      await getProducts();

    const productMap = new Map(
      records.map((item) => [
        item.id,
        item,
      ]),
    );

    products = collection.productIds

      .map((id) => productMap.get(id))

      .filter(
        (item): item is Product =>
          item !== undefined,
      );
  }

  // ========================================
  // AUTOMATIC COLLECTION
  // ========================================

  else {
    const {
      flags,
      ...rules
    } = collection.rules ?? {};

    products =
      await getProducts(rules);

    // Apply product flags.

    if (flags?.length) {
      products = products.filter(
        (product) =>
          flags.every(
            (flag) => product[flag] === true,
          ),
      );
    }
  }

  // ========================================
  // CUSTOMER SELECTED FILTERS
  // ========================================

  products = filterProducts(
    products,
    filters,
  );

  // Preserve manual ordering unless
  // the customer selects sorting.

  if (
    collection.type === "manual" &&
    !filters.sort
  ) {
    return products;
  }

  // ========================================
  // SORT COLLECTION PRODUCTS
  // ========================================

  return sortProducts(
    products,

    filters.sort ??
      collection.rules?.sort ??
      "featured",
  );
}

// ==========================================
// PAGINATED COLLECTION PRODUCTS
// ==========================================

export async function getPaginatedCollectionProducts(
  slug: string,

  filters: ProductFilters = {},
): Promise<PaginatedResponse<Product>> {
  const products =
    await getCollectionProducts(
      slug,
      filters,
    );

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

  const start =
    (page - 1) * limit;

  return {
    success: true,

    data: products.slice(
      start,
      start + limit,
    ),

    pagination: {
      currentPage: page,

      totalPages: Math.ceil(
        products.length / limit,
      ),

      totalItems: products.length,

      perPage: limit,
    },
  };
}

// ==========================================
// COLLECTION PRODUCT COUNT
// ==========================================

export async function countCollectionProducts(
  slug: string,
): Promise<number> {
  const products =
    await getCollectionProducts(slug);

  return products.length;
}

// ==========================================
// VALIDATE COLLECTION
// ==========================================

async function validateCollection(
  collection: Collection,
): Promise<void> {
  // ========================================
  // REQUIRED FIELDS
  // ========================================

  if (!collection.name.trim()) {
    throw new Error(
      "Collection name is required.",
    );
  }

  if (!collection.slug.trim()) {
    throw new Error(
      "Collection slug is required.",
    );
  }

  if (!collection.title.trim()) {
    throw new Error(
      "Collection title is required.",
    );
  }

  if (!collection.image.trim()) {
    throw new Error(
      "Collection image is required.",
    );
  }

  if (!collection.banner.trim()) {
    throw new Error(
      "Collection banner is required.",
    );
  }

  // ========================================
  // VALIDATE SORT ORDER
  // ========================================

  if (
    !Number.isInteger(
      collection.sortOrder,
    ) ||
    collection.sortOrder < 0
  ) {
    throw new Error(
      "Invalid collection sort order.",
    );
  }

  // ========================================
  // VALIDATE COLLECTION TYPE
  // ========================================

  if (
    collection.type !== "automatic" &&
    collection.type !== "manual"
  ) {
    throw new Error(
      "Invalid collection type.",
    );
  }

  // ========================================
  // VALIDATE UNIQUE SLUG
  // ========================================

  const records =
    await crud.getAll();

  const duplicate = records.some(
    (item) =>
      item.id !== collection.id &&
      item.slug === collection.slug,
  );

  if (duplicate) {
    throw new Error(
      "Collection slug already exists.",
    );
  }

  // ========================================
  // VALIDATE COLLECTION DATES
  // ========================================

  const start = collection.startDate
    ? Date.parse(collection.startDate)
    : undefined;

  const end = collection.endDate
    ? Date.parse(collection.endDate)
    : undefined;

  if (
    start !== undefined &&
    !Number.isFinite(start)
  ) {
    throw new Error(
      "Invalid collection start date.",
    );
  }

  if (
    end !== undefined &&
    !Number.isFinite(end)
  ) {
    throw new Error(
      "Invalid collection end date.",
    );
  }

  if (
    start !== undefined &&
    end !== undefined &&
    end < start
  ) {
    throw new Error(
      "End date cannot be before start date.",
    );
  }

  // ========================================
  // VALIDATE MANUAL COLLECTION PRODUCTS
  // ========================================

  if (collection.type === "manual") {
    for (
      const productId of collection.productIds
    ) {
      const product =
        await getAdminProductById(
          productId,
        );

      if (!product) {
        throw new Error(
          `Product not found: ${productId}`,
        );
      }
    }
  }

  // ========================================
  // VALIDATE AUTOMATIC COLLECTION RULES
  // ========================================

  if (collection.type === "automatic") {
    const rules =
      collection.rules ?? {};

    // Allowed product flags.

    const allowedFlags: CollectionProductFlag[] = [
      "isFeatured",
      "isTrending",
      "isNewArrival",
      "isBestSeller",
    ];

    if (
      rules.flags?.some(
        (flag) =>
          !allowedFlags.includes(flag),
      )
    ) {
      throw new Error(
        "Invalid collection product flag.",
      );
    }

    // Validate product price range.

    for (const price of [
      rules.minPrice,
      rules.maxPrice,
    ]) {
      if (
        price !== undefined &&
        (
          !Number.isFinite(price) ||
          price < 0
        )
      ) {
        throw new Error(
          "Invalid collection price range.",
        );
      }
    }

    if (
      rules.minPrice !== undefined &&
      rules.maxPrice !== undefined &&
      rules.minPrice > rules.maxPrice
    ) {
      throw new Error(
        "Minimum price cannot exceed maximum price.",
      );
    }

    // Validate discount.

    if (
      rules.minDiscount !== undefined &&
      (
        !Number.isFinite(
          rules.minDiscount,
        ) ||

        rules.minDiscount < 0 ||

        rules.minDiscount > 100
      )
    ) {
      throw new Error(
        "Invalid minimum discount.",
      );
    }
  }
}

// ==========================================
// CREATE COLLECTION
// ==========================================

export async function createCollection(
  input: CreateCollectionInput,
): Promise<Collection> {
  const now =
    new Date().toISOString();

  const collection: Collection = {
    ...input,

    id: localDatabase.generateId(
      "collection",
    ),

    name: input.name.trim(),

    slug: generateSlug(
      input.slug || input.name,
    ),

    productIds:
      input.type === "manual"
        ? [...new Set(input.productIds)]
        : [],

    rules:
      input.type === "automatic"
        ? input.rules ?? {}
        : undefined,

    createdAt: now,
    updatedAt: now,
  };

  await validateCollection(
    collection,
  );

  return crud.create(collection);
}

// ==========================================
// UPDATE COLLECTION
// ==========================================

export async function updateCollection(
  id: string,

  changes: UpdateCollectionInput,
): Promise<Collection> {
  const existing =
    await getAdminCollectionById(id);

  if (!existing) {
    throw new Error(
      "Collection not found.",
    );
  }

  const slug = generateSlug(
    changes.slug ?? existing.slug,
  );

  // Protect existing collection URLs.

  if (slug !== existing.slug) {
    throw new Error(
      "Changing collection slug requires URL migration.",
    );
  }

  const updated: Collection = {
    ...existing,
    ...changes,

    id,
    slug,

    updatedAt:
      new Date().toISOString(),
  };

  updated.name =
    updated.name.trim();

  // ========================================
  // MANUAL COLLECTION RULES
  // ========================================

  if (updated.type === "manual") {
    updated.productIds = [
      ...new Set(updated.productIds),
    ];

    updated.rules = undefined;
  }

  // ========================================
  // AUTOMATIC COLLECTION RULES
  // ========================================

  else {
    updated.productIds = [];

    updated.rules =
      updated.rules ?? {};
  }

  await validateCollection(updated);

  const {
    id: recordId,
    ...payload
  } = updated;

  return crud.update(
    recordId,
    payload,
  );
}

// ==========================================
// DELETE COLLECTION
// ==========================================

export async function deleteCollection(
  id: string,
): Promise<boolean> {
  const existing =
    await crud.getById(id);

  if (!existing) {
    return false;
  }

  // Soft delete preserves existing links.

  await crud.update(id, {
    isActive: false,

    showOnHomepage: false,
    showInNavbar: false,

    updatedAt:
      new Date().toISOString(),
  });

  return true;
}

// ==========================================
// SET COLLECTION STATUS
// ==========================================

export async function setCollectionStatus(
  id: string,

  isActive: boolean,
): Promise<Collection> {
  return updateCollection(id, {
    isActive,
  });
}

// ==========================================
// HOMEPAGE VISIBILITY
// ==========================================

export async function setCollectionHomepageVisibility(
  id: string,

  showOnHomepage: boolean,
): Promise<Collection> {
  return updateCollection(id, {
    showOnHomepage,
  });
}

// ==========================================
// NAVBAR VISIBILITY
// ==========================================

export async function setCollectionNavbarVisibility(
  id: string,

  showInNavbar: boolean,
): Promise<Collection> {
  return updateCollection(id, {
    showInNavbar,
  });
}

// ==========================================
// COLLECTION DISPLAY ORDER
// ==========================================

export async function updateCollectionOrder(
  id: string,

  sortOrder: number,
): Promise<Collection> {
  return updateCollection(id, {
    sortOrder,
  });
}

// ==========================================
// ADD PRODUCT TO MANUAL COLLECTION
// ==========================================

export async function addProductToCollection(
  collectionId: string,

  productId: string,
): Promise<Collection> {
  const collection =
    await getAdminCollectionById(
      collectionId,
    );

  if (!collection) {
    throw new Error(
      "Collection not found.",
    );
  }

  if (collection.type !== "manual") {
    throw new Error(
      "Products cannot be manually added to an automatic collection.",
    );
  }

  return updateCollection(
    collectionId,

    {
      productIds: [
        ...new Set([
          ...collection.productIds,
          productId,
        ]),
      ],
    },
  );
}

// ==========================================
// REMOVE PRODUCT FROM MANUAL COLLECTION
// ==========================================

export async function removeProductFromCollection(
  collectionId: string,

  productId: string,
): Promise<Collection> {
  const collection =
    await getAdminCollectionById(
      collectionId,
    );

  if (!collection) {
    throw new Error(
      "Collection not found.",
    );
  }

  if (collection.type !== "manual") {
    throw new Error(
      "Automatic collections use product rules.",
    );
  }

  return updateCollection(
    collectionId,

    {
      productIds:
        collection.productIds.filter(
          (id) => id !== productId,
        ),
    },
  );
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeCollections(
  callback: () => void,
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe(
    (key) => {
      if (
        key === STORAGE_KEYS.COLLECTIONS ||

        key === STORAGE_KEYS.PRODUCTS ||

        key === STORAGE_KEYS.CATEGORIES ||

        key === STORAGE_KEYS.SUBCATEGORIES ||

        key === STORAGE_KEYS.BRANDS ||

        key === "*"
      ) {
        callback();
      }
    },
  );
}

// ==========================================
// EXPORT COLLECTION SERVICE
// ==========================================

export const collectionService = {
  // Initialization

  initializeCollections,

  // Collection fetch

  getAllCollections,
  getCollections,

  getCollectionById,
  getAdminCollectionById,
  getCollectionBySlug,

  // Homepage and navbar

  getHomepageCollections,
  getNavbarCollections,

  // Collection products

  getCollectionProducts,
  getPaginatedCollectionProducts,
  countCollectionProducts,

  // CRUD operations

  createCollection,
  updateCollection,
  deleteCollection,

  // Status and visibility

  setCollectionStatus,

  setCollectionHomepageVisibility,

  setCollectionNavbarVisibility,

  updateCollectionOrder,

  // Manual collections

  addProductToCollection,
  removeProductFromCollection,

  // Subscription

  subscribeCollections,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default collectionService;