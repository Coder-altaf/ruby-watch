import type { Attribute } from "@/types/attribute";

export const bagFilters: Attribute[] = [
  {
    id: "attr-bag-001",
    name: "Bag Type",
    slug: "bag-type",
    type: "checkbox",
    categoryIds: ["cat-007"],
    options: [
      { id: "backpack", label: "Backpack", value: "backpack" },
      { id: "handbag", label: "Handbag", value: "handbag" },
      { id: "laptop", label: "Laptop Bag", value: "laptop" },
      { id: "travel", label: "Travel Bag", value: "travel" },
      { id: "sling", label: "Sling Bag", value: "sling" },
      { id: "duffel", label: "Duffel Bag", value: "duffel" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-bag-002",
    name: "Capacity (Liters)",
    slug: "capacity",
    type: "range",
    categoryIds: ["cat-007"],
    min: 1,
    max: 80,
    step: 1,
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-bag-003",
    name: "Compartments",
    slug: "compartments",
    type: "range",
    categoryIds: ["cat-007"],
    min: 1,
    max: 15,
    step: 1,
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
];

export default bagFilters;