import type {
  HomeSection,
  HomeSectionSettings,
  TrustBenefit,
} from "@/types/homepage";

// ==========================================
// DEFAULT PRODUCT SETTINGS
// ==========================================

export const defaultProductSettings: HomeSectionSettings = {
  limit: 8,

  columns: 4,
  tabletColumns: 3,
  mobileColumns: 2,

  showTitle: true,
  showDescription: true,
  showViewAll: true,

  showProductPrice: true,
  showProductRating: true,
  showAddToCart: true,
  showWishlist: true,

  balanceCategories: true,

  spacing: "small",
};

// ==========================================
// HOMEPAGE SECTIONS
// ==========================================

export const homepageSections: HomeSection[] = [
  // ========================================
  // 01. HERO SLIDER
  // ========================================

  {
    id: "home-001",

    name: "Hero Slider",
    slug: "hero",

    type: "hero",
    layout: "slider",
    theme: "dark",

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    settings: {
      autoplay: true,
      autoplayDelay: 6500,

      showArrows: true,
      showDots: true,

      fullWidth: true,
      spacing: "none",
    },

    isActive: true,
    sortOrder: 1,
  },

  // ========================================
  // 02. TRUST BENEFITS
  // ========================================

  {
    id: "home-002",

    name: "Trust & Service Benefits",
    slug: "trust-benefits",

    type: "trust-benefits",
    layout: "grid",
    theme: "ivory",

    backgroundColor: "#F5F1EC",
    textColor: "#171717",
    accentColor: "#A67C32",

    settings: {
      columns: 4,
      tabletColumns: 2,
      mobileColumns: 2,

      showTitle: false,
      showDescription: false,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 2,
  },

  // ========================================
  // 03. SHOP BY CATEGORY
  // ========================================

  {
    id: "home-003",

    name: "Shop By Category",
    slug: "shop-by-category",

    type: "categories",
    layout: "grid",
    theme: "ivory",

    subtitle: "EXPLORE YOUR STYLE",

    title: "Shop By Category",

    description:
      "Discover something special for every lifestyle.",

    buttonText: "View All Categories",

    buttonHref: "/categories",

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 8,
      tabletColumns: 4,
      mobileColumns: 2,

      showTitle: true,
      showDescription: true,
      showViewAll: true,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 3,
  },

  // ========================================
  // 04. MEN & WOMEN COLLECTIONS
  // ========================================

  {
    id: "home-004",

    name: "Men's & Women's Collections",

    slug: "lifestyle-collections",

    type: "collections",
    layout: "grid",
    theme: "ivory",

    collectionIds: [
      "collection-001",
      "collection-002",
    ],

    settings: {
      ...defaultProductSettings,

      limit: 4,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      showTitle: true,
      showDescription: true,
      showViewAll: true,

      showProductPrice: true,
      showProductRating: true,
      showAddToCart: true,
      showWishlist: true,

      balanceCategories: true,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 4,
  },

  // ========================================
  // 05. TRENDING PRODUCTS
  // ========================================

  {
    id: "home-005",

    name: "Trending Products",
    slug: "trending-products",

    type: "trending",
    layout: "grid",
    theme: "ivory",

    subtitle: "IN THE SPOTLIGHT",

    title: "Trending Now",

    description:
      "Discover styles that are making a statement.",

    buttonText: "View All Trending",

    buttonHref: "/collections/trending",

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 5,
  },

  // ========================================
  // 06. NEW ARRIVALS
  // ========================================

  {
    id: "home-006",

    name: "New Arrivals",
    slug: "new-arrivals",

    type: "new-arrivals",
    layout: "grid",
    theme: "light",

    subtitle: "FRESHLY CURATED",

    title: "New Arrivals",

    description:
      "Meet the newest additions to our lifestyle collection.",

    buttonText: "Explore New Arrivals",

    buttonHref: "/new-arrivals",

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 6,
  },

  // ========================================
  // 07. BEST SELLERS
  // ========================================

  {
    id: "home-007",

    name: "Best Sellers",
    slug: "best-sellers",

    type: "best-sellers",
    layout: "grid",
    theme: "ivory",

    subtitle: "THE SIGNATURE PICKS",

    title: "Best Sellers",

    description:
      "Explore our selected bestselling styles.",

    buttonText: "View All Best Sellers",

    buttonHref: "/collections/best-sellers",

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 7,
  },

  // ========================================
  // 08. FEATURED PRODUCTS
  // ========================================

  {
    id: "home-008",

    name: "Featured Products",
    slug: "featured-products",

    type: "featured-products",
    layout: "carousel",
    theme: "light",

    subtitle: "HANDPICKED FOR YOU",

    title: "Featured Products",

    description:
      "A carefully selected collection of timeless styles.",

    buttonText: "Explore Products",

    buttonHref: "/products",

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      autoplay: false,
      showArrows: true,
      showDots: false,

      spacing: "small",
    },

    isActive: false,
    sortOrder: 8,
  },

  // ========================================
  // 09. FEATURED BRANDS
  // ========================================

  {
    id: "home-009",

    name: "Featured Brands",
    slug: "featured-brands",

    type: "brands",
    layout: "carousel",
    theme: "dark",

    subtitle: "DISCOVER THE NAMES",

    title: "Shop By Brand",

    buttonText: "Explore All Brands",

    buttonHref: "/brands",

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    settings: {
      limit: 12,

      columns: 6,
      tabletColumns: 4,
      mobileColumns: 2,

      autoplay: true,
      autoplayDelay: 3500,

      showArrows: true,
      showTitle: true,
      showViewAll: true,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 9,
  },

  // ========================================
  // 10. PROMOTIONAL BANNERS
  // ========================================

  {
    id: "home-010",

    name: "Promotional Banners",
    slug: "promotional-banners",

    type: "promotional-banners",
    layout: "split",
    theme: "ivory",

    settings: {
      limit: 2,

      columns: 2,
      tabletColumns: 2,
      mobileColumns: 1,

      showTitle: false,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 10,
  },

  // ========================================
  // 11. FLASH SALE
  // ========================================

  {
    id: "home-011",

    name: "Flash Sale",
    slug: "flash-sale",

    type: "flash-sale",
    layout: "grid",
    theme: "ruby",

    subtitle: "LIMITED TIME ONLY",

    title: "Flash Sale",

    description:
      "Discover special savings on selected products.",

    buttonText: "Shop Offers",

    buttonHref: "/offers",

    backgroundColor: "#800020",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    filters: {
      minDiscount: 30,
      availability: "in-stock",
    },

    settings: {
      ...defaultProductSettings,

      limit: 8,

      columns: 4,
      tabletColumns: 3,
      mobileColumns: 2,

      spacing: "small",
    },

    isActive: false,
    sortOrder: 11,
  },

  // ========================================
  // 12. CUSTOMER REVIEWS
  // ========================================

  {
    id: "home-012",

    name: "Customer Reviews",
    slug: "customer-reviews",

    type: "reviews",
    layout: "carousel",
    theme: "ivory",

    subtitle: "CUSTOMER EXPERIENCES",

    title: "What Our Customers Say",

    settings: {
      limit: 6,

      columns: 3,
      tabletColumns: 2,
      mobileColumns: 1,

      autoplay: true,
      autoplayDelay: 5000,

      showArrows: true,
      showDots: true,

      showTitle: true,

      spacing: "small",
    },

    isActive: false,
    sortOrder: 12,
  },

  // ========================================
  // 13. NEWSLETTER
  // ========================================

  {
    id: "home-013",

    name: "Newsletter",
    slug: "newsletter",

    type: "newsletter",
    layout: "full-width",
    theme: "ivory",

    subtitle: "JOIN THE RUBY CLUB",

    title: "Stay Ahead of Style",

    description:
      "Subscribe for new collections, exclusive offers and style updates.",

    buttonText: "Subscribe",

    backgroundColor: "#F5F1EC",
    textColor: "#171717",
    accentColor: "#800020",

    settings: {
      showTitle: true,
      showDescription: true,

      fullWidth: true,

      spacing: "small",
    },

    isActive: true,
    sortOrder: 13,
  },
];

// ==========================================
// TRUST BENEFITS
// ==========================================

export const trustBenefits: TrustBenefit[] = [
  {
    id: "benefit-001",

    title: "Fast Delivery",

    description: "Convenient doorstep delivery",

    icon: "delivery",

    isActive: true,

    sortOrder: 1,
  },

  {
    id: "benefit-002",

    title: "Secure Payment",

    description: "Safe checkout experience",

    icon: "security",

    isActive: true,

    sortOrder: 2,
  },

  {
    id: "benefit-003",

    title: "Genuine Products",

    description: "Quality you can trust",

    icon: "quality",

    isActive: true,

    sortOrder: 3,
  },

  {
    id: "benefit-004",

    title: "Easy Returns",

    description: "On eligible products",

    icon: "return",

    isActive: true,

    sortOrder: 4,
  },
];

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default homepageSections;
