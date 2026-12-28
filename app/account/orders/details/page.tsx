import type { Metadata } from "next";
import { Suspense } from "react";

import OrderDetails, {
  OrderDetailsSkeleton,
} from "@/components/account/OrderDetails";

// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Order Details | Ruby Watch",

  description:
    "View your Ruby Watch order details, products, delivery information, payment summary and invoice.",

  robots: {
    index: false,
    follow: false,
  },
};

// ==========================================
// ORDER DETAILS ROUTE
// ==========================================

export default function Page() {
  return (
    <div className="w-full min-w-0">

      <Suspense fallback={<OrderDetailsSkeleton />}>
        <OrderDetails />
      </Suspense>

    </div>
  );
}