import type {
  NavigationItem,
  FooterGroup,
} from "@/types/navigation";

// ==========================================
// RUBY WATCH - NAVIGATION DATA
// ==========================================

// ==========================================
// HEADER NAVIGATION
// ==========================================

export const headerNavigation: NavigationItem[] = [
  {
    id: "nav-001",
    label: "Home",
    href: "/",
    type: "link",
    position: "header",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "nav-002",
    label: "Categories",
    type: "category-list",
    position: "header",
    showMegaMenu: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "nav-003",
    label: "Brands",
    href: "/brands",
    type: "brands",
    position: "header",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "nav-004",
    label: "Offers",
    href: "/offers",
    type: "link",
    position: "header",
    highlight: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "nav-005",
    label: "About Us",
    href: "/about",
    type: "link",
    position: "header",
    isActive: true,
    sortOrder: 5,
  },
];

// ==========================================
// MOBILE MENU
// ==========================================

export const mobileNavigation: NavigationItem[] = [
  {
    id: "mobile-001",
    label: "Home",
    href: "/",
    icon: "House",
    type: "link",
    position: "mobile",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "mobile-002",
    label: "Categories",
    type: "category-list",
    position: "mobile",
    showMegaMenu: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "mobile-003",
    label: "Collections",
    type: "collection-list",
    position: "mobile",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "mobile-004",
    label: "Brands",
    href: "/brands",
    icon: "Crown",
    type: "brands",
    position: "mobile",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "mobile-005",
    label: "Offers",
    href: "/offers",
    icon: "Percent",
    type: "link",
    position: "mobile",
    highlight: true,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "mobile-008",
    label: "About Us",
    href: "/about",
    type: "link",
    position: "mobile",
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "mobile-006",
    label: "My Account",
    href: "/account",
    icon: "UserRound",
    type: "link",
    position: "mobile",
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "mobile-007",
    label: "Contact Us",
    href: "/contact",
    icon: "Headphones",
    type: "link",
    position: "mobile",
    isActive: true,
    sortOrder: 8,
  },
];

// ==========================================
// MOBILE BOTTOM NAVIGATION
// ==========================================

export const bottomNavigation: NavigationItem[] = [
  {
    id: "bottom-001",
    label: "Home",
    href: "/",
    icon: "House",
    type: "link",
    position: "bottom",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "bottom-002",
    label: "Categories",
    href: "/categories",
    icon: "LayoutGrid",
    type: "link",
    position: "bottom",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "bottom-003",
    label: "Wishlist",
    href: "/wishlist",
    icon: "Heart",
    type: "link",
    position: "bottom",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "bottom-004",
    label: "Cart",
    href: "/cart",
    icon: "ShoppingBag",
    type: "link",
    position: "bottom",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "bottom-005",
    label: "Account",
    href: "/account",
    icon: "UserRound",
    type: "link",
    position: "bottom",
    isActive: true,
    sortOrder: 5,
  },
];

// ==========================================
// FOOTER LINK GENERATOR
// ==========================================

function createFooterLinks(
  prefix: string,
  links: {
    label: string;
    href: string;
  }[],
): NavigationItem[] {
  return links.map((item, index) => ({
    id: `${prefix}-${index + 1}`,
    label: item.label,
    href: item.href,

    type: "link",
    position: "footer",

    isActive: true,
    sortOrder: index + 1,
  }));
}

// ==========================================
// FOOTER GROUPS
// ==========================================

export const footerGroups: FooterGroup[] = [
  {
    id: "footer-001",
    title: "Shop By Category",

    links: [
      {
        id: "footer-category-list",
        label: "Categories",
        type: "category-list",
        position: "footer",
        isActive: true,
        sortOrder: 1,
      },
    ],

    isActive: true,
    sortOrder: 1,
  },
  {
    id: "footer-002",
    title: "Quick Links",

    links: createFooterLinks("quick", [
      {
        label: "About Us",
        href: "/about",
      },
      {
        label: "All Products",
        href: "/products",
      },
      {
        label: "Brands",
        href: "/brands",
      },
      {
        label: "New Arrivals",
        href: "/new-arrivals",
      },
      {
        label: "Best Sellers",
        href: "/collections/best-sellers",
      },
      {
        label: "Offers",
        href: "/offers",
      },
    ]),

    isActive: true,
    sortOrder: 2,
  },
  {
    id: "footer-003",
    title: "Customer Service",

    links: createFooterLinks("support", [
      {
        label: "Contact Us",
        href: "/contact",
      },
      {
        label: "FAQs",
        href: "/faq",
      },
      {
        label: "My Account",
        href: "/account",
      },
      {
        label: "My Orders",
        href: "/account/orders",
      },
      {
        label: "Track Order",
        href: "/account/orders/tracking",
      },
      {
        label: "Shipping Policy",
        href: "/shipping-policy",
      },
    ]),

    isActive: true,
    sortOrder: 3,
  },
  {
    id: "footer-004",
    title: "Policies",

    links: createFooterLinks("policy", [
      {
        label: "Privacy Policy",
        href: "/privacy-policy",
      },
      {
        label: "Terms & Conditions",
        href: "/terms-conditions",
      },
      {
        label: "Return & Refund Policy",
        href: "/return-policy",
      },
    ]),

    isActive: true,
    sortOrder: 4,
  },
];

// ==========================================
// COMPLETE NAVIGATION DATA
// ==========================================

export const navigationItems: NavigationItem[] = [
  ...headerNavigation,
  ...mobileNavigation,
  ...bottomNavigation,
];

export const navigationData = {
  id: "navigation-main",
  items: navigationItems,
  footerGroups,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default navigationData;
