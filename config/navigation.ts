import type {
  NavigationPosition,
} from "@/types/navigation";

export const navigationConfig = {
  positions: {
    header: "header",
    mobile: "mobile",
    footer: "footer",
    bottom: "bottom",
  } satisfies Record<
    string,
    NavigationPosition
  >,

  routes: {
    home: "/",
    categories: "/categories",
    products: "/products",
    brands: "/brands",
    offers: "/offers",
    search: "/search",

    cart: "/cart",
    wishlist: "/wishlist",
    checkout: "/checkout",

    login: "/login",
    register: "/register",
    account: "/account",
    orders: "/account/orders",

    about: "/about",
    contact: "/contact",
    faq: "/faq",
  },

  megaMenu: {
    maxColumns: 4,
    openDelay: 120,
    closeDelay: 180,

    showBanner: true,
    showSubcategories: true,
    showCollections: true,
  },

  mobile: {
    breakpoint: 1024,
    drawerWidth: 340,
    bottomNavHeight: 64,
  },

  header: {
    announcementHeight: 32,
    desktopHeight: 80,
    navigationHeight: 48,
    mobileHeight: 64,
  },

  search: {
    minimumCharacters: 2,
    debounceDelay: 300,
    suggestionLimit: 6,
    recentSearchLimit: 8,
  },
} as const;

export default navigationConfig;