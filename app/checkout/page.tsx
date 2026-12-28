import type { Metadata } from "next";

import CheckoutPage from "@/components/checkout/CheckoutClient";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Checkout | Ruby Watch",

  description:
    "Review your order, confirm your shipping details and complete your purchase at Ruby Watch.",

  robots: {
    index: false,
    follow: false,
  },
};

// ==========================================
// CHECKOUT ROUTE
// ==========================================

export default function Page() {
  return (
    <CheckoutPage
      title="Review Your Order"
      cartHref="/cart"
      addressHref="/checkout/address"
      paymentHref="/checkout/payment"
      successHref="/checkout/success"
      showHeader={true}
      showSteps={true}
      showOrderNotes={true}
      showOrderSummary={true}
      showPlaceOrderButton={true}
      showBackButton={true}
      showSecurity={true}
      requireTermsAcceptance={true}
      animated={true}
    />
  );
}