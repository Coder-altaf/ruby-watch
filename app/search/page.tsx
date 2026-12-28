import type { Metadata } from "next";

import SearchPage from "@/components/search/SearchPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Search Products | Ruby Watch",

  description:
    "Search premium watches, clocks, sunglasses, caps, belts, wallets, bags and lights at Ruby Watch.",

  robots: {
    index: false,
    follow: true,
  },
};

// ==========================================
// SEARCH ROUTE
// ==========================================

export default function Page() {
  return <SearchPage />;
}
