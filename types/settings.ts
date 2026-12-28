
import type { TrustBenefit } from "./homepage";

// ==========================================
// DELIVERY METHOD TYPES
// ==========================================

export type DeliveryMethod = "standard" | "express";

export type ShippingMethod = DeliveryMethod;

export type ShippingChargeType = "fixed" | "percentage";

// ==========================================
// SHIPPING SETTINGS
// ==========================================

export interface ShippingSettings {
  // General configuration

  isEnabled?: boolean;

  defaultMethod?: DeliveryMethod;

  requirePincode?: boolean;

  minimumOrderAmount?: number;

  // Standard delivery

  freeShippingEnabled: boolean;

  freeShippingAbove: number;

  defaultCharge: number;

  chargeType?: ShippingChargeType;

  estimatedDeliveryMin: number;

  estimatedDeliveryMax: number;

  // Express delivery

  expressEnabled?: boolean;

  expressCharge?: number;

  expressChargeType?: ShippingChargeType;

  expressEstimatedDeliveryMin?: number;

  expressEstimatedDeliveryMax?: number;

  expressFreeShippingEnabled?: boolean;

  expressFreeShippingAbove?: number;

  expressCodEnabled?: boolean;

  // Cash on delivery

  codEnabled: boolean;

  codCharge: number;

  codMinOrderAmount?: number;

  codMaxOrderAmount?: number | null;

  codRequirePincodeVerification?: boolean;
}

// ==========================================
// GENERAL SETTINGS
// ==========================================

export interface GeneralSettings {
  name: string;

  shortName: string;

  tagline: string;

  description: string;

  logo: string;

  darkLogo?: string;

  favicon: string;

  currency: string;

  currencySymbol: string;

  locale: string;

  timezone: string;
}

// ==========================================
// CONTACT SETTINGS
// ==========================================

export interface ContactSettings {
  email: string;

  phone: string;

  whatsapp: string;

  address: string;

  businessHours: string;

  googleMapsUrl: string;

  whatsappMessage: string;
}

// ==========================================
// SOCIAL MEDIA SETTINGS
// ==========================================

export interface SocialSettings {
  instagram: string;

  facebook: string;

  youtube: string;

  pinterest: string;

  linkedin: string;

  x: string;
}

// ==========================================
// FEATURE SETTINGS
// ==========================================

export interface FeatureSettings {
  wishlist: boolean;

  cart: boolean;

  quickView: boolean;

  productReviews: boolean;

  notifyMe: boolean;

  guestCheckout: boolean;

  newsletter: boolean;

  productSearch: boolean;

  recentlyViewed: boolean;

  coupons: boolean;

  orderTracking: boolean;

  whatsappButton: boolean;
}

// ==========================================
// APPEARANCE SETTINGS
// ==========================================

export interface AppearanceSettings {
  primaryColor: string;

  secondaryColor: string;

  accentColor: string;

  backgroundColor: string;

  textColor: string;

  stickyHeader: boolean;

  showAnnouncementBar: boolean;

  showMegaMenu: boolean;

  showMobileBottomNav: boolean;

  enableAnimations: boolean;

  enableSmoothScroll: boolean;
}

// ==========================================
// ANNOUNCEMENT BAR SETTINGS
// ==========================================

export interface AnnouncementBarSettings {
  enabled: boolean;

  autoplay: boolean;

  autoplayDelay: number;

  backgroundColor: string;

  textColor: string;
}

// ==========================================
// SEO SETTINGS
// ==========================================

export interface SEOSettings {
  title: string;

  description: string;

  keywords: string[];

  siteUrl: string;

  ogImage: string;

  indexable: boolean;
}

// ==========================================
// FOOTER SETTINGS
// ==========================================

export interface FooterSettings {
  description: string;

  copyright: string;

  showNewsletter: boolean;

  showSocialLinks: boolean;

  showPaymentMethods: boolean;

  paymentMethods: string[];
}

// ==========================================
// MAINTENANCE SETTINGS
// ==========================================

export interface MaintenanceSettings {
  enabled: boolean;

  title: string;

  message: string;
}

// ==========================================
// COMPLETE WEBSITE SETTINGS
// ==========================================

export interface WebsiteSettings {
  id: string;

  general: GeneralSettings;

  contact: ContactSettings;

  social: SocialSettings;

  shipping: ShippingSettings;

  features: FeatureSettings;

  appearance: AppearanceSettings;

  announcementBar: AnnouncementBarSettings;

  seo: SEOSettings;

  footer: FooterSettings;

  trustBenefits: TrustBenefit[];

  maintenance: MaintenanceSettings;

  updatedAt?: string;
}

// ==========================================
// WEBSITE SETTINGS UPDATE
// ==========================================

export type WebsiteSettingsUpdate = {
  [K in Exclude<
    keyof WebsiteSettings,
    "id" | "updatedAt"
  >]?: WebsiteSettings[K] extends unknown[]
    ? WebsiteSettings[K]
    : Partial<WebsiteSettings[K]>;
};

// ==========================================
// SHIPPING SETTINGS UPDATE
// ==========================================

export type ShippingSettingsUpdate =
  Partial<ShippingSettings>;

// ==========================================
// DELIVERY SETTINGS ALIAS
// ==========================================

export type DeliverySettings = ShippingSettings;
