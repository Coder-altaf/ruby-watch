import type { Metadata } from "next";
import TermsConditions from "@/components/policies/TermsConditions";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read Ruby Watch terms covering purchases, payments, customer accounts, shipping and website usage.",
  openGraph: {
    title: "Terms & Conditions | Ruby Watch",
    description: "Understand our shopping terms and conditions.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <TermsConditions />;
}