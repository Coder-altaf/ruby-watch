import type { Metadata } from "next";

import AccountOverview from "@/components/account/AccountOverview";

export const metadata: Metadata = {
  title: "My Account | Ruby Watch",

  description:
    "Manage your Ruby Watch profile, orders, addresses and account preferences.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <AccountOverview />;
}