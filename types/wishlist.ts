import type { Product } from "@/types/product";

export interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
  addedAt: string;
}

export interface WishlistState {
  items: WishlistItem[];

  totalItems: number;

  loading: boolean;
  error: string | null;
}