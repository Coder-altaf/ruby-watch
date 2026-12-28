"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import {
  ShoppingBag,
  Heart,
  Search,
  Package,
  MapPin,
  Bell,
  ShoppingCart,
  SlidersHorizontal,
  Clock,
  Star,
  Ticket,
  Inbox,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

import Button, { type ButtonVariant } from "@/components/common/Button";

// ==========================================
// EMPTY STATE TYPES
// ==========================================

export type EmptyStateVariant =
  | "cart"
  | "wishlist"
  | "products"
  | "search"
  | "orders"
  | "addresses"
  | "notifications"
  | "filters"
  | "recently-viewed"
  | "reviews"
  | "offers"
  | "custom";

export type EmptyStateSize = "sm" | "md" | "lg";

export interface EmptyStateAction {
  label: string;

  href?: string;

  onClick?: () => void;

  variant?: ButtonVariant;

  icon?: ReactNode;

  disabled?: boolean;

  loading?: boolean;
}

export interface EmptyStateProps {
  variant?: EmptyStateVariant;

  size?: EmptyStateSize;

  title?: ReactNode;

  description?: ReactNode;

  icon?: ReactNode;

  illustration?: ReactNode;

  action?: EmptyStateAction;

  secondaryAction?: EmptyStateAction;

  showDefaultAction?: boolean;

  showIcon?: boolean;

  showDecoration?: boolean;

  bordered?: boolean;

  animated?: boolean;

  children?: ReactNode;

  className?: string;
}

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

interface EmptyStateConfig {
  icon: LucideIcon;

  title: string;

  description: string;

  action?: EmptyStateAction;
}

const variantConfig: Record<EmptyStateVariant, EmptyStateConfig> = {
  cart: {
    icon: ShoppingBag,

    title: "Your Cart is Empty",

    description:
      "Discover our premium collections and add your favourite products to your shopping cart.",

    action: {
      label: "Continue Shopping",
      href: "/",
    },
  },

  wishlist: {
    icon: Heart,

    title: "Your Wishlist is Empty",

    description:
      "Save your favourite products and find them here whenever you want.",

    action: {
      label: "Explore Products",
      href: "/",
    },
  },

  products: {
    icon: Package,

    title: "No Products Found",

    description:
      "There are no products available here right now. Explore our other collections.",

    action: {
      label: "Explore Collections",
      href: "/",
    },
  },

  search: {
    icon: Search,

    title: "No Search Results",

    description:
      "We couldn't find any matching products. Try searching with a different keyword.",

    action: {
      label: "Browse Products",
      href: "/",
    },
  },

  orders: {
    icon: ShoppingCart,

    title: "No Orders Yet",

    description:
      "Your order history will appear here once you place your first order.",

    action: {
      label: "Start Shopping",
      href: "/",
    },
  },

  addresses: {
    icon: MapPin,

    title: "No Saved Addresses",

    description:
      "Add a delivery address for a faster and smoother checkout experience.",
  },

  notifications: {
    icon: Bell,

    title: "No Notifications",

    description:
      "You're all caught up! New updates and notifications will appear here.",
  },

  filters: {
    icon: SlidersHorizontal,

    title: "No Matching Products",

    description:
      "No products match your selected filters. Try changing or resetting your filters.",
  },

  "recently-viewed": {
    icon: Clock,

    title: "No Recently Viewed Products",

    description:
      "Products you explore will appear here, making it easier to find them again.",

    action: {
      label: "Explore Products",
      href: "/",
    },
  },

  reviews: {
    icon: Star,

    title: "No Reviews Yet",

    description:
      "This product hasn't received any reviews yet. Customer reviews will appear here.",
  },

  offers: {
    icon: Ticket,

    title: "No Offers Available",

    description:
      "There are no active offers right now. Check back soon for exclusive deals.",

    action: {
      label: "Continue Shopping",
      href: "/",
    },
  },

  custom: {
    icon: Inbox,

    title: "Nothing Here Yet",

    description: "There is no content available at the moment.",
  },
};

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  EmptyStateSize,
  {
    container: string;

    iconWrapper: string;

    innerCircle: string;

    iconSize: number;

    title: string;

    description: string;

    buttonSize: "sm" | "md" | "lg";
  }
> = {
  sm: {
    container: "min-h-[180px] px-4 py-6",

    iconWrapper: "h-16 w-16",

    innerCircle: "h-12 w-12",

    iconSize: 24,

    title: "text-base",

    description: "text-xs max-w-xs",

    buttonSize: "sm",
  },

  md: {
    container: "min-h-[320px] px-5 py-10",

    iconWrapper: "h-24 w-24",

    innerCircle: "h-[72px] w-[72px]",

    iconSize: 34,

    title: "text-xl sm:text-2xl",

    description: "text-sm max-w-md",

    buttonSize: "md",
  },

  lg: {
    container: "min-h-[440px] px-6 py-14",

    iconWrapper: "h-32 w-32",

    innerCircle: "h-24 w-24",

    iconSize: 44,

    title: "text-2xl sm:text-3xl",

    description: "text-sm sm:text-base max-w-lg",

    buttonSize: "lg",
  },
};

// ==========================================
// LINK BUTTON STYLES
// ==========================================

const linkVariantStyles: Record<ButtonVariant, string> = {
  primary: `
    border-transparent
    bg-[#800020] text-white
    hover:bg-[#590016]
  `,

  secondary: `
    border-transparent
    bg-[#0D0D0D] text-white
    hover:bg-[#292929]
  `,

  gold: `
    border-transparent
    bg-[#D4A64E] text-[#0D0D0D]
    hover:bg-[#BF913B]
  `,

  outline: `
    border-[#800020]
    bg-transparent text-[#800020]
    hover:bg-[#800020]/5
  `,

  ghost: `
    border-transparent
    bg-transparent text-[#800020]
    hover:bg-[#F5F1EC]
  `,

  danger: `
    border-transparent
    bg-red-600 text-white
    hover:bg-red-700
  `,

  link: `
    border-transparent
    bg-transparent text-[#800020]
    hover:underline
  `,
};

const linkSizeStyles = {
  sm: "min-h-9 px-4 text-xs",

  md: "min-h-11 px-5 text-sm",

  lg: "min-h-12 px-6 text-sm",
};

// ==========================================
// EMPTY STATE ACTION COMPONENT
// ==========================================

function EmptyAction({
  action,

  size,

  secondary = false,
}: {
  action: EmptyStateAction;

  size: EmptyStateSize;

  secondary?: boolean;
}) {
  const buttonSize = sizeConfig[size].buttonSize;

  const variant = action.variant ?? (secondary ? "outline" : "primary");

  const actionIcon =
    action.icon ??
    (!secondary ? <ArrowRight size={16} aria-hidden="true" /> : null);

  // ========================================
  // NAVIGATION ACTION
  // ========================================

  if (action.href && !action.disabled && !action.loading) {
    return (
      <Link
        href={action.href}
        onClick={action.onClick}
        className={[
          "inline-flex items-center",
          "justify-center gap-2",
          "rounded-md border",
          "font-medium transition-colors",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-[#D4A64E]",
          "focus-visible:ring-offset-2",

          linkVariantStyles[variant],

          linkSizeStyles[buttonSize],
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {action.label}

        {actionIcon}
      </Link>
    );
  }

  // ========================================
  // BUTTON ACTION
  // ========================================

  return (
    <Button
      type="button"
      variant={variant}
      size={buttonSize}
      disabled={action.disabled || (!action.onClick && !action.href)}
      loading={action.loading}
      onClick={action.onClick}
      rightIcon={actionIcon}
    >
      {action.label}
    </Button>
  );
}

// ==========================================
// MAIN EMPTY STATE COMPONENT
// ==========================================

export function EmptyState({
  variant = "custom",

  size = "md",

  title,

  description,

  icon,

  illustration,

  action,

  secondaryAction,

  showDefaultAction = true,

  showIcon = true,

  showDecoration = true,

  bordered = false,

  animated = true,

  children,

  className = "",
}: EmptyStateProps) {
  // ========================================
  // CONFIGURATION
  // ========================================

  const reduceMotion = useReducedMotion();

  const config = variantConfig[variant];

  const styles = sizeConfig[size];

  const DefaultIcon = config.icon;

  const resolvedTitle = title ?? config.title;

  const resolvedDescription = description ?? config.description;

  const resolvedAction =
    action ?? (showDefaultAction ? config.action : undefined);

  const shouldAnimate = animated && !reduceMotion;

  // ========================================
  // RENDER
  // ========================================

  return (
    <motion.div
      initial={
        shouldAnimate
          ? {
              opacity: 0,
              y: 12,
            }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: shouldAnimate ? 0.3 : 0,

        ease: "easeOut",
      }}
      className={[
        "flex w-full flex-col",

        "items-center justify-center",

        "text-center",

        styles.container,

        bordered ? "rounded-xl border border-[#DED9D3] bg-white" : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          CUSTOM ILLUSTRATION
      ================================ */}

      {illustration ? (
        <div aria-hidden="true" className="mb-6 max-w-full">
          {illustration}
        </div>
      ) : (
        showIcon && (
          <div
            aria-hidden="true"
            className={[
              "relative mb-6 flex",

              "shrink-0 items-center",

              "justify-center rounded-full",

              "bg-[#F5F1EC]",

              styles.iconWrapper,
            ].join(" ")}
          >
            {/* Decorative outer circle */}

            {showDecoration && (
              <>
                <span
                  className="
                    absolute -right-1 top-2
                    h-2 w-2 rounded-full
                    bg-[#D4A64E]
                  "
                />

                <span
                  className="
                    absolute bottom-1 left-0
                    h-1.5 w-1.5 rounded-full
                    bg-[#800020]/30
                  "
                />
              </>
            )}

            {/* Main icon */}

            <div
              className={[
                "flex items-center",

                "justify-center rounded-full",

                "text-[#800020]",

                showDecoration ? "border border-[#D4A64E]/50" : "",

                styles.innerCircle,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {icon ?? <DefaultIcon size={styles.iconSize} strokeWidth={1.5} />}
            </div>
          </div>
        )
      )}

      {/* ================================
          EMPTY STATE TITLE
      ================================ */}

      {resolvedTitle && (
        <h2
          className={[
            "font-semibold",

            "leading-snug",

            "text-[#0D0D0D]",

            styles.title,
          ].join(" ")}
        >
          {resolvedTitle}
        </h2>
      )}

      {/* ================================
          EMPTY STATE DESCRIPTION
      ================================ */}

      {resolvedDescription && (
        <div
          className={[
            "mx-auto mt-3",

            "leading-relaxed text-gray-500",

            styles.description,
          ].join(" ")}
        >
          {resolvedDescription}
        </div>
      )}

      {/* ================================
          ADDITIONAL CONTENT
      ================================ */}

      {children && <div className="mt-5 w-full max-w-md">{children}</div>}

      {/* ================================
          ACTION BUTTONS
      ================================ */}

      {(resolvedAction || secondaryAction) && (
        <div
          className="
            mt-6 flex flex-wrap
            items-center justify-center
            gap-3
          "
        >
          {resolvedAction && (
            <EmptyAction action={resolvedAction} size={size} />
          )}

          {secondaryAction && (
            <EmptyAction action={secondaryAction} size={size} secondary />
          )}
        </div>
      )}
    </motion.div>
  );
}

// ==========================================
// EMPTY CART
// ==========================================

export function EmptyCart(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="cart" />;
}

// ==========================================
// EMPTY WISHLIST
// ==========================================

export function EmptyWishlist(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="wishlist" />;
}

// ==========================================
// EMPTY PRODUCTS
// ==========================================

export function EmptyProducts(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="products" />;
}

// ==========================================
// EMPTY SEARCH RESULTS
// ==========================================

export interface EmptySearchProps extends Omit<EmptyStateProps, "variant"> {
  query?: string;
}

export function EmptySearch({
  query,

  description,

  ...props
}: EmptySearchProps) {
  const searchQuery = query?.trim();

  return (
    <EmptyState
      {...props}
      variant="search"
      description={
        description ??
        (searchQuery
          ? `We couldn't find any products matching "${searchQuery}". Try a different search keyword.`
          : undefined)
      }
    />
  );
}

// ==========================================
// EMPTY ORDERS
// ==========================================

export function EmptyOrders(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="orders" />;
}

// ==========================================
// EMPTY ADDRESSES
// ==========================================

export interface EmptyAddressesProps extends Omit<EmptyStateProps, "variant"> {
  onAddAddress?: () => void;
}

export function EmptyAddresses({
  onAddAddress,

  action,

  ...props
}: EmptyAddressesProps) {
  return (
    <EmptyState
      {...props}
      variant="addresses"
      action={
        action ??
        (onAddAddress
          ? {
              label: "Add New Address",

              onClick: onAddAddress,
            }
          : undefined)
      }
    />
  );
}

// ==========================================
// EMPTY NOTIFICATIONS
// ==========================================

export function EmptyNotifications(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState size="sm" {...props} variant="notifications" />;
}

// ==========================================
// EMPTY FILTER RESULTS
// ==========================================

export interface EmptyFiltersProps extends Omit<EmptyStateProps, "variant"> {
  onResetFilters?: () => void;
}

export function EmptyFilters({
  onResetFilters,

  action,

  ...props
}: EmptyFiltersProps) {
  return (
    <EmptyState
      {...props}
      variant="filters"
      action={
        action ??
        (onResetFilters
          ? {
              label: "Reset Filters",

              onClick: onResetFilters,
            }
          : undefined)
      }
    />
  );
}

// ==========================================
// EMPTY RECENTLY VIEWED
// ==========================================

export function EmptyRecentlyViewed(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="recently-viewed" />;
}

// ==========================================
// EMPTY REVIEWS
// ==========================================

export function EmptyReviews(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState size="sm" {...props} variant="reviews" />;
}

// ==========================================
// EMPTY OFFERS
// ==========================================

export function EmptyOffers(props: Omit<EmptyStateProps, "variant">) {
  return <EmptyState {...props} variant="offers" />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default EmptyState;
