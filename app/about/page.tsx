import type { Metadata } from "next";

import AboutPage from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover Ruby Watch, owned by Mehboob Alam. Explore our brand story, mission, vision, values and collection of watches and lifestyle accessories.",

  keywords: [
    "Ruby Watch",
    "Mehboob Alam",
    "About Ruby Watch",
    "Watches",
    "Lifestyle Accessories",
    "Fashion Accessories",
  ],

  openGraph: {
    title: "About Us | Ruby Watch",
    description:
      "Discover the story, leadership and values behind Ruby Watch.",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <AboutPage />;
}