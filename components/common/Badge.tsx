import type { HTMLAttributes, ReactNode } from "react";

// ==========================================
// BADGE TYPES
// ==========================================

export type BadgeVariant =
  | "primary"
  | "secondary"
  | "gold"
  | "outline"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple"
  | "cyan"
  | "sale"
  | "new"
  | "bestseller"
  | "trending"
  | "premium"
  | "limited";

export type BadgeSize = "xs" | "sm" | "md" | "lg";

export type BadgeShape = "square" | "rounded" | "pill";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;

  size?: BadgeSize;

  shape?: BadgeShape;

  icon?: ReactNode;

  dot?: boolean;

  uppercase?: boolean;

  children?: ReactNode;
}

// ==========================================
// BASE STYLES
// ==========================================

const baseStyles = `
  inline-flex
  w-fit
  shrink-0
  items-center
  justify-center
  gap-1.5
  whitespace-nowrap
  border
  border-transparent
  font-medium
  leading-none
  tracking-wide
`;

// ==========================================
// BADGE VARIANTS
// ==========================================

const variantStyles: Record<BadgeVariant, string> = {
  primary: `
    bg-[#800020]
    text-white
  `,

  secondary: `
    bg-[#0D0D0D]
    text-white
  `,

  gold: `
    bg-[#D4A64E]
    text-[#0D0D0D]
  `,

  outline: `
    border-[#800020]
    bg-transparent
    text-[#800020]
  `,

  neutral: `
    bg-gray-100
    text-gray-700
  `,

  success: `
    bg-green-100
    text-green-800
  `,

  warning: `
    bg-amber-100
    text-amber-800
  `,

  danger: `
    bg-red-100
    text-red-800
  `,

  info: `
    bg-blue-100
    text-blue-800
  `,

  purple: `
    bg-purple-100
    text-purple-800
  `,

  cyan: `
    bg-cyan-100
    text-cyan-800
  `,

  sale: `
    bg-[#800020]
    text-white
  `,

  new: `
    bg-[#0D0D0D]
    text-white
  `,

  bestseller: `
    bg-[#D4A64E]
    text-[#0D0D0D]
  `,

  trending: `
    bg-pink-100
    text-pink-800
  `,

  premium: `
    bg-[#F3E6C9]
    text-[#805B16]
  `,

  limited: `
    bg-[#0D0D0D]
    text-[#D4A64E]
  `,
};

// ==========================================
// BADGE SIZES
// ==========================================

const sizeStyles: Record<BadgeSize, string> = {
  xs: "px-1.5 py-1 text-[10px]",

  sm: "px-2 py-1 text-xs",

  md: "px-2.5 py-1.5 text-xs",

  lg: "px-3 py-2 text-sm",
};

// ==========================================
// BADGE SHAPES
// ==========================================

const shapeStyles: Record<BadgeShape, string> = {
  square: "rounded-none",

  rounded: "rounded-md",

  pill: "rounded-full",
};

// ==========================================
// BADGE COMPONENT
// ==========================================

export function Badge({
  children,

  variant = "neutral",

  size = "sm",

  shape = "rounded",

  icon,

  dot = false,

  uppercase = false,

  className = "",

  ...props
}: BadgeProps) {
  const badgeClasses = [
    baseStyles,

    variantStyles[variant],

    sizeStyles[size],

    shapeStyles[shape],

    uppercase ? "uppercase" : "",

    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span {...props} className={badgeClasses}>
      {/* Status indicator */}

      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
        />
      )}

      {/* Optional icon */}

      {icon && (
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center justify-center"
        >
          {icon}
        </span>
      )}

      {/* Badge content */}

      {children}
    </span>
  );
}

// ==========================================
// STOCK BADGE
// ==========================================

export interface StockBadgeProps {
  stock: number;

  lowStockThreshold?: number;

  showQuantity?: boolean;

  size?: BadgeSize;

  className?: string;
}

export function StockBadge({
  stock,

  lowStockThreshold = 5,

  showQuantity = true,

  size = "sm",

  className = "",
}: StockBadgeProps) {
  const quantity = Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0;

  if (quantity === 0) {
    return (
      <Badge
        variant="danger"
        shape="pill"
        size={size}
        dot
        className={className}
      >
        Out of Stock
      </Badge>
    );
  }

  if (quantity <= lowStockThreshold) {
    return (
      <Badge
        variant="warning"
        shape="pill"
        size={size}
        dot
        className={className}
      >
        {showQuantity ? `Only ${quantity} Left` : "Low Stock"}
      </Badge>
    );
  }

  return (
    <Badge variant="success" shape="pill" size={size} dot className={className}>
      In Stock
    </Badge>
  );
}

// ==========================================
// DISCOUNT BADGE
// ==========================================

export interface DiscountBadgeProps {
  discount: number;

  size?: BadgeSize;

  className?: string;
}

export function DiscountBadge({
  discount,

  size = "sm",

  className = "",
}: DiscountBadgeProps) {
  if (!Number.isFinite(discount)) {
    return null;
  }

  const percentage = Math.min(100, Math.max(0, Math.round(discount)));

  if (percentage === 0) {
    return null;
  }

  return (
    <Badge variant="sale" size={size} uppercase className={className}>
      {percentage}% OFF
    </Badge>
  );
}

// ==========================================
// ORDER STATUS BADGE
// ==========================================

const orderStatusConfig: Record<
  string,
  {
    label: string;
    variant: BadgeVariant;
  }
> = {
  pending: {
    label: "Pending",
    variant: "warning",
  },

  confirmed: {
    label: "Confirmed",
    variant: "info",
  },

  processing: {
    label: "Processing",
    variant: "purple",
  },

  packed: {
    label: "Packed",
    variant: "purple",
  },

  shipped: {
    label: "Shipped",
    variant: "cyan",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    variant: "info",
  },

  delivered: {
    label: "Delivered",
    variant: "success",
  },

  cancelled: {
    label: "Cancelled",
    variant: "danger",
  },

  return_requested: {
    label: "Return Requested",
    variant: "warning",
  },

  returned: {
    label: "Returned",
    variant: "neutral",
  },
};

export interface OrderStatusBadgeProps {
  status: string;

  size?: BadgeSize;

  className?: string;
}

export function OrderStatusBadge({
  status,

  size = "sm",

  className = "",
}: OrderStatusBadgeProps) {
  const normalizedStatus = status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const config = Object.hasOwn(orderStatusConfig, normalizedStatus)
    ? orderStatusConfig[normalizedStatus]
    : {
        label: "Unknown",
        variant: "neutral" as const,
      };

  return (
    <Badge
      variant={config.variant}
      size={size}
      shape="pill"
      dot
      className={className}
    >
      {config.label}
    </Badge>
  );
}

// ==========================================
// PAYMENT STATUS BADGE
// ==========================================

const paymentStatusConfig: Record<
  string,
  {
    label: string;
    variant: BadgeVariant;
  }
> = {
  pending: {
    label: "Payment Pending",
    variant: "warning",
  },

  processing: {
    label: "Processing",
    variant: "info",
  },

  paid: {
    label: "Paid",
    variant: "success",
  },

  failed: {
    label: "Payment Failed",
    variant: "danger",
  },

  cancelled: {
    label: "Cancelled",
    variant: "danger",
  },

  refunded: {
    label: "Refunded",
    variant: "purple",
  },
};

export interface PaymentStatusBadgeProps {
  status: string;

  size?: BadgeSize;

  className?: string;
}

export function PaymentStatusBadge({
  status,

  size = "sm",

  className = "",
}: PaymentStatusBadgeProps) {
  const normalizedStatus = status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const config = Object.hasOwn(paymentStatusConfig, normalizedStatus)
    ? paymentStatusConfig[normalizedStatus]
    : {
        label: "Unknown",
        variant: "neutral" as const,
      };

  return (
    <Badge
      variant={config.variant}
      shape="pill"
      size={size}
      dot
      className={className}
    >
      {config.label}
    </Badge>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Badge;
