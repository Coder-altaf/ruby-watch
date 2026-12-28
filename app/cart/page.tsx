import type { Metadata } from "next";

import CartPage from "@/components/cart/CartPage";

// ==========================================
// PAGE METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Shopping Cart | Ruby Watch",

  description:
    "Review your selected watches and premium accessories, manage product quantities and proceed to checkout at Ruby Watch.",

  robots: {
    index: false,
    follow: true,
  },

  openGraph: {
    title: "Shopping Cart | Ruby Watch",

    description:
      "Manage your shopping bag and review your selected products at Ruby Watch.",

    type: "website",

    siteName: "Ruby Watch",
  },
};

// ==========================================
// SHOPPING CART PAGE
// ==========================================

export default function Page() {
  return (
    <CartPage
      title="Shopping Cart"
      description="Your carefully selected collection of timeless watches and premium accessories."
      shoppingHref="/categories"
      checkoutHref="/checkout"
      showBreadcrumb={true}
      showHeader={true}
      showShoppingProgress={true}
      showBenefits={true}
      showCoupon={true}
      showStockWarning={true}
      showMobileCheckout={true}
      animated={true}
    />
  );
}