import type { Metadata } from "next";

import CollectionsPage from "@/components/collections/CollectionsPage";

import { createMetadata } from "@/lib/seo";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = createMetadata({
  title: "Shop Collections",

  description:
    "Explore premium watches, clocks, goggles, caps, belts, wallets, bags and lights at Ruby Watch.",

  path: "/collections",

  keywords: [
    "Ruby Watch Collections",
    "Men's Collection",
    "Women's Collection",
    "New Arrivals",
    "Best Sellers",
    "Premium Collection",
  ],
});

// ==========================================
// ALL COLLECTIONS ROUTE
// ==========================================

export default function Page() {
  return <CollectionsPage />;
}
