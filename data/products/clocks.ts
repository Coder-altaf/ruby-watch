import { createProducts } from "@/utils/createProduct";

export const clockProducts = createProducts(
  "cat-002",
  "clocks",
  "clock",
  [
    // ==========================================
    // EXISTING PRODUCTS — 01 TO 10
    // ==========================================

    // clock-01.png
    {
      name: "Royal Wooden Wall Clock",
      subcategoryId: "sub-clock-001",
      subcategory: "wall-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 1299,
      originalPrice: 1999,
      color: "Brown",
      material: "Wood",
      attributes: {
        "clock-type": "wall",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-02.png
    {
      name: "Modern Black Wall Clock",
      subcategoryId: "sub-clock-001",
      subcategory: "wall-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 1499,
      originalPrice: 2199,
      color: "Black",
      material: "Metal",
      attributes: {
        "clock-type": "wall",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-03.png
    {
      name: "Classic White Table Clock",
      subcategoryId: "sub-clock-002",
      subcategory: "table-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 799,
      originalPrice: 1199,
      color: "White",
      material: "Plastic",
      attributes: {
        "clock-type": "table",
        "clock-shape": "square",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-04.png
    {
      name: "LED Digital Desk Clock",
      subcategoryId: "sub-clock-003",
      subcategory: "digital-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 999,
      originalPrice: 1499,
      color: "Black",
      material: "Plastic",
      attributes: {
        "clock-type": "table",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "electric",
      },
    },

    // clock-05.png
    {
      name: "Vintage Twin Bell Alarm",
      subcategoryId: "sub-clock-004",
      subcategory: "alarm-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 699,
      originalPrice: 999,
      color: "Silver",
      material: "Metal",
      attributes: {
        "clock-type": "alarm",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-06.png
    {
      name: "Heritage Pendulum Clock",
      subcategoryId: "sub-clock-005",
      subcategory: "pendulum-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 3499,
      originalPrice: 4999,
      color: "Brown",
      material: "Wood",
      attributes: {
        "clock-type": "pendulum",
        "clock-shape": "rectangle",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-07.png
    {
      name: "Golden Decorative Clock",
      subcategoryId: "sub-clock-006",
      subcategory: "decorative-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 1899,
      originalPrice: 2799,
      color: "Gold",
      material: "Metal",
      attributes: {
        "clock-type": "decorative",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-08.png
    {
      name: "Minimalist Grey Clock",
      subcategoryId: "sub-clock-001",
      subcategory: "wall-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 899,
      originalPrice: 1299,
      color: "Grey",
      material: "Plastic",
      attributes: {
        "clock-type": "wall",
        "clock-shape": "square",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-09.png
    {
      name: "Smart Digital Alarm Clock",
      subcategoryId: "sub-clock-004",
      subcategory: "alarm-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 1199,
      originalPrice: 1799,
      color: "White",
      material: "Plastic",
      stock: 0,
      attributes: {
        "clock-type": "alarm",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "battery",
      },
    },

    // clock-10.png
    {
      name: "Luxury Marble Wall Clock",
      subcategoryId: "sub-clock-006",
      subcategory: "decorative-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 2499,
      originalPrice: 3499,
      color: "White",
      material: "Marble",
      attributes: {
        "clock-type": "decorative",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // ==========================================
    // WALL CLOCKS
    // ==========================================

    // clock-11.png
    {
      name: "Pearl White Wall Clock",
      subcategoryId: "sub-clock-001",
      subcategory: "wall-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 1199,
      originalPrice: 1799,
      color: "White",
      material: "Plastic",
      attributes: {
        "clock-type": "wall",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-12.png
    {
      name: "Junior Rainbow Wall Clock",
      subcategoryId: "sub-clock-001",
      subcategory: "wall-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 699,
      originalPrice: 1099,
      color: "Multicolor",
      material: "Plastic",
      gender: "Kids",
      attributes: {
        "clock-type": "wall",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // ==========================================
    // TABLE CLOCKS
    // ==========================================

    // clock-13.png
    {
      name: "Royal Walnut Table Clock",
      subcategoryId: "sub-clock-002",
      subcategory: "table-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 1499,
      originalPrice: 2199,
      color: "Brown",
      material: "Wood",
      attributes: {
        "clock-type": "table",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-14.png
    {
      name: "Rose Gold Round Table Clock",
      subcategoryId: "sub-clock-002",
      subcategory: "table-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 1299,
      originalPrice: 1899,
      color: "Rose Gold",
      material: "Metal",
      attributes: {
        "clock-type": "table",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-15.png
    {
      name: "Midnight Black Desk Clock",
      subcategoryId: "sub-clock-002",
      subcategory: "table-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 1199,
      originalPrice: 1699,
      color: "Black",
      material: "Plastic",
      attributes: {
        "clock-type": "table",
        "clock-shape": "square",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-16.png
    {
      name: "Junior Pastel Table Clock",
      subcategoryId: "sub-clock-002",
      subcategory: "table-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 599,
      originalPrice: 899,
      color: "Lavender",
      material: "Plastic",
      gender: "Kids",
      attributes: {
        "clock-type": "table",
        "clock-shape": "square",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // ==========================================
    // DIGITAL CLOCKS
    // ==========================================

    // clock-17.png
    {
      name: "Wooden LED Digital Clock",
      subcategoryId: "sub-clock-003",
      subcategory: "digital-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 1499,
      originalPrice: 2199,
      color: "Brown",
      material: "Wood",
      attributes: {
        "clock-type": "table",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "electric",
      },
    },

    // clock-18.png
    {
      name: "Mirror Finish Digital Clock",
      subcategoryId: "sub-clock-003",
      subcategory: "digital-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 1599,
      originalPrice: 2299,
      color: "Rose Gold",
      material: "Plastic",
      attributes: {
        "clock-type": "table",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "electric",
      },
    },

    // clock-19.png
    {
      name: "Large Display Digital Clock",
      subcategoryId: "sub-clock-003",
      subcategory: "digital-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 1799,
      originalPrice: 2599,
      color: "Silver",
      material: "Plastic",
      attributes: {
        "clock-type": "table",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "electric",
      },
    },

    // clock-20.png
    {
      name: "Junior Blue Digital Clock",
      subcategoryId: "sub-clock-003",
      subcategory: "digital-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 899,
      originalPrice: 1299,
      color: "Blue",
      material: "Plastic",
      gender: "Kids",
      attributes: {
        "clock-type": "table",
        "clock-shape": "rectangle",
        "display-type": "digital",
        "power-source": "battery",
      },
    },

    // ==========================================
    // ALARM CLOCKS
    // ==========================================

    // clock-21.png
    {
      name: "Midnight Black Twin Bell Alarm",
      subcategoryId: "sub-clock-004",
      subcategory: "alarm-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 799,
      originalPrice: 1199,
      color: "Black",
      material: "Metal",
      attributes: {
        "clock-type": "alarm",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-22.png
    {
      name: "Rose Pink Bedside Alarm",
      subcategoryId: "sub-clock-004",
      subcategory: "alarm-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 899,
      originalPrice: 1299,
      color: "Pink",
      material: "Plastic",
      attributes: {
        "clock-type": "alarm",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-23.png
    {
      name: "Junior Sunshine Alarm Clock",
      subcategoryId: "sub-clock-004",
      subcategory: "alarm-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 599,
      originalPrice: 899,
      color: "Multicolor",
      material: "Plastic",
      gender: "Kids",
      attributes: {
        "clock-type": "alarm",
        "clock-shape": "round",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // ==========================================
    // PENDULUM CLOCKS
    // ==========================================

    // clock-24.png
    {
      name: "Royal Antique Pendulum Clock",
      subcategoryId: "sub-clock-005",
      subcategory: "pendulum-clocks",
      brandId: "brand-006",
      brand: "Seiko",
      price: 5999,
      originalPrice: 7999,
      color: "Brown",
      material: "Wood",
      attributes: {
        "clock-type": "pendulum",
        "clock-shape": "rectangle",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-25.png
    {
      name: "Modern Black Pendulum Clock",
      subcategoryId: "sub-clock-005",
      subcategory: "pendulum-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 2999,
      originalPrice: 4499,
      color: "Black",
      material: "Metal",
      attributes: {
        "clock-type": "pendulum",
        "clock-shape": "rectangle",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-26.png
    {
      name: "Ivory Gold Pendulum Clock",
      subcategoryId: "sub-clock-005",
      subcategory: "pendulum-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 3499,
      originalPrice: 4999,
      color: "White",
      material: "Wood",
      attributes: {
        "clock-type": "pendulum",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-27.png
    {
      name: "Junior Owl Pendulum Clock",
      subcategoryId: "sub-clock-005",
      subcategory: "pendulum-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 1299,
      originalPrice: 1899,
      color: "Multicolor",
      material: "Wood",
      gender: "Kids",
      attributes: {
        "clock-type": "pendulum",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // ==========================================
    // DECORATIVE CLOCKS
    // ==========================================

    // clock-28.png
    {
      name: "Black Gold Geometric Clock",
      subcategoryId: "sub-clock-006",
      subcategory: "decorative-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 2799,
      originalPrice: 3999,
      color: "Black",
      material: "Metal",
      attributes: {
        "clock-type": "decorative",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-29.png
    {
      name: "Rose Gold Floral Clock",
      subcategoryId: "sub-clock-006",
      subcategory: "decorative-clocks",
      brandId: "brand-001",
      brand: "Titan",
      price: 2499,
      originalPrice: 3499,
      color: "Rose Gold",
      material: "Metal",
      attributes: {
        "clock-type": "decorative",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },

    // clock-30.png
    {
      name: "Junior Space Decorative Clock",
      subcategoryId: "sub-clock-006",
      subcategory: "decorative-clocks",
      brandId: "brand-002",
      brand: "Casio",
      price: 999,
      originalPrice: 1499,
      color: "Multicolor",
      material: "Plastic",
      gender: "Kids",
      attributes: {
        "clock-type": "decorative",
        "clock-shape": "abstract",
        "display-type": "analog",
        "power-source": "battery",
      },
    },
  ]
);

export default clockProducts;