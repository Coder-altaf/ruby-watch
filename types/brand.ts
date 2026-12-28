export interface Brand {
  id: string;
  name: string;
  slug: string;

  logo: string;
  banner?: string;

  description?: string;

  categoryIds?: string[];

  isActive: boolean;
  isFeatured: boolean;

  sortOrder: number;

  seoTitle?: string;
  seoDescription?: string;
}