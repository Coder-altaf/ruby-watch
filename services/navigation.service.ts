import { navigationData } from "@/data/navigation";
import { announcements } from "@/data/announcements";

import { STORAGE_KEYS } from "@/config/storageKeys";
import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";
import { createCrudService } from "@/services/crud.service";

import {
  getCategories,
  getNavbarCategories,
} from "@/services/category.service";

import {
  getSubcategoriesByCategoryId,
} from "@/services/subcategory.service";

import {
  getNavbarCollections,
  getCollectionById,
} from "@/services/collection.service";

import { getCategoryUrl } from "@/utils/getCategoryUrl";

import type {
  NavigationItem,
  NavigationPosition,
  FooterGroup,
  Announcement,
} from "@/types/navigation";

// ==========================================
// NAVIGATION DATABASE TYPE
// ==========================================

interface NavigationRecord {
  id: string;
  items: NavigationItem[];
  footerGroups: FooterGroup[];
}

type CreateNavigationInput = Omit<
  NavigationItem,
  "id" | "createdAt" | "updatedAt"
>;

type CreateAnnouncementInput = Omit<
  Announcement,
  "id"
>;

// ==========================================
// CRUD CONNECTIONS
// ==========================================

const navigationCrud =
  createCrudService<NavigationRecord>({
    storageKey: STORAGE_KEYS.NAVIGATION,
    endpoint: apiConfig.endpoints.navigation,
    initialData: [navigationData],
  });

const announcementCrud =
  createCrudService<Announcement>({
    storageKey: STORAGE_KEYS.ANNOUNCEMENTS,
    endpoint: apiConfig.endpoints.announcements,
    initialData: announcements,
  });

const NAVIGATION_ID = "navigation-main";

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeNavigation(): void {
  navigationCrud.initialize();
  announcementCrud.initialize();
}

// ==========================================
// GET RAW NAVIGATION
// ==========================================

async function getNavigationRecord(): Promise<
  NavigationRecord
> {
  const record = await navigationCrud.getById(
    NAVIGATION_ID
  );

  if (!record) {
    throw new Error(
      "Navigation settings not found."
    );
  }

  return record;
}

export async function getAllNavigationItems(): Promise<
  NavigationItem[]
> {
  const record = await getNavigationRecord();

  return [...record.items].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

// ==========================================
// DYNAMIC CATEGORY LINKS
// ==========================================

async function resolveCategoryLinks(
  item: NavigationItem
): Promise<NavigationItem[]> {
  const categories =
    item.position === "footer"
      ? await getCategories()
      : await getNavbarCategories();

  return Promise.all(
    categories.map(async (category) => {
      const subcategories =
        item.showMegaMenu
          ? await getSubcategoriesByCategoryId(
              category.id
            )
          : [];

      const children: NavigationItem[] =
        subcategories.map((subcategory) => ({
          id: `${item.id}-${subcategory.id}`,

          label: subcategory.name,

          href: getCategoryUrl(
            category.slug,
            subcategory.slug
          ),

          type: "link",
          position: item.position,

          isActive: true,
          sortOrder: subcategory.sortOrder,
        }));

      return {
        id: `${item.id}-${category.id}`,

        label: category.name,

        href: getCategoryUrl(category.slug),

        type: "category",
        position: item.position,

        categoryId: category.id,

        showMegaMenu:
          Boolean(item.showMegaMenu) &&
          children.length > 0,

        children,

        isActive: true,
        sortOrder: category.sortOrder,
      };
    })
  );
}

// ==========================================
// DYNAMIC COLLECTION LINKS
// ==========================================

async function resolveCollectionLinks(
  item: NavigationItem
): Promise<NavigationItem[]> {
  const collections =
    await getNavbarCollections();

  return collections.map((collection) => ({
    id: `${item.id}-${collection.id}`,

    label: collection.name,
    href: `/collections/${collection.slug}`,

    type: "collection",
    position: item.position,

    collectionId: collection.id,

    isActive: true,
    sortOrder: collection.sortOrder,
  }));
}

// ==========================================
// RESOLVE NAVIGATION ITEM
// ==========================================

async function resolveNavigationItem(
  item: NavigationItem
): Promise<NavigationItem[]> {
  if (!item.isActive) {
    return [];
  }

  if (item.type === "category-list") {
    return resolveCategoryLinks(item);
  }

  if (item.type === "collection-list") {
    return resolveCollectionLinks(item);
  }

  if (item.type === "category") {
    const categories = await getCategories();

    const category = categories.find(
      (record) => record.id === item.categoryId
    );

    if (!category) {
      return [];
    }

    const links = await resolveCategoryLinks({
      ...item,
      position: "footer",
    });

    const resolved = links.find(
      (link) => link.categoryId === category.id
    );

    return [
      {
        ...item,
        href: getCategoryUrl(category.slug),
        children: resolved?.children ?? [],
      },
    ];
  }

  if (item.type === "collection") {
    if (!item.collectionId) {
      return [];
    }

    const collection = await getCollectionById(
      item.collectionId
    );

    if (!collection) {
      return [];
    }

    return [
      {
        ...item,
        href: `/collections/${collection.slug}`,
      },
    ];
  }

  const children = item.children?.length
    ? await resolveNavigationItems(item.children)
    : undefined;

  return [
    {
      ...item,
      children,
    },
  ];
}

async function resolveNavigationItems(
  items: NavigationItem[]
): Promise<NavigationItem[]> {
  const sorted = [...items]
    .filter((item) => item.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const groups = await Promise.all(
    sorted.map(resolveNavigationItem)
  );

  return groups.flat();
}

// ==========================================
// GET NAVIGATION BY POSITION
// ==========================================

export async function getNavigation(
  position: NavigationPosition
): Promise<NavigationItem[]> {
  const items = await getAllNavigationItems();

  return resolveNavigationItems(
    items.filter(
      (item) => item.position === position
    )
  );
}

export function getHeaderNavigation() {
  return getNavigation("header");
}

export function getMobileNavigation() {
  return getNavigation("mobile");
}

export function getBottomNavigation() {
  return getNavigation("bottom");
}

// ==========================================
// FOOTER NAVIGATION
// ==========================================

export async function getAllFooterGroups(): Promise<
  FooterGroup[]
> {
  const record = await getNavigationRecord();

  return [...record.footerGroups].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export async function getFooterGroups(): Promise<
  FooterGroup[]
> {
  const groups = await getAllFooterGroups();

  return Promise.all(
    groups
      .filter((group) => group.isActive)
      .map(async (group) => ({
        ...group,

        links: await resolveNavigationItems(
          group.links
        ),
      }))
  );
}

// ==========================================
// VALIDATION
// ==========================================

function isSafeHref(href: string): boolean {
  if (
    href.startsWith("/") &&
    !href.startsWith("//") &&
    !href.includes("\\")
  ) {
    return true;
  }

  try {
    const url = new URL(href);

    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateNavigationItem(
  item: NavigationItem
): void {
  if (!item.label.trim()) {
    throw new Error(
      "Navigation label is required."
    );
  }

  if (
    !Number.isInteger(item.sortOrder) ||
    item.sortOrder < 0
  ) {
    throw new Error(
      "Invalid navigation sort order."
    );
  }

  const positions: NavigationPosition[] = [
    "header",
    "mobile",
    "footer",
    "bottom",
  ];

  if (!positions.includes(item.position)) {
    throw new Error(
      "Invalid navigation position."
    );
  }

  if (
    ![
      "link",
      "category",
      "collection",
      "brands",
      "category-list",
      "collection-list",
    ].includes(item.type)
  ) {
    throw new Error(
      "Invalid navigation type."
    );
  }

  if (
    ["link", "brands"].includes(item.type) &&
    !item.href
  ) {
    throw new Error(
      "Navigation URL is required."
    );
  }

  if (item.href && !isSafeHref(item.href)) {
    throw new Error(
      "Invalid navigation URL."
    );
  }

  if (
    item.type === "category" &&
    !item.categoryId
  ) {
    throw new Error(
      "Category ID is required."
    );
  }

  if (
    item.type === "collection" &&
    !item.collectionId
  ) {
    throw new Error(
      "Collection ID is required."
    );
  }

  item.children?.forEach(
    validateNavigationItem
  );
}

// ==========================================
// CREATE NAVIGATION ITEM
// ==========================================

export async function createNavigationItem(
  input: CreateNavigationInput
): Promise<NavigationItem> {
  const record = await getNavigationRecord();

  const now = new Date().toISOString();

  const item: NavigationItem = {
    ...input,

    id: localDatabase.generateId("nav"),

    label: input.label.trim(),

    createdAt: now,
    updatedAt: now,
  };

  validateNavigationItem(item);

  await navigationCrud.update(
    NAVIGATION_ID,
    {
      items: [...record.items, item],
    }
  );

  return item;
}

// ==========================================
// UPDATE NAVIGATION ITEM
// ==========================================

export async function updateNavigationItem(
  id: string,
  changes: Partial<CreateNavigationInput>
): Promise<NavigationItem> {
  const record = await getNavigationRecord();

  const existing = record.items.find(
    (item) => item.id === id
  );

  if (!existing) {
    throw new Error(
      "Navigation item not found."
    );
  }

  const updated: NavigationItem = {
    ...existing,
    ...changes,

    id,

    label: (
      changes.label ?? existing.label
    ).trim(),

    updatedAt: new Date().toISOString(),
  };

  validateNavigationItem(updated);

  await navigationCrud.update(
    NAVIGATION_ID,
    {
      items: record.items.map((item) =>
        item.id === id ? updated : item
      ),
    }
  );

  return updated;
}

// ==========================================
// DELETE NAVIGATION ITEM
// ==========================================

export async function deleteNavigationItem(
  id: string
): Promise<boolean> {
  const record = await getNavigationRecord();

  if (
    !record.items.some(
      (item) => item.id === id
    )
  ) {
    return false;
  }

  await navigationCrud.update(
    NAVIGATION_ID,
    {
      items: record.items.filter(
        (item) => item.id !== id
      ),
    }
  );

  return true;
}

export function setNavigationItemStatus(
  id: string,
  isActive: boolean
) {
  return updateNavigationItem(id, {
    isActive,
  });
}

export function updateNavigationOrder(
  id: string,
  sortOrder: number
) {
  return updateNavigationItem(id, {
    sortOrder,
  });
}

// ==========================================
// UPDATE FOOTER GROUPS
// ==========================================

export async function updateFooterGroups(
  groups: FooterGroup[]
): Promise<FooterGroup[]> {
  const ids = new Set<string>();

  for (const group of groups) {
    if (
      !group.id ||
      ids.has(group.id) ||
      !group.title.trim()
    ) {
      throw new Error(
        "Invalid or duplicate footer group."
      );
    }

    if (
      !Number.isInteger(group.sortOrder) ||
      group.sortOrder < 0
    ) {
      throw new Error(
        "Invalid footer group order."
      );
    }

    ids.add(group.id);

    group.links.forEach(
      validateNavigationItem
    );
  }

  const updated = await navigationCrud.update(
    NAVIGATION_ID,
    {
      footerGroups: groups,
    }
  );

  return updated.footerGroups;
}

// ==========================================
// ANNOUNCEMENT VISIBILITY
// ==========================================

function isAnnouncementVisible(
  item: Announcement
): boolean {
  if (!item.isActive) {
    return false;
  }

  const now = Date.now();

  if (item.startDate) {
    const start = Date.parse(item.startDate);

    if (!Number.isFinite(start) || now < start) {
      return false;
    }
  }

  if (item.endDate) {
    const end = Date.parse(item.endDate);

    if (!Number.isFinite(end) || now > end) {
      return false;
    }
  }

  return true;
}

// ==========================================
// GET ANNOUNCEMENTS
// ==========================================

export async function getAllAnnouncements(): Promise<
  Announcement[]
> {
  const records = await announcementCrud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export async function getAnnouncements(): Promise<
  Announcement[]
> {
  const records = await getAllAnnouncements();

  return records.filter(
    isAnnouncementVisible
  );
}

// ==========================================
// ANNOUNCEMENT VALIDATION
// ==========================================

function validateAnnouncement(
  item: Announcement
): void {
  if (!item.text.trim()) {
    throw new Error(
      "Announcement text is required."
    );
  }

  if (
    !Number.isInteger(item.sortOrder) ||
    item.sortOrder < 0
  ) {
    throw new Error(
      "Invalid announcement order."
    );
  }

  if (item.href && !isSafeHref(item.href)) {
    throw new Error(
      "Invalid announcement URL."
    );
  }

  const start = item.startDate
    ? Date.parse(item.startDate)
    : undefined;

  const end = item.endDate
    ? Date.parse(item.endDate)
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
}

// ==========================================
// CREATE ANNOUNCEMENT
// ==========================================

export async function createAnnouncement(
  input: CreateAnnouncementInput
): Promise<Announcement> {
  const item: Announcement = {
    ...input,

    id: localDatabase.generateId(
      "announcement"
    ),

    text: input.text.trim(),
  };

  validateAnnouncement(item);

  return announcementCrud.create(item);
}

// ==========================================
// UPDATE ANNOUNCEMENT
// ==========================================

export async function updateAnnouncement(
  id: string,
  changes: Partial<CreateAnnouncementInput>
): Promise<Announcement> {
  const existing =
    await announcementCrud.getById(id);

  if (!existing) {
    throw new Error(
      "Announcement not found."
    );
  }

  const updated: Announcement = {
    ...existing,
    ...changes,

    id,

    text: (
      changes.text ?? existing.text
    ).trim(),
  };

  validateAnnouncement(updated);

  const { id: recordId, ...payload } = updated;

  return announcementCrud.update(
    recordId,
    payload
  );
}

export function deleteAnnouncement(
  id: string
): Promise<boolean> {
  return announcementCrud.remove(id);
}

export function setAnnouncementStatus(
  id: string,
  isActive: boolean
) {
  return updateAnnouncement(id, {
    isActive,
  });
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeNavigation(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  const watchedKeys = new Set<string>([
    STORAGE_KEYS.NAVIGATION,
    STORAGE_KEYS.ANNOUNCEMENTS,
    STORAGE_KEYS.CATEGORIES,
    STORAGE_KEYS.SUBCATEGORIES,
    STORAGE_KEYS.COLLECTIONS,
    STORAGE_KEYS.BANNERS,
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

export const navigationService = {
  initializeNavigation,

  getAllNavigationItems,
  getNavigation,

  getHeaderNavigation,
  getMobileNavigation,
  getBottomNavigation,

  getAllFooterGroups,
  getFooterGroups,
  updateFooterGroups,

  createNavigationItem,
  updateNavigationItem,
  deleteNavigationItem,

  setNavigationItemStatus,
  updateNavigationOrder,

  getAllAnnouncements,
  getAnnouncements,

  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  setAnnouncementStatus,

  subscribeNavigation,
};

export default navigationService;