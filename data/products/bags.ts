import { createProducts } from "@/utils/createProduct";

export const bagProducts = createProducts(
  "cat-007", "bags", "bag",
  [
    // 01 - Urban Black Backpack
    {
      name: "Urban Black Backpack",
      subcategoryId: "sub-bag-001",
      subcategory: "backpacks",
      brandId: "brand-010", brand: "Wildcraft",
      price: 1499, originalPrice: 2199,
      color: "Black", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "backpack", capacity: 30, compartments: 5,
      },
    },

    // 02 - Elegant Beige Handbag
    {
      name: "Elegant Beige Handbag",
      subcategoryId: "sub-bag-002",
      subcategory: "handbags",
      brandId: "brand-003", brand: "Fossil",
      price: 2499, originalPrice: 3499,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "bag-type": "handbag", capacity: 8, compartments: 3,
      },
    },

    // 03 - Executive Laptop Bag
    {
      name: "Executive Laptop Bag",
      subcategoryId: "sub-bag-003",
      subcategory: "laptop-bags",
      brandId: "brand-011", brand: "Skybags",
      price: 1799, originalPrice: 2499,
      color: "Grey", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "laptop", capacity: 20, compartments: 4,
      },
    },

    // 04 - Explorer Travel Bag
    {
      name: "Explorer Travel Bag",
      subcategoryId: "sub-bag-004",
      subcategory: "travel-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 2999, originalPrice: 3999,
      color: "Green", material: "Nylon", gender: "Men",
      attributes: {
        "bag-type": "travel", capacity: 60, compartments: 6,
      },
    },

    // 05 - Rose Pink Sling Bag
    {
      name: "Rose Pink Sling Bag",
      subcategoryId: "sub-bag-005",
      subcategory: "sling-bags",
      brandId: "brand-004", brand: "Fastrack",
      price: 999, originalPrice: 1499,
      color: "Pink", material: "Synthetic Leather",
      gender: "Women",
      attributes: {
        "bag-type": "sling", capacity: 4, compartments: 2,
      },
    },

    // 06 - Active Sports Duffel
    {
      name: "Active Sports Duffel",
      subcategoryId: "sub-bag-006",
      subcategory: "duffel-bags",
      brandId: "brand-008", brand: "Puma",
      price: 1999, originalPrice: 2799,
      color: "Black", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "duffel", capacity: 40, compartments: 4,
      },
    },

    // 07 - Classic Navy Backpack
    {
      name: "Classic Navy Backpack",
      subcategoryId: "sub-bag-001",
      subcategory: "backpacks",
      brandId: "brand-011", brand: "Skybags",
      price: 1299, originalPrice: 1899,
      color: "Navy Blue", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "backpack", capacity: 25, compartments: 4,
      },
    },

    // 08 - Premium Brown Handbag
    {
      name: "Premium Brown Handbag",
      subcategoryId: "sub-bag-002",
      subcategory: "handbags",
      brandId: "brand-003", brand: "Fossil",
      price: 3499, originalPrice: 4999,
      color: "Brown", material: "Leather", gender: "Women",
      attributes: {
        "bag-type": "handbag", capacity: 10, compartments: 4,
      },
    },

    // 09 - Urban Crossbody Sling
    {
      name: "Urban Crossbody Sling",
      subcategoryId: "sub-bag-005",
      subcategory: "sling-bags",
      brandId: "brand-009", brand: "Adidas",
      price: 1199, originalPrice: 1799,
      color: "Black", material: "Polyester", gender: "Men",
      stock: 0,
      attributes: {
        "bag-type": "sling", capacity: 5, compartments: 3,
      },
    },

    // 10 - Adventure Travel Backpack
    {
      name: "Adventure Travel Backpack",
      subcategoryId: "sub-bag-004",
      subcategory: "travel-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 3999, originalPrice: 5499,
      color: "Grey", material: "Nylon", gender: "Men",
      attributes: {
        "bag-type": "travel", capacity: 70, compartments: 8,
      },
    },

    // 11 - Blush Pink Everyday Backpack
    {
      name: "Blush Pink Everyday Backpack",
      subcategoryId: "sub-bag-001",
      subcategory: "backpacks",
      brandId: "brand-011", brand: "Skybags",
      price: 1499, originalPrice: 2199,
      color: "Pink", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "backpack", capacity: 22, compartments: 4,
      },
    },

    // 12 - Metro Black Handheld Tote
    {
      name: "Metro Black Handheld Tote",
      subcategoryId: "sub-bag-002",
      subcategory: "handbags",
      brandId: "brand-003", brand: "Fossil",
      price: 2799, originalPrice: 3999,
      color: "Black", material: "Leather", gender: "Men",
      attributes: {
        "bag-type": "handbag", capacity: 12, compartments: 3,
      },
    },

    // 13 - Navy Professional Laptop Bag
    {
      name: "Navy Professional Laptop Bag",
      subcategoryId: "sub-bag-003",
      subcategory: "laptop-bags",
      brandId: "brand-011", brand: "Skybags",
      price: 1999, originalPrice: 2799,
      color: "Navy Blue", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "laptop", capacity: 18, compartments: 4,
      },
    },

    // 14 - Ivory Weekend Travel Bag
    {
      name: "Ivory Weekend Travel Bag",
      subcategoryId: "sub-bag-004",
      subcategory: "travel-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 2599, originalPrice: 3599,
      color: "Ivory", material: "Nylon", gender: "Women",
      attributes: {
        "bag-type": "travel", capacity: 42, compartments: 5,
      },
    },

    // 15 - Olive Utility Sling Bag
    {
      name: "Olive Utility Sling Bag",
      subcategoryId: "sub-bag-005",
      subcategory: "sling-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 1099, originalPrice: 1599,
      color: "Green", material: "Nylon", gender: "Men",
      attributes: {
        "bag-type": "sling", capacity: 6, compartments: 3,
      },
    },

    // 16 - Navy Training Duffel
    {
      name: "Navy Training Duffel",
      subcategoryId: "sub-bag-006",
      subcategory: "duffel-bags",
      brandId: "brand-008", brand: "Puma",
      price: 2199, originalPrice: 2999,
      color: "Navy Blue", material: "Polyester", gender: "Men",
      attributes: {
        "bag-type": "duffel", capacity: 45, compartments: 4,
      },
    },

    // 17 - Mint Classic Backpack
    {
      name: "Mint Classic Backpack",
      subcategoryId: "sub-bag-001",
      subcategory: "backpacks",
      brandId: "brand-011", brand: "Skybags",
      price: 1399, originalPrice: 1999,
      color: "Green", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "backpack", capacity: 20, compartments: 3,
      },
    },

    // 18 - Tan City Carry Tote
    {
      name: "Tan City Carry Tote",
      subcategoryId: "sub-bag-002",
      subcategory: "handbags",
      brandId: "brand-003", brand: "Fossil",
      price: 2999, originalPrice: 4299,
      color: "Tan", material: "Leather", gender: "Men",
      attributes: {
        "bag-type": "handbag", capacity: 12, compartments: 3,
      },
    },

    // 19 - Blush Office Laptop Bag
    {
      name: "Blush Office Laptop Bag",
      subcategoryId: "sub-bag-003",
      subcategory: "laptop-bags",
      brandId: "brand-011", brand: "Skybags",
      price: 1899, originalPrice: 2699,
      color: "Pink", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "laptop", capacity: 16, compartments: 4,
      },
    },

    // 20 - Lavender Journey Travel Bag
    {
      name: "Lavender Journey Travel Bag",
      subcategoryId: "sub-bag-004",
      subcategory: "travel-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 2799, originalPrice: 3799,
      color: "Purple", material: "Nylon", gender: "Women",
      attributes: {
        "bag-type": "travel", capacity: 45, compartments: 5,
      },
    },

    // 21 - Ivory Luxe Sling Bag
    {
      name: "Ivory Luxe Sling Bag",
      subcategoryId: "sub-bag-005",
      subcategory: "sling-bags",
      brandId: "brand-004", brand: "Fastrack",
      price: 1199, originalPrice: 1799,
      color: "Ivory", material: "Synthetic Leather",
      gender: "Women",
      attributes: {
        "bag-type": "sling", capacity: 4, compartments: 2,
      },
    },

    // 22 - Rose Fitness Duffel
    {
      name: "Rose Fitness Duffel",
      subcategoryId: "sub-bag-006",
      subcategory: "duffel-bags",
      brandId: "brand-008", brand: "Puma",
      price: 1899, originalPrice: 2699,
      color: "Pink", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "duffel", capacity: 35, compartments: 4,
      },
    },

    // 23 - Junior Rocket School Backpack
    {
      name: "Junior Rocket School Backpack",
      subcategoryId: "sub-bag-001",
      subcategory: "backpacks",
      brandId: "brand-011", brand: "Skybags",
      price: 899, originalPrice: 1299,
      color: "Blue", material: "Polyester", gender: "Kids",
      attributes: {
        "bag-type": "backpack", capacity: 15, compartments: 3,
      },
    },

    // 24 - Junior Daisy Mini Handbag
    {
      name: "Junior Daisy Mini Handbag",
      subcategoryId: "sub-bag-002",
      subcategory: "handbags",
      brandId: "brand-004", brand: "Fastrack",
      price: 699, originalPrice: 999,
      color: "Yellow", material: "Synthetic Leather",
      gender: "Kids",
      attributes: {
        "bag-type": "handbag", capacity: 3, compartments: 2,
      },
    },

    // 25 - Cream Workday Laptop Bag
    {
      name: "Cream Workday Laptop Bag",
      subcategoryId: "sub-bag-003",
      subcategory: "laptop-bags",
      brandId: "brand-011", brand: "Skybags",
      price: 1999, originalPrice: 2799,
      color: "Cream", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "laptop", capacity: 17, compartments: 4,
      },
    },

    // 26 - Junior Blue Travel Bag
    {
      name: "Junior Blue Travel Bag",
      subcategoryId: "sub-bag-004",
      subcategory: "travel-bags",
      brandId: "brand-010", brand: "Wildcraft",
      price: 1499, originalPrice: 2199,
      color: "Blue", material: "Nylon", gender: "Kids",
      attributes: {
        "bag-type": "travel", capacity: 24, compartments: 3,
      },
    },

    // 27 - Junior Rainbow Sling Bag
    {
      name: "Junior Rainbow Sling Bag",
      subcategoryId: "sub-bag-005",
      subcategory: "sling-bags",
      brandId: "brand-004", brand: "Fastrack",
      price: 599, originalPrice: 899,
      color: "Multicolor", material: "Polyester", gender: "Kids",
      attributes: {
        "bag-type": "sling", capacity: 3, compartments: 2,
      },
    },

    // 28 - Lavender Studio Duffel
    {
      name: "Lavender Studio Duffel",
      subcategoryId: "sub-bag-006",
      subcategory: "duffel-bags",
      brandId: "brand-008", brand: "Puma",
      price: 1799, originalPrice: 2499,
      color: "Purple", material: "Polyester", gender: "Women",
      attributes: {
        "bag-type": "duffel", capacity: 32, compartments: 4,
      },
    },

    // 29 - Junior Teal Tech Bag
    {
      name: "Junior Teal Tech Bag",
      subcategoryId: "sub-bag-003",
      subcategory: "laptop-bags",
      brandId: "brand-011", brand: "Skybags",
      price: 999, originalPrice: 1499,
      color: "Teal", material: "Polyester", gender: "Kids",
      attributes: {
        "bag-type": "laptop", capacity: 10, compartments: 3,
      },
    },

    // 30 - Junior Sunshine Sports Duffel
    {
      name: "Junior Sunshine Sports Duffel",
      subcategoryId: "sub-bag-006",
      subcategory: "duffel-bags",
      brandId: "brand-008", brand: "Puma",
      price: 1099, originalPrice: 1599,
      color: "Yellow", material: "Polyester", gender: "Kids",
      attributes: {
        "bag-type": "duffel", capacity: 20, compartments: 3,
      },
    },
  ]
);

export default bagProducts;