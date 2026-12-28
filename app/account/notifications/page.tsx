import type { Metadata } from "next";

import NotificationsPage from "@/components/account/NotificationsPage";

export const metadata: Metadata = {
  title: "My Notifications | Ruby Watch",

  description:
    "View your Ruby Watch order updates, offers and account notifications.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <NotificationsPage />;
}