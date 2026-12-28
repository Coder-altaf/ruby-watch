import type { Product } from "@/types/product";
import type { ProductFilters } from "@/types/filter";

function normalize(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function matchesOptions(
  value: unknown,
  options?: string[]
): boolean {
  if (!options?.length) {
    return true;
  }

  const normalizedOptions =
    options.map(normalize);

  return normalizedOptions.includes(
    normalize(value)
  );
}

export function filterProducts(
  products: Product[],
  filters: ProductFilters = {}
): Product[] {
  return products.filter((product) => {
    // Active products only
    if (!product.isActive) {
      return false;
    }

    // Search
    if (filters.search?.trim()) {
      const query = normalize(filters.search);

      const searchable = [
        product.name,
        product.slug,
        product.sku,
        product.brand,
        product.category,
        product.subcategory,
        product.description,
        product.shortDescription,
        ...(product.tags ?? []),
      ]
        .map(normalize)
        .join(" ");

      if (!searchable.includes(query)) {
        return false;
      }
    }

    // Category
    if (
      filters.category &&
      product.category !== filters.category &&
      product.categoryId !== filters.category
    ) {
      return false;
    }

    // Subcategory
    if (
      filters.subcategory &&
      product.subcategory !== filters.subcategory &&
      product.subcategoryId !== filters.subcategory
    ) {
      return false;
    }

    // Brand
    if (
      filters.brands?.length &&
      !matchesOptions(product.brand, filters.brands) &&
      !matchesOptions(product.brandId, filters.brands)
    ) {
      return false;
    }

    // Gender
    if (
      !matchesOptions(
        product.gender,
        filters.genders
      )
    ) {
      return false;
    }

    // Color
    if (
      !matchesOptions(
        product.color,
        filters.colors
      )
    ) {
      return false;
    }

    // Size
    if (
      !matchesOptions(
        product.size,
        filters.sizes
      )
    ) {
      return false;
    }

    // Material
    if (
      !matchesOptions(
        product.material,
        filters.materials
      )
    ) {
      return false;
    }

    // Minimum price
    if (
      filters.minPrice !== undefined &&
      product.price < filters.minPrice
    ) {
      return false;
    }

    // Maximum price
    if (
      filters.maxPrice !== undefined &&
      product.price > filters.maxPrice
    ) {
      return false;
    }

    // Rating
    if (
      filters.minRating !== undefined &&
      product.rating < filters.minRating
    ) {
      return false;
    }

    // Discount
    if (
      filters.minDiscount !== undefined &&
      product.discount < filters.minDiscount
    ) {
      return false;
    }

    // Stock availability
    const available =
      product.inStock && product.stock > 0;

    if (
      filters.availability === "in-stock" &&
      !available
    ) {
      return false;
    }

    if (
      filters.availability === "out-of-stock" &&
      available
    ) {
      return false;
    }

    // Dynamic attributes
    if (filters.attributes) {
      for (const [key, selected] of Object.entries(
        filters.attributes
      )) {
        const actual = product.attributes[key];

        // Multiple selected options
        if (Array.isArray(selected)) {
          if (selected.length === 0) {
            continue;
          }

          const actualValues = Array.isArray(actual)
            ? actual
            : [actual];

          const selectedValues =
            selected.map(normalize);

          const matched = actualValues.some(
            (value) =>
              selectedValues.includes(
                normalize(value)
              )
          );

          if (!matched) {
            return false;
          }
        }

        // Numeric exact value
        else if (typeof selected === "number") {
          if (actual !== selected) {
            return false;
          }
        }

        // Boolean value
        else if (typeof selected === "boolean") {
          if (actual !== selected) {
            return false;
          }
        }

        // Numeric range
        else if (
          typeof selected === "object" &&
          selected !== null
        ) {
          if (
            selected.min === undefined &&
            selected.max === undefined
          ) {
            continue;
          }

          if (
            typeof actual !== "number" ||
            !Number.isFinite(actual)
          ) {
            return false;
          }

          if (
            selected.min !== undefined &&
            actual < selected.min
          ) {
            return false;
          }

          if (
            selected.max !== undefined &&
            actual > selected.max
          ) {
            return false;
          }
        }
      }
    }

    return true;
  });
}

export default filterProducts;