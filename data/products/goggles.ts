
import { createProducts } from "@/utils/createProduct";

export const goggleProducts = createProducts(
  "cat-003",
  "goggles",
  "goggle",
  [
    // 01 - Classic Gold Aviator
    {
      name: "Classic Gold Aviator",
      subcategoryId: "sub-goggle-001",
      subcategory: "aviator",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3499,
      originalPrice: 4999,
      color: "Gold",
      material: "Metal",
      gender: "Men",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "standard",
      },
    },

    // 02 - Urban Black Wayfarer
    {
      name: "Urban Black Wayfarer",
      subcategoryId: "sub-goggle-002",
      subcategory: "wayfarer",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 2999,
      originalPrice: 4499,
      color: "Black",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 03 - Rose Pink Round Shades
    {
      name: "Rose Pink Round Shades",
      subcategoryId: "sub-goggle-003",
      subcategory: "round",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1299,
      originalPrice: 1999,
      color: "Pink",
      material: "Metal",
      gender: "Women",
      attributes: {
        "frame-shape": "round",
        "frame-material": "metal",
        "lens-type": "gradient",
      },
    },

    // 04 - Active Blue Sports Shades
    {
      name: "Active Blue Sports Shades",
      subcategoryId: "sub-goggle-004",
      subcategory: "sports",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1499,
      originalPrice: 2199,
      color: "Blue",
      material: "Plastic",
      gender: "Men",
      attributes: {
        "frame-shape": "sports",
        "frame-material": "plastic",
        "lens-type": "mirrored",
      },
    },

    // 05 - Premium Polarized Black
    {
      name: "Premium Polarized Black",
      subcategoryId: "sub-goggle-005",
      subcategory: "polarized",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4999,
      originalPrice: 6499,
      color: "Black",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "polarized",
      },
    },

    // 06 - Brown Square Fashion
    {
      name: "Brown Square Fashion",
      subcategoryId: "sub-goggle-006",
      subcategory: "square",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1199,
      originalPrice: 1799,
      color: "Brown",
      material: "Plastic",
      gender: "Women",
      attributes: {
        "frame-shape": "square",
        "frame-material": "plastic",
        "lens-type": "gradient",
      },
    },

    // 07 - Silver Mirror Aviator
    {
      name: "Silver Mirror Aviator",
      subcategoryId: "sub-goggle-001",
      subcategory: "aviator",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3999,
      originalPrice: 5499,
      color: "Silver",
      material: "Metal",
      gender: "Men",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "mirrored",
      },
    },

    // 08 - Vintage Green Round
    {
      name: "Vintage Green Round",
      subcategoryId: "sub-goggle-003",
      subcategory: "round",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 999,
      originalPrice: 1599,
      color: "Green",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "round",
        "frame-material": "metal",
        "lens-type": "standard",
      },
    },

    // 09 - White Sport Edition
    {
      name: "White Sport Edition",
      subcategoryId: "sub-goggle-004",
      subcategory: "sports",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1599,
      originalPrice: 2299,
      color: "White",
      material: "Plastic",
      gender: "Unisex",
      stock: 0,
      attributes: {
        "frame-shape": "sports",
        "frame-material": "plastic",
        "lens-type": "mirrored",
      },
    },

    // 10 - Luxury Tortoise Wayfarer
    {
      name: "Luxury Tortoise Wayfarer",
      subcategoryId: "sub-goggle-002",
      subcategory: "wayfarer",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4499,
      originalPrice: 5999,
      color: "Brown",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 11 - Midnight Black Aviator
    {
      name: "Midnight Black Aviator",
      subcategoryId: "sub-goggle-001",
      subcategory: "aviator",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3299,
      originalPrice: 4799,
      color: "Black",
      material: "Metal",
      gender: "Men",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "standard",
      },
    },

    // 12 - Royal Blue Wayfarer
    {
      name: "Royal Blue Wayfarer",
      subcategoryId: "sub-goggle-002",
      subcategory: "wayfarer",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1399,
      originalPrice: 1999,
      color: "Blue",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 13 - Golden Retro Round
    {
      name: "Golden Retro Round",
      subcategoryId: "sub-goggle-003",
      subcategory: "round",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3599,
      originalPrice: 4999,
      color: "Gold",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "round",
        "frame-material": "metal",
        "lens-type": "gradient",
      },
    },

    // 14 - Red Velocity Sports
    {
      name: "Red Velocity Sports",
      subcategoryId: "sub-goggle-004",
      subcategory: "sports",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1699,
      originalPrice: 2499,
      color: "Red",
      material: "Plastic",
      gender: "Men",
      attributes: {
        "frame-shape": "sports",
        "frame-material": "plastic",
        "lens-type": "mirrored",
      },
    },

    // 15 - Ocean Blue Polarized
    {
      name: "Ocean Blue Polarized",
      subcategoryId: "sub-goggle-005",
      subcategory: "polarized",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4599,
      originalPrice: 6299,
      color: "Blue",
      material: "Metal",
      gender: "Men",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "polarized",
      },
    },

    // 16 - Midnight Square Luxe
    {
      name: "Midnight Square Luxe",
      subcategoryId: "sub-goggle-006",
      subcategory: "square",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3899,
      originalPrice: 5499,
      color: "Black",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "square",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 17 - Rose Gold Aviator
    {
      name: "Rose Gold Aviator",
      subcategoryId: "sub-goggle-001",
      subcategory: "aviator",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3699,
      originalPrice: 5299,
      color: "Gold",
      material: "Metal",
      gender: "Women",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "gradient",
      },
    },

    // 18 - Crystal White Wayfarer
    {
      name: "Crystal White Wayfarer",
      subcategoryId: "sub-goggle-002",
      subcategory: "wayfarer",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1299,
      originalPrice: 1899,
      color: "White",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 19 - Midnight Round Classic
    {
      name: "Midnight Round Classic",
      subcategoryId: "sub-goggle-003",
      subcategory: "round",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1099,
      originalPrice: 1699,
      color: "Black",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "round",
        "frame-material": "metal",
        "lens-type": "standard",
      },
    },

    // 20 - Neon Green Racer
    {
      name: "Neon Green Racer",
      subcategoryId: "sub-goggle-004",
      subcategory: "sports",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1799,
      originalPrice: 2599,
      color: "Green",
      material: "Plastic",
      gender: "Men",
      attributes: {
        "frame-shape": "sports",
        "frame-material": "plastic",
        "lens-type": "mirrored",
      },
    },

    // 21 - Classic Brown Polarized
    {
      name: "Classic Brown Polarized",
      subcategoryId: "sub-goggle-005",
      subcategory: "polarized",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4799,
      originalPrice: 6499,
      color: "Brown",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "polarized",
      },
    },

    // 22 - Blush Pink Square
    {
      name: "Blush Pink Square",
      subcategoryId: "sub-goggle-006",
      subcategory: "square",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1399,
      originalPrice: 2099,
      color: "Pink",
      material: "Plastic",
      gender: "Women",
      attributes: {
        "frame-shape": "square",
        "frame-material": "plastic",
        "lens-type": "gradient",
      },
    },

    // 23 - Emerald Aviator Elite
    {
      name: "Emerald Aviator Elite",
      subcategoryId: "sub-goggle-001",
      subcategory: "aviator",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4299,
      originalPrice: 5899,
      color: "Green",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "standard",
      },
    },

    // 24 - Cherry Red Wayfarer
    {
      name: "Cherry Red Wayfarer",
      subcategoryId: "sub-goggle-002",
      subcategory: "wayfarer",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1499,
      originalPrice: 2199,
      color: "Red",
      material: "Acetate",
      gender: "Women",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "standard",
      },
    },

    // 25 - Silver Moon Round
    {
      name: "Silver Moon Round",
      subcategoryId: "sub-goggle-003",
      subcategory: "round",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 3199,
      originalPrice: 4599,
      color: "Silver",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "round",
        "frame-material": "metal",
        "lens-type": "mirrored",
      },
    },

    // 26 - Black Thunder Sports
    {
      name: "Black Thunder Sports",
      subcategoryId: "sub-goggle-004",
      subcategory: "sports",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1899,
      originalPrice: 2799,
      color: "Black",
      material: "Plastic",
      gender: "Men",
      attributes: {
        "frame-shape": "sports",
        "frame-material": "plastic",
        "lens-type": "mirrored",
      },
    },

    // 27 - Silver Platinum Polarized
    {
      name: "Silver Platinum Polarized",
      subcategoryId: "sub-goggle-005",
      subcategory: "polarized",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 5499,
      originalPrice: 7499,
      color: "Silver",
      material: "Metal",
      gender: "Unisex",
      attributes: {
        "frame-shape": "aviator",
        "frame-material": "metal",
        "lens-type": "polarized",
      },
    },

    // 28 - Ivory White Square
    {
      name: "Ivory White Square",
      subcategoryId: "sub-goggle-006",
      subcategory: "square",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1599,
      originalPrice: 2399,
      color: "White",
      material: "Plastic",
      gender: "Women",
      attributes: {
        "frame-shape": "square",
        "frame-material": "plastic",
        "lens-type": "gradient",
      },
    },

    // 29 - Forest Green Polarized
    {
      name: "Forest Green Polarized",
      subcategoryId: "sub-goggle-005",
      subcategory: "polarized",
      brandId: "brand-007",
      brand: "Ray-Ban",
      price: 4899,
      originalPrice: 6799,
      color: "Green",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "wayfarer",
        "frame-material": "acetate",
        "lens-type": "polarized",
      },
    },

    // 30 - Royal Blue Square
    {
      name: "Royal Blue Square",
      subcategoryId: "sub-goggle-006",
      subcategory: "square",
      brandId: "brand-004",
      brand: "Fastrack",
      price: 1499,
      originalPrice: 2299,
      color: "Blue",
      material: "Acetate",
      gender: "Unisex",
      attributes: {
        "frame-shape": "square",
        "frame-material": "acetate",
        "lens-type": "gradient",
      },
    },
  ]
);

export default goggleProducts;
