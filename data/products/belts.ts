import { createProducts } from "@/utils/createProduct";

export const beltProducts = createProducts(
  "cat-005", "belts", "belt",
  [
    // 01 - Classic Black Leather Belt
    {
      name: "Classic Black Leather Belt",
      subcategoryId: "sub-belt-001",
      subcategory: "leather-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 999, originalPrice: 1499,
      color: "Black", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 32, "buckle-type": "pin", "belt-width": 35,
      },
    },

    // 02 - Royal Brown Formal Belt
    {
      name: "Royal Brown Formal Belt",
      subcategoryId: "sub-belt-002",
      subcategory: "formal-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1199, originalPrice: 1799,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 34, "buckle-type": "pin", "belt-width": 30,
      },
    },

    // 03 - Urban Casual Tan Belt
    {
      name: "Urban Casual Tan Belt",
      subcategoryId: "sub-belt-003",
      subcategory: "casual-belts",
      brandId: "brand-008", brand: "Puma",
      price: 699, originalPrice: 999,
      color: "Tan", material: "Synthetic Leather", gender: "Men",
      attributes: {
        "waist-size": 36, "buckle-type": "pin", "belt-width": 40,
      },
    },

    // 04 - Dual Style Reversible Belt
    {
      name: "Dual Style Reversible Belt",
      subcategoryId: "sub-belt-004",
      subcategory: "reversible-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1499, originalPrice: 2199,
      color: "Black", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 34, "buckle-type": "reversible", "belt-width": 35,
      },
    },

    // 05 - Automatic Premium Black Belt
    {
      name: "Automatic Premium Black Belt",
      subcategoryId: "sub-belt-005",
      subcategory: "automatic-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Black", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 38, "buckle-type": "automatic", "belt-width": 35,
      },
    },

    // 06 - Outdoor Green Canvas Belt
    {
      name: "Outdoor Green Canvas Belt",
      subcategoryId: "sub-belt-006",
      subcategory: "canvas-belts",
      brandId: "brand-008", brand: "Puma",
      price: 499, originalPrice: 799,
      color: "Green", material: "Canvas", gender: "Men",
      attributes: {
        "waist-size": 32, "buckle-type": "plate", "belt-width": 40,
      },
    },

    // 07 - Elegant Beige Fashion Belt
    {
      name: "Elegant Beige Fashion Belt",
      subcategoryId: "sub-belt-003",
      subcategory: "casual-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 799, originalPrice: 1199,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "pin", "belt-width": 20,
      },
    },

    // 08 - Executive Dark Brown Belt
    {
      name: "Executive Dark Brown Belt",
      subcategoryId: "sub-belt-002",
      subcategory: "formal-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1399, originalPrice: 1999,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 40, "buckle-type": "pin", "belt-width": 35,
      },
    },

    // 09 - Navy Sport Canvas Belt
    {
      name: "Navy Sport Canvas Belt",
      subcategoryId: "sub-belt-006",
      subcategory: "canvas-belts",
      brandId: "brand-008", brand: "Puma",
      price: 599, originalPrice: 899,
      color: "Navy Blue", material: "Canvas", gender: "Men",
      stock: 0,
      attributes: {
        "waist-size": 34, "buckle-type": "plate", "belt-width": 40,
      },
    },

    // 10 - Signature Gold Buckle Belt
    {
      name: "Signature Gold Buckle Belt",
      subcategoryId: "sub-belt-001",
      subcategory: "leather-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1699, originalPrice: 2499,
      color: "Black", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 30, "buckle-type": "pin", "belt-width": 25,
      },
    },

    // 11 - Vintage Brown Leather Belt
    {
      name: "Vintage Brown Leather Belt",
      subcategoryId: "sub-belt-001",
      subcategory: "leather-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 36, "buckle-type": "pin", "belt-width": 35,
      },
    },

    // 12 - Elegant Black Oval Buckle Belt
    {
      name: "Elegant Black Oval Buckle Belt",
      subcategoryId: "sub-belt-002",
      subcategory: "formal-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 899, originalPrice: 1299,
      color: "Black", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "pin", "belt-width": 20,
      },
    },

    // 13 - Rustic Brown Casual Belt
    {
      name: "Rustic Brown Casual Belt",
      subcategoryId: "sub-belt-003",
      subcategory: "casual-belts",
      brandId: "brand-008", brand: "Puma",
      price: 799, originalPrice: 1199,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 34, "buckle-type": "pin", "belt-width": 40,
      },
    },

    // 14 - Executive Brown Black Reversible Belt
    {
      name: "Executive Brown Black Reversible Belt",
      subcategoryId: "sub-belt-004",
      subcategory: "reversible-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1599, originalPrice: 2299,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 36, "buckle-type": "reversible", "belt-width": 35,
      },
    },

    // 15 - Executive Brown Automatic Belt
    {
      name: "Executive Brown Automatic Belt",
      subcategoryId: "sub-belt-005",
      subcategory: "automatic-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1499, originalPrice: 2199,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "waist-size": 36, "buckle-type": "automatic", "belt-width": 35,
      },
    },

    // 16 - Pastel Pink Canvas Belt
    {
      name: "Pastel Pink Canvas Belt",
      subcategoryId: "sub-belt-006",
      subcategory: "canvas-belts",
      brandId: "brand-008", brand: "Puma",
      price: 499, originalPrice: 799,
      color: "Pink", material: "Canvas", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "plate", "belt-width": 25,
      },
    },

    // 17 - Slim Tan Gold Buckle Belt
    {
      name: "Slim Tan Gold Buckle Belt",
      subcategoryId: "sub-belt-001",
      subcategory: "leather-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 899, originalPrice: 1299,
      color: "Tan", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "pin", "belt-width": 20,
      },
    },

    // 18 - Ivory Gold Formal Belt
    {
      name: "Ivory Gold Formal Belt",
      subcategoryId: "sub-belt-002",
      subcategory: "formal-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 999, originalPrice: 1499,
      color: "Ivory", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 30, "buckle-type": "pin", "belt-width": 20,
      },
    },

    // 19 - Rose Pink Fashion Belt
    {
      name: "Rose Pink Fashion Belt",
      subcategoryId: "sub-belt-003",
      subcategory: "casual-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 799, originalPrice: 1199,
      color: "Pink", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "pin", "belt-width": 25,
      },
    },

    // 20 - Slim Beige Brown Reversible Belt
    {
      name: "Slim Beige Brown Reversible Belt",
      subcategoryId: "sub-belt-004",
      subcategory: "reversible-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1199, originalPrice: 1799,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "reversible", "belt-width": 25,
      },
    },

    // 21 - Slim Black Gold Automatic Belt
    {
      name: "Slim Black Gold Automatic Belt",
      subcategoryId: "sub-belt-005",
      subcategory: "automatic-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Black", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 28, "buckle-type": "automatic", "belt-width": 25,
      },
    },

    // 22 - Cream Woven Canvas Belt
    {
      name: "Cream Woven Canvas Belt",
      subcategoryId: "sub-belt-006",
      subcategory: "canvas-belts",
      brandId: "brand-008", brand: "Puma",
      price: 599, originalPrice: 899,
      color: "Cream", material: "Canvas", gender: "Women",
      attributes: {
        "waist-size": 30, "buckle-type": "plate", "belt-width": 25,
      },
    },

    // 23 - Junior Brown Leather Belt
    {
      name: "Junior Brown Leather Belt",
      subcategoryId: "sub-belt-001",
      subcategory: "leather-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 599, originalPrice: 899,
      color: "Brown", material: "Leather", gender: "Kids",
      attributes: {
        "waist-size": 24, "buckle-type": "pin", "belt-width": 25,
      },
    },

    // 24 - Junior Black Formal Belt
    {
      name: "Junior Black Formal Belt",
      subcategoryId: "sub-belt-002",
      subcategory: "formal-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 699, originalPrice: 999,
      color: "Black", material: "Leather", gender: "Kids",
      attributes: {
        "waist-size": 24, "buckle-type": "pin", "belt-width": 25,
      },
    },

    // 25 - Junior Denim Stripe Belt
    {
      name: "Junior Denim Stripe Belt",
      subcategoryId: "sub-belt-003",
      subcategory: "casual-belts",
      brandId: "brand-008", brand: "Puma",
      price: 449, originalPrice: 699,
      color: "Blue", material: "Denim", gender: "Kids",
      attributes: {
        "waist-size": 24, "buckle-type": "pin", "belt-width": 25,
      },
    },

    // 26 - Slim Black Tan Reversible Belt
    {
      name: "Slim Black Tan Reversible Belt",
      subcategoryId: "sub-belt-004",
      subcategory: "reversible-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Black", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 30, "buckle-type": "reversible", "belt-width": 20,
      },
    },

    // 27 - Champagne Slim Automatic Belt
    {
      name: "Champagne Slim Automatic Belt",
      subcategoryId: "sub-belt-005",
      subcategory: "automatic-belts",
      brandId: "brand-003", brand: "Fossil",
      price: 1399, originalPrice: 1999,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "waist-size": 30, "buckle-type": "automatic", "belt-width": 25,
      },
    },

    // 28 - Junior Navy Orange Reversible Belt
    {
      name: "Junior Navy Orange Reversible Belt",
      subcategoryId: "sub-belt-004",
      subcategory: "reversible-belts",
      brandId: "brand-008", brand: "Puma",
      price: 799, originalPrice: 1199,
      color: "Navy Blue", material: "Leather", gender: "Kids",
      attributes: {
        "waist-size": 24, "buckle-type": "reversible", "belt-width": 25,
      },
    },

    // 29 - Junior Blue Ratchet Belt
    {
      name: "Junior Blue Ratchet Belt",
      subcategoryId: "sub-belt-005",
      subcategory: "automatic-belts",
      brandId: "brand-008", brand: "Puma",
      price: 899, originalPrice: 1299,
      color: "Blue", material: "Leather", gender: "Kids",
      attributes: {
        "waist-size": 26, "buckle-type": "automatic", "belt-width": 25,
      },
    },

    // 30 - Junior Rainbow Canvas Belt
    {
      name: "Junior Rainbow Canvas Belt",
      subcategoryId: "sub-belt-006",
      subcategory: "canvas-belts",
      brandId: "brand-008", brand: "Puma",
      price: 399, originalPrice: 599,
      color: "Multicolor", material: "Canvas", gender: "Kids",
      attributes: {
        "waist-size": 24, "buckle-type": "pin", "belt-width": 25,
      },
    },
  ]
);

export default beltProducts;