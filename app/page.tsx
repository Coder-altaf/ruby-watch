import type { Metadata } from "next";

import HomePage from "@/components/home/HomePage";

import OrganizationSchema from "@/components/seo/OrganizationSchema";

import { seoConfig } from "@/config/seo";

import { createMetadata } from "@/lib/seo";

// ==========================================
// HOMEPAGE SEO METADATA
// ==========================================

export const metadata: Metadata = createMetadata({
  title: seoConfig.title,

  description: seoConfig.description,

  path: "/",

  image: seoConfig.ogImage,

  keywords: [...seoConfig.keywords],
});

// ==========================================
// HOMEPAGE ROUTE
// ==========================================

export default function Home() {
  return (
    <>
      {/* Organization & Website Structured Data */}

      <OrganizationSchema />

      {/* Main Homepage */}

      <HomePage
        animated={true}
        refreshInterval={60000}
      />
    </>
  );
}