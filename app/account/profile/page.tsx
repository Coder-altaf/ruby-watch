import type { Metadata } from "next";

import ProfilePage from "@/components/account/ProfilePage";

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "Manage your Ruby Watch personal and contact information.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <ProfilePage />;
}