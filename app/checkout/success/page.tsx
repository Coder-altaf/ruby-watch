import type { Metadata } from "next";

import OrderSuccess from "@/components/checkout/OrderSuccess";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Order Confirmation | Ruby Watch",

  description:
    "View your Ruby Watch order confirmation, payment information, delivery details and order summary.",

  robots: {
    index: false,
    follow: false,
  },
};

// ==========================================
// ORDER SUCCESS ROUTE
// ==========================================

export default function Page() {
  return (
    <OrderSuccess
      title="Thank You for Your Order!"
      description="Your order has been placed successfully. Thank you for shopping with Ruby Watch."
      shoppingHref="/"
      cartHref="/cart"
      showCheckoutSteps={true}
      showOrderId={true}
      showTransactionId={true}
      showOrderDate={true}
      showProducts={true}
      showOrderSummary={true}
      showPaymentInformation={true}
      showShippingAddress={true}
      showBillingAddress={true}
      showDeliveryInformation={true}
      showOrderNotes={true}
      showContinueShopping={true}
      showViewOrders={true}
      showTrackOrder={true}
      showInvoiceDownload={true}
      showPrint={true}
      showSecurity={true}
      animated={true}
    />
  );
}