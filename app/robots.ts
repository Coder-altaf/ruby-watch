import type { MetadataRoute } from "next";

import { seoConfig } from "@/config/seo";
import { absoluteUrl } from "@/lib/seo";

// ==========================================
// ROBOTS CONFIGURATION
// ==========================================

export default function robots():
  MetadataRoute.Robots {
  if (!seoConfig.indexable) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",

      allow: "/",

      disallow: [
        "/api/",
        "/admin",
      ],
    },

    sitemap: absoluteUrl("/sitemap.xml"),

    host: seoConfig.siteUrl,
  };
}