import type { Metadata } from "next";
import { Suspense } from "react";

import { Loader2 } from "lucide-react";

import ResetPasswordPage from "@/components/auth/ResetPasswordPage";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Reset your Ruby Watch account password.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[65vh] items-center justify-center bg-[#F5F1EC]">
          <Loader2
            size={35}
            className="animate-spin text-[#800020]"
          />
        </div>
      }
    >
      <ResetPasswordPage />
    </Suspense>
  );
}