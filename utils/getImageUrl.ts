import { apiConfig } from "@/config/api";
import { isLocalMode } from "@/config/dataSource";

const DEFAULT_IMAGE =
  "/images/placeholders/product.png";

export function getImageUrl(
  image?: string | null,
  fallback: string = DEFAULT_IMAGE
): string {
  if (!image?.trim()) {
    return fallback;
  }

  const value = image.trim();

  // Already complete URL
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Browser image preview
  if (value.startsWith("blob:")) {
    return value;
  }

  // Local public assets
  if (
    value.startsWith("/images/") ||
    value.startsWith("/logo/") ||
    value.startsWith("/icons/")
  ) {
    return value;
  }

  const cleanPath = value.replace(/^\/+/, "");

  // Local mode
  if (isLocalMode) {
    return `/${cleanPath}`;
  }

  // Future backend images
  if (apiConfig.imageBaseUrl) {
    return `${apiConfig.imageBaseUrl}/${cleanPath}`;
  }

  return `/${cleanPath}`;
}

export default getImageUrl;