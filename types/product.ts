export type ProductAttributeValue =
  | string
  | number
  | boolean
  | string[];

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;

  price: number;
  originalPrice?: number;

  stock: number;
  image?: string;

  attributes: Record<string, ProductAttributeValue>;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;

  categoryId: string;
  category: string;

  subcategoryId?: string;
  subcategory?: string;

  brandId?: string;
  brand: string;

  description: string;
  shortDescription: string;

  price: number;
  originalPrice: number;
  discount: number;

  image: string;
  images: string[];

  stock: number;
  inStock: boolean;

  rating: number;
  reviewCount: number;

  gender?: string;
  color?: string;
  size?: string;
  material?: string;

  attributes: Record<string, ProductAttributeValue>;

  specifications: Record<string, string>;

  variants?: ProductVariant[];

  isActive: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;

  returnAvailable: boolean;
  warranty?: string;

  tags?: string[];

  seoTitle?: string;
  seoDescription?: string;

  createdAt?: string;
  updatedAt?: string;
}