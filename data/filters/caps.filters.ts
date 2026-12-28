import type { Attribute } from "@/types/attribute";

export const capFilters: Attribute[] = [
  {
    id: "attr-cap-001",
    name: "Cap Type",
    slug: "cap-type",
    type: "checkbox",
    categoryIds: ["cat-004"],
    options: [
      { id: "baseball", label: "Baseball", value: "baseball" },
      { id: "snapback", label: "Snapback", value: "snapback" },
      { id: "sports", label: "Sports", value: "sports" },
      { id: "trucker", label: "Trucker", value: "trucker" },
      { id: "bucket", label: "Bucket", value: "bucket" },
      { id: "premium", label: "Premium", value: "premium" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-cap-002",
    name: "Closure Type",
    slug: "closure-type",
    type: "checkbox",
    categoryIds: ["cat-004"],
    options: [
      { id: "snap", label: "Snap Closure", value: "snap" },
      { id: "strap", label: "Adjustable Strap", value: "strap" },
      { id: "velcro", label: "Velcro", value: "velcro" },
      { id: "fitted", label: "Fitted", value: "fitted" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
];

export default capFilters;