export {};import { websiteSettings } from "@/data/settings";

export type FAQCategory =
  | "general"
  | "orders"
  | "payment"
  | "shipping"
  | "returns"
  | "account"
  | "products";

export interface FAQ {
  id: string;
  category: FAQCategory;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
  link?: {
    label: string;
    href: string;
  };
}

export const faqCategories: {
  id: FAQCategory | "all";
  name: string;
}[] = [
  { id: "all", name: "All Questions" },
  { id: "general", name: "General" },
  { id: "orders", name: "Orders" },
  { id: "payment", name: "Payment" },
  { id: "shipping", name: "Shipping" },
  { id: "returns", name: "Returns & Refunds" },
  { id: "account", name: "My Account" },
  { id: "products", name: "Products" },
];

const { shipping, features } = websiteSettings;

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: websiteSettings.general.currency,
    maximumFractionDigits: 2,
  }).format(amount);

export const faqs: FAQ[] = [
  {
    id: "faq-01",
    category: "general",
    question: "What is Ruby Watch?",
    answer:
      "Ruby Watch is a lifestyle shopping destination offering watches, clocks, goggles, caps, belts, wallets, bags, lights and other accessories.",
    isActive: true,
    sortOrder: 1,
    link: {
      label: "Learn more about Ruby Watch",
      href: "/about",
    },
  },
  {
    id: "faq-02",
    category: "general",
    question: "Who is the owner of Ruby Watch?",
    answer:
      "Mehboob Alam is the owner of Ruby Watch.",
    isActive: true,
    sortOrder: 2,
    link: {
      label: "About Us",
      href: "/about",
    },
  },
  {
    id: "faq-03",
    category: "general",
    question: "How can I contact Ruby Watch?",
    answer:
      "Visit our Contact Us page to find available contact information and customer support options.",
    isActive: true,
    sortOrder: 3,
    link: {
      label: "Contact Us",
      href: "/contact",
    },
  },
  {
    id: "faq-04",
    category: "orders",
    question: "How do I place an order?",
    answer:
      "Browse our products, select your preferred item, add it to your cart and proceed to checkout. Enter your delivery details and select an available payment method.",
    isActive: true,
    sortOrder: 4,
    link: {
      label: "Explore Products",
      href: "/products",
    },
  },
  {
    id: "faq-05",
    category: "orders",
    question: "How can I track my order?",
    answer:
      "Sign in to your account, open My Orders and select Track Order to view the available delivery updates.",
    isActive: features.orderTracking,
    sortOrder: 5,
    link: {
      label: "My Orders",
      href: "/account/orders",
    },
  },
  {
    id: "faq-06",
    category: "orders",
    question: "Can I cancel my order?",
    answer:
      "Eligible orders can be cancelled from the My Orders section. Cancellation availability depends on your order status and payment status.",
    isActive: true,
    sortOrder: 6,
    link: {
      label: "Manage Orders",
      href: "/account/orders",
    },
  },
  {
    id: "faq-07",
    category: "orders",
    question: "Can I shop without creating an account?",
    answer: features.guestCheckout
      ? "Guest checkout is enabled. You can proceed without creating an account where guest checkout is supported."
      : "You need to create an account or sign in before completing your purchase.",
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "faq-08",
    category: "payment",
    question: "What payment methods are available?",
    answer:
      "Available payment methods are displayed during checkout. Payment availability may depend on your order and delivery location.",
    isActive: true,
    sortOrder: 8,
  },
  {
    id: "faq-09",
    category: "payment",
    question: "Is Cash on Delivery available?",
    answer: shipping.codEnabled
      ? "Cash on Delivery is available for eligible orders, subject to delivery location and order requirements."
      : "Cash on Delivery is currently unavailable. Please check the available payment methods during checkout.",
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "faq-10",
    category: "payment",
    question: "Can I use discount coupons?",
    answer: features.coupons
      ? "Yes. You can apply an eligible coupon during checkout. Coupon validity, minimum order value and other conditions may apply."
      : "Discount coupon functionality is currently unavailable.",
    isActive: true,
    sortOrder: 10,
    link: {
      label: "View Offers",
      href: "/offers",
    },
  },
  {
    id: "faq-11",
    category: "payment",
    question: "What should I do if my payment fails?",
    answer:
      "Check your order and payment status before attempting another payment. If money has been deducted but your order is not confirmed, contact customer support.",
    isActive: true,
    sortOrder: 11,
    link: {
      label: "Get Assistance",
      href: "/contact",
    },
  },
  {
    id: "faq-12",
    category: "shipping",
    question: "What are the standard shipping charges?",
    answer:
      shipping.chargeType === "percentage"
        ? `The configured standard shipping rate is ${shipping.defaultCharge}% of the applicable order value. Final charges are displayed during checkout.`
        : `The configured standard delivery charge is ${formatPrice(
            shipping.defaultCharge
          )}. Final shipping charges depend on your order and delivery eligibility.`,
    isActive: shipping.isEnabled !== false,
    sortOrder: 12,
  },
  {
    id: "faq-13",
    category: "shipping",
    question: "Do you offer free shipping?",
    answer: shipping.freeShippingEnabled
      ? `Free standard shipping may apply to eligible orders meeting the ${formatPrice(
          shipping.freeShippingAbove
        )} order-value threshold. Final eligibility is confirmed during checkout.`
      : "Free shipping is currently unavailable.",
    isActive: shipping.isEnabled !== false,
    sortOrder: 13,
  },
  {
    id: "faq-14",
    category: "shipping",
    question: "How long does standard delivery take?",
    answer: `The estimated standard delivery time is ${shipping.estimatedDeliveryMin}–${shipping.estimatedDeliveryMax} days. Actual delivery may vary depending on product availability and delivery location.`,
    isActive: shipping.isEnabled !== false,
    sortOrder: 14,
  },
  {
    id: "faq-15",
    category: "shipping",
    question: "Is express delivery available?",
    answer: shipping.expressEnabled
      ? `Express delivery is available for eligible orders. Estimated delivery takes ${shipping.expressEstimatedDeliveryMin ?? 1}–${shipping.expressEstimatedDeliveryMax ?? 3} days. Applicable charges are displayed during checkout.`
      : "Express delivery is currently unavailable.",
    isActive: shipping.isEnabled !== false,
    sortOrder: 15,
  },
  {
    id: "faq-16",
    category: "shipping",
    question: "How do I check delivery availability?",
    answer:
      "Enter your delivery PIN code where requested to check product delivery availability and applicable shipping options.",
    isActive: shipping.isEnabled !== false,
    sortOrder: 16,
    link: {
      label: "Shipping Policy",
      href: "/shipping-policy",
    },
  },
  {
    id: "faq-17",
    category: "returns",
    question: "How can I return a product?",
    answer:
      "Open My Orders, select the delivered order and check whether the product is eligible for return. Submit a return request with the required details.",
    isActive: true,
    sortOrder: 17,
    link: {
      label: "My Orders",
      href: "/account/orders",
    },
  },
  {
    id: "faq-18",
    category: "returns",
    question: "Are all products eligible for return?",
    answer:
      "Return eligibility depends on the product, its condition, the applicable return period and the return policy. Check your order details before requesting a return.",
    isActive: true,
    sortOrder: 18,
    link: {
      label: "Return & Refund Policy",
      href: "/return-policy",
    },
  },
  {
    id: "faq-19",
    category: "returns",
    question: "How can I check my refund status?",
    answer:
      "Available refund information can be viewed in your order details. Contact customer support if you require additional assistance.",
    isActive: true,
    sortOrder: 19,
  },
  {
    id: "faq-20",
    category: "account",
    question: "How do I create an account?",
    answer:
      "Visit the registration page, enter your details and follow the registration instructions.",
    isActive: true,
    sortOrder: 20,
    link: {
      label: "Create Account",
      href: "/register",
    },
  },
  {
    id: "faq-21",
    category: "account",
    question: "What if I forget my password?",
    answer:
      "Use the Forgot Password option on the login page and follow the available password recovery instructions.",
    isActive: true,
    sortOrder: 21,
    link: {
      label: "Forgot Password",
      href: "/forgot-password",
    },
  },
  {
    id: "faq-22",
    category: "account",
    question: "Can I update my delivery address?",
    answer:
      "Yes. Open the Addresses section in your account to add, edit, remove or select a default delivery address.",
    isActive: true,
    sortOrder: 22,
    link: {
      label: "Manage Addresses",
      href: "/account/addresses",
    },
  },
  {
    id: "faq-23",
    category: "products",
    question: "Can I save products to my wishlist?",
    answer:
      "Select the heart icon on an eligible product to save it to your wishlist for future reference.",
    isActive: features.wishlist,
    sortOrder: 23,
    link: {
      label: "My Wishlist",
      href: "/wishlist",
    },
  },
  {
    id: "faq-24",
    category: "products",
    question: "Where can I find product specifications?",
    answer:
      "Open the product details page to view available specifications, images, pricing, variants and other product information.",
    isActive: true,
    sortOrder: 24,
  },
  {
    id: "faq-25",
    category: "products",
    question: "Where can I find the latest collections?",
    answer:
      "Visit our New Arrivals section to discover recently added products and collections.",
    isActive: true,
    sortOrder: 25,
    link: {
      label: "New Arrivals",
      href: "/new-arrivals",
    },
  },
];

export function getActiveFAQs(): FAQ[] {
  return faqs
    .filter((faq) => faq.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getFAQsByCategory(
  category: FAQCategory | "all"
): FAQ[] {
  const items = getActiveFAQs();

  return category === "all"
    ? items
    : items.filter((faq) => faq.category === category);
}

export function searchFAQs(
  query: string,
  category: FAQCategory | "all" = "all"
): FAQ[] {
  const keyword = query.trim().toLowerCase();

  return getFAQsByCategory(category).filter((faq) =>
    `${faq.question} ${faq.answer} ${faq.category}`
      .toLowerCase()
      .includes(keyword)
  );
}

export default faqs;