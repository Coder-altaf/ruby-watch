"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { usePathname } from "next/navigation";

import { Home, ChevronRight, Slash, Dot, Ellipsis } from "lucide-react";

// ==========================================
// BREADCRUMB TYPES
// ==========================================

export type BreadcrumbVariant = "default" | "minimal" | "contained" | "premium";

export type BreadcrumbSeparator = "chevron" | "slash" | "dot";

export type BreadcrumbSize = "sm" | "md" | "lg";

export type BreadcrumbTheme = "light" | "dark";

export interface BreadcrumbItem {
  label: string;

  href?: string;

  icon?: ReactNode;
}

export interface BreadcrumbProps {
  items?: BreadcrumbItem[];

  variant?: BreadcrumbVariant;

  separator?: BreadcrumbSeparator;

  size?: BreadcrumbSize;

  theme?: BreadcrumbTheme;

  showHome?: boolean;

  showHomeIcon?: boolean;

  showHomeLabel?: boolean;

  homeLabel?: string;

  homeHref?: string;

  autoGenerate?: boolean;

  maxItems?: number;

  customLabels?: Record<string, string>;

  hiddenSegments?: string[];

  className?: string;
}

// ==========================================
// DEFAULT ROUTE LABELS
// ==========================================

const defaultLabels: Record<string, string> = {
  watches: "Watches",

  clocks: "Clocks",

  goggles: "Goggles",

  caps: "Caps",

  belts: "Belts",

  wallets: "Wallets",

  bags: "Bags",

  lights: "Lights",

  categories: "Categories",

  products: "Products",

  product: "Product",

  collections: "Collections",

  brands: "Brands",

  offers: "Offers",

  cart: "Shopping Cart",

  wishlist: "Wishlist",

  checkout: "Checkout",

  account: "My Account",

  profile: "My Profile",

  orders: "My Orders",

  addresses: "Saved Addresses",

  notifications: "Notifications",

  settings: "Settings",

  login: "Sign In",

  register: "Create Account",

  "forgot-password": "Forgot Password",

  "reset-password": "Reset Password",

  search: "Search Results",

  about: "About Us",

  contact: "Contact Us",

  faq: "FAQs",

  "privacy-policy": "Privacy Policy",

  "terms-conditions": "Terms & Conditions",

  "return-policy": "Return Policy",

  "shipping-policy": "Shipping Policy",

  "refund-policy": "Refund Policy",

  "order-success": "Order Successful",

  "track-order": "Track Order",

  "new-arrivals": "New Arrivals",

  "best-sellers": "Best Sellers",

  trending: "Trending Products",

  featured: "Featured Products",

  "recently-viewed": "Recently Viewed",
};

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  BreadcrumbSize,
  {
    text: string;

    icon: number;

    separator: number;

    gap: string;
  }
> = {
  sm: {
    text: "text-xs",

    icon: 14,

    separator: 12,

    gap: "gap-1.5",
  },

  md: {
    text: "text-xs sm:text-sm",

    icon: 16,

    separator: 14,

    gap: "gap-2",
  },

  lg: {
    text: "text-sm sm:text-base",

    icon: 18,

    separator: 16,

    gap: "gap-3",
  },
};

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

const variantStyles: Record<BreadcrumbVariant, string> = {
  default: "py-3",

  minimal: "py-2",

  contained: `
    rounded-lg border
    border-[#DED9D3]
    bg-[#F5F1EC]
    px-4 py-3
  `,

  premium: `
    border-b border-[#D4A64E]/30
    py-4
  `,
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig: Record<
  BreadcrumbTheme,
  {
    link: string;

    active: string;

    separator: string;

    ellipsis: string;
  }
> = {
  light: {
    link: `
      text-gray-500
      hover:text-[#800020]
    `,

    active: "text-[#800020]",

    separator: "text-gray-400",

    ellipsis: "text-gray-400",
  },

  dark: {
    link: `
      text-gray-300
      hover:text-[#D4A64E]
    `,

    active: "text-[#D4A64E]",

    separator: "text-gray-500",

    ellipsis: "text-gray-400",
  },
};

// ==========================================
// SAFE URL DECODING
// ==========================================

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

// ==========================================
// FORMAT URL SEGMENT
// ==========================================

export function formatBreadcrumbLabel(segment: string): string {
  const decoded = decodeSegment(segment);

  return decoded
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

// ==========================================
// GENERATE BREADCRUMB FROM URL
// ==========================================

export function generateBreadcrumbItems(
  pathname: string,

  customLabels: Record<string, string> = {},

  hiddenSegments: string[] = [],
): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);

  return segments.flatMap((segment, index) => {
    const decoded = decodeSegment(segment);

    if (hiddenSegments.includes(decoded)) {
      return [];
    }

    const href = "/" + segments.slice(0, index + 1).join("/");

    const label =
      customLabels[href] ??
      customLabels[decoded] ??
      defaultLabels[decoded] ??
      formatBreadcrumbLabel(segment);

    return [
      {
        label,

        href,
      },
    ];
  });
}

// ==========================================
// BREADCRUMB SEPARATOR
// ==========================================

function BreadcrumbSeparatorIcon({
  separator,

  size,

  className,
}: {
  separator: BreadcrumbSeparator;

  size: number;

  className?: string;
}) {
  const SeparatorIcon =
    separator === "slash" ? Slash : separator === "dot" ? Dot : ChevronRight;

  return (
    <SeparatorIcon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    />
  );
}

// ==========================================
// DISPLAY ITEM TYPES
// ==========================================

type DisplayItem =
  | {
      type: "item";

      item: BreadcrumbItem;

      index: number;
    }
  | {
      type: "ellipsis";

      hiddenLabels: string[];
    };

// ==========================================
// COLLAPSE LONG BREADCRUMB
// ==========================================

function collapseBreadcrumbItems(
  items: BreadcrumbItem[],

  maxItems: number,
): DisplayItem[] {
  const indexedItems: DisplayItem[] = items.map((item, index) => ({
    type: "item",

    item,

    index,
  }));

  const limit = Number.isFinite(maxItems)
    ? Math.max(3, Math.floor(maxItems))
    : 5;

  if (items.length <= limit) {
    return indexedItems;
  }

  const tailCount = limit - 2;

  const hiddenItems = items.slice(
    1,

    items.length - tailCount,
  );

  return [
    indexedItems[0],

    {
      type: "ellipsis",

      hiddenLabels: hiddenItems.map((item) => item.label),
    },

    ...indexedItems.slice(-tailCount),
  ];
}

// ==========================================
// MAIN BREADCRUMB COMPONENT
// ==========================================

export function Breadcrumb({
  items,

  variant = "default",

  separator = "chevron",

  size = "md",

  theme = "light",

  showHome = true,

  showHomeIcon = true,

  showHomeLabel = true,

  homeLabel = "Home",

  homeHref = "/",

  autoGenerate = true,

  maxItems = 5,

  customLabels = {},

  hiddenSegments = [],

  className = "",
}: BreadcrumbProps) {
  // ========================================
  // CURRENT PATHNAME
  // ========================================

  const pathname = usePathname();

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  // ========================================
  // RESOLVE BREADCRUMB ITEMS
  // ========================================

  const resolvedItems =
    items ??
    (autoGenerate
      ? generateBreadcrumbItems(
          pathname ?? "/",

          customLabels,

          hiddenSegments,
        )
      : []);

  // ========================================
  // HOME BREADCRUMB
  // ========================================

  const alreadyHasHome = resolvedItems[0]?.href === homeHref;

  const homeItem: BreadcrumbItem = {
    label: homeLabel,

    href: homeHref,

    icon: showHomeIcon ? (
      <Home size={styles.icon} strokeWidth={1.7} aria-hidden="true" />
    ) : undefined,
  };

  const allItems: BreadcrumbItem[] =
    showHome && !alreadyHasHome ? [homeItem, ...resolvedItems] : resolvedItems;

  const displayItems = collapseBreadcrumbItems(
    allItems,

    maxItems,
  );

  // Hide breadcrumb if no items exist.

  if (allItems.length === 0) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <nav
      aria-label="Breadcrumb"
      className={[
        "w-full min-w-0",

        variantStyles[variant],

        variant === "contained" && theme === "dark"
          ? "!border-white/10 !bg-[#171717]"
          : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ol
        className={[
          "flex min-w-0 flex-wrap",

          "items-center",

          styles.text,

          styles.gap,
        ].join(" ")}
      >
        {displayItems.map((displayItem, displayIndex) => {
          // ==============================
          // COLLAPSED ITEMS
          // ==============================

          if (displayItem.type === "ellipsis") {
            return (
              <li
                key="breadcrumb-ellipsis"
                className={["inline-flex items-center", styles.gap].join(" ")}
              >
                <BreadcrumbSeparatorIcon
                  separator={separator}
                  size={styles.separator}
                  className={colors.separator}
                />

                <span
                  title={displayItem.hiddenLabels.join(" / ")}
                  className={colors.ellipsis}
                >
                  <Ellipsis size={styles.icon} aria-hidden="true" />

                  <span className="sr-only">
                    {displayItem.hiddenLabels.join(", ")}
                  </span>
                </span>
              </li>
            );
          }

          // ==============================
          // NORMAL BREADCRUMB ITEM
          // ==============================

          const { item, index } = displayItem;

          const isLast = index === allItems.length - 1;

          const isHome = index === 0 && item.href === homeHref;

          const itemIcon = isHome
            ? showHomeIcon
              ? (item.icon ?? (
                  <Home
                    size={styles.icon}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                ))
              : undefined
            : item.icon;

          const hideLabel = isHome && !showHomeLabel && Boolean(itemIcon);

          const content = (
            <>
              {itemIcon && (
                <span aria-hidden="true" className="shrink-0">
                  {itemIcon}
                </span>
              )}

              <span className={hideLabel ? "sr-only" : "min-w-0 break-words"}>
                {item.label}
              </span>
            </>
          );

          return (
            <li
              key={`${item.href ?? item.label}-${index}`}
              className={[
                "inline-flex min-w-0",

                "max-w-full items-center",

                styles.gap,
              ].join(" ")}
            >
              {/* Separator */}

              {displayIndex > 0 && (
                <BreadcrumbSeparatorIcon
                  separator={separator}
                  size={styles.separator}
                  className={colors.separator}
                />
              )}

              {/* Current page */}

              {isLast ? (
                <span
                  aria-current="page"
                  className={[
                    "inline-flex min-w-0",

                    "items-center gap-1.5",

                    "font-medium",

                    colors.active,
                  ].join(" ")}
                >
                  {content}
                </span>
              ) : item.href ? (
                /* Navigation link */

                <Link
                  href={item.href}
                  className={[
                    "inline-flex min-w-0",

                    "items-center gap-1.5",

                    "transition-colors",

                    "hover:underline",

                    "rounded-sm",

                    "focus-visible:outline-none",

                    "focus-visible:ring-2",

                    "focus-visible:ring-[#D4A64E]",

                    colors.link,
                  ].join(" ")}
                >
                  {content}
                </Link>
              ) : (
                /* Non-clickable item */

                <span
                  className={[
                    "inline-flex min-w-0",

                    "items-center gap-1.5",

                    colors.link,
                  ].join(" ")}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ==========================================
// PRODUCT BREADCRUMB
// ==========================================

export interface ProductBreadcrumbProps extends Omit<BreadcrumbProps, "items"> {
  productName: string;

  categoryName?: string;

  categoryHref?: string;

  subcategoryName?: string;

  subcategoryHref?: string;
}

export function ProductBreadcrumb({
  productName,

  categoryName,

  categoryHref,

  subcategoryName,

  subcategoryHref,

  ...props
}: ProductBreadcrumbProps) {
  const items: BreadcrumbItem[] = [];

  if (categoryName) {
    items.push({
      label: categoryName,

      href: categoryHref,
    });
  }

  if (subcategoryName) {
    items.push({
      label: subcategoryName,

      href: subcategoryHref,
    });
  }

  items.push({
    label: productName,
  });

  return <Breadcrumb {...props} items={items} />;
}

// ==========================================
// CATEGORY BREADCRUMB
// ==========================================

export interface CategoryBreadcrumbProps extends Omit<
  BreadcrumbProps,
  "items"
> {
  categoryName: string;

  categoryHref?: string;

  subcategoryName?: string;
}

export function CategoryBreadcrumb({
  categoryName,

  categoryHref,

  subcategoryName,

  ...props
}: CategoryBreadcrumbProps) {
  const items: BreadcrumbItem[] = [
    {
      label: categoryName,

      href: categoryHref,
    },
  ];

  if (subcategoryName) {
    items.push({
      label: subcategoryName,
    });
  }

  return <Breadcrumb {...props} items={items} />;
}

// ==========================================
// ACCOUNT BREADCRUMB
// ==========================================

export interface AccountBreadcrumbProps extends Omit<BreadcrumbProps, "items"> {
  pageName?: string;

  accountHref?: string;
}

export function AccountBreadcrumb({
  pageName,

  accountHref = "/account",

  ...props
}: AccountBreadcrumbProps) {
  const items: BreadcrumbItem[] = [
    {
      label: "My Account",

      href: accountHref,
    },
  ];

  if (pageName) {
    items.push({
      label: pageName,
    });
  }

  return <Breadcrumb {...props} items={items} />;
}

// ==========================================
// CHECKOUT BREADCRUMB
// ==========================================

export interface CheckoutBreadcrumbProps extends Omit<
  BreadcrumbProps,
  "items"
> {
  stepName?: string;

  cartHref?: string;

  checkoutHref?: string;
}

export function CheckoutBreadcrumb({
  stepName,

  cartHref = "/cart",

  checkoutHref = "/checkout",

  ...props
}: CheckoutBreadcrumbProps) {
  const items: BreadcrumbItem[] = [
    {
      label: "Shopping Cart",

      href: cartHref,
    },

    {
      label: "Checkout",

      href: checkoutHref,
    },
  ];

  if (stepName) {
    items.push({
      label: stepName,
    });
  }

  return <Breadcrumb {...props} items={items} />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Breadcrumb;
