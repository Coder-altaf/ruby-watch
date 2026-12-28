import type { Metadata } from "next";

import AddressPage from "@/components/checkout/AddressPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Shipping Address | Ruby Watch",

  description:
    "Select or add your shipping and billing address to continue your checkout at Ruby Watch.",

  robots: {
    index: false,
    follow: false,
  },
};

// ==========================================
// CHECKOUT ADDRESS ROUTE
// ==========================================

export default function Page() {
  return (
    <AddressPage
      title="Shipping Address"
      description="Select or add an address for your order delivery."
      cartHref="/cart"
      paymentHref="/checkout/payment"
      showHeader={true}
      showBillingAddress={true}
      showDeliveryInformation={true}
      showDeliveryOptions={true}
      showOrderSummary={true}
      showContinueButton={true}
      showBackButton={true}
      showSecurity={true}
      animated={true}
    />
  );
}