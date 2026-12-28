import type { Metadata } from "next";
import PrivacyPolicy from "@/components/policies/PrivacyPolicy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how Ruby Watch handles personal information, customer privacy, cookies and account data.",
  openGraph: {
    title: "Privacy Policy | Ruby Watch",
    description: "Understand our customer privacy practices.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <PrivacyPolicy />;
}