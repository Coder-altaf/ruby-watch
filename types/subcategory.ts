export interface Subcategory {
  id: string;

  categoryId: string;
  categorySlug: string;

  name: string;
  slug: string;

  description?: string;

  image: string;
  banner?: string;

  isActive: boolean;
  sortOrder: number;

  seoTitle?: string;
  seoDescription?: string;

  createdAt?: string;
  updatedAt?: string;
}