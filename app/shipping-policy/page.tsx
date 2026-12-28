import type { Metadata } from "next";
import ShippingPolicy from "@/components/policies/ShippingPolicy";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "Learn about Ruby Watch shipping charges, standard delivery, express delivery, free shipping and order tracking.",
  keywords: [
    "Ruby Watch Shipping Policy",
    "Delivery Charges",
    "Free Shipping",
    "Express Delivery",
    "Order Tracking",
  ],
  openGraph: {
    title: "Shipping Policy | Ruby Watch",
    description: "Explore our shipping and delivery information.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <ShippingPolicy />;
}