import type { Metadata } from "next";
import RegisterPage from "@/components/auth/RegisterPage";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your Ruby Watch customer account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <RegisterPage />;
}