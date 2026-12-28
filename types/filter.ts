export type ProductSort =
  | "featured"
  | "newest"
  | "price-low"
  | "price-high"
  | "rating"
  | "best-selling"
  | "name-asc"
  | "name-desc";

// Numeric range
export interface NumericRange {
  min?: number;
  max?: number;
}

// Dynamic attribute values
export type AttributeFilterValue =
  | string[]
  | number
  | boolean
  | NumericRange;

export interface ProductFilters {
  search?: string;

  category?: string;
  subcategory?: string;

  brands?: string[];
  genders?: string[];
  colors?: string[];
  sizes?: string[];
  materials?: string[];

  minPrice?: number;
  maxPrice?: number;

  minRating?: number;
  minDiscount?: number;

  availability?:
    | "all"
    | "in-stock"
    | "out-of-stock";

  attributes?: Record<
    string,
    AttributeFilterValue
  >;

  sort?: ProductSort;

  page?: number;
  limit?: number;
}

export interface FilterOption {
  label: string;
  value: string;

  count?: number;
  colorCode?: string;
}

export interface FilterGroup {
  id: string;
  name: string;

  type:
    | "checkbox"
    | "radio"
    | "range"
    | "color"
    | "select";

  options?: FilterOption[];

  min?: number;
  max?: number;
  step?: number;
}