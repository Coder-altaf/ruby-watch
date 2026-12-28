import type { Metadata } from "next";

import PaymentPage from "@/components/checkout/PaymentPage";

import { isLocalMode } from "@/config/dataSource";

import {
  IS_DEMO_PAYMENT,
  ENABLED_ONLINE_METHODS,
} from "@/services/payment.service";


// SEO METADATA

export const metadata: Metadata = {
  title: "Payment | Ruby Watch",

  description:
    "Select your preferred payment method and review your order delivery details at Ruby Watch.",

  robots: {
    index: false,
    follow: false,
  },
};

// CHECKOUT PAYMENT ROUTE

export default function Page() {
  return (
    <PaymentPage
      title="Payment Details"
      description="Choose your payment method and confirm your delivery details."
      cartHref="/cart"
      addressHref="/checkout/address"
      reviewHref="/checkout"
      successHref="/checkout/success"
      enabledOnlineMethods={
        isLocalMode && IS_DEMO_PAYMENT
          ? ENABLED_ONLINE_METHODS
          : []
      }
      showHeader={true}
      showSteps={true}
      showDeliveryOptions={true}
      showOrderSummary={true}
      showShippingAddress={true}
      showBillingAddress={true}
      showBackButton={true}
      showContinueButton={true}
      showSecurity={true}
      showMobileTotal={true}
      stickySummary={true}
      animated={true}
    />
  );
}