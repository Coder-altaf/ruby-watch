import type { Metadata } from "next";

import { Suspense } from "react";

import { Loader2 } from "lucide-react";

import OrderTracking from "@/components/account/OrderTracking";

// ==========================================
// INSTANT NAVIGATION CONFIGURATION
// ==========================================


// ==========================================
// SEO METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Track Order | Ruby Watch",

  description:
    "Track your Ruby Watch order, view shipment details, delivery progress and tracking history.",

  robots: {
    index: false,
    follow: false,
  },
};

// ==========================================
// COMPACT LOADING STATE
// ==========================================

function TrackingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order tracking"
      className="flex min-h-[200px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-[#E4D9CA] bg-white p-4"
    >

      <Loader2
        size={26}
        className="animate-spin text-[#800020]"
      />

      <p className="text-sm text-gray-500">
        Loading tracking details...
      </p>

    </div>
  );
}

// ==========================================
// ORDER TRACKING ROUTE
// ==========================================

export default function Page() {
  return (
    <div className="w-full min-w-0">

      <Suspense fallback={<TrackingSkeleton />}>

        <OrderTracking />

      </Suspense>

    </div>
  );
}