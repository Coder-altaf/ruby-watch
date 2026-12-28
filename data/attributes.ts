import type { Attribute } from "@/types/attribute";

import { allFilters } from "./filters/index";

export const attributes: Attribute[] = [
  ...allFilters,
];

export const allAttributes = attributes;

export default attributes;