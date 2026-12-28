import type { ProductFilters } from "./filter";

export type CollectionType =
  | "automatic"
  | "manual";

export type CollectionProductFlag =
  | "isFeatured"
  | "isTrending"
  | "isNewArrival"
  | "isBestSeller";

export interface CollectionRules
  extends ProductFilters {
  flags?: CollectionProductFlag[];
}

export interface Collection {
  id: string;

  name: string;
  slug: string;

  title: string;
  titleSecond?: string;
  subtitle?: string;
  description: string;

  image: string;
  banner: string;
  mobileImage?: string;

  buttonText?: string;

  type: CollectionType;

  // Manual product selection
  productIds: string[];

  // Automatic product selection
  rules?: CollectionRules;

  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;

  isActive: boolean;
  showOnHomepage: boolean;
  showInNavbar: boolean;

  sortOrder: number;

  startDate?: string;
  endDate?: string;

  seoTitle?: string;
  seoDescription?: string;

  createdAt?: string;
  updatedAt?: string;
}