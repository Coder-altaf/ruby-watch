export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;

  image: string;
  banner: string;

  subtitle?: string;
  bannerTitle?: string;
  bannerDescription?: string;

  isActive: boolean;
  showInNavbar: boolean;
  showOnHomepage: boolean;

  sortOrder: number;

  seoTitle?: string;
  seoDescription?: string;

  createdAt?: string;
  updatedAt?: string;
}