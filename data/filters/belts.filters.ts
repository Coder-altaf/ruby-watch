import type { Attribute } from "@/types/attribute";

export const beltFilters: Attribute[] = [
  {
    id: "attr-belt-001",
    name: "Waist Size (Inches)",
    slug: "waist-size",
    type: "range",
    categoryIds: ["cat-005"],
    min: 26,
    max: 48,
    step: 2,
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-belt-002",
    name: "Buckle Type",
    slug: "buckle-type",
    type: "checkbox",
    categoryIds: ["cat-005"],
    options: [
      { id: "pin", label: "Pin Buckle", value: "pin" },
      { id: "automatic", label: "Automatic", value: "automatic" },
      { id: "reversible", label: "Reversible", value: "reversible" },
      { id: "plate", label: "Plate Buckle", value: "plate" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-belt-003",
    name: "Belt Width (mm)",
    slug: "belt-width",
    type: "range",
    categoryIds: ["cat-005"],
    min: 20,
    max: 50,
    step: 5,
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
];

export default beltFilters;