import type { Metadata } from "next";

import OrdersPage from "@/components/account/OrdersPage";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "My Orders | Ruby Watch",

  description:
    "View your Ruby Watch order history, track deliveries and manage your purchases.",

  robots: {
    index: false,

    follow: false,
  },
};

// ==========================================
// MY ORDERS ROUTE
// ==========================================

export default function Page() {
  return (
    <OrdersPage
      title="My Orders"
      description="Track deliveries, view order details and manage your purchases."
      pageSize={6}
      showFilters={true}
      showSummary={true}
      showRefresh={true}
      shoppingHref="/products"
      accountHref="/account"
    />
  );
}