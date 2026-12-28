import type { Metadata } from "next";

import AddressesPage from "@/components/account/AddressesPage";

export const metadata: Metadata = {
  title: "My Addresses | Ruby Watch",
  description: "Manage your saved delivery addresses on Ruby Watch.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <AddressesPage />;
}