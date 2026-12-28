"use client";

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

// ==========================================
// LAYOUT COMPONENTS
// ==========================================

import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import SearchBar from "@/components/layout/SearchBar";
import SearchDrawer from "@/components/layout/SearchDrawer";
import DesktopMenu from "@/components/layout/DesktopMenu";
import MegaMenu from "@/components/layout/MegaMenu";
import MobileMenu from "@/components/layout/MobileMenu";
import MobileBottomNavigation from "@/components/layout/MobileBottomNav";

// ==========================================
// DATA AND TYPES
// ==========================================

import { allProducts } from "@/data/products";

import type { Product } from "@/types/product";

import type { AnnouncementBarItem } from "@/components/layout/AnnouncementBar";

import type { DesktopMenuItem } from "@/components/layout/DesktopMenu";

import type { MegaMenuSubcategory } from "@/components/layout/MegaMenu";

// ==========================================
// TYPES
// ==========================================

export type HeaderOverlay =
  | "mobile-menu"
  | "search"
  | null;

export type HeaderTheme =
  | "light"
  | "dark"
  | "burgundy";

export interface SiteHeaderProps {
  products?: Product[];

  announcements?: AnnouncementBarItem[];

  navigationItems?: DesktopMenuItem[];

  subcategories?: MegaMenuSubcategory[];

  sticky?: boolean;

  showAnnouncement?: boolean;

  showDesktopMenu?: boolean;

  showMegaMenu?: boolean;

  showMobileBottomNavigation?: boolean;

  showOffers?: boolean;

  showNewArrivals?: boolean;

  showBrands?: boolean;

  desktopMenuTheme?: HeaderTheme;

  mobileNavigationTheme?: HeaderTheme;

  categoryHref?: (slug: string) => string;

  productHref?: (product: Product) => string;

  searchPlaceholder?: string;

  zIndex?: number;

  children?: ReactNode;

  className?: string;
}

// ==========================================
// DEFAULT CATEGORY ROUTE
// ==========================================

function defaultCategoryHref(slug: string): string {
  return `/${encodeURIComponent(slug)}`;
}

// ==========================================
// DEFAULT PRODUCT ROUTE
// ==========================================

function defaultProductHref(product: Product): string {
  return `/product/${encodeURIComponent(product.slug)}`;
}

// ==========================================
// MAIN SITE HEADER
// ==========================================

export function SiteHeader({
  products = allProducts,

  announcements,

  navigationItems,

  subcategories = [],

  sticky = true,

  showAnnouncement = true,

  showDesktopMenu = true,

  showMegaMenu = true,

  showMobileBottomNavigation = true,

  showOffers = true,

  showNewArrivals = true,

  showBrands = true,

  desktopMenuTheme = "light",

  mobileNavigationTheme = "light",

  categoryHref = defaultCategoryHref,

  productHref = defaultProductHref,

  searchPlaceholder = "Find your style...",

  zIndex = 40,

  children,

  className = "",
}: SiteHeaderProps) {
  // ========================================
  // HEADER REFERENCE
  // ========================================

  const headerRef = useRef<HTMLElement>(null);

  // ========================================
  // CENTRAL OVERLAY STATE
  // ========================================

  const [activeOverlay, setActiveOverlay] =
    useState<HeaderOverlay>(null);

  const isMobileMenuOpen =
    activeOverlay === "mobile-menu";

  const isSearchOpen =
    activeOverlay === "search";

  // ========================================
  // AUTOMATIC HEADER HEIGHT
  // ========================================

  useEffect(() => {
    const header = headerRef.current;

    if (!header) return;

    const updateHeaderHeight = () => {
      const height =
        header.getBoundingClientRect().height;

      document.documentElement.style.setProperty(
        "--site-header-height",
        `${Math.ceil(height)}px`,
      );
    };

    updateHeaderHeight();

    const observer =
      new ResizeObserver(updateHeaderHeight);

    observer.observe(header);

    window.addEventListener(
      "resize",
      updateHeaderHeight,
    );

    return () => {
      observer.disconnect();

      window.removeEventListener(
        "resize",
        updateHeaderHeight,
      );

      document.documentElement.style.removeProperty(
        "--site-header-height",
      );
    };
  }, []);

  // ========================================
  // OPEN MOBILE MENU
  // ========================================

  const openMobileMenu = useCallback(() => {
    setActiveOverlay("mobile-menu");
  }, []);

  // ========================================
  // CLOSE MOBILE MENU
  // ========================================

  const closeMobileMenu = useCallback(() => {
    setActiveOverlay((current) =>
      current === "mobile-menu" ? null : current,
    );
  }, []);

  // ========================================
  // OPEN SEARCH DRAWER
  // ========================================

  const openSearchDrawer = useCallback(() => {
    setActiveOverlay("search");
  }, []);

  // ========================================
  // CLOSE SEARCH DRAWER
  // ========================================

  const closeSearchDrawer = useCallback(() => {
    setActiveOverlay((current) =>
      current === "search" ? null : current,
    );
  }, []);

  // ========================================
  // RENDER DYNAMIC MEGA MENU
  // ========================================

  const renderMegaMenu = useCallback(
    (
      item: DesktopMenuItem,
      onClose: () => void,
    ) => (
      <MegaMenu
        item={item}
        onClose={onClose}
        products={products}
        subcategories={subcategories}
        productHref={productHref}
        maxProducts={2}
        maxBrands={6}
        maxSubcategories={8}
        showBrands={showBrands}
        showFeaturedProducts
        showCollections
        showPromoBanner
      />
    ),
    [
      products,
      subcategories,
      productHref,
      showBrands,
    ],
  );

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <>
      {/* ==================================
          MAIN WEBSITE HEADER
      ================================== */}

      <header
        ref={headerRef}
        style={{ zIndex }}
        className={[
          "w-full min-w-0 bg-[#F0EAE2]",

          "shadow-[0_2px_12px_rgba(76,46,32,0.05)]",

          sticky
            ? "sticky top-0"
            : "relative",

          className,
        ].join(" ")}
      >
        {/* ================================
            ANNOUNCEMENT BAR
        ================================ */}

        {showAnnouncement && (
          <AnnouncementBar
            announcements={announcements}
            autoPlay
            interval={5000}
            showArrows
            showCloseButton
            showIcon
          />
        )}

        {/* ================================
            MAIN NAVBAR
        ================================ */}

        <Navbar
          onMenuOpen={openMobileMenu}
          onSearchOpen={openSearchDrawer}
          searchContent={
            <SearchBar
              products={products}
              placeholder={searchPlaceholder}
              productHref={productHref}
              debounceDelay={300}
              minCharacters={2}
              maxResults={6}
              showRecentSearches
              showPopularSearches
              showCategories
              showBrands={showBrands}
              showProductImages
            />
          }
        />

        {/* ================================
            DESKTOP NAVIGATION
        ================================ */}

        {showDesktopMenu && (
          <DesktopMenu
            items={navigationItems}
            products={products}
            categoryHref={categoryHref}
            theme={desktopMenuTheme}
            showHome
            showOffers={showOffers}
            showNewArrivals={showNewArrivals}
            enableMegaMenu={showMegaMenu}
            renderMegaMenu={
              showMegaMenu
                ? renderMegaMenu
                : undefined
            }
          />
        )}
      </header>

      {/* ==================================
          MOBILE SIDEBAR MENU
      ================================== */}

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        onSearchOpen={openSearchDrawer}
        items={navigationItems}
        products={products}
        subcategories={subcategories}
        categoryHref={categoryHref}
        showSearch
        showAccount
        showSupport
        showOffers={showOffers}
        showNewArrivals={showNewArrivals}
        showBrands={showBrands}
        allowMultiple={false}
      />

      {/* ==================================
          MOBILE SEARCH DRAWER
      ================================== */}

      <SearchDrawer
        isOpen={isSearchOpen}
        onClose={closeSearchDrawer}
        products={products}
        productHref={productHref}
        placeholder={searchPlaceholder}
        position="right"
        maxResults={6}
        debounceDelay={300}
        showCategories
        showPopularSearches
        showRecentSearches
        showBrands={showBrands}
        showProductImages
        showFooter
      />

      {/* ==================================
          OPTIONAL PAGE CONTENT
      ================================== */}

      {children}

      {/* ==================================
          MOBILE BOTTOM NAVIGATION
      ================================== */}

      {showMobileBottomNavigation && (
        <MobileBottomNavigation
          onCategoriesOpen={openMobileMenu}
          theme={mobileNavigationTheme}
          showWishlist
          showCart
          showAccount
          showLabels
          showCounters
          showActiveIndicator
          showSpacer={Boolean(children)}
          zIndex={40}
        />
      )}
    </>
  );
}

export default SiteHeader;
