import type { Metadata } from "next";

import SettingsPage from "@/components/account/SettingsPage";

export const metadata: Metadata = {
  title: "Account Settings | Ruby Watch",

  description:
    "Manage your Ruby Watch account security and notification preferences.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <SettingsPage />;
}