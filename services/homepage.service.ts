import { homepageSections } from "@/data/homepage";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import { getProducts } from "@/services/product.service";

import { generateSlug } from "@/utils/generateSlug";

import type {
  HomeSection,
  HomeSectionType,
  HomeSectionSettings,
} from "@/types/homepage";

import type { Product } from "@/types/product";

// ==========================================
// INPUT TYPES
// ==========================================

export type CreateHomeSectionInput = Omit<
  HomeSection,
  "id" | "slug" | "createdAt" | "updatedAt"
> & {
  slug?: string;
};

export type UpdateHomeSectionInput = Partial<
  CreateHomeSectionInput
>;

// ==========================================
// CRUD CONNECTION
// ==========================================

const crud = createCrudService<HomeSection>({
  storageKey: STORAGE_KEYS.HOMEPAGE,
  endpoint: apiConfig.endpoints.homepage,
  initialData: homepageSections,
});

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeHomepage(): void {
  crud.initialize();
}

// ==========================================
// VISIBILITY
// ==========================================

function isSectionVisible(
  section: HomeSection
): boolean {
  if (!section.isActive) {
    return false;
  }

  const now = Date.now();

  if (section.startDate) {
    const start = Date.parse(section.startDate);

    if (!Number.isFinite(start) || now < start) {
      return false;
    }
  }

  if (section.endDate) {
    const end = Date.parse(section.endDate);

    if (!Number.isFinite(end) || now > end) {
      return false;
    }
  }

  return true;
}

// ==========================================
// FETCH HOMEPAGE SECTIONS
// ==========================================

export async function getAllHomepageSections(): Promise<
  HomeSection[]
> {
  const records = await crud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export async function getHomepageSections(): Promise<
  HomeSection[]
> {
  const records = await getAllHomepageSections();

  return records.filter(isSectionVisible);
}

// ==========================================
// SINGLE SECTION
// ==========================================

export async function getHomepageSectionById(
  id: string
): Promise<HomeSection | null> {
  const section = await crud.getById(id);

  if (!section || !isSectionVisible(section)) {
    return null;
  }

  return section;
}

export async function getAdminHomepageSectionById(
  id: string
): Promise<HomeSection | null> {
  return crud.getById(id);
}

export async function getHomepageSectionBySlug(
  slug: string
): Promise<HomeSection | null> {
  const records = await getHomepageSections();

  return records.find(
    (item) => item.slug === slug
  ) ?? null;
}

export async function getHomepageSectionsByType(
  type: HomeSectionType
): Promise<HomeSection[]> {
  const records = await getHomepageSections();

  return records.filter(
    (item) => item.type === type
  );
}

// ==========================================
// BALANCED PRODUCT SELECTION
// ==========================================

function balanceProducts(
  products: Product[],
  limit: number
): Product[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const group = groups.get(product.categoryId) ?? [];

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

    if (!added) {
      break;
    }

    index++;
  }

  return result;
}

// ==========================================
// PRODUCT SECTION TYPES
// ==========================================

const productSectionTypes: HomeSectionType[] = [
  "trending",
  "new-arrivals",
  "best-sellers",
  "featured-products",
  "flash-sale",
  "custom-products",
];

// ==========================================
// GET SECTION PRODUCTS
// ==========================================

export async function getHomepageSectionProducts(
  sectionId: string
): Promise<Product[]> {
  const section = await getHomepageSectionById(
    sectionId
  );

  if (
    !section ||
    !productSectionTypes.includes(section.type)
  ) {
    return [];
  }

  const limit = Math.min(
    Math.max(section.settings.limit ?? 8, 1),
    100
  );

  const filters = {
    ...section.filters,
  };

  if (
    section.type === "new-arrivals" &&
    !filters.sort
  ) {
    filters.sort = "newest";
  }

  if (
    section.type === "best-sellers" &&
    !filters.sort
  ) {
    filters.sort = "best-selling";
  }

  let products = await getProducts(filters);

  // Category selection

  if (section.categoryIds?.length) {
    const categoryIds = new Set(
      section.categoryIds
    );

    products = products.filter(
      (product) =>
        categoryIds.has(product.categoryId)
    );
  }

  // Brand selection

  if (section.brandIds?.length) {
    const brandIds = new Set(section.brandIds);

    products = products.filter(
      (product) =>
        Boolean(product.brandId) &&
        brandIds.has(product.brandId!)
    );
  }

  // Section-specific rules

  switch (section.type) {
    case "trending":
      products = products.filter(
        (product) => product.isTrending
      );
      break;

    case "new-arrivals":
      products = products.filter(
        (product) => product.isNewArrival
      );
      break;

    case "best-sellers":
      products = products.filter(
        (product) => product.isBestSeller
      );
      break;

    case "featured-products":
      products = products.filter(
        (product) => product.isFeatured
      );
      break;

    case "flash-sale":
      products = products.filter(
        (product) =>
          product.discount > 0 &&
          product.inStock
      );
      break;

    case "custom-products":
      break;
  }

  // Manually selected product IDs

  if (section.productIds?.length) {
    const productMap = new Map(
      products.map((product) => [
        product.id,
        product,
      ])
    );

    products = section.productIds
      .map((id) => productMap.get(id))
      .filter(
        (item): item is Product =>
          item !== undefined
      );
  }

  // Show products from multiple categories

  if (section.settings.balanceCategories) {
    return balanceProducts(products, limit);
  }

  return products.slice(0, limit);
}

// ==========================================
// VALIDATION
// ==========================================

async function validateSection(
  section: HomeSection
): Promise<void> {
  if (!section.name.trim()) {
    throw new Error(
      "Section name is required."
    );
  }

  if (!section.slug.trim()) {
    throw new Error(
      "Section slug is required."
    );
  }

  if (
    !Number.isInteger(section.sortOrder) ||
    section.sortOrder < 0
  ) {
    throw new Error(
      "Invalid section sort order."
    );
  }

  const allowedTypes: HomeSectionType[] = [
    "hero",
    "trust-benefits",
    "categories",
    "collections",
    "trending",
    "new-arrivals",
    "best-sellers",
    "featured-products",
    "brands",
    "promotional-banners",
    "flash-sale",
    "reviews",
    "newsletter",
    "custom-products",
    "custom-banner",
  ];

  if (!allowedTypes.includes(section.type)) {
    throw new Error(
      "Invalid homepage section type."
    );
  }

  const allowedLayouts = [
    "slider",
    "grid",
    "carousel",
    "split",
    "full-width",
    "tabs",
  ];

  if (!allowedLayouts.includes(section.layout)) {
    throw new Error(
      "Invalid section layout."
    );
  }

  const allowedThemes = [
    "light",
    "dark",
    "ivory",
    "ruby",
    "custom",
  ];

  if (!allowedThemes.includes(section.theme)) {
    throw new Error(
      "Invalid section theme."
    );
  }

  const records = await crud.getAll();

  const duplicate = records.some(
    (item) =>
      item.id !== section.id &&
      item.slug === section.slug
  );

  if (duplicate) {
    throw new Error(
      "Section slug already exists."
    );
  }

  const settings = section.settings;

  if (
    settings.limit !== undefined &&
    (
      !Number.isInteger(settings.limit) ||
      settings.limit < 1 ||
      settings.limit > 100
    )
  ) {
    throw new Error(
      "Product limit must be between 1 and 100."
    );
  }

  for (const columns of [
    settings.columns,
    settings.mobileColumns,
    settings.tabletColumns,
  ]) {
    if (
      columns !== undefined &&
      (
        !Number.isInteger(columns) ||
        columns < 1 ||
        columns > 12
      )
    ) {
      throw new Error(
        "Invalid number of columns."
      );
    }
  }

  if (
    settings.autoplayDelay !== undefined &&
    (
      !Number.isFinite(settings.autoplayDelay) ||
      settings.autoplayDelay < 1000
    )
  ) {
    throw new Error(
      "Autoplay delay must be at least 1000ms."
    );
  }

  const start = section.startDate
    ? Date.parse(section.startDate)
    : undefined;

  const end = section.endDate
    ? Date.parse(section.endDate)
    : undefined;

  if (
    start !== undefined &&
    !Number.isFinite(start)
  ) {
    throw new Error("Invalid start date.");
  }

  if (
    end !== undefined &&
    !Number.isFinite(end)
  ) {
    throw new Error("Invalid end date.");
  }

  if (
    start !== undefined &&
    end !== undefined &&
    end < start
  ) {
    throw new Error(
      "End date cannot be before start date."
    );
  }

  if (
    section.type === "flash-sale" &&
    section.isActive &&
    end === undefined
  ) {
    throw new Error(
      "Active flash sale requires an end date."
    );
  }
}

// ==========================================
// CREATE SECTION
// ==========================================

export async function createHomepageSection(
  input: CreateHomeSectionInput
): Promise<HomeSection> {
  const now = new Date().toISOString();

  const section: HomeSection = {
    ...input,

    id: localDatabase.generateId("home"),

    name: input.name.trim(),

    slug: generateSlug(
      input.slug || input.name
    ),

    createdAt: now,
    updatedAt: now,
  };

  await validateSection(section);

  return crud.create(section);
}

// ==========================================
// UPDATE SECTION
// ==========================================

export async function updateHomepageSection(
  id: string,
  changes: UpdateHomeSectionInput
): Promise<HomeSection> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error(
      "Homepage section not found."
    );
  }

  const slug = generateSlug(
    changes.slug ?? existing.slug
  );

  if (slug !== existing.slug) {
    throw new Error(
      "Changing section slug is not supported."
    );
  }

  const updated: HomeSection = {
    ...existing,
    ...changes,

    id,
    slug,

    name: (
      changes.name ?? existing.name
    ).trim(),

    settings: {
      ...existing.settings,
      ...changes.settings,
    },

    updatedAt: new Date().toISOString(),
  };

  await validateSection(updated);

  const { id: recordId, ...payload } = updated;

  return crud.update(recordId, payload);
}

// ==========================================
// ENABLE / DISABLE SECTION
// ==========================================

export async function setHomepageSectionStatus(
  id: string,
  isActive: boolean
): Promise<HomeSection> {
  return updateHomepageSection(id, {
    isActive,
  });
}

// ==========================================
// UPDATE SECTION SETTINGS
// ==========================================

export async function updateHomepageSectionSettings(
  id: string,
  settings: Partial<HomeSectionSettings>
): Promise<HomeSection> {
  return updateHomepageSection(id, {
    settings,
  });
}

// ==========================================
// UPDATE SECTION ORDER
// ==========================================

export async function updateHomepageSectionOrder(
  id: string,
  sortOrder: number
): Promise<HomeSection> {
  return updateHomepageSection(id, {
    sortOrder,
  });
}

// ==========================================
// REORDER ALL SECTIONS
// ==========================================

export async function reorderHomepageSections(
  sectionIds: string[]
): Promise<HomeSection[]> {
  const records = await getAllHomepageSections();

  const uniqueIds = new Set(sectionIds);

  if (
    uniqueIds.size !== sectionIds.length ||
    sectionIds.length !== records.length ||
    records.some(
      (item) => !uniqueIds.has(item.id)
    )
  ) {
    throw new Error(
      "Provide every section ID exactly once."
    );
  }

  const recordMap = new Map(
    records.map((item) => [item.id, item])
  );

  const now = new Date().toISOString();

  const updated = sectionIds.map(
    (id, index) => ({
      ...recordMap.get(id)!,

      sortOrder: index + 1,

      updatedAt: now,
    })
  );

  if (isLocalMode) {
    localDatabase.replaceAll(
      STORAGE_KEYS.HOMEPAGE,
      updated
    );

    return updated;
  }

  // Future API mode
  // A transactional bulk reorder endpoint
  // can replace this sequential implementation.

  for (const section of updated) {
    await crud.update(section.id, {
      sortOrder: section.sortOrder,
      updatedAt: section.updatedAt,
    });
  }

  return getAllHomepageSections();
}

// ==========================================
// DELETE SECTION
// ==========================================

export async function deleteHomepageSection(
  id: string
): Promise<boolean> {
  const existing = await crud.getById(id);

  if (!existing) {
    return false;
  }

  return crud.remove(id);
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeHomepage(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  const watchedKeys = new Set<string>([
    STORAGE_KEYS.HOMEPAGE,
    STORAGE_KEYS.PRODUCTS,
    STORAGE_KEYS.CATEGORIES,
    STORAGE_KEYS.SUBCATEGORIES,
    STORAGE_KEYS.BRANDS,
    STORAGE_KEYS.BANNERS,
    STORAGE_KEYS.COLLECTIONS,
    STORAGE_KEYS.ATTRIBUTES,
    STORAGE_KEYS.REVIEWS,
    STORAGE_KEYS.SETTINGS,
    "*",
  ]);

  return localDatabase.subscribe((key) => {
    if (watchedKeys.has(key)) {
      callback();
    }
  });
}

// ==========================================
// EXPORT SERVICE
// ==========================================

export const homepageService = {
  initializeHomepage,

  getAllHomepageSections,
  getHomepageSections,

  getHomepageSectionById,
  getAdminHomepageSectionById,
  getHomepageSectionBySlug,
  getHomepageSectionsByType,

  getHomepageSectionProducts,

  createHomepageSection,
  updateHomepageSection,
  deleteHomepageSection,

  setHomepageSectionStatus,

  updateHomepageSectionSettings,
  updateHomepageSectionOrder,
  reorderHomepageSections,

  subscribeHomepage,
};

export default homepageService;