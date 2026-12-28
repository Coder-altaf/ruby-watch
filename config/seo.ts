import { siteConfig } from "@/config/site";
import { websiteSettings } from "@/data/settings";

// ==========================================
// SITE URL CONFIGURATION
// ==========================================

function getSiteUrl(): string {
  const value = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    websiteSettings.seo.siteUrl ||
    ""
  ).trim();

  if (!value) return "";

  try {
    const url = new URL(value);

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.origin;
  } catch {
    return "";
  }
}

// ==========================================
// SEO CONFIGURATION
// ==========================================

const siteUrl = getSiteUrl();

export const seoConfig = {
  siteName: siteConfig.name,

  siteUrl,

  title: websiteSettings.seo.title,

  description: websiteSettings.seo.description,

  keywords: [...websiteSettings.seo.keywords],

  locale: "en_IN",

  language: "en-IN",

  currency: websiteSettings.general.currency,

  logo: websiteSettings.general.logo,

  ogImage: websiteSettings.seo.ogImage,

  indexable:
    Boolean(siteUrl) &&
    websiteSettings.seo.indexable,

  owner: "Mehboob Alam",
};

export default seoConfig;