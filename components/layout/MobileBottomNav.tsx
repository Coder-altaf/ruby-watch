"use client";

import { Suspense, type ReactNode } from "react";

import Link from "next/link";

import { usePathname } from "next/navigation";

import { motion, useReducedMotion } from "framer-motion";

import {
  Home,
  LayoutGrid,
  Heart,
  ShoppingBag,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { useAppSelector } from "@/store/hooks";

import { selectCartCount } from "@/store/slices/cartSlice";

import { selectWishlistCount } from "@/store/slices/wishlistSlice";

import { selectIsAuthenticated } from "@/store/slices/authSlice";

// ==========================================
// TYPES
// ==========================================

export interface MobileNavigationItem {
  id: string;

  label: string;

  href: string;

  icon: LucideIcon;

  count?: number;

  activePaths?: string[];

  exact?: boolean;

  onClick?: () => void;
}

export interface MobileBottomNavigationProps {
  items?: MobileNavigationItem[];

  onCategoriesOpen?: () => void;

  showWishlist?: boolean;

  showCart?: boolean;

  showAccount?: boolean;

  showLabels?: boolean;

  showCounters?: boolean;

  showActiveIndicator?: boolean;

  showSpacer?: boolean;

  hidden?: boolean;

  hideOnPaths?: string[];

  theme?: "light" | "dark" | "burgundy";

  zIndex?: number;

  className?: string;
}

// ==========================================
// CATEGORY ROUTES
// ==========================================

const categoryPaths = [
  "/categories",
  "/watches",
  "/clocks",
  "/goggles",
  "/caps",
  "/belts",
  "/wallets",
  "/bags",
  "/lights",
  "/collections",
];

// ==========================================
// DEFAULT HIDDEN ROUTES
// ==========================================

const defaultHiddenPaths = [
  "/checkout",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/admin",
];

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    background: "bg-white",

    border: "border-[#E4D9CA]",

    active: "text-[#800020]",

    inactive: "text-[#777777]",

    hover: "hover:text-[#800020]",

    activeBackground: "bg-[#F8F0F2]",

    indicator: "bg-[#800020]",

    counter: "bg-[#800020] text-white",

    focus: "focus-visible:outline-[#800020]",
  },

  dark: {
    background: "bg-[#0D0D0D]",

    border: "border-[#333333]",

    active: "text-[#D4AF37]",

    inactive: "text-white/60",

    hover: "hover:text-[#D4AF37]",

    activeBackground: "bg-white/10",

    indicator: "bg-[#D4AF37]",

    counter: "bg-[#D4AF37] text-[#0D0D0D]",

    focus: "focus-visible:outline-[#D4AF37]",
  },

  burgundy: {
    background: "bg-[#800020]",

    border: "border-[#600018]",

    active: "text-[#D4AF37]",

    inactive: "text-white/70",

    hover: "hover:text-[#D4AF37]",

    activeBackground: "bg-white/10",

    indicator: "bg-[#D4AF37]",

    counter: "bg-[#D4AF37] text-[#0D0D0D]",

    focus: "focus-visible:outline-[#D4AF37]",
  },
};

// ==========================================
// ROUTE MATCHING
// ==========================================

export function matchesMobilePath(
  pathname: string,
  href: string,
  exact = false,
): boolean {
  const cleanHref = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

  const cleanPathname = pathname.replace(/\/+$/, "") || "/";

  if (cleanHref === "/" || exact) {
    return cleanPathname === cleanHref;
  }

  return (
    cleanPathname === cleanHref || cleanPathname.startsWith(`${cleanHref}/`)
  );
}

// ==========================================
// ACTIVE NAVIGATION ITEM
// ==========================================

export function isMobileNavigationActive(
  pathname: string,
  item: MobileNavigationItem,
): boolean {
  if (matchesMobilePath(pathname, item.href, item.exact)) {
    return true;
  }

  return (
    item.activePaths?.some((path) => matchesMobilePath(pathname, path)) ?? false
  );
}

// ==========================================
// FORMAT COUNTER
// ==========================================

function formatCounter(count: number): string {
  if (count > 99) {
    return "99+";
  }

  return String(Math.max(0, count));
}

// ==========================================
// NAVIGATION COUNTER
// ==========================================

interface NavigationCounterProps {
  count: number;

  className?: string;
}

function NavigationCounter({ count, className = "" }: NavigationCounterProps) {
  if (!Number.isFinite(count) || count <= 0) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className={`
        absolute -right-1.5 -top-1
        flex h-[14px] min-w-[14px]
        items-center justify-center
        rounded-full px-1
        text-[8px] font-bold
        leading-none
        ${className}
      `}
    >
      {formatCounter(count)}
    </span>
  );
}

// ==========================================
// SINGLE NAVIGATION ITEM
// ==========================================

interface NavigationButtonProps {
  item: MobileNavigationItem;

  active: boolean;

  theme: keyof typeof themeConfig;

  showLabels: boolean;

  showCounters: boolean;

  showActiveIndicator: boolean;
}

function NavigationButton({
  item,
  active,
  theme,
  showLabels,
  showCounters,
  showActiveIndicator,
}: NavigationButtonProps) {
  const Icon = item.icon;

  const colors = themeConfig[theme];

  const prefersReducedMotion = useReducedMotion();

  const count = item.count ?? 0;

  const ariaLabel =
    showCounters && count > 0 ? `${item.label}, ${count} items` : item.label;

  const buttonClassName = [
    "relative flex min-h-[52px]",
    "w-full min-w-0 flex-col",
    "items-center justify-center",
    "gap-0.5 px-0.5 py-1",
    "transition-colors duration-200",
    "focus-visible:outline-2",
    "focus-visible:-outline-offset-2",

    colors.focus,

    active ? colors.active : colors.inactive,

    colors.hover,
  ].join(" ");

  const content: ReactNode = (
    <>
      {/* Active Indicator */}

      {active && showActiveIndicator && (
        <motion.span
          layoutId="mobile-navigation-indicator"
          initial={false}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.25,
          }}
          className={`
            absolute bottom-0.5 left-1/2
            h-[2px] w-3.5
            -translate-x-1/2
            rounded-full
            ${colors.indicator}
          `}
        />
      )}

      {/* Navigation Icon */}

      <motion.span
        whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
        className={[
          "relative flex h-7 w-10 max-w-full",
          "items-center justify-center",
          "rounded-lg transition-colors",

          active ? colors.activeBackground : "bg-transparent",
        ].join(" ")}
      >
        <span className="relative">
          <Icon size={19} strokeWidth={active ? 2.2 : 1.7} aria-hidden="true" />

          {showCounters && (
            <NavigationCounter count={count} className={colors.counter} />
          )}
        </span>
      </motion.span>

      {/* Navigation Label */}

      {showLabels && (
        <span
          className={[
            "max-w-full truncate",
            "text-[10px] leading-tight",

            active ? "font-semibold" : "font-medium",
          ].join(" ")}
        >
          {item.label}
        </span>
      )}
    </>
  );

  // Custom action, such as opening
  // the mobile category drawer.

  if (item.onClick) {
    return (
      <button
        type="button"
        onClick={item.onClick}
        aria-label={ariaLabel}
        className={buttonClassName}
      >
        {content}
      </button>
    );
  }

  // Standard page navigation.

  return (
    <Link
      href={item.href}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className={buttonClassName}
    >
      {content}
    </Link>
  );
}

// ==========================================
// MAIN NAVIGATION COMPONENT
// ==========================================

function MobileBottomNavigationContent({
  items,

  onCategoriesOpen,

  showWishlist = true,

  showCart = true,

  showAccount = true,

  showLabels = true,

  showCounters = true,

  showActiveIndicator = true,

  showSpacer = true,

  hidden = false,

  hideOnPaths = defaultHiddenPaths,

  theme = "light",

  zIndex = 40,

  className = "",
}: MobileBottomNavigationProps) {
  const pathname = usePathname() ?? "/";

  // ========================================
  // REDUX STATE
  // ========================================

  const cartCount = useAppSelector(selectCartCount);

  const wishlistCount = useAppSelector(selectWishlistCount);

  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const colors = themeConfig[theme];

  // ========================================
  // DEFAULT NAVIGATION ITEMS
  // ========================================

  const defaultItems: MobileNavigationItem[] = [
    {
      id: "home",

      label: "Home",

      href: "/",

      icon: Home,

      exact: true,
    },

    {
      id: "categories",

      label: "Categories",

      href: "/categories",

      icon: LayoutGrid,

      activePaths: categoryPaths,

      onClick: onCategoriesOpen,
    },

    ...(showWishlist
      ? [
          {
            id: "wishlist",

            label: "Wishlist",

            href: "/wishlist",

            icon: Heart,

            count: wishlistCount,
          },
        ]
      : []),

    ...(showCart
      ? [
          {
            id: "cart",

            label: "Cart",

            href: "/cart",

            icon: ShoppingBag,

            count: cartCount,
          },
        ]
      : []),

    ...(showAccount
      ? [
          {
            id: "account",

            label: "Account",

            href: isAuthenticated ? "/account" : "/login",

            icon: UserRound,

            activePaths: ["/account", "/login", "/register"],
          },
        ]
      : []),
  ];

  const navigationItems = items ?? defaultItems;

  // ========================================
  // HIDE ON SPECIFIC PAGES
  // ========================================

  const shouldHide =
    hidden ||
    navigationItems.length === 0 ||
    hideOnPaths.some((path) => matchesMobilePath(pathname, path));

  if (shouldHide) {
    return null;
  }

  // ========================================
  // FIND ACTIVE ITEM
  // ========================================

  const activeItemId = navigationItems.find((item) =>
    isMobileNavigationActive(pathname, item),
  )?.id;

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <>
      {/* Fixed Mobile Bottom Navigation */}

      <nav
        aria-label="Mobile bottom navigation"
        style={{
          zIndex,

          bottom: "calc(8px + env(safe-area-inset-bottom, 0px))",
        }}
        className={[
          "fixed left-2 right-2 mx-auto max-w-xl",

          "rounded-2xl border",

          "shadow-[0_4px_24px_rgba(76,46,32,0.14)]",

          "lg:hidden",

          colors.background,

          colors.border,

          className,
        ].join(" ")}
      >
        <div
          style={{
            gridTemplateColumns: `repeat(${navigationItems.length}, minmax(0, 1fr))`,
          }}
          className="
            mx-auto grid
            w-full max-w-xl
            items-stretch
          "
        >
          {navigationItems.map((item) => (
            <NavigationButton
              key={item.id}
              item={item}
              active={activeItemId === item.id}
              theme={theme}
              showLabels={showLabels}
              showCounters={showCounters}
              showActiveIndicator={showActiveIndicator}
            />
          ))}
        </div>
      </nav>

      {/* Prevent Bottom Content Overlap */}

      {showSpacer && (
        <div
          aria-hidden="true"
          style={{
            height: "calc(70px + env(safe-area-inset-bottom, 0px))",
          }}
          className="
            w-full shrink-0
            lg:hidden
          "
        />
      )}
    </>
  );
}

// ==========================================
// SUSPENSE FALLBACK
// ==========================================

function MobileNavigationFallback() {
  return (
    <div
      aria-hidden="true"
      className="
        fixed left-2 right-2 z-40 mx-auto max-w-xl rounded-2xl border
        border-[#E4D9CA]
        bg-white lg:hidden
      "
      style={{
        bottom: "calc(8px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div
        className="
          mx-auto grid max-w-xl
          grid-cols-5
        "
      >
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="
                flex h-[52px] flex-col
                items-center
                justify-center gap-1
              "
          >
            <div
              className="
                  h-4 w-4 rounded-md
                  bg-[#F5F1EC]
                  animate-pulse
                  motion-reduce:animate-none
                "
            />

            <div
              className="
                  h-1.5 w-8 rounded
                  bg-[#F5F1EC]
                  animate-pulse
                  motion-reduce:animate-none
                "
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// SUSPENSE WRAPPER
// ==========================================

export function MobileBottomNavigation(props: MobileBottomNavigationProps) {
  return (
    <Suspense fallback={<MobileNavigationFallback />}>
      <MobileBottomNavigationContent {...props} />
    </Suspense>
  );
}

export default MobileBottomNavigation;

