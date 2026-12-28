import type { Metadata } from "next";

import {
  Inter,
  Playfair_Display,
  Cinzel,
} from "next/font/google";

import { seoConfig } from "@/config/seo";
import { createMetadata } from "@/lib/seo";

import AppProvider from "@/providers/AppProvider";

// ==========================================
// GLOBAL LAYOUT COMPONENTS
// ==========================================

import SiteHeader from "@/components/layout/SiteHeader";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import ScrollToTop from "@/components/common/ScrollToTop";

import "./globals.css";

// ==========================================
// GOOGLE FONTS
// ==========================================

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

// ==========================================
// GLOBAL SEO METADATA
// ==========================================

export const metadata: Metadata = {
  ...createMetadata({
    title: seoConfig.title,
    description: seoConfig.description,
    image: seoConfig.ogImage,
  }),

  ...(seoConfig.siteUrl
    ? {
        metadataBase: new URL(
          seoConfig.siteUrl
        ),
      }
    : {}),

  applicationName: seoConfig.siteName,

  icons: {
    icon: "/favicon.ico",
  },
};

// ==========================================
// ROOT LAYOUT
// ==========================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body
        className={`
          ${inter.variable}
          ${playfair.variable}
          ${cinzel.variable}
          antialiased
          min-h-screen
          bg-[#F5F1EC]
          text-[#0D0D0D]
        `}
      >
        <AppProvider>
          {/* ==================================
              GLOBAL HEADER & NAVIGATION
          ================================== */}

          <SiteHeader
            sticky
            showAnnouncement
            showDesktopMenu
            showMegaMenu
            showMobileBottomNavigation
            showOffers
            showNewArrivals
            showBrands
            desktopMenuTheme="dark"
            mobileNavigationTheme="light"
          >
            {/* ================================
                MAIN WEBSITE CONTENT
            ================================ */}

            <div className="flex min-h-screen flex-col">
              <div className="min-w-0 flex-1">
                {children}
              </div>

              {/* ==============================
                  GLOBAL FOOTER
              ============================== */}

              <Footer
                showBenefits
                showNewsletter
                showSocialLinks
                showContact
                showLegalLinks
              />
            </div>
          </SiteHeader>

          {/* ==================================
              WHATSAPP CUSTOMER SUPPORT
          ================================== */}

          <WhatsAppButton
            position="left"
            size="md"
            bottomOffset={24}
            mobileBottomOffset={84}
            sideOffset={20}
            showTooltip
            showChatPreview
            showOnlineIndicator={false}
          />

          {/* ==================================
              SCROLL TO TOP
          ================================== */}

          <ScrollToTop
            threshold={400}
            position="bottom-right"
            variant="primary"
            size="md"
            bottomOffset={24}
            sideOffset={20}
            showProgress
            className="
              !bottom-[calc(84px+env(safe-area-inset-bottom,0px))]
              lg:!bottom-6
            "
          />
        </AppProvider>
      </body>
    </html>
  );
}