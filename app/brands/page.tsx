import type { Metadata } from "next";

import BrandsPage from "@/components/brands/BrandsPage";

export const metadata: Metadata = {
  title: "Explore Premium Brands | Ruby Watch",

  description:
    "Explore premium watches, clocks, goggles, caps, belts, wallets, bags and lighting brands at Ruby Watch.",

  keywords: [
    "Ruby Watch",
    "Premium Brands",
    "Watch Brands",
    "Fashion Accessories",
    "Lifestyle Brands",
  ],

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "Explore Premium Brands | Ruby Watch",

    description:
      "Discover your favourite brands and explore their premium collections.",

    type: "website",
  },
};

export default function Page() {
  return <BrandsPage />;
}
