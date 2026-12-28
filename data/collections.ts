import type { Collection } from "@/types/collection";

export const collections: Collection[] = [
  // =====================================
  // 1. MEN'S COLLECTION
  // =====================================
  {
    id: "collection-001",

    name: "Men's Collection",
    slug: "men",

    title: "Men's",
    titleSecond: "Collection",
    subtitle: "THE CLASSIC EDIT",

    description: "Bold. Classic. Timeless.",

    image: "/images/collections/men-collection.png",
    banner: "/images/banners/collections/men-banner.png",

    buttonText: "Shop Now",

    type: "automatic",

    productIds: [],

    rules: {
      genders: ["Men", "Unisex"],
    },

    backgroundColor: "#111111",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 1,

    seoTitle: "Men's Collection",
    seoDescription:
      "Explore premium watches and lifestyle accessories for men.",
  },

  // =====================================
  // 2. WOMEN'S COLLECTION
  // =====================================
  {
    id: "collection-002",

    name: "Women's Collection",
    slug: "women",

    title: "Women's",
    titleSecond: "Collection",
    subtitle: "THE ELEGANCE EDIT",

    description: "Elegant. Trendy. Stylish.",

    image: "/images/collections/women-collection.png",
    banner: "/images/banners/collections/women-banner.png",

    buttonText: "Shop Now",

    type: "automatic",

    productIds: [],

    rules: {
      genders: ["Women", "Unisex"],
    },

    backgroundColor: "#592D29",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 2,

    seoTitle: "Women's Collection",
    seoDescription:
      "Discover elegant watches and fashion accessories for women.",
  },

  // =====================================
  // 3. KIDS COLLECTION
  // =====================================
  {
    id: "collection-003",

    name: "Kids Collection",
    slug: "kids",

    title: "Kids",
    titleSecond: "Collection",
    subtitle: "LITTLE STARS",

    description:
      "Fun styles for little personalities.",

    image: "/images/collections/kids-collection.png",
    banner: "/images/banners/collections/kids-banner.png",

    buttonText: "Explore Collection",

    type: "automatic",

    productIds: [],

    rules: {
      genders: ["Kids"],
    },

    backgroundColor: "#F5F1EC",
    textColor: "#171717",
    accentColor: "#800020",

    isActive: false,
    showOnHomepage: false,
    showInNavbar: false,

    sortOrder: 3,

    seoTitle: "Kids Collection",
    seoDescription:
      "Discover watches and accessories for kids.",
  },

  // =====================================
  // 4. NEW ARRIVALS
  // =====================================
  {
    id: "collection-004",

    name: "New Arrivals",
    slug: "new-arrivals",

    title: "New",
    titleSecond: "Arrivals",
    subtitle: "JUST LANDED",

    description:
      "Discover the latest additions to our collection.",

    image: "/images/collections/new-arrivals.png",
    banner: "/images/banners/new-arrivals.png",

    buttonText: "Explore Now",

    type: "automatic",

    productIds: [],

    rules: {
      flags: ["isNewArrival"],
      sort: "newest",
    },

    backgroundColor: "#352219",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 4,

    seoTitle: "New Arrivals",
    seoDescription:
      "Shop the latest watches and lifestyle accessories.",
  },

  // =====================================
  // 5. BEST SELLERS
  // =====================================
  {
    id: "collection-005",

    name: "Best Sellers",
    slug: "best-sellers",

    title: "Best",
    titleSecond: "Sellers",
    subtitle: "CUSTOMER FAVORITES",

    description:
      "Explore our selected bestselling styles.",

    image: "/images/collections/best-sellers.png",
    banner: "/images/banners/collections/best-sellers-banner.png",

    buttonText: "Shop Best Sellers",

    type: "automatic",

    productIds: [],

    rules: {
      flags: ["isBestSeller"],
      sort: "best-selling",
    },

    backgroundColor: "#171717",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 5,

    seoTitle: "Best Sellers",
    seoDescription:
      "Discover our bestselling lifestyle products.",
  },

  // =====================================
  // 6. TRENDING PRODUCTS
  // =====================================
  {
    id: "collection-006",

    name: "Trending Products",
    slug: "trending",

    title: "Trending",
    titleSecond: "Now",
    subtitle: "IN THE SPOTLIGHT",

    description:
      "Stay ahead with the latest lifestyle trends.",

    image: "/images/collections/trending.png",
    banner: "/images/banners/collections/trending-banner.png",

    buttonText: "Shop Trending",

    type: "automatic",

    productIds: [],

    rules: {
      flags: ["isTrending"],
    },

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 6,

    seoTitle: "Trending Products",
    seoDescription:
      "Explore trending watches, bags and fashion accessories.",
  },

  // =====================================
  // 7. PREMIUM COLLECTION
  // =====================================
  {
    id: "collection-007",

    name: "Premium Collection",
    slug: "premium",

    title: "Premium",
    titleSecond: "Collection",
    subtitle: "BEYOND ORDINARY",

    description:
      "Exceptional style for exceptional moments.",

    image: "/images/collections/premium.png",
    banner: "/images/banners/collections/premium-banner.png",

    buttonText: "Discover Luxury",

    type: "automatic",

    productIds: [],

    rules: {
      minPrice: 2500,
      sort: "price-high",
    },

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    showOnHomepage: false,
    showInNavbar: true,

    sortOrder: 7,

    seoTitle: "Premium Collection",
    seoDescription:
      "Discover our premium lifestyle collection.",
  },

  // =====================================
  // 8. EXCLUSIVE OFFERS
  // =====================================
  {
    id: "collection-008",

    name: "Exclusive Offers",
    slug: "exclusive-offers",

    title: "Exclusive",
    titleSecond: "Offers",
    subtitle: "SPECIAL SAVINGS",

    description:
      "Discover exclusive deals on selected products.",

    image: "/images/collections/exclusive-offers.png",
    banner: "/images/banners/exclusive-offers.png",

    buttonText: "Shop Offers",

    type: "automatic",

    productIds: [],

    rules: {
      minDiscount: 20,
    },

    backgroundColor: "#590016",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 8,

    seoTitle: "Exclusive Offers",
    seoDescription:
      "Save on selected watches and lifestyle accessories.",
  },

  // =====================================
  // 9. FEATURED PRODUCTS
  // =====================================
  {
    id: "collection-009",

    name: "Featured Products",
    slug: "featured",

    title: "Featured",
    titleSecond: "Products",
    subtitle: "HANDPICKED FOR YOU",

    description:
      "Discover our handpicked selection of premium watches and lifestyle accessories.",

    image: "/images/collections/featured.png",
    banner: "/images/banners/collections/featured-banner.png",

    buttonText: "Explore Collection",

    type: "automatic",

    productIds: [],

    rules: {
      flags: ["isFeatured"],
      sort: "featured",
    },

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    showOnHomepage: true,
    showInNavbar: true,

    sortOrder: 9,

    seoTitle: "Featured Products",
    seoDescription:
      "Shop handpicked premium watches and lifestyle accessories at Ruby Watch.",
  },
];

// =====================================
// EXPORTS
// =====================================

export const allCollections = collections;

export default collections;