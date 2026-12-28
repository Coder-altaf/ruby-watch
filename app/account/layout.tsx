import type { ReactNode } from "react";

import AccountLayout from "@/components/account/AccountLayout";

// ==========================================
// INSTANT NAVIGATION CONFIGURATION
// ==========================================


// ==========================================
// LAYOUT TYPES
// ==========================================

interface LayoutProps {
  children: ReactNode;
}

// ==========================================
// ACCOUNT LAYOUT
// ==========================================

export default function Layout({
  children,
}: LayoutProps) {
  return (
    <AccountLayout>
      {children}
    </AccountLayout>
  );
}