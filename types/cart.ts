import type { Product } from "@/types/product";

// Cart Item
export interface CartItem {
  id: string;
  productId: string;

  product: Product;

  quantity: number;

  variantId?: string;
  selectedColor?: string;
  selectedSize?: string;

  addedAt: string;
}

// Add to Cart Payload
export interface AddToCartPayload {
  product: Product;

  quantity?: number;

  variantId?: string;
  selectedColor?: string;
  selectedSize?: string;
}

// Update Cart Quantity Payload
export interface UpdateCartQuantityPayload {
  id: string;
  quantity: number;
}

// Cart State
export interface CartState {
  items: CartItem[];

  totalItems: number;
  totalQuantity: number;

  subtotal: number;
  originalTotal: number;
  totalDiscount: number;

  deliveryCharge: number;
  totalAmount: number;

  loading: boolean;
  error: string | null;
}