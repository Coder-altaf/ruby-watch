import type { Metadata } from "next";

import CollectionPage from "@/components/collections/CollectionPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Exclusive Offers | Ruby Watch",

  description:
    "Discover exclusive discounts and special offers on watches, clocks, goggles, caps, belts, wallets, bags and lights at Ruby Watch.",

  openGraph: {
    title: "Exclusive Offers | Ruby Watch",

    description:
      "Shop premium lifestyle products at exciting discounted prices.",

    type: "website",
  },
};

// ==========================================
// DYNAMIC OFFERS PAGE
// ==========================================

export default function OffersPage() {
  return (
    <CollectionPage
      slug="exclusive-offers"
      pageSize={12}
      showFilters={true}
      showSorting={true}
      showSearch={true}
      showRelatedCollections={true}
      animated={true}
    />
  );
}