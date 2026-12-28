import type { Metadata } from "next";

import NewArrivalsPage from "@/components/collections/NewArrivalsPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "New Arrivals | Ruby Watch",

  description:
    "Discover the latest watches, clocks, goggles, caps, belts, wallets, bags and lights at Ruby Watch.",

  openGraph: {
    title: "New Arrivals | Ruby Watch",

    description:
      "Explore the latest additions to our premium lifestyle collection.",

    type: "website",
  },
};

// ==========================================
// NEW ARRIVALS ROUTE
// ==========================================

export default function Page() {
  return (
    <NewArrivalsPage
      slug="new-arrivals"
      pageSize={12}
      showFilters={true}
      showSorting={true}
      showSearch={true}
      showRelatedCollections={true}
      animated={true}
    />
  );
}
