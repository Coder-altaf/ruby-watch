
export const siteConfig = {
  name: "Ruby Watch",

  shortName: "RUBY",

  tagline: "Time Meets Style",

  description:
    "Discover premium watches, clocks, goggles, caps, belts, wallets, bags, lights and lifestyle accessories at Ruby Watch.",

  currency: "INR",

  currencySymbol: "₹",

  locale: "en-IN",

  // ========================================
  // CONTACT CONFIGURATION
  // ========================================

  contact: {
    email:
      process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",

    phone:
      process.env.NEXT_PUBLIC_CONTACT_PHONE || "",

    whatsapp:
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",

    address:
      process.env.NEXT_PUBLIC_STORE_ADDRESS || "",

    businessHours:
      process.env.NEXT_PUBLIC_BUSINESS_HOURS || "",

    googleMapsUrl:
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || "",

    whatsappMessage:
      "Hello Ruby Watch, I need some assistance.",
  },

  // ========================================
  // SOCIAL MEDIA CONFIGURATION
  // ========================================

  social: {
    instagram:
      process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",

    facebook:
      process.env.NEXT_PUBLIC_FACEBOOK_URL || "",

    youtube:
      process.env.NEXT_PUBLIC_YOUTUBE_URL || "",

    pinterest:
      process.env.NEXT_PUBLIC_PINTEREST_URL || "",

    linkedin:
      process.env.NEXT_PUBLIC_LINKEDIN_URL || "",

    x:
      process.env.NEXT_PUBLIC_X_URL || "",
  },

  // ========================================
  // SHIPPING CONFIGURATION
  // ========================================

  shipping: {
    freeShippingAbove: 999,

    defaultCharge: 99,
  },

  // ========================================
  // WEBSITE FEATURES
  // ========================================

  features: {
    wishlist: true,

    cart: true,

    quickView: true,

    productReviews: true,

    notifyMe: true,

    guestCheckout: true,

    newsletter: true,

    whatsappButton: true,
  },

  // ========================================
  // SEO CONFIGURATION
  // ========================================

  seo: {
    title:
      "Ruby Watch | Premium Watches & Lifestyle Accessories",

    description:
      "Shop premium watches and lifestyle accessories. Discover timeless designs, elegant collections and exclusive offers.",

    keywords: [
      "Ruby Watch",
      "Premium Watches",
      "Luxury Watches",
      "Clocks",
      "Goggles",
      "Caps",
      "Belts",
      "Wallets",
      "Bags",
      "Lights",
      "Lifestyle Accessories",
    ],
  },
} as const;

export default siteConfig;
