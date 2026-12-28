import type { Metadata } from "next";

import BestSellersPage from "@/components/collections/BestSellersPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Best Sellers | Ruby Watch",

  description:
    "Shop bestselling watches, clocks, goggles, caps, belts, wallets, bags and lights at Ruby Watch.",

  openGraph: {
    title: "Best Sellers | Ruby Watch",

    description:
      "Discover our most popular watches and premium lifestyle accessories.",

    type: "website",
  },
};

// ==========================================
// BEST SELLERS ROUTE
// ==========================================

export default function Page() {
  return (
    <BestSellersPage
      slug="best-sellers"
      pageSize={12}
      showFilters={true}
      showSorting={true}
      showSearch={true}
      showRelatedCollections={true}
      animated={true}
    />
  );
}