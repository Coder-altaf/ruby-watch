import type { Metadata } from "next";

import WishlistPage from "@/components/wishlist/WishlistPage";

export const metadata: Metadata = {
  title: "My Wishlist | Ruby Watch",

  description:
    "Explore your favourite watches, bags, accessories and premium products saved in your Ruby Watch wishlist.",

  robots: {
    index: false,
    follow: true,
  },
};

export default function Page() {
  return <WishlistPage />;
}