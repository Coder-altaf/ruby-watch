import { createProducts } from "@/utils/createProduct";

export const walletProducts = createProducts(
  "cat-006", "wallets", "wallet",
  [
    // 01 - Classic Black Bifold
    {
      name: "Classic Black Bifold",
      subcategoryId: "sub-wallet-001",
      subcategory: "bi-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 899, originalPrice: 1399,
      color: "Black", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "bifold", compartments: 6, "closure-type": "open",
      },
    },

    // 02 - Premium Brown Trifold
    {
      name: "Premium Brown Trifold",
      subcategoryId: "sub-wallet-002",
      subcategory: "tri-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1199, originalPrice: 1799,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "trifold", compartments: 9, "closure-type": "open",
      },
    },

    // 03 - Minimal Black Card Holder
    {
      name: "Minimal Black Card Holder",
      subcategoryId: "sub-wallet-003",
      subcategory: "card-holders",
      brandId: "brand-008", brand: "Puma",
      price: 499, originalPrice: 799,
      color: "Black", material: "Synthetic Leather", gender: "Men",
      attributes: {
        "wallet-type": "card-holder", compartments: 4, "closure-type": "open",
      },
    },

    // 04 - Urban Slim Grey Wallet
    {
      name: "Urban Slim Grey Wallet",
      subcategoryId: "sub-wallet-004",
      subcategory: "slim-wallets",
      brandId: "brand-009", brand: "Adidas",
      price: 699, originalPrice: 999,
      color: "Grey", material: "Polyester", gender: "Men",
      attributes: {
        "wallet-type": "slim", compartments: 4, "closure-type": "open",
      },
    },

    // 05 - Vintage Tan Leather Wallet
    {
      name: "Vintage Tan Leather Wallet",
      subcategoryId: "sub-wallet-005",
      subcategory: "leather-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1499, originalPrice: 2199,
      color: "Tan", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "bifold", compartments: 8, "closure-type": "open",
      },
    },

    // 06 - Rose Pink Zip Wallet
    {
      name: "Rose Pink Zip Wallet",
      subcategoryId: "sub-wallet-006",
      subcategory: "zip-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Pink", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "zip", compartments: 10, "closure-type": "zip",
      },
    },

    // 07 - Sport Navy Trifold
    {
      name: "Sport Navy Trifold",
      subcategoryId: "sub-wallet-002",
      subcategory: "tri-fold-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 599, originalPrice: 899,
      color: "Navy Blue", material: "Polyester", gender: "Men",
      attributes: {
        "wallet-type": "trifold", compartments: 5, "closure-type": "open",
      },
    },

    // 08 - Beige Compact Card Holder
    {
      name: "Beige Compact Card Holder",
      subcategoryId: "sub-wallet-003",
      subcategory: "card-holders",
      brandId: "brand-003", brand: "Fossil",
      price: 799, originalPrice: 1199,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "card-holder", compartments: 6, "closure-type": "button",
      },
    },

    // 09 - Black Secure Zip Wallet
    {
      name: "Black Secure Zip Wallet",
      subcategoryId: "sub-wallet-006",
      subcategory: "zip-wallets",
      brandId: "brand-009", brand: "Adidas",
      price: 899, originalPrice: 1299,
      color: "Black", material: "Polyester", gender: "Men",
      stock: 0,
      attributes: {
        "wallet-type": "zip", compartments: 6, "closure-type": "zip",
      },
    },

    // 10 - Signature Burgundy Wallet
    {
      name: "Signature Burgundy Wallet",
      subcategoryId: "sub-wallet-005",
      subcategory: "leather-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1799, originalPrice: 2499,
      color: "Burgundy", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "bifold", compartments: 12, "closure-type": "button",
      },
    },

    // 11 - Royal Brown Bifold
    {
      name: "Royal Brown Bifold",
      subcategoryId: "sub-wallet-001",
      subcategory: "bi-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1099, originalPrice: 1599,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "bifold", compartments: 8, "closure-type": "open",
      },
    },

    // 12 - Blush Pink Trifold
    {
      name: "Blush Pink Trifold",
      subcategoryId: "sub-wallet-002",
      subcategory: "tri-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 999, originalPrice: 1499,
      color: "Pink", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "trifold", compartments: 8, "closure-type": "button",
      },
    },

    // 13 - Navy Executive Card Holder
    {
      name: "Navy Executive Card Holder",
      subcategoryId: "sub-wallet-003",
      subcategory: "card-holders",
      brandId: "brand-003", brand: "Fossil",
      price: 699, originalPrice: 1099,
      color: "Navy Blue", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "card-holder", compartments: 5, "closure-type": "open",
      },
    },

    // 14 - Midnight Black Slim Wallet
    {
      name: "Midnight Black Slim Wallet",
      subcategoryId: "sub-wallet-004",
      subcategory: "slim-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 799, originalPrice: 1199,
      color: "Black", material: "Synthetic Leather", gender: "Men",
      attributes: {
        "wallet-type": "slim", compartments: 5, "closure-type": "open",
      },
    },

    // 15 - Executive Dark Brown Leather Wallet
    {
      name: "Executive Dark Brown Leather Wallet",
      subcategoryId: "sub-wallet-005",
      subcategory: "leather-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1599, originalPrice: 2299,
      color: "Brown", material: "Leather", gender: "Men",
      attributes: {
        "wallet-type": "bifold", compartments: 9, "closure-type": "open",
      },
    },

    // 16 - Navy Travel Zip Wallet
    {
      name: "Navy Travel Zip Wallet",
      subcategoryId: "sub-wallet-006",
      subcategory: "zip-wallets",
      brandId: "brand-009", brand: "Adidas",
      price: 1199, originalPrice: 1699,
      color: "Navy Blue", material: "Polyester", gender: "Men",
      attributes: {
        "wallet-type": "zip", compartments: 8, "closure-type": "zip",
      },
    },

    // 17 - Elegant Rose Bifold
    {
      name: "Elegant Rose Bifold",
      subcategoryId: "sub-wallet-001",
      subcategory: "bi-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 999, originalPrice: 1499,
      color: "Pink", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "bifold", compartments: 6, "closure-type": "open",
      },
    },

    // 18 - Ivory Gold Trifold
    {
      name: "Ivory Gold Trifold",
      subcategoryId: "sub-wallet-002",
      subcategory: "tri-fold-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1299, originalPrice: 1899,
      color: "Ivory", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "trifold", compartments: 9, "closure-type": "button",
      },
    },

    // 19 - Lavender Slim Card Holder
    {
      name: "Lavender Slim Card Holder",
      subcategoryId: "sub-wallet-003",
      subcategory: "card-holders",
      brandId: "brand-004", brand: "Fastrack",
      price: 599, originalPrice: 899,
      color: "Purple", material: "Synthetic Leather", gender: "Women",
      attributes: {
        "wallet-type": "card-holder", compartments: 5, "closure-type": "open",
      },
    },

    // 20 - Beige Minimal Slim Wallet
    {
      name: "Beige Minimal Slim Wallet",
      subcategoryId: "sub-wallet-004",
      subcategory: "slim-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 899, originalPrice: 1299,
      color: "Beige", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "slim", compartments: 5, "closure-type": "open",
      },
    },

    // 21 - Blush Premium Leather Wallet
    {
      name: "Blush Premium Leather Wallet",
      subcategoryId: "sub-wallet-005",
      subcategory: "leather-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1499, originalPrice: 2199,
      color: "Pink", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "bifold", compartments: 10, "closure-type": "button",
      },
    },

    // 22 - Cream Luxe Zip Wallet
    {
      name: "Cream Luxe Zip Wallet",
      subcategoryId: "sub-wallet-006",
      subcategory: "zip-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 1499, originalPrice: 2199,
      color: "Cream", material: "Leather", gender: "Women",
      attributes: {
        "wallet-type": "zip", compartments: 12, "closure-type": "zip",
      },
    },

    // 23 - Lavender Classic Bifold
    {
      name: "Lavender Classic Bifold",
      subcategoryId: "sub-wallet-001",
      subcategory: "bi-fold-wallets",
      brandId: "brand-004", brand: "Fastrack",
      price: 799, originalPrice: 1199,
      color: "Purple", material: "Synthetic Leather", gender: "Women",
      attributes: {
        "wallet-type": "bifold", compartments: 6, "closure-type": "open",
      },
    },

    // 24 - Junior Blue Star Trifold
    {
      name: "Junior Blue Star Trifold",
      subcategoryId: "sub-wallet-002",
      subcategory: "tri-fold-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 399, originalPrice: 599,
      color: "Blue", material: "Polyester", gender: "Kids",
      attributes: {
        "wallet-type": "trifold", compartments: 4, "closure-type": "button",
      },
    },

    // 25 - Junior Rainbow Card Holder
    {
      name: "Junior Rainbow Card Holder",
      subcategoryId: "sub-wallet-003",
      subcategory: "card-holders",
      brandId: "brand-004", brand: "Fastrack",
      price: 349, originalPrice: 549,
      color: "Multicolor", material: "Synthetic Leather", gender: "Kids",
      attributes: {
        "wallet-type": "card-holder", compartments: 3, "closure-type": "open",
      },
    },

    // 26 - Rose Gold Slim Wallet
    {
      name: "Rose Gold Slim Wallet",
      subcategoryId: "sub-wallet-004",
      subcategory: "slim-wallets",
      brandId: "brand-004", brand: "Fastrack",
      price: 749, originalPrice: 1099,
      color: "Pink", material: "Synthetic Leather", gender: "Women",
      attributes: {
        "wallet-type": "slim", compartments: 5, "closure-type": "open",
      },
    },

    // 27 - Junior Tan Leather Wallet
    {
      name: "Junior Tan Leather Wallet",
      subcategoryId: "sub-wallet-005",
      subcategory: "leather-wallets",
      brandId: "brand-003", brand: "Fossil",
      price: 699, originalPrice: 999,
      color: "Tan", material: "Leather", gender: "Kids",
      attributes: {
        "wallet-type": "bifold", compartments: 4, "closure-type": "button",
      },
    },

    // 28 - Junior Sunshine Zip Wallet
    {
      name: "Junior Sunshine Zip Wallet",
      subcategoryId: "sub-wallet-006",
      subcategory: "zip-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 449, originalPrice: 699,
      color: "Yellow", material: "Polyester", gender: "Kids",
      attributes: {
        "wallet-type": "zip", compartments: 4, "closure-type": "zip",
      },
    },

    // 29 - Junior Rocket Bifold
    {
      name: "Junior Rocket Bifold",
      subcategoryId: "sub-wallet-001",
      subcategory: "bi-fold-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 399, originalPrice: 599,
      color: "Blue", material: "Polyester", gender: "Kids",
      attributes: {
        "wallet-type": "bifold", compartments: 4, "closure-type": "open",
      },
    },

    // 30 - Junior Mint Slim Wallet
    {
      name: "Junior Mint Slim Wallet",
      subcategoryId: "sub-wallet-004",
      subcategory: "slim-wallets",
      brandId: "brand-008", brand: "Puma",
      price: 349, originalPrice: 549,
      color: "Green", material: "Polyester", gender: "Kids",
      attributes: {
        "wallet-type": "slim", compartments: 3, "closure-type": "open",
      },
    },
  ]
);

export default walletProducts;