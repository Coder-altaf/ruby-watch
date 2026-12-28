"use client";

import { useMemo } from "react";

import AttributeFilter, { type AttributeFilterOption } from "./AttributeFilter";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.04.07 - MATERIAL FILTER
// ==========================================

// ==========================================
// MATERIAL CONFIGURATION TYPE
// ==========================================

export interface MaterialFilterItem {
  label: string;
  value: string;
  isActive?: boolean;
  sortOrder?: number;
}

// ==========================================
// MATERIAL FILTER PROPS
// ==========================================

export interface MaterialFilterProps {
  products: Product[];

  materials?: MaterialFilterItem[];

  selectedMaterials?: string[];

  onChange: (materials: string[]) => void;

  title?: string;

  categoryId?: string;

  subcategoryId?: string;

  defaultOpen?: boolean;

  searchable?: boolean;

  showCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  hideEmpty?: boolean;

  initialLimit?: number;

  disabled?: boolean;

  variant?: "checkbox" | "chip";

  sortBy?: "name" | "count" | "default";

  className?: string;
}

// ==========================================
// MATERIAL ALIASES
// ==========================================

const materialAliases: Record<string, string> = {
  "stainless-steel": "stainless steel",
  stainlesssteel: "stainless steel",
  ss: "stainless steel",

  pu: "pu leather",
  "polyurethane leather": "pu leather",

  "faux-leather": "faux leather",
  "synthetic-leather": "synthetic leather",

  "genuine-leather": "genuine leather",

  "silicon rubber": "silicone rubber",

  abs: "abs plastic",
  "abs-plastic": "abs plastic",

  aluminum: "aluminium",

  "poly-carbonate": "polycarbonate",

  "poly ester": "polyester",

  wooden: "wood",

  metallic: "metal",

  "carbon-fiber": "carbon fiber",
  "carbon fibre": "carbon fiber",

  "acrylic glass": "acrylic",
};

// ==========================================
// NORMALIZE MATERIAL
// ==========================================

export function normalizeFilterMaterial(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

  return materialAliases[normalized] ?? normalized;
}

// ==========================================
// FORMAT MATERIAL LABEL
// ==========================================

export function formatMaterialLabel(material: string): string {
  const normalized = normalizeFilterMaterial(material);

  const uppercaseWords = new Set([
    "pu",
    "pvc",
    "abs",
    "eva",
    "tpu",
    "pc",
    "pp",
  ]);

  return normalized
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      if (uppercaseWords.has(word)) {
        return word.toUpperCase();
      }

      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

// ==========================================
// EXTRACT MATERIAL VALUES
// ==========================================

function extractMaterialValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(extractMaterialValues);
  }

  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/[,/|;&]+|\s+and\s+/i)
    .map(normalizeFilterMaterial)
    .filter(Boolean);
}

// ==========================================
// MATERIAL ATTRIBUTE KEYS
// ==========================================

const materialAttributeKeys = new Set([
  "material",
  "materials",

  "productmaterial",

  "strapmaterial",
  "bandmaterial",
  "casematerial",
  "dialmaterial",

  "framematerial",
  "lensmaterial",

  "beltmaterial",
  "bucklematerial",

  "walletmaterial",
  "bagmaterial",

  "fabric",
  "fabrictype",

  "bodymaterial",
  "outermaterial",
  "innermaterial",

  "liningmaterial",
  "handle material".replace(/\s/g, ""),
  "housingmaterial",
  "basematerial",
]);

// ==========================================
// GET PRODUCT MATERIALS
// ==========================================

export function getProductFilterMaterials(product: Product): string[] {
  const materials = new Set<string>();

  // ========================================
  // PRIMARY PRODUCT MATERIAL
  // ========================================

  for (const material of extractMaterialValues(product.material)) {
    materials.add(material);
  }

  // ========================================
  // DYNAMIC PRODUCT ATTRIBUTES
  // ========================================

  const attributes = product.attributes ?? {};

  for (const [key, value] of Object.entries(attributes)) {
    const normalizedKey = key
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, "");

    if (!materialAttributeKeys.has(normalizedKey)) {
      continue;
    }

    for (const material of extractMaterialValues(value)) {
      materials.add(material);
    }
  }

  return Array.from(materials);
}

// ==========================================
// GET MATERIAL PRODUCT COUNTS
// ==========================================

export function getMaterialProductCounts(
  products: Product[],

  categoryId?: string,

  subcategoryId?: string,
): Map<string, number> {
  const counts = new Map<string, number>();

  for (const product of products) {
    // Ignore inactive products

    if (!product.isActive) {
      continue;
    }

    // Category filtering

    if (categoryId && product.categoryId !== categoryId) {
      continue;
    }

    // Subcategory filtering

    if (subcategoryId && product.subcategoryId !== subcategoryId) {
      continue;
    }

    // Extract unique materials

    const materials = getProductFilterMaterials(product);

    for (const material of materials) {
      counts.set(material, (counts.get(material) ?? 0) + 1);
    }
  }

  return counts;
}

// ==========================================
// GET MATERIAL OPTIONS PARAMS
// ==========================================

export interface GetMaterialOptionsParams {
  products: Product[];

  materials?: MaterialFilterItem[];

  selectedMaterials?: string[];

  categoryId?: string;

  subcategoryId?: string;

  hideEmpty?: boolean;

  sortBy?: "name" | "count" | "default";
}

// ==========================================
// GENERATE DYNAMIC MATERIAL OPTIONS
// ==========================================

export function getMaterialFilterOptions({
  products,

  materials = [],

  selectedMaterials = [],

  categoryId,

  subcategoryId,

  hideEmpty = true,

  sortBy = "name",
}: GetMaterialOptionsParams): AttributeFilterOption[] {
  const materialCounts = getMaterialProductCounts(
    products,
    categoryId,
    subcategoryId,
  );

  const selectedKeys = new Set(
    selectedMaterials.map(normalizeFilterMaterial).filter(Boolean),
  );

  const options = new Map<string, AttributeFilterOption>();

  // ========================================
  // INACTIVE CONFIGURED MATERIALS
  // ========================================

  const inactiveKeys = new Set(
    materials
      .filter((material) => material.isActive === false)
      .map((material) => normalizeFilterMaterial(material.value)),
  );

  // ========================================
  // CONFIGURED MATERIALS
  // ========================================

  const configuredMaterials = [...materials]
    .filter((material) => material.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  for (const material of configuredMaterials) {
    const key = normalizeFilterMaterial(material.value);

    if (!key) {
      continue;
    }

    const count = materialCounts.get(key) ?? 0;

    if (hideEmpty && count === 0 && !selectedKeys.has(key)) {
      continue;
    }

    options.set(key, {
      label: material.label.trim() || formatMaterialLabel(key),

      value: key,

      count,
    });
  }

  // ========================================
  // MATERIALS FROM PRODUCT DATA
  // ========================================

  for (const [material, count] of materialCounts) {
    if (inactiveKeys.has(material) || options.has(material)) {
      continue;
    }

    options.set(material, {
      label: formatMaterialLabel(material),

      value: material,

      count,
    });
  }

  // ========================================
  // PRESERVE SELECTED MATERIALS
  // ========================================

  for (const material of selectedKeys) {
    if (options.has(material)) {
      continue;
    }

    options.set(material, {
      label: formatMaterialLabel(material),

      value: material,

      count: materialCounts.get(material) ?? 0,
    });
  }

  // ========================================
  // SORT MATERIAL OPTIONS
  // ========================================

  const result = Array.from(options.values());

  if (sortBy === "name") {
    return result.sort((a, b) => a.label.localeCompare(b.label));
  }

  if (sortBy === "count") {
    return result.sort(
      (a, b) =>
        (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label),
    );
  }

  return result;
}

// ==========================================
// FILTER PRODUCTS BY MATERIAL
// ==========================================

export function filterProductsByMaterials(
  products: Product[],

  selectedMaterials: string[],
): Product[] {
  const selected = new Set(
    selectedMaterials.map(normalizeFilterMaterial).filter(Boolean),
  );

  if (selected.size === 0) {
    return products;
  }

  return products.filter((product) => {
    const productMaterials = getProductFilterMaterials(product);

    return productMaterials.some((material) => selected.has(material));
  });
}

// ==========================================
// MAIN MATERIAL FILTER COMPONENT
// ==========================================

export default function MaterialFilter({
  products,

  materials,

  selectedMaterials = [],

  onChange,

  title = "Material",

  categoryId,

  subcategoryId,

  defaultOpen = true,

  searchable = true,

  showCount = true,

  showClear = true,

  showMore = true,

  hideEmpty = true,

  initialLimit = 6,

  disabled = false,

  variant = "checkbox",

  sortBy = "name",

  className = "",
}: MaterialFilterProps) {
  // ========================================
  // PREPARE DYNAMIC MATERIAL OPTIONS
  // ========================================

  const options = useMemo(
    () =>
      getMaterialFilterOptions({
        products,

        materials,

        selectedMaterials,

        categoryId,

        subcategoryId,

        hideEmpty,

        sortBy,
      }),

    [
      products,
      materials,
      selectedMaterials,
      categoryId,
      subcategoryId,
      hideEmpty,
      sortBy,
    ],
  );

  // ========================================
  // NORMALIZE SELECTED MATERIALS
  // ========================================

  const selectedValues = useMemo(
    () =>
      Array.from(
        new Set(selectedMaterials.map(normalizeFilterMaterial).filter(Boolean)),
      ),

    [selectedMaterials],
  );

  // ========================================
  // HANDLE MATERIAL CHANGE
  // ========================================

  const handleChange = (values: string[]) => {
    const uniqueMaterials = Array.from(
      new Set(values.map(normalizeFilterMaterial).filter(Boolean)),
    );

    onChange(uniqueMaterials);
  };

  // ========================================
  // HIDE EMPTY MATERIAL FILTER
  // ========================================

  if (hideEmpty && options.length === 0) {
    return null;
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <AttributeFilter
      title={title}
      options={options}
      selectedValues={selectedValues}
      onChange={handleChange}
      variant={variant}
      defaultOpen={defaultOpen}
      searchable={searchable}
      searchPlaceholder="Search materials..."
      showCount={showCount}
      showSelectedCount
      showClear={showClear}
      showMore={showMore}
      initialLimit={initialLimit}
      hideEmpty={hideEmpty}
      disabled={disabled}
      className={className}
    />
  );
}
