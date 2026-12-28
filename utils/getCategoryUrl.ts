export function getCategoryUrl(
  categorySlug: string,
  subcategorySlug?: string
): string {
  const category = categorySlug.trim();

  if (!category) {
    return "/categories";
  }

  const categoryPath =
    encodeURIComponent(category);

  const subcategory =
    subcategorySlug?.trim();

  if (subcategory) {
    return `/${categoryPath}/${encodeURIComponent(
      subcategory
    )}`;
  }

  return `/${categoryPath}`;
}

export default getCategoryUrl;