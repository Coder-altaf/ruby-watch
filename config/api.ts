export const apiConfig = {
  baseUrl: (
    process.env.NEXT_PUBLIC_API_URL || ""
  ).replace(/\/+$/, ""),

  imageBaseUrl: (
    process.env.NEXT_PUBLIC_IMAGE_BASE_URL || ""
  ).replace(/\/+$/, ""),

  timeout: 15000,

  endpoints: {
    // Catalog
    categories: "/categories",
    subcategories: "/subcategories",
    products: "/products",
    brands: "/brands",
    attributes: "/attributes",
    filters: "/filters",
    collections: "/collections",

    // Website content
    banners: "/banners",
    homepage: "/homepage",
    navigation: "/navigation",
    announcements: "/announcements",
    settings: "/settings",
    faq: "/faq",
    policies: "/policies",

    // Marketing
    offers: "/offers",
    coupons: "/coupons",
    reviews: "/reviews",
    newsletter: "/newsletter",

    // Shopping
    search: "/search",
    cart: "/cart",
    wishlist: "/wishlist",
    checkout: "/checkout",

    // Customer
    orders: "/orders",
    addresses: "/addresses",
    notifications: "/notifications",
    notifyRequests: "/notify-requests",
    contact: "/contact",

    // Authentication
    auth: {
      login: "/login",
      register: "/register",
      logout: "/logout",
      profile: "/user",
      forgotPassword: "/forgot-password",
      resetPassword: "/reset-password",
    },
  },
} as const;

export default apiConfig;