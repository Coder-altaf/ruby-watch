import { allAttributes } from "@/data/attributes";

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

import type { Attribute } from "@/types/attribute";
import type { FilterGroup } from "@/types/filter";
import type { Product } from "@/types/product";

export type CreateAttributeInput = Omit<
  Attribute,
  "id" | "slug"
> & {
  slug?: string;
};

export type UpdateAttributeInput = Partial<
  Omit<Attribute, "id">
>;

const crud = createCrudService<Attribute>({
  storageKey: STORAGE_KEYS.ATTRIBUTES,
  endpoint: apiConfig.endpoints.attributes,
  initialData: allAttributes,
});

// ==========================================
// VALIDATION
// ==========================================

async function validateAttribute(
  attribute: Omit<Attribute, "id">,
  excludeId?: string
): Promise<void> {
  if (!attribute.name.trim()) {
    throw new Error("Attribute name is required.");
  }

  if (!attribute.slug.trim()) {
    throw new Error("Attribute slug is required.");
  }

  if (
    !Number.isInteger(attribute.sortOrder) ||
    attribute.sortOrder < 0
  ) {
    throw new Error("Invalid attribute sort order.");
  }

  const validTypes = [
    "checkbox",
    "radio",
    "select",
    "range",
    "color",
  ];

  if (!validTypes.includes(attribute.type)) {
    throw new Error("Invalid attribute type.");
  }

  if (attribute.categoryIds.length === 0) {
    throw new Error(
      "Select at least one category."
    );
  }

  for (const categoryId of attribute.categoryIds) {
    const category =
      await getAdminCategoryById(categoryId);

    if (!category) {
      throw new Error(
        `Category not found: ${categoryId}`
      );
    }
  }

  const records = await crud.getAll();

  const duplicate = records.some(
    (item) =>
      item.id !== excludeId &&
      item.slug === attribute.slug &&
      item.categoryIds.some((id) =>
        attribute.categoryIds.includes(id)
      )
  );

  if (duplicate) {
    throw new Error(
      "This attribute already exists in the selected category."
    );
  }

  if (attribute.type === "range") {
    const { min, max, step = 1 } = attribute;

    if (
      min === undefined ||
      max === undefined ||
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      !Number.isFinite(step) ||
      min >= max ||
      step <= 0
    ) {
      throw new Error("Invalid attribute range.");
    }
  } else {
    const options = attribute.options ?? [];

    if (options.length === 0) {
      throw new Error(
        "At least one attribute option is required."
      );
    }

    const values = options.map(
      (option) => option.value
    );

    if (
      options.some(
        (option) =>
          !option.id.trim() ||
          !option.label.trim() ||
          !option.value.trim()
      ) ||
      new Set(values).size !== values.length ||
      new Set(options.map((item) => item.id)).size !==
        options.length
    ) {
      throw new Error(
        "Attribute options must be valid and unique."
      );
    }
  }
}

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeAttributes(): void {
  crud.initialize();
}

// ==========================================
// FETCH ATTRIBUTES
// ==========================================

export async function getAllAttributes(): Promise<
  Attribute[]
> {
  const records = await crud.getAll();

  return [...records].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export async function getAttributes(): Promise<
  Attribute[]
> {
  const [records, categories] = await Promise.all([
    getAllAttributes(),
    getCategories(),
  ]);

  const activeIds = new Set(
    categories.map((item) => item.id)
  );

  return records.filter(
    (item) =>
      item.isActive &&
      item.categoryIds.some(
        (id) => activeIds.has(id)
      )
  );
}

export async function getAttributeById(
  id: string
): Promise<Attribute | null> {
  const records = await getAttributes();

  return records.find(
    (item) => item.id === id
  ) ?? null;
}

export async function getAdminAttributeById(
  id: string
): Promise<Attribute | null> {
  return crud.getById(id);
}

// ==========================================
// CATEGORY ATTRIBUTES
// ==========================================

export async function getAttributesByCategoryId(
  categoryId: string
): Promise<Attribute[]> {
  const [records, categories] = await Promise.all([
    getAttributes(),
    getCategories(),
  ]);

  if (!categories.some(
    (item) => item.id === categoryId
  )) {
    return [];
  }

  return records.filter(
    (item) =>
      item.categoryIds.includes(categoryId)
  );
}

export async function getAttributesByCategorySlug(
  categorySlug: string
): Promise<Attribute[]> {
  const categories = await getCategories();

  const category = categories.find(
    (item) => item.slug === categorySlug
  );

  if (!category) {
    return [];
  }

  return getAttributesByCategoryId(category.id);
}

// ==========================================
// CREATE ATTRIBUTE
// ==========================================

export async function createAttribute(
  input: CreateAttributeInput
): Promise<Attribute> {
  const normalized = {
    ...input,
    name: input.name.trim(),
    slug: generateSlug(input.slug || input.name),
    categoryIds: [...new Set(input.categoryIds)],
  };

  await validateAttribute(normalized);

  return crud.create({
    ...normalized,
    id: localDatabase.generateId("attr"),
  });
}

// ==========================================
// LINKED PRODUCTS
// ==========================================

function getLinkedProducts(
  attribute: Attribute
): Product[] {
  if (!localDatabase.exists(STORAGE_KEYS.PRODUCTS)) {
    throw new Error(
      "Initialize the product catalog first."
    );
  }

  return localDatabase
    .getAll<Product>(STORAGE_KEYS.PRODUCTS)
    .filter(
      (product) =>
        attribute.categoryIds.includes(
          product.categoryId
        ) &&
        Object.prototype.hasOwnProperty.call(
          product.attributes,
          attribute.slug
        )
    );
}

// ==========================================
// UPDATE ATTRIBUTE
// ==========================================

export async function updateAttribute(
  id: string,
  changes: UpdateAttributeInput
): Promise<Attribute> {
  const existing = await crud.getById(id);

  if (!existing) {
    throw new Error("Attribute not found.");
  }

  const updated: Attribute = {
    ...existing,
    ...changes,
    id,
  };

  updated.name = updated.name.trim();
  updated.slug = generateSlug(updated.slug);
  updated.categoryIds = [
    ...new Set(updated.categoryIds),
  ];

  if (updated.slug !== existing.slug) {
    throw new Error(
      "Changing an attribute slug requires product data migration."
    );
  }

  await validateAttribute(updated, id);

  const schemaChanged =
    changes.type !== undefined ||
    changes.options !== undefined ||
    changes.categoryIds !== undefined ||
    changes.min !== undefined ||
    changes.max !== undefined ||
    changes.step !== undefined;

  if (
    isLocalMode &&
    schemaChanged &&
    getLinkedProducts(existing).length > 0
  ) {
    throw new Error(
      "Migrate linked product attributes before changing this attribute schema."
    );
  }

  const { id: recordId, ...payload } = updated;

  return crud.update(recordId, payload);
}

// ==========================================
// DELETE ATTRIBUTE
// ==========================================

export async function deleteAttribute(
  id: string
): Promise<boolean> {
  const attribute = await crud.getById(id);

  if (!attribute) {
    return false;
  }

  if (
    isLocalMode &&
    getLinkedProducts(attribute).length > 0
  ) {
    throw new Error(
      "Remove linked product attribute values before deleting this attribute."
    );
  }

  return crud.remove(id);
}

// ==========================================
// ATTRIBUTE STATUS
// ==========================================

export async function setAttributeStatus(
  id: string,
  isActive: boolean
): Promise<Attribute> {
  return updateAttribute(id, {
    isActive,
  });
}

export async function setAttributeFilterable(
  id: string,
  isFilterable: boolean
): Promise<Attribute> {
  return updateAttribute(id, {
    isFilterable,
  });
}

export async function updateAttributeOrder(
  id: string,
  sortOrder: number
): Promise<Attribute> {
  return updateAttribute(id, {
    sortOrder,
  });
}

// ==========================================
// DYNAMIC FILTER GROUPS
// ==========================================

export async function getDynamicFilters(
  categoryId: string
): Promise<FilterGroup[]> {
  const attributes =
    await getAttributesByCategoryId(categoryId);

  return attributes
    .filter((item) => item.isFilterable)
    .map((item) => ({
      id: item.slug,
      name: item.name,
      type: item.type,

      options: item.options?.map((option) => ({
        label: option.label,
        value: option.value,
        colorCode: option.colorCode,
      })),

      min: item.min,
      max: item.max,
      step: item.step,
    }));
}

// ==========================================
// COMMON PRODUCT FILTERS
// ==========================================

export function getCommonFilters(
  products: Product[]
): FilterGroup[] {
  const records = products.filter(
    (product) => product.isActive
  );

  if (records.length === 0) {
    return [];
  }

  function createOptions(
    values: (string | undefined)[]
  ) {
    const counts = new Map<
      string,
      { label: string; count: number }
    >();

    for (const value of values) {
      if (!value?.trim()) continue;

      const label = value.trim();
      const key = label.toLowerCase();

      const existing = counts.get(key);

      counts.set(key, {
        label: existing?.label ?? label,
        count: (existing?.count ?? 0) + 1,
      });
    }

    return Array.from(counts.entries())
      .map(([value, item]) => ({
        value,
        label: item.label,
        count: item.count,
      }))
      .sort((a, b) =>
        a.label.localeCompare(b.label)
      );
  }

  const prices = records.map(
    (product) => product.price
  );

  const groups: FilterGroup[] = [
    {
      id: "brands",
      name: "Brands",
      type: "checkbox",
      options: createOptions(
        records.map((item) => item.brand)
      ),
    },
    {
      id: "price",
      name: "Price",
      type: "range",
      min: Math.min(...prices),
      max: Math.max(...prices),
      step: 1,
    },
    {
      id: "genders",
      name: "Gender",
      type: "checkbox",
      options: createOptions(
        records.map((item) => item.gender)
      ),
    },
    {
      id: "colors",
      name: "Color",
      type: "checkbox",
      options: createOptions(
        records.map((item) => item.color)
      ),
    },
    {
      id: "sizes",
      name: "Size",
      type: "checkbox",
      options: createOptions(
        records.map((item) => item.size)
      ),
    },
    {
      id: "materials",
      name: "Material",
      type: "checkbox",
      options: createOptions(
        records.map((item) => item.material)
      ),
    },
    {
      id: "rating",
      name: "Customer Rating",
      type: "radio",
      options: [
        { label: "4 Stars & Above", value: "4" },
        { label: "3 Stars & Above", value: "3" },
        { label: "2 Stars & Above", value: "2" },
      ],
    },
    {
      id: "discount",
      name: "Discount",
      type: "radio",
      options: [
        { label: "10% & Above", value: "10" },
        { label: "20% & Above", value: "20" },
        { label: "30% & Above", value: "30" },
        { label: "50% & Above", value: "50" },
      ],
    },
    {
      id: "availability",
      name: "Availability",
      type: "radio",
      options: [
        { label: "All Products", value: "all" },
        { label: "In Stock", value: "in-stock" },
        { label: "Out of Stock", value: "out-of-stock" },
      ],
    },
  ];

  return groups.filter((group) =>
    group.type === "range"
      ? group.min !== group.max
      : Boolean(group.options?.length)
  );
}

// ==========================================
// COMPLETE CATEGORY FILTERS
// ==========================================

export async function getCategoryFilters(
  categoryId: string,
  products: Product[]
): Promise<FilterGroup[]> {
  const categoryProducts = products.filter(
    (product) =>
      product.categoryId === categoryId &&
      product.isActive
  );

  const commonFilters =
    getCommonFilters(categoryProducts);

  const dynamicFilters =
    await getDynamicFilters(categoryId);

  return [
    ...commonFilters,
    ...dynamicFilters,
  ];
}

// ==========================================
// DATABASE SUBSCRIPTION
// ==========================================

export function subscribeFilters(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.ATTRIBUTES ||
      key === STORAGE_KEYS.PRODUCTS ||
      key === STORAGE_KEYS.CATEGORIES ||
      key === STORAGE_KEYS.SUBCATEGORIES ||
      key === STORAGE_KEYS.BRANDS ||
      key === "*"
    ) {
      callback();
    }
  });
}

export const filterService = {
  initializeAttributes,

  getAllAttributes,
  getAttributes,
  getAttributeById,
  getAdminAttributeById,

  getAttributesByCategoryId,
  getAttributesByCategorySlug,

  createAttribute,
  updateAttribute,
  deleteAttribute,

  setAttributeStatus,
  setAttributeFilterable,
  updateAttributeOrder,

  getDynamicFilters,
  getCommonFilters,
  getCategoryFilters,

  subscribeFilters,
};

export default filterService;