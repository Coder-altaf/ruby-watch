
import { siteConfig } from "@/config/site";

import { theme } from "@/config/theme";

import { trustBenefits } from "@/data/homepage";

import type { WebsiteSettings } from "@/types/settings";

// ==========================================
// RUBY WATCH WEBSITE SETTINGS
// ==========================================

export const websiteSettings: WebsiteSettings = {
  id: "settings-main",

  // ========================================
  // GENERAL SETTINGS
  // ========================================

  general: {
    name: siteConfig.name,

    shortName: siteConfig.shortName,

    tagline: siteConfig.tagline,

    description: siteConfig.description,

    logo: "/logo/logo.png",

    darkLogo: "/logo/logo.png",

    favicon: "/favicon.ico",

    currency: siteConfig.currency,

    currencySymbol: siteConfig.currencySymbol,

    locale: siteConfig.locale,

    timezone: "Asia/Kolkata",
  },

  // ========================================
  // CONTACT DETAILS
  // ========================================

  contact: {
    ...siteConfig.contact,
  },

  // ========================================
  // SOCIAL MEDIA
  // ========================================

  social: {
    ...siteConfig.social,
  },

  // ========================================
  // SHIPPING & DELIVERY SETTINGS
  // ========================================

  shipping: {
    // GENERAL DELIVERY CONFIGURATION

    isEnabled: true,

    defaultMethod: "standard",

    requirePincode: true,

    minimumOrderAmount: 0,

    // STANDARD DELIVERY CONFIGURATION

    freeShippingEnabled: true,

    freeShippingAbove:
      siteConfig.shipping.freeShippingAbove,

    defaultCharge:
      siteConfig.shipping.defaultCharge,

    chargeType: "fixed",

    estimatedDeliveryMin: 3,

    estimatedDeliveryMax: 7,

    // EXPRESS DELIVERY CONFIGURATION

    expressEnabled: true,

    expressCharge: 199,

    expressChargeType: "fixed",

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 3,

    expressFreeShippingEnabled: false,

    expressFreeShippingAbove: 0,

    expressCodEnabled: true,

    // CASH ON DELIVERY CONFIGURATION

    codEnabled: true,

    codCharge: 0,

    codMinOrderAmount: 0,

    codMaxOrderAmount: 10000,

    codRequirePincodeVerification: true,
  },

  // ========================================
  // WEBSITE FEATURES
  // ========================================

  features: {
    ...siteConfig.features,

    productSearch: true,

    recentlyViewed: true,

    coupons: true,

    orderTracking: true,
  },

  // ========================================
  // WEBSITE APPEARANCE
  // ========================================

  appearance: {
    primaryColor: theme.colors.primary,

    secondaryColor: theme.colors.black,

    accentColor: theme.colors.gold,

    backgroundColor: theme.colors.background,

    textColor: theme.colors.text,

    stickyHeader: true,

    showAnnouncementBar: true,

    showMegaMenu: true,

    showMobileBottomNav: true,

    enableAnimations: true,

    enableSmoothScroll: true,
  },

  // ========================================
  // ANNOUNCEMENT BAR
  // ========================================

  announcementBar: {
    enabled: true,

    autoplay: true,

    autoplayDelay: 4000,

    backgroundColor: "#800020",

    textColor: "#FFFFFF",
  },

  // ========================================
  // SEARCH ENGINE OPTIMIZATION
  // ========================================

  seo: {
    title: siteConfig.seo.title,

    description: siteConfig.seo.description,

    keywords: [...siteConfig.seo.keywords],

    siteUrl: "",

    ogImage: "/images/banners/hero-01.png",

    indexable: true,
  },

  // ========================================
  // FOOTER SETTINGS
  // ========================================

  footer: {
    description:
      "Discover premium watches and lifestyle accessories designed to complement every moment.",

    copyright:
      "Ruby Watch. All rights reserved.",

    showNewsletter: true,

    showSocialLinks: true,

    showPaymentMethods: false,

    paymentMethods: [],
  },

  // ========================================
  // TRUST BENEFITS
  // ========================================

  trustBenefits: trustBenefits.map((item) => ({
    ...item,
  })),

  // ========================================
  // MAINTENANCE MODE
  // ========================================

  maintenance: {
    enabled: false,

    title: "We'll Be Back Soon",

    message:
      "We are making improvements to your shopping experience.",
  },
};

// ==========================================
// DEFAULT SETTINGS EXPORT
// ==========================================

export default websiteSettings;
