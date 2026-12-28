import type { Metadata } from "next";
import ReturnPolicy from "@/components/policies/ReturnPolicy";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "Learn about Ruby Watch product returns, refund eligibility, cancellations, replacements and refund procedures.",
  keywords: [
    "Ruby Watch Return Policy",
    "Refund Policy",
    "Product Returns",
    "Order Cancellation",
    "Product Replacement",
  ],
  openGraph: {
    title: "Return & Refund Policy | Ruby Watch",
    description:
      "Understand our product return and refund procedures.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <ReturnPolicy />;
}