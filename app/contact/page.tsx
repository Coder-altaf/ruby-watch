import type { Metadata } from "next";

import ContactPage from "@/components/contact/ContactPage";

// ==========================================
// CONTACT PAGE SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Contact Us",

  description:
    "Connect with Ruby Watch for product enquiries, order assistance, shipping, returns, refunds and dedicated customer support through WhatsApp, phone and email.",

  keywords: [
    "Ruby Watch",
    "Ruby Watch Contact",
    "Ruby Watch Customer Support",
    "Ruby Watch WhatsApp Support",
    "Ruby Watch Help Centre",
    "Ruby Watch Store Location",
    "Ruby Watch Contact Number",
    "Order Assistance",
    "Product Enquiries",
    "Shipping and Delivery",
    "Returns and Refunds",
  ],

  // ========================================
  // SOCIAL MEDIA METADATA
  // ========================================

  openGraph: {
    title: "Contact Us | Ruby Watch",

    description:
      "Exceptional service. Personal attention. Connect with Ruby Watch for product enquiries, order assistance and customer support.",

    type: "website",

    siteName: "Ruby Watch",

    locale: "en_IN",
  },

  // ========================================
  // TWITTER METADATA
  // ========================================

  twitter: {
    card: "summary",

    title: "Contact Us | Ruby Watch",

    description:
      "Get in touch with Ruby Watch for shopping assistance and customer support.",
  },

  // ========================================
  // SEARCH ENGINE INDEXING
  // ========================================

  robots: {
    index: true,

    follow: true,

    googleBot: {
      index: true,
      follow: true,
    },
  },
};

// ==========================================
// CONTACT PAGE ROUTE
// ==========================================

export default function Page() {
  return <ContactPage />;
}
