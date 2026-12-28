import type { Attribute } from "@/types/attribute";

export const walletFilters: Attribute[] = [
  {
    id: "attr-wallet-001",
    name: "Wallet Type",
    slug: "wallet-type",
    type: "checkbox",
    categoryIds: ["cat-006"],
    options: [
      { id: "bifold", label: "Bi-Fold", value: "bifold" },
      { id: "trifold", label: "Tri-Fold", value: "trifold" },
      { id: "card-holder", label: "Card Holder", value: "card-holder" },
      { id: "slim", label: "Slim", value: "slim" },
      { id: "zip", label: "Zip Wallet", value: "zip" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 1,
  },
  {
    id: "attr-wallet-002",
    name: "Compartments",
    slug: "compartments",
    type: "range",
    categoryIds: ["cat-006"],
    min: 1,
    max: 15,
    step: 1,
    isActive: true,
    isFilterable: true,
    sortOrder: 2,
  },
  {
    id: "attr-wallet-003",
    name: "Closure Type",
    slug: "closure-type",
    type: "checkbox",
    categoryIds: ["cat-006"],
    options: [
      { id: "open", label: "Open", value: "open" },
      { id: "zip", label: "Zipper", value: "zip" },
      { id: "button", label: "Button", value: "button" },
      { id: "magnetic", label: "Magnetic", value: "magnetic" },
    ],
    isActive: true,
    isFilterable: true,
    sortOrder: 3,
  },
];

export default walletFilters;