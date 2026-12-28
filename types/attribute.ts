export type AttributeType =
  | "checkbox"
  | "radio"
  | "select"
  | "range"
  | "color";

export interface AttributeOption {
  id: string;
  label: string;
  value: string;
  colorCode?: string;
}

export interface Attribute {
  id: string;
  name: string;
  slug: string;

  type: AttributeType;

  categoryIds: string[];

  options?: AttributeOption[];

  min?: number;
  max?: number;
  step?: number;

  isActive: boolean;
  isFilterable: boolean;

  sortOrder: number;
}