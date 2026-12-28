import type { Banner } from "@/types/banner";
import { categories } from "@/data/categories";

// ==========================================
// HERO SLIDER BANNERS
// ==========================================

export const heroBanners: Banner[] = [
  {
    id: "banner-hero-001",

    title: "Beyond Time.",
    titleSecond: "Beyond Ordinary.",

    subtitle: "THE SIGNATURE COLLECTION",

    description:
      "Discover exceptional timepieces crafted for those who appreciate timeless elegance.",

    image: "/images/banners/hero-01.png",

    alt: "Ruby Watch signature collection",

    buttonText: "Explore Collection",
    href: "/watches",

    secondaryButtonText: "Shop Watches",
    secondaryHref: "/watches",

    position: "hero",

    textAlign: "left",

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    sortOrder: 1,
  },

  {
    id: "banner-hero-002",

    title: "Built for Style.",
    titleSecond: "Made for You.",

    subtitle: "THE MEN'S COLLECTION",

    description:
      "Discover bold designs and premium accessories that complement your personality.",

    image: "/images/banners/hero-02.png",

    alt: "Ruby Watch men's collection",

    buttonText: "Explore Men",
    href: "/collections/men",

    secondaryButtonText: "Shop Now",
    secondaryHref: "/products",

    position: "hero",

    textAlign: "left",

    backgroundColor: "#171717",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    sortOrder: 2,
  },

  {
    id: "banner-hero-003",

    title: "Elegance in",
    titleSecond: "Every Moment.",

    subtitle: "THE WOMEN'S COLLECTION",

    description:
      "Celebrate your individuality with sophisticated watches and beautiful lifestyle accessories.",

    image: "/images/banners/hero-03.png",

    alt: "Ruby Watch women's collection",

    buttonText: "Explore Women",
    href: "/collections/women",

    secondaryButtonText: "Shop Now",
    secondaryHref: "/products",

    position: "hero",

    textAlign: "left",

    backgroundColor: "#590016",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    sortOrder: 3,
  },
];

// ==========================================
// CATEGORY BANNERS
// ==========================================

export const categoryBanners: Banner[] =
  categories.map((category) => ({
    id: `banner-${category.slug}-001`,

    categoryId: category.id,

    title: category.bannerTitle || category.name,

    subtitle: category.subtitle,

    description:
      category.bannerDescription ||
      category.description,

    image: category.banner,

    alt: `${category.name} collection`,

    buttonText: "Explore Collection",

    href: `/${category.slug}`,

    position: "category",

    textAlign: "left",

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,

    sortOrder: category.sortOrder,
  }));

// ==========================================
// COLLECTION BANNERS
// ==========================================

export const collectionBanners: Banner[] = [
  {
    id: "banner-collection-001",

    title: "Men's",
    titleSecond: "Collection",

    subtitle: "THE CLASSIC EDIT",

    description: "Bold. Classic. Timeless.",

    image: "/images/collections/men-collection.png",

    alt: "Men's premium collection",

    buttonText: "Shop Now",
    href: "/collections/men",

    position: "collection",

    textAlign: "right",

    backgroundColor: "#111111",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    sortOrder: 1,
  },

  {
    id: "banner-collection-002",

    title: "Women's",
    titleSecond: "Collection",

    subtitle: "THE ELEGANCE EDIT",

    description: "Elegant. Trendy. Stylish.",

    image: "/images/collections/women-collection.png",

    alt: "Women's premium collection",

    buttonText: "Shop Now",
    href: "/collections/women",

    position: "collection",

    textAlign: "right",

    backgroundColor: "#592D29",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    sortOrder: 2,
  },
];

// ==========================================
// PROMOTIONAL BANNERS
// ==========================================

export const promotionalBanners: Banner[] = [
  {
    id: "banner-promotion-001",

    title: "New Arrivals",

    subtitle: "DISCOVER WHAT'S NEW",

    description: "Latest styles just for you.",

    image: "/images/banners/new-arrivals.png",

    alt: "Ruby Watch new arrivals",

    buttonText: "Explore Now",
    href: "/new-arrivals",

    position: "promotion",

    textAlign: "left",

    backgroundColor: "#352219",
    textColor: "#FFFFFF",
    accentColor: "#F2D184",

    isActive: true,
    sortOrder: 1,
  },

  {
    id: "banner-promotion-002",

    title: "Exclusive Offers",

    subtitle: "LIMITED TIME COLLECTION",

    description:
      "Discover exclusive deals on selected items.",

    image: "/images/banners/exclusive-offers.png",

    alt: "Ruby Watch exclusive offers",

    buttonText: "Shop Offers",
    href: "/offers",

    position: "promotion",

    textAlign: "left",

    backgroundColor: "#590016",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    sortOrder: 2,
  },
];

// ==========================================
// MEGA MENU BANNERS
// ==========================================

export const megaMenuBanners: Banner[] = [
  {
    id: "banner-megamenu-001",

    title: "Timeless Luxury.",

    subtitle: "THE PREMIUM EDIT",

    description: "Discover your signature style.",

    image: "/images/banners/mega-menu.png",

    alt: "Ruby Watch premium collection",

    buttonText: "Explore Now",
    href: "/watches",

    position: "mega-menu",

    textAlign: "left",

    backgroundColor: "#0D0D0D",
    textColor: "#FFFFFF",
    accentColor: "#D4A64E",

    isActive: true,
    sortOrder: 1,
  },
];

// ==========================================
// COMBINE ALL BANNERS
// ==========================================

export const allBanners: Banner[] = [
  ...heroBanners,
  ...categoryBanners,
  ...collectionBanners,
  ...promotionalBanners,
  ...megaMenuBanners,
];

export default allBanners;
