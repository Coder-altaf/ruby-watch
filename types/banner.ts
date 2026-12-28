export type BannerPosition =
  | "hero"
  | "category"
  | "subcategory"
  | "collection"
  | "promotion"
  | "mega-menu"
  | "announcement";

export interface Banner {
  id: string;

  title: string;
  titleSecond?: string;
  subtitle?: string;
  description?: string;

  image: string;
  mobileImage?: string;
  alt?: string;

  buttonText?: string;
  href?: string;

  secondaryButtonText?: string;
  secondaryHref?: string;

  position: BannerPosition;

  categoryId?: string;
  subcategoryId?: string;

  textAlign?: "left" | "center" | "right";

  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;

  isActive: boolean;
  sortOrder: number;

  startDate?: string;
  endDate?: string;
}