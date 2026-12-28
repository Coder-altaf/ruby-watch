import { createProducts } from "@/utils/createProduct";

export const capProducts = createProducts(
  "cat-004",
  "caps",
  "cap",
  [
    // 01 - Midnight Navy Baseball
    {
      name: "Midnight Navy Baseball",
      subcategoryId: "sub-cap-001",
      subcategory: "baseball-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 499,
      originalPrice: 799,
      color: "Navy Blue",
      material: "Cotton",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "baseball",
        "closure-type": "strap",
      },
    },

    // 02 - Midnight Black Snapback
    {
      name: "Midnight Black Snapback",
      subcategoryId: "sub-cap-002",
      subcategory: "snapback-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 599,
      originalPrice: 899,
      color: "Black",
      material: "Cotton",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "snapback",
        "closure-type": "snap",
      },
    },

    // 03 - Desert Beige Baseball
    {
      name: "Desert Beige Baseball",
      subcategoryId: "sub-cap-001",
      subcategory: "baseball-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 449,
      originalPrice: 699,
      color: "Beige",
      material: "Cotton",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "baseball",
        "closure-type": "strap",
      },
    },

    // 04 - Black Athletic Sports Cap
    {
      name: "Black Athletic Sports Cap",
      subcategoryId: "sub-cap-003",
      subcategory: "sports-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 699,
      originalPrice: 999,
      color: "Black",
      material: "Polyester",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "sports",
        "closure-type": "velcro",
      },
    },

    // 05 - Black Mesh Trucker
    {
      name: "Black Mesh Trucker",
      subcategoryId: "sub-cap-004",
      subcategory: "trucker-caps",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 549,
      originalPrice: 799,
      color: "Black",
      material: "Mesh",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "trucker",
        "closure-type": "snap",
      },
    },

    // 06 - Charcoal Classic Bucket Hat
    {
      name: "Charcoal Classic Bucket Hat",
      subcategoryId: "sub-cap-005",
      subcategory: "bucket-hats",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 599,
      originalPrice: 899,
      color: "Black",
      material: "Cotton",
      gender: "Men",
      size: "M",
      attributes: {
        "cap-type": "bucket",
        "closure-type": "fitted",
      },
    },

    // 07 - Charcoal Signature Premium
    {
      name: "Charcoal Signature Premium",
      subcategoryId: "sub-cap-006",
      subcategory: "premium-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 899,
      originalPrice: 1299,
      color: "Black",
      material: "Cotton",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "premium",
        "closure-type": "strap",
      },
    },

    // 08 - Royal Blue Performance Cap
    {
      name: "Royal Blue Performance Cap",
      subcategoryId: "sub-cap-003",
      subcategory: "sports-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 649,
      originalPrice: 999,
      color: "Blue",
      material: "Polyester",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "sports",
        "closure-type": "velcro",
      },
    },

    // 09 - Royal Navy Snapback
    {
      name: "Royal Navy Snapback",
      subcategoryId: "sub-cap-002",
      subcategory: "snapback-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 599,
      originalPrice: 899,
      color: "Navy Blue",
      material: "Cotton",
      gender: "Men",
      size: "Free Size",
      stock: 0,
      attributes: {
        "cap-type": "snapback",
        "closure-type": "snap",
      },
    },

    // 10 - Burgundy Royal Corduroy
    {
      name: "Burgundy Royal Corduroy",
      subcategoryId: "sub-cap-006",
      subcategory: "premium-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 999,
      originalPrice: 1499,
      color: "Burgundy",
      material: "Corduroy",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "premium",
        "closure-type": "strap",
      },
    },

    // 11 - Rose Pink Baseball
    {
      name: "Rose Pink Baseball",
      subcategoryId: "sub-cap-001",
      subcategory: "baseball-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 549,
      originalPrice: 799,
      color: "Pink",
      material: "Cotton",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "baseball",
        "closure-type": "strap",
      },
    },

    // 12 - Blush Heart Snapback
    {
      name: "Blush Heart Snapback",
      subcategoryId: "sub-cap-002",
      subcategory: "snapback-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 699,
      originalPrice: 999,
      color: "Pink",
      material: "Cotton",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "snapback",
        "closure-type": "snap",
      },
    },

    // 13 - Mint Green Active Cap
    {
      name: "Mint Green Active Cap",
      subcategoryId: "sub-cap-003",
      subcategory: "sports-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 749,
      originalPrice: 1099,
      color: "Green",
      material: "Polyester",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "sports",
        "closure-type": "velcro",
      },
    },

    // 14 - Olive Adventure Trucker
    {
      name: "Olive Adventure Trucker",
      subcategoryId: "sub-cap-004",
      subcategory: "trucker-caps",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 599,
      originalPrice: 899,
      color: "Green",
      material: "Mesh",
      gender: "Men",
      size: "Free Size",
      attributes: {
        "cap-type": "trucker",
        "closure-type": "snap",
      },
    },

    // 15 - Olive Explorer Bucket Hat
    {
      name: "Olive Explorer Bucket Hat",
      subcategoryId: "sub-cap-005",
      subcategory: "bucket-hats",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 649,
      originalPrice: 999,
      color: "Green",
      material: "Cotton",
      gender: "Men",
      size: "M",
      attributes: {
        "cap-type": "bucket",
        "closure-type": "fitted",
      },
    },

    // 16 - Champagne Luxury Satin
    {
      name: "Champagne Luxury Satin",
      subcategoryId: "sub-cap-006",
      subcategory: "premium-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 1099,
      originalPrice: 1599,
      color: "Champagne",
      material: "Satin",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "premium",
        "closure-type": "strap",
      },
    },

    // 17 - White Daisy Baseball
    {
      name: "White Daisy Baseball",
      subcategoryId: "sub-cap-001",
      subcategory: "baseball-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 499,
      originalPrice: 749,
      color: "White",
      material: "Cotton",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "baseball",
        "closure-type": "strap",
      },
    },

    // 18 - Cream Teal Snapback
    {
      name: "Cream Teal Snapback",
      subcategoryId: "sub-cap-002",
      subcategory: "snapback-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 649,
      originalPrice: 949,
      color: "Cream",
      material: "Cotton",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "snapback",
        "closure-type": "snap",
      },
    },

    // 19 - Coral Pink Running Cap
    {
      name: "Coral Pink Running Cap",
      subcategoryId: "sub-cap-003",
      subcategory: "sports-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 799,
      originalPrice: 1199,
      color: "Pink",
      material: "Polyester",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "sports",
        "closure-type": "velcro",
      },
    },

    // 20 - Dusty Rose Trucker
    {
      name: "Dusty Rose Trucker",
      subcategoryId: "sub-cap-004",
      subcategory: "trucker-caps",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 649,
      originalPrice: 949,
      color: "Pink",
      material: "Mesh",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "trucker",
        "closure-type": "snap",
      },
    },

    // 21 - Floral Ivory Bucket Hat
    {
      name: "Floral Ivory Bucket Hat",
      subcategoryId: "sub-cap-005",
      subcategory: "bucket-hats",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 599,
      originalPrice: 899,
      color: "White",
      material: "Cotton",
      gender: "Women",
      size: "M",
      attributes: {
        "cap-type": "bucket",
        "closure-type": "fitted",
      },
    },

    // 22 - Ivory Elite Premium Cap
    {
      name: "Ivory Elite Premium Cap",
      subcategoryId: "sub-cap-006",
      subcategory: "premium-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 1199,
      originalPrice: 1699,
      color: "Ivory",
      material: "Cotton",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "premium",
        "closure-type": "strap",
      },
    },

    // 23 - Junior Red Star Baseball
    {
      name: "Junior Red Star Baseball",
      subcategoryId: "sub-cap-001",
      subcategory: "baseball-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 549,
      originalPrice: 849,
      color: "Red",
      material: "Cotton",
      gender: "Kids",
      size: "Free Size",
      attributes: {
        "cap-type": "baseball",
        "closure-type": "strap",
      },
    },

    // 24 - Junior Rocket Snapback
    {
      name: "Junior Rocket Snapback",
      subcategoryId: "sub-cap-002",
      subcategory: "snapback-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 699,
      originalPrice: 999,
      color: "Blue",
      material: "Cotton",
      gender: "Kids",
      size: "Free Size",
      attributes: {
        "cap-type": "snapback",
        "closure-type": "snap",
      },
    },

    // 25 - Junior Neon Sports Cap
    {
      name: "Junior Neon Sports Cap",
      subcategoryId: "sub-cap-003",
      subcategory: "sports-caps",
      brandId: "brand-009",
      brand: "Adidas",
      price: 849,
      originalPrice: 1299,
      color: "Green",
      material: "Polyester",
      gender: "Kids",
      size: "Free Size",
      attributes: {
        "cap-type": "sports",
        "closure-type": "velcro",
      },
    },

    // 26 - Lavender Cream Trucker
    {
      name: "Lavender Cream Trucker",
      subcategoryId: "sub-cap-004",
      subcategory: "trucker-caps",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 699,
      originalPrice: 999,
      color: "Purple",
      material: "Mesh",
      gender: "Women",
      size: "Free Size",
      attributes: {
        "cap-type": "trucker",
        "closure-type": "snap",
      },
    },

    // 27 - Lavender Breeze Bucket Hat
    {
      name: "Lavender Breeze Bucket Hat",
      subcategoryId: "sub-cap-005",
      subcategory: "bucket-hats",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 749,
      originalPrice: 1099,
      color: "Purple",
      material: "Cotton",
      gender: "Women",
      size: "M",
      attributes: {
        "cap-type": "bucket",
        "closure-type": "fitted",
      },
    },

    // 28 - Junior Teddy Premium Cap
    {
      name: "Junior Teddy Premium Cap",
      subcategoryId: "sub-cap-006",
      subcategory: "premium-caps",
      brandId: "brand-008",
      brand: "Puma",
      price: 1299,
      originalPrice: 1899,
      color: "Beige",
      material: "Cotton",
      gender: "Kids",
      size: "Free Size",
      attributes: {
        "cap-type": "premium",
        "closure-type": "strap",
      },
    },

    // 29 - Junior Sunshine Trucker
    {
      name: "Junior Sunshine Trucker",
      subcategoryId: "sub-cap-004",
      subcategory: "trucker-caps",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 649,
      originalPrice: 999,
      color: "Yellow",
      material: "Mesh",
      gender: "Kids",
      size: "Free Size",
      attributes: {
        "cap-type": "trucker",
        "closure-type": "snap",
      },
    },

    // 30 - Junior Sunshine Bucket Hat
    {
      name: "Junior Sunshine Bucket Hat",
      subcategoryId: "sub-cap-005",
      subcategory: "bucket-hats",
      brandId: "brand-010",
      brand: "Wildcraft",
      price: 699,
      originalPrice: 999,
      color: "Yellow",
      material: "Cotton",
      gender: "Kids",
      size: "M",
      attributes: {
        "cap-type": "bucket",
        "closure-type": "fitted",
      },
    },
  ]
);

export default capProducts;