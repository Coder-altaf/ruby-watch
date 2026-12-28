import type { Product } from "@/types/product";
import type { ProductSort } from "@/types/filter";

function getTimestamp(value?: string): number {
  if (!value) return 0;

  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

export function sortProducts(
  products: Product[],
  sort: ProductSort = "featured"
): Product[] {
  const records = [...products];

  switch (sort) {
    case "price-low":
      return records.sort(
        (a, b) => a.price - b.price
      );

    case "price-high":
      return records.sort(
        (a, b) => b.price - a.price
      );

    case "newest":
      return records.sort(
        (a, b) =>
          getTimestamp(b.createdAt) -
            getTimestamp(a.createdAt) ||
          Number(b.isNewArrival) -
            Number(a.isNewArrival)
      );

    case "rating":
      return records.sort(
        (a, b) =>
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount
      );

    case "best-selling":
      return records.sort(
        (a, b) =>
          Number(b.isBestSeller) -
            Number(a.isBestSeller) ||
          b.reviewCount - a.reviewCount
      );

    case "name-asc":
      return records.sort(
        (a, b) =>
          a.name.localeCompare(b.name)
      );

    case "name-desc":
      return records.sort(
        (a, b) =>
          b.name.localeCompare(a.name)
      );

    case "featured":
    default:
      return records.sort(
        (a, b) =>
          Number(b.isFeatured) -
            Number(a.isFeatured) ||
          Number(b.isTrending) -
            Number(a.isTrending)
      );
  }
}

export default sortProducts;