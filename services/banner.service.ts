import { allBanners } from "@/data/banners";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import {
  getAdminCategoryById,
  getCategories,
} from "@/services/category.service";

import {
  getAdminSubcategoryById,
  getSubcategories,
} from "@/services/subcategory.service";

import type {
  Banner,
  BannerPosition,
} from "@/types/banner";

// ==========================================
// INPUT TYPES
// ==========================================

export type CreateBannerInput = Omit<
  Banner,
  "id"
>;

export type UpdateBannerInput = Partial<
  Omit<Banner, "id">
>;

// ==========================================
// COMMON CRUD CONNECTION
// ==========================================

const crud = createCrudService<Banner>({
  storageKey: STORAGE_KEYS.BANNERS,

  endpoint: apiConfig.endpoints.banners,

  initialData: allBanners,
});

const validPositions: BannerPosition[] = [
  "hero",
  "category",
  "subcategory",
  "collection",
  "promotion",
  "mega-menu",
  "announcement",
];

// ==========================================
// BANNER VALIDATION
// ==========================================

function validateLink(link?: string): void {
  if (!link) return;

  const isInternal =
    link.startsWith("/") &&
    !link.startsWith("//") &&
    !link.includes("\\");

  const isExternal = /^https?:\/\//i.test(link);

  if (!isInternal && !isExternal) {
    throw new Error("Invalid banner link.");
  }
}

function validateDates(
  startDate?: string,
  endDate?: string
): void {
  const start = startDate
    ? Date.parse(startDate)
    : undefined;

  const end = endDate
    ? Date.parse(endDate)
    : undefined;

  if (
    start !== undefined &&
    !Number.isFinite(start)
  ) {
    throw new Error("Invalid banner start date.");
  }

  if (
    end !== undefined &&
    !Number.isFinite(end)
  ) {
    throw new Error("Invalid banner end date.");
  }

  if (
    start !== undefined &&
    end !== undefined &&
    end <= start
  ) {
    throw new Error(
      "Banner end date must be after its start date."
    );
  }
}

async function validateBanner(
  banner: Omit<Banner, "id">
): Promise<void> {
  if (!banner.title.trim()) {
    throw new Error("Banner title is required.");
  }

  if (!banner.image.trim()) {
    throw new Error("Banner image is required.");
  }

  if (!validPositions.includes(banner.position)) {
    throw new Error("Invalid banner position.");
  }

  if (
    !Number.isInteger(banner.sortOrder) ||
    banner.sortOrder < 0
  ) {
    throw new Error("Invalid banner sort order.");
  }

  validateDates(
    banner.startDate,
    banner.endDate
  );

  validateLink(banner.href);
  validateLink(banner.secondaryHref);

  if (
    banner.position === "category" &&
    !banner.categoryId
  ) {
    throw new Error(
      "Category is required for a category banner."
    );
  }

  if (
    banner.position === "subcategory" &&
    (!banner.categoryId || !banner.subcategoryId)
  ) {
    throw new Error(
      "Category and subcategory are required."
    );
  }

  // Validate category relationship
  if (banner.categoryId) {
    const category =
      await getAdminCategoryById(
        banner.categoryId
      );

    if (!category) {
      throw new Error("Category not found.");
    }
  }

  // Validate subcategory relationship
  if (banner.subcategoryId) {
    const subcategory =
      await getAdminSubcategoryById(
        banner.subcategoryId
      );

    if (!subcategory) {
      throw new Error("Subcategory not found.");
    }

    if (
      !banner.categoryId ||
      subcategory.categoryId !== banner.categoryId
    ) {
      throw new Error(
        "Subcategory does not belong to the selected category."
      );
    }
  }
}

// ==========================================
// BANNER SCHEDULING
// ==========================================

export function isBannerVisible(
  banner: Banner,
  now = Date.now()
): boolean {
  if (!banner.isActive) {
    return false;
  }

  if (banner.startDate) {
    const start = Date.parse(banner.startDate);

    if (!Number.isFinite(start) || now < start) {
      return false;
    }
  }

  if (banner.endDate) {
    const end = Date.parse(banner.endDate);

    if (!Number.isFinite(end) || now >= end) {
      return false;
    }
  }

  return true;
}

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeBanners(): void {
  crud.initialize();
}

// ==========================================
// FETCH BANNERS
// ==========================================

// All banners for admin
export async function getAllBanners(): Promise<
  Banner[]
> {
  const records = await crud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

// Active banners for customers
export async function getBanners(): Promise<
  Banner[]
> {
  const [
    records,
    categories,
    subcategories,
  ] = await Promise.all([
    getAllBanners(),
    getCategories(),
    getSubcategories(),
  ]);

  const activeCategoryIds = new Set(
    categories.map((item) => item.id)
  );

  const activeSubcategoryIds = new Set(
    subcategories.map((item) => item.id)
  );

  const now = Date.now();

  return records.filter((banner) => {
    if (!isBannerVisible(banner, now)) {
      return false;
    }

    if (
      banner.categoryId &&
      !activeCategoryIds.has(banner.categoryId)
    ) {
      return false;
    }

    if (
      banner.subcategoryId &&
      !activeSubcategoryIds.has(
        banner.subcategoryId
      )
    ) {
      return false;
    }

    return true;
  });
}

// Fetch single active banner
export async function getBannerById(
  id: string
): Promise<Banner | null> {
  const records = await getBanners();

  return (
    records.find((item) => item.id === id) ??
    null
  );
}

// Fetch single banner for admin
export async function getAdminBannerById(
  id: string
): Promise<Banner | null> {
  return crud.getById(id);
}

// Fetch banners by position
export async function getBannersByPosition(
  position: BannerPosition
): Promise<Banner[]> {
  const records = await getBanners();

  return records.filter(
    (item) => item.position === position
  );
}

// ==========================================
// HOMEPAGE BANNERS
// ==========================================

export async function getHeroBanners(): Promise<
  Banner[]
> {
  return getBannersByPosition("hero");
}

export async function getCollectionBanners(): Promise<
  Banner[]
> {
  return getBannersByPosition("collection");
}

export async function getPromotionalBanners(): Promise<
  Banner[]
> {
  return getBannersByPosition("promotion");
}

export async function getAnnouncementBanners(): Promise<
  Banner[]
> {
  return getBannersByPosition("announcement");
}

// ==========================================
// CATEGORY BANNERS
// ==========================================

export async function getCategoryBanners(
  categoryId: string
): Promise<Banner[]> {
  const records =
    await getBannersByPosition("category");

  return records.filter(
    (item) => item.categoryId === categoryId
  );
}

export async function getCategoryBanner(
  categoryId: string
): Promise<Banner | null> {
  const records =
    await getCategoryBanners(categoryId);

  return records[0] ?? null;
}

// ==========================================
// SUBCATEGORY BANNERS
// ==========================================

export async function getSubcategoryBanners(
  subcategoryId: string
): Promise<Banner[]> {
  const records =
    await getBannersByPosition("subcategory");

  return records.filter(
    (item) => item.subcategoryId === subcategoryId
  );
}

export async function getSubcategoryBanner(
  subcategoryId: string
): Promise<Banner | null> {
  const records =
    await getSubcategoryBanners(subcategoryId);

  return records[0] ?? null;
}

// ==========================================
// MEGA MENU BANNERS
// ==========================================

export async function getMegaMenuBanners(
  categoryId?: string
): Promise<Banner[]> {
  const records =
    await getBannersByPosition("mega-menu");

  if (!categoryId) {
    return records.filter(
      (item) => !item.categoryId
    );
  }

  const categorySpecific = records.filter(
    (item) => item.categoryId === categoryId
  );

  if (categorySpecific.length > 0) {
    return categorySpecific;
  }

  // Default mega menu banners
  return records.filter(
    (item) => !item.categoryId
  );
}

// ==========================================
// CREATE BANNER
// ==========================================

export async function createBanner(
  input: CreateBannerInput
): Promise<Banner> {
  const normalized = {
    ...input,

    title: input.title.trim(),

    image: input.image.trim(),

    href: input.href?.trim(),

    secondaryHref: input.secondaryHref?.trim(),
  };

  await validateBanner(normalized);

  const banner: Banner = {
    ...normalized,

    id: localDatabase.generateId("banner"),
  };

  return crud.create(banner);
}

// ==========================================
// UPDATE BANNER
// ==========================================

export async function updateBanner(
  id: string,
  changes: UpdateBannerInput
): Promise<Banner> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error("Banner not found.");
  }

  const updated: Banner = {
    ...existing,
    ...changes,
    id,
  };

  updated.title = updated.title.trim();
  updated.image = updated.image.trim();
  updated.href = updated.href?.trim();
  updated.secondaryHref =
    updated.secondaryHref?.trim();

  await validateBanner(updated);

  const { id: recordId, ...payload } = updated;

  return crud.update(recordId, payload);
}

// ==========================================
// DELETE BANNER
// ==========================================

export async function deleteBanner(
  id: string
): Promise<boolean> {
  return crud.remove(id);
}

// ==========================================
// ACTIVE / INACTIVE STATUS
// ==========================================

export async function setBannerStatus(
  id: string,
  isActive: boolean
): Promise<Banner> {
  return updateBanner(id, {
    isActive,
  });
}

export async function toggleBannerStatus(
  id: string
): Promise<Banner> {
  const banner = await crud.getById(id);

  if (!banner) {
    throw new Error("Banner not found.");
  }

  return setBannerStatus(
    id,
    !banner.isActive
  );
}

// ==========================================
// DISPLAY ORDER
// ==========================================

export async function updateBannerOrder(
  id: string,
  sortOrder: number
): Promise<Banner> {
  return updateBanner(id, {
    sortOrder,
  });
}

// ==========================================
// BANNER SCHEDULE
// ==========================================

export async function updateBannerSchedule(
  id: string,
  startDate?: string,
  endDate?: string
): Promise<Banner> {
  return updateBanner(id, {
    startDate: startDate ?? "",
    endDate: endDate ?? "",
  });
}

// ==========================================
// COUNT BANNERS
// ==========================================

export async function countBanners(): Promise<number> {
  return crud.count();
}

// ==========================================
// LIVE DATABASE SUBSCRIPTION
// ==========================================

export function subscribeBanners(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.BANNERS ||
      key === STORAGE_KEYS.CATEGORIES ||
      key === STORAGE_KEYS.SUBCATEGORIES ||
      key === "*"
    ) {
      callback();
    }
  });
}

// ==========================================
// EXPORT SERVICE
// ==========================================

export const bannerService = {
  initializeBanners,

  getAllBanners,
  getBanners,
  getBannerById,
  getAdminBannerById,
  getBannersByPosition,

  getHeroBanners,
  getCollectionBanners,
  getPromotionalBanners,
  getAnnouncementBanners,

  getCategoryBanners,
  getCategoryBanner,

  getSubcategoryBanners,
  getSubcategoryBanner,

  getMegaMenuBanners,

  createBanner,
  updateBanner,
  deleteBanner,

  setBannerStatus,
  toggleBannerStatus,

  updateBannerOrder,
  updateBannerSchedule,

  isBannerVisible,
  countBanners,

  subscribeBanners,
};

export default bannerService;