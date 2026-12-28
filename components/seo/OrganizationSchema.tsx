import JsonLd from "./JsonLd";

import { seoConfig } from "@/config/seo";
import { absoluteUrl } from "@/lib/seo";
import { websiteSettings } from "@/data/settings";

export default function OrganizationSchema() {
  if (!seoConfig.siteUrl) return null;

  const logo = absoluteUrl(seoConfig.logo);

  const contact = websiteSettings.contact;

  const socialLinks = Object.values(
    websiteSettings.social
  )
    .filter((url) => /^https?:\/\//i.test(url))
    .map(absoluteUrl)
    .filter(Boolean);

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",

        "@graph": [
          {
            "@type": "Organization",

            "@id": `${seoConfig.siteUrl}/#organization`,

            name: seoConfig.siteName,

            url: seoConfig.siteUrl,

            description: seoConfig.description,

            ...(logo
              ? { logo }
              : {}),

            ...(contact.email
              ? { email: contact.email }
              : {}),

            ...(contact.phone
              ? { telephone: contact.phone }
              : {}),

            ...(socialLinks.length
              ? { sameAs: socialLinks }
              : {}),
          },

          {
            "@type": "WebSite",

            "@id": `${seoConfig.siteUrl}/#website`,

            name: seoConfig.siteName,

            url: seoConfig.siteUrl,

            description: seoConfig.description,

            inLanguage: seoConfig.language,

            publisher: {
              "@id": `${seoConfig.siteUrl}/#organization`,
            },
          },
        ],
      }}
    />
  );
}