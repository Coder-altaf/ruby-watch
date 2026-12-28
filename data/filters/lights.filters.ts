import type { Attribute } from "@/types/attribute";

export const lightFilters: Attribute[] = [
  {
    id: "attr-light-001",
    name: "Wattage",
    slug: "wattage",
    type: "range",
    categoryIds: ["cat-008"],
    min: 1,
    max: 100,
    step: 1,
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-light-002",
    name: "Light Color",
    slug: "light-color",
    type: "checkbox",
    categoryIds: ["cat-008"],
    options: [
      { id: "warm-white", label: "Warm White", value: "warm-white" },
      { id: "cool-white", label: "Cool White", value: "cool-white" },
      { id: "natural-white", label: "Natural White", value: "natural-white" },
      { id: "rgb", label: "RGB", value: "rgb" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-light-003",
    name: "Power Source",
    slug: "power-source",
    type: "checkbox",
    categoryIds: ["cat-008"],
    options: [
      { id: "electric", label: "Electric", value: "electric" },
      { id: "battery", label: "Battery", value: "battery" },
      { id: "usb", label: "USB", value: "usb" },
      { id: "solar", label: "Solar", value: "solar" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
  {
    id: "attr-light-004",
    name: "Light Type",
    slug: "light-type",
    type: "checkbox",
    categoryIds: ["cat-008"],
    options: [
      { id: "led", label: "LED", value: "led" },
      { id: "table", label: "Table Lamp", value: "table" },
      { id: "wall", label: "Wall Light", value: "wall" },
      { id: "decorative", label: "Decorative", value: "decorative" },
      { id: "smart", label: "Smart Light", value: "smart" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 4,
  },
];

export default lightFilters;