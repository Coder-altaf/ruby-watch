import { createProducts } from "@/utils/createProduct";

export const lightProducts = createProducts(
  "cat-008", "lights", "light",
  [
    // 01 - Premium LED Bulb 12W
    {
      name: "Premium LED Bulb 12W",
      subcategoryId: "sub-light-001",
      subcategory: "led-lights",
      brandId: "brand-012", brand: "Philips",
      price: 299, originalPrice: 499,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 12, "light-color": "cool-white",
        "power-source": "electric", "light-type": "led",
      },
    },

    // 02 - Elegant Gold Table Lamp
    {
      name: "Elegant Gold Table Lamp",
      subcategoryId: "sub-light-002",
      subcategory: "table-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 1499, originalPrice: 2199,
      color: "Gold", material: "Metal",
      attributes: {
        wattage: 8, "light-color": "warm-white",
        "power-source": "electric", "light-type": "table",
      },
    },

    // 03 - Modern Black Wall Light
    {
      name: "Modern Black Wall Light",
      subcategoryId: "sub-light-003",
      subcategory: "wall-lights",
      brandId: "brand-012", brand: "Philips",
      price: 999, originalPrice: 1499,
      color: "Black", material: "Metal",
      attributes: {
        wattage: 10, "light-color": "warm-white",
        "power-source": "electric", "light-type": "wall",
      },
    },

    // 04 - Luxury Decorative Light
    {
      name: "Luxury Decorative Light",
      subcategoryId: "sub-light-004",
      subcategory: "decorative-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1999, originalPrice: 2999,
      color: "Gold", material: "Glass",
      attributes: {
        wattage: 15, "light-color": "warm-white",
        "power-source": "electric", "light-type": "decorative",
      },
    },

    // 05 - Soft Glow Night Lamp
    {
      name: "Soft Glow Night Lamp",
      subcategoryId: "sub-light-005",
      subcategory: "night-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 499, originalPrice: 799,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 3, "light-color": "warm-white",
        "power-source": "electric", "light-type": "led",
      },
    },

    // 06 - Smart RGB Mood Light
    {
      name: "Smart RGB Mood Light",
      subcategoryId: "sub-light-006",
      subcategory: "smart-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1799, originalPrice: 2499,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 10, "light-color": "rgb",
        "power-source": "electric", "light-type": "smart",
      },
    },

    // 07 - Natural White LED Panel
    {
      name: "Natural White LED Panel",
      subcategoryId: "sub-light-001",
      subcategory: "led-lights",
      brandId: "brand-012", brand: "Philips",
      price: 699, originalPrice: 999,
      color: "White", material: "Metal",
      attributes: {
        wattage: 18, "light-color": "natural-white",
        "power-source": "electric", "light-type": "led",
      },
    },

    // 08 - Minimal USB Desk Lamp
    {
      name: "Minimal USB Desk Lamp",
      subcategoryId: "sub-light-002",
      subcategory: "table-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 899, originalPrice: 1399,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 5, "light-color": "cool-white",
        "power-source": "usb", "light-type": "table",
      },
    },

    // 09 - Solar Outdoor Wall Light
    {
      name: "Solar Outdoor Wall Light",
      subcategoryId: "sub-light-003",
      subcategory: "wall-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1299, originalPrice: 1899,
      color: "Black", material: "Plastic",
      stock: 0,
      attributes: {
        wattage: 6, "light-color": "cool-white",
        "power-source": "solar", "light-type": "wall",
      },
    },

    // 10 - Signature Crystal Lamp
    {
      name: "Signature Crystal Lamp",
      subcategoryId: "sub-light-004",
      subcategory: "decorative-lights",
      brandId: "brand-012", brand: "Philips",
      price: 2999, originalPrice: 4499,
      color: "Gold", material: "Glass",
      attributes: {
        wattage: 12, "light-color": "warm-white",
        "power-source": "electric", "light-type": "decorative",
      },
    },

    // 11 - Classic White LED Tube Light
    {
      name: "Classic White LED Tube Light",
      subcategoryId: "sub-light-001",
      subcategory: "led-lights",
      brandId: "brand-012", brand: "Philips",
      price: 499, originalPrice: 799,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 20, "light-color": "cool-white",
        "power-source": "electric", "light-type": "led",
      },
    },

    // 12 - Executive Black Adjustable Desk Lamp
    {
      name: "Executive Black Adjustable Desk Lamp",
      subcategoryId: "sub-light-002",
      subcategory: "table-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 1199, originalPrice: 1799,
      color: "Black", material: "Metal",
      attributes: {
        wattage: 7, "light-color": "warm-white",
        "power-source": "electric", "light-type": "table",
      },
    },

    // 13 - Vintage Bronze Wall Sconce
    {
      name: "Vintage Bronze Wall Sconce",
      subcategoryId: "sub-light-003",
      subcategory: "wall-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1499, originalPrice: 2199,
      color: "Brown", material: "Metal",
      attributes: {
        wattage: 8, "light-color": "warm-white",
        "power-source": "electric", "light-type": "wall",
      },
    },

    // 14 - Golden Fairy String Lights
    {
      name: "Golden Fairy String Lights",
      subcategoryId: "sub-light-004",
      subcategory: "decorative-lights",
      brandId: "brand-012", brand: "Philips",
      price: 499, originalPrice: 799,
      color: "Gold", material: "Copper",
      attributes: {
        wattage: 3, "light-color": "warm-white",
        "power-source": "usb", "light-type": "decorative",
      },
    },

    // 15 - Peach Mushroom Night Lamp
    {
      name: "Peach Mushroom Night Lamp",
      subcategoryId: "sub-light-005",
      subcategory: "night-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 699, originalPrice: 999,
      color: "Pink", material: "Plastic",
      attributes: {
        wattage: 3, "light-color": "warm-white",
        "power-source": "usb", "light-type": "led",
      },
    },

    // 16 - Smart Multicolor LED Bulb
    {
      name: "Smart Multicolor LED Bulb",
      subcategoryId: "sub-light-006",
      subcategory: "smart-lights",
      brandId: "brand-012", brand: "Philips",
      price: 799, originalPrice: 1199,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 9, "light-color": "rgb",
        "power-source": "electric", "light-type": "smart",
      },
    },

    // 17 - Rechargeable LED Torch
    {
      name: "Rechargeable LED Torch",
      subcategoryId: "sub-light-001",
      subcategory: "led-lights",
      brandId: "brand-012", brand: "Philips",
      price: 899, originalPrice: 1299,
      color: "Black", material: "Metal",
      attributes: {
        wattage: 10, "light-color": "cool-white",
        "power-source": "usb", "light-type": "led",
      },
    },

    // 18 - Ivory Ceramic Bedside Lamp
    {
      name: "Ivory Ceramic Bedside Lamp",
      subcategoryId: "sub-light-002",
      subcategory: "table-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 1599, originalPrice: 2299,
      color: "Ivory", material: "Ceramic",
      attributes: {
        wattage: 8, "light-color": "warm-white",
        "power-source": "electric", "light-type": "table",
      },
    },

    // 19 - Modern White Up Down Wall Light
    {
      name: "Modern White Up Down Wall Light",
      subcategoryId: "sub-light-003",
      subcategory: "wall-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1199, originalPrice: 1699,
      color: "White", material: "Metal",
      attributes: {
        wattage: 10, "light-color": "warm-white",
        "power-source": "electric", "light-type": "wall",
      },
    },

    // 20 - Amber Glass Pendant Light
    {
      name: "Amber Glass Pendant Light",
      subcategoryId: "sub-light-004",
      subcategory: "decorative-lights",
      brandId: "brand-012", brand: "Philips",
      price: 2499, originalPrice: 3499,
      color: "Amber", material: "Glass",
      attributes: {
        wattage: 12, "light-color": "warm-white",
        "power-source": "electric", "light-type": "decorative",
      },
    },

    // 21 - Cute Cloud Night Lamp
    {
      name: "Cute Cloud Night Lamp",
      subcategoryId: "sub-light-005",
      subcategory: "night-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 599, originalPrice: 899,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 2, "light-color": "warm-white",
        "power-source": "usb", "light-type": "led",
      },
    },

    // 22 - Smart RGB LED Strip Kit
    {
      name: "Smart RGB LED Strip Kit",
      subcategoryId: "sub-light-006",
      subcategory: "smart-lights",
      brandId: "brand-012", brand: "Philips",
      price: 999, originalPrice: 1499,
      color: "Multicolor", material: "Plastic",
      attributes: {
        wattage: 12, "light-color": "rgb",
        "power-source": "usb", "light-type": "smart",
      },
    },

    // 23 - Rechargeable LED Emergency Lantern
    {
      name: "Rechargeable LED Emergency Lantern",
      subcategoryId: "sub-light-001",
      subcategory: "led-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1199, originalPrice: 1799,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 15, "light-color": "cool-white",
        "power-source": "usb", "light-type": "led",
      },
    },

    // 24 - Olive Green Reading Lamp
    {
      name: "Olive Green Reading Lamp",
      subcategoryId: "sub-light-002",
      subcategory: "table-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 1399, originalPrice: 1999,
      color: "Green", material: "Metal",
      attributes: {
        wattage: 6, "light-color": "warm-white",
        "power-source": "electric", "light-type": "table",
      },
    },

    // 25 - Silver Solar Garden Wall Light
    {
      name: "Silver Solar Garden Wall Light",
      subcategoryId: "sub-light-003",
      subcategory: "wall-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1499, originalPrice: 2199,
      color: "Silver", material: "Metal",
      attributes: {
        wattage: 8, "light-color": "cool-white",
        "power-source": "solar", "light-type": "wall",
      },
    },

    // 26 - Copper Decorative Lantern
    {
      name: "Copper Decorative Lantern",
      subcategoryId: "sub-light-004",
      subcategory: "decorative-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1699, originalPrice: 2499,
      color: "Copper", material: "Metal",
      attributes: {
        wattage: 6, "light-color": "warm-white",
        "power-source": "electric", "light-type": "decorative",
      },
    },

    // 27 - Moon Glow Night Lamp
    {
      name: "Moon Glow Night Lamp",
      subcategoryId: "sub-light-005",
      subcategory: "night-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 899, originalPrice: 1299,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 3, "light-color": "warm-white",
        "power-source": "usb", "light-type": "led",
      },
    },

    // 28 - Smart RGB Light Bar
    {
      name: "Smart RGB Light Bar",
      subcategoryId: "sub-light-006",
      subcategory: "smart-lights",
      brandId: "brand-012", brand: "Philips",
      price: 1599, originalPrice: 2299,
      color: "Black", material: "Plastic",
      attributes: {
        wattage: 10, "light-color": "rgb",
        "power-source": "usb", "light-type": "smart",
      },
    },

    // 29 - Compact Plug-in Night Light
    {
      name: "Compact Plug-in Night Light",
      subcategoryId: "sub-light-005",
      subcategory: "night-lamps",
      brandId: "brand-012", brand: "Philips",
      price: 349, originalPrice: 599,
      color: "White", material: "Plastic",
      attributes: {
        wattage: 1, "light-color": "warm-white",
        "power-source": "electric", "light-type": "led",
      },
    },

    // 30 - Smart RGB Ceiling Panel
    {
      name: "Smart RGB Ceiling Panel",
      subcategoryId: "sub-light-006",
      subcategory: "smart-lights",
      brandId: "brand-012", brand: "Philips",
      price: 2999, originalPrice: 3999,
      color: "White", material: "Metal",
      attributes: {
        wattage: 24, "light-color": "rgb",
        "power-source": "electric", "light-type": "smart",
      },
    },
  ]
);

export default lightProducts;