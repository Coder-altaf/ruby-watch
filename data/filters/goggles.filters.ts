import type { Attribute } from "@/types/attribute";

export const goggleFilters: Attribute[] = [
  {
    id: "attr-goggle-001",
    name: "Frame Shape",
    slug: "frame-shape",
    type: "checkbox",
    categoryIds: ["cat-003"],
    options: [
      { id: "aviator", label: "Aviator", value: "aviator" },
      { id: "wayfarer", label: "Wayfarer", value: "wayfarer" },
      { id: "round", label: "Round", value: "round" },
      { id: "square", label: "Square", value: "square" },
      { id: "sports", label: "Sports", value: "sports" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-goggle-002",
    name: "Frame Material",
    slug: "frame-material",
    type: "checkbox",
    categoryIds: ["cat-003"],
    options: [
      { id: "metal", label: "Metal", value: "metal" },
      { id: "plastic", label: "Plastic", value: "plastic" },
      { id: "acetate", label: "Acetate", value: "acetate" },
      { id: "titanium", label: "Titanium", value: "titanium" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-goggle-003",
    name: "Lens Type",
    slug: "lens-type",
    type: "checkbox",
    categoryIds: ["cat-003"],
    options: [
      { id: "polarized", label: "Polarized", value: "polarized" },
      { id: "gradient", label: "Gradient", value: "gradient" },
      { id: "mirrored", label: "Mirrored", value: "mirrored" },
      { id: "standard", label: "Standard", value: "standard" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
  {
    id: "attr-goggle-004",
    name: "UV Protection",
    slug: "uv-protection",
    type: "checkbox",
    categoryIds: ["cat-003"],
    options: [
      { id: "uv400", label: "UV400", value: "uv400" },
      { id: "uv-protected", label: "UV Protected", value: "uv-protected" },
      { id: "none", label: "Not Specified", value: "none" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 4,
  },
];

export default goggleFilters;