import JsonLd from "./JsonLd";

import { seoConfig } from "@/config/seo";
import { absoluteUrl } from "@/lib/seo";

interface BreadcrumbItem {
  name: string;
  href: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export default function BreadcrumbSchema({
  items,
}: BreadcrumbSchemaProps) {
  if (
    !seoConfig.siteUrl ||
    !items.length
  ) {
    return null;
  }

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",

        "@type": "BreadcrumbList",

        itemListElement: items.map(
          (item, index) => ({
            "@type": "ListItem",

            position: index + 1,

            name: item.name,

            item: absoluteUrl(item.href),
          })
        ),
      }}
    />
  );
}