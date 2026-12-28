import type { Product } from "@/types/product";

import { generateSlug } from "@/utils/generateSlug";
import { calculateDiscount } from "@/utils/calculateDiscount";

export type ProductSeed = {
  name: string;
  subcategoryId: string;
  subcategory: string;
  brandId: string;
  brand: string;
  price: number;
  originalPrice: number;
  color: string;
  material: string;
  gender?: string;
  size?: string;
  stock?: number;
  attributes: Product["attributes"];
  specifications?: Product["specifications"];
  returnAvailable?: boolean;
};

export function createProducts(
  categoryId: string,
  category: string,
  prefix: string,
  seeds: ProductSeed[]
): Product[] {
  return seeds.map((item, index) => {
    const number = String(index + 1).padStart(2, "0");

    const image =
      `/images/products/${category}/${prefix}-${number}.png`;

    const stock = item.stock ?? 20;

    return {
      ...item,

      id: `prod-${prefix}-${number}`,

      sku: `RUBY-${prefix.toUpperCase()}-${number}`,

      slug: generateSlug(
        `${item.name}-${prefix}-${number}`
      ),

      categoryId,
      category,

      description:
        `Discover ${item.name}, a stylish addition to your everyday lifestyle.`,

      shortDescription:
        `${item.color} ${item.material} design.`,

      discount: calculateDiscount(
        item.originalPrice,
        item.price
      ),

      image,
      images: [image],

      stock,
      inStock: stock > 0,

      rating: 0,
      reviewCount: 0,

      specifications: {
        Brand: item.brand,
        Color: item.color,
        Material: item.material,
        ...(item.specifications ?? {}),
      },

      isActive: true,

      isFeatured: index % 3 === 0,
      isTrending: index % 2 === 0,
      isNewArrival: index < 4,
      isBestSeller: index % 3 === 1,

      returnAvailable:
        item.returnAvailable ?? true,

      tags: [
        category,
        item.subcategory,
        item.brand,
        item.color,
      ],
    };
  });
}

export default createProducts;