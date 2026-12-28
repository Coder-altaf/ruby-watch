import JsonLd from "./JsonLd";

import { seoConfig } from "@/config/seo";

import {
  absoluteUrl,
  seoPaths,
} from "@/lib/seo";

import type { Product } from "@/types/product";

interface ProductSchemaProps {
  product: Product;
}

export default function ProductSchema({
  product,
}: ProductSchemaProps) {
  if (
    !seoConfig.siteUrl ||
    !product.isActive
  ) {
    return null;
  }

  const images = [
    ...new Set([
      product.image,
      ...(product.images ?? []),
    ]),
  ]
    .filter(Boolean)
    .map(absoluteUrl)
    .filter(Boolean);

  const productUrl = absoluteUrl(
    seoPaths.product(product.slug)
  );

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",

        "@type": "Product",

        "@id": `${productUrl}#product`,

        url: productUrl,

        name: product.name,

        description:
          product.seoDescription ||
          product.shortDescription ||
          product.description,

        sku: product.sku,

        ...(images.length
          ? { image: images }
          : {}),

        ...(product.brand
          ? {
              brand: {
                "@type": "Brand",

                name: product.brand,
              },
            }
          : {}),
      }}
    />
  );
}