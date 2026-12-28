import type { Brand } from "@/types/brand";

export const brands: Brand[] = [
  {
    id: "brand-001",
    name: "Titan",
    slug: "titan",

    logo: "/images/brands/titan.png",
    banner: "/images/brands/titan-banner.png",

    description:
      "Discover timeless watches and elegant designs.",

    categoryIds: ["cat-001", "cat-002"],

    isActive: true,
    isFeatured: true,
    sortOrder: 1,

    seoTitle: "Titan Collection",
    seoDescription:
      "Explore Titan watches and clocks at Ruby Watch.",
  },

  {
    id: "brand-002",
    name: "Casio",
    slug: "casio",

    logo: "/images/brands/casio.png",
    banner: "/images/brands/casio-banner.png",

    description:
      "Discover classic and contemporary timepieces.",

    categoryIds: ["cat-001", "cat-002"],

    isActive: true,
    isFeatured: true,
    sortOrder: 2,

    seoTitle: "Casio Collection",
    seoDescription:
      "Explore Casio watches and clocks at Ruby Watch.",
  },

  {
    id: "brand-003",
    name: "Fossil",
    slug: "fossil",

    logo: "/images/brands/fossil.png",
    banner: "/images/brands/fossil-banner.png",

    description:
      "Timeless designs and modern lifestyle accessories.",

    categoryIds: [
      "cat-001",
      "cat-005",
      "cat-006",
      "cat-007",
    ],

    isActive: true,
    isFeatured: true,
    sortOrder: 3,

    seoTitle: "Fossil Collection",
    seoDescription:
      "Discover Fossil watches and lifestyle accessories.",
  },

  {
    id: "brand-004",
    name: "Fastrack",
    slug: "fastrack",

    logo: "/images/brands/fastrack.png",
    banner: "/images/brands/fastrack-banner.png",

    description:
      "Trendy accessories for modern lifestyles.",

    categoryIds: [
      "cat-001",
      "cat-003",
      "cat-007",
    ],

    isActive: true,
    isFeatured: true,
    sortOrder: 4,

    seoTitle: "Fastrack Collection",
    seoDescription:
      "Explore Fastrack watches, eyewear and bags.",
  },

  {
    id: "brand-005",
    name: "Timex",
    slug: "timex",

    logo: "/images/brands/timex.png",
    banner: "/images/brands/timex-banner.png",

    description:
      "Classic timepieces for everyday elegance.",

    categoryIds: ["cat-001"],

    isActive: true,
    isFeatured: true,
    sortOrder: 5,

    seoTitle: "Timex Watches",
    seoDescription:
      "Discover the Timex watch collection.",
  },

  {
    id: "brand-006",
    name: "Seiko",
    slug: "seiko",

    logo: "/images/brands/seiko.png",
    banner: "/images/brands/seiko-banner.png",

    description:
      "Precision timepieces with sophisticated designs.",

    categoryIds: ["cat-001", "cat-002"],

    isActive: true,
    isFeatured: true,
    sortOrder: 6,

    seoTitle: "Seiko Collection",
    seoDescription:
      "Explore Seiko watches and clocks.",
  },

  {
    id: "brand-007",
    name: "Ray-Ban",
    slug: "ray-ban",

    logo: "/images/brands/ray-ban.png",
    banner: "/images/brands/ray-ban-banner.png",

    description:
      "Iconic eyewear with timeless style.",

    categoryIds: ["cat-003"],

    isActive: true,
    isFeatured: false,
    sortOrder: 7,

    seoTitle: "Ray-Ban Eyewear",
    seoDescription:
      "Discover stylish Ray-Ban eyewear.",
  },

  {
    id: "brand-008",
    name: "Puma",
    slug: "puma",

    logo: "/images/brands/puma.png",
    banner: "/images/brands/puma-banner.png",

    description:
      "Sport-inspired fashion and lifestyle accessories.",

    categoryIds: [
      "cat-004",
      "cat-005",
      "cat-006",
      "cat-007",
    ],

    isActive: true,
    isFeatured: false,
    sortOrder: 8,

    seoTitle: "Puma Accessories",
    seoDescription:
      "Explore Puma lifestyle accessories.",
  },

  {
    id: "brand-009",
    name: "Adidas",
    slug: "adidas",

    logo: "/images/brands/adidas.png",
    banner: "/images/brands/adidas-banner.png",

    description:
      "Contemporary sports and lifestyle accessories.",

    categoryIds: [
      "cat-004",
      "cat-006",
      "cat-007",
    ],

    isActive: true,
    isFeatured: false,
    sortOrder: 9,

    seoTitle: "Adidas Accessories",
    seoDescription:
      "Explore Adidas caps, wallets and bags.",
  },

  {
    id: "brand-010",
    name: "Wildcraft",
    slug: "wildcraft",

    logo: "/images/brands/wildcraft.png",
    banner: "/images/brands/wildcraft-banner.png",

    description:
      "Practical accessories for travel and outdoor lifestyles.",

    categoryIds: ["cat-004", "cat-007"],

    isActive: true,
    isFeatured: false,
    sortOrder: 10,

    seoTitle: "Wildcraft Collection",
    seoDescription:
      "Discover Wildcraft bags and caps.",
  },

  {
    id: "brand-011",
    name: "Skybags",
    slug: "skybags",

    logo: "/images/brands/skybags.png",
    banner: "/images/brands/skybags-banner.png",

    description:
      "Stylish bags for travel and everyday use.",

    categoryIds: ["cat-007"],

    isActive: true,
    isFeatured: false,
    sortOrder: 11,

    seoTitle: "Skybags Collection",
    seoDescription:
      "Explore the Skybags collection.",
  },

  {
    id: "brand-012",
    name: "Philips",
    slug: "philips",

    logo: "/images/brands/philips.png",
    banner: "/images/brands/philips-banner.png",

    description:
      "Modern lighting solutions for everyday spaces.",

    categoryIds: ["cat-008"],

    isActive: true,
    isFeatured: false,
    sortOrder: 12,

    seoTitle: "Philips Lighting",
    seoDescription:
      "Discover Philips lighting products.",
  },
];

export const allBrands: Brand[] = brands;

export default brands;