import type { Metadata } from "next";

import CollectionPage from "@/components/collections/CollectionPage";

export const metadata: Metadata = {
  title: "Trending Products | Ruby Watch",

  description:
    "Discover trending watches and premium lifestyle accessories at Ruby Watch.",

  openGraph: {
    title: "Trending Products | Ruby Watch",
    description:
      "Explore the latest trending products across all categories.",
    type: "website",
  },
};

export default function TrendingPage() {
  return (
    <CollectionPage
      slug="trending"
      pageSize={12}
      showFilters={true}
      showSorting={true}
      showSearch={true}
      showRelatedCollections={true}
      animated={true}
    />
  );
}