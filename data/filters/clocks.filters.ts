import type { Attribute } from "@/types/attribute";

export const clockFilters: Attribute[] = [
  {
    id: "attr-clock-001",
    name: "Clock Type",
    slug: "clock-type",
    type: "checkbox",
    categoryIds: ["cat-002"],
    options: [
      { id: "wall", label: "Wall Clock", value: "wall" },
      { id: "table", label: "Table Clock", value: "table" },
      { id: "alarm", label: "Alarm Clock", value: "alarm" },
      { id: "pendulum", label: "Pendulum", value: "pendulum" },
      { id: "decorative", label: "Decorative", value: "decorative" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-clock-002",
    name: "Clock Shape",
    slug: "clock-shape",
    type: "checkbox",
    categoryIds: ["cat-002"],
    options: [
      { id: "round", label: "Round", value: "round" },
      { id: "square", label: "Square", value: "square" },
      { id: "rectangle", label: "Rectangle", value: "rectangle" },
      { id: "abstract", label: "Abstract", value: "abstract" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-clock-003",
    name: "Display Type",
    slug: "display-type",
    type: "checkbox",
    categoryIds: ["cat-002"],
    options: [
      { id: "analog", label: "Analog", value: "analog" },
      { id: "digital", label: "Digital", value: "digital" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
  {
    id: "attr-clock-004",
    name: "Power Source",
    slug: "power-source",
    type: "checkbox",
    categoryIds: ["cat-002"],
    options: [
      { id: "battery", label: "Battery", value: "battery" },
      { id: "electric", label: "Electric", value: "electric" },
      { id: "mechanical", label: "Mechanical", value: "mechanical" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 4,
  },
];

export default clockFilters;