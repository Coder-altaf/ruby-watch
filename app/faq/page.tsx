import type { Metadata } from "next";

import FAQPage from "@/components/faq/FAQPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",

  description:
    "Find answers to frequently asked questions about Ruby Watch products, orders, payments, shipping, delivery, returns, refunds and customer accounts.",

  keywords: [
    "Ruby Watch FAQ",
    "Ruby Watch Help Centre",
    "Order Tracking",
    "Shipping Questions",
    "Return and Refund",
    "Customer Support",
  ],

  openGraph: {
    title: "Frequently Asked Questions | Ruby Watch",

    description:
      "Explore answers to common questions about shopping at Ruby Watch.",

    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <FAQPage />;
}