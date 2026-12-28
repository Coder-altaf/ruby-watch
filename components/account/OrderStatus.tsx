import {
  Clock3,
  CheckCircle2,
  RefreshCw,
  Package,
  Truck,
  MapPin,
  PackageCheck,
  XCircle,
  RotateCcw,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";

import type {
  OrderStatus as OrderStatusType,
} from "@/types/order";

// ================= TYPES =================

export type OrderStatusSize = "sm" | "md" | "lg";

export type OrderStatusVariant = "badge" | "card";

export interface OrderStatusProps {
  status: OrderStatusType;
  size?: OrderStatusSize;
  variant?: OrderStatusVariant;
  showIcon?: boolean;
  showDescription?: boolean;
  className?: string;
}

export interface OrderStatusConfig {
  label: string;
  description: string;
  icon: LucideIcon;
  textColor: string;
  backgroundColor: string;
  borderColor: string;
  iconColor: string;
  dotColor: string;
}

// ================= STATUS CONFIG =================

export const ORDER_STATUS_CONFIG: Record<
  OrderStatusType,
  OrderStatusConfig
> = {
  pending: {
    label: "Order Placed",
    description:
      "Your order has been placed and is awaiting confirmation.",
    icon: Clock3,
    textColor: "text-amber-800",
    backgroundColor: "bg-amber-50",
    borderColor: "border-amber-200",
    iconColor: "text-amber-600",
    dotColor: "bg-amber-500",
  },

  confirmed: {
    label: "Confirmed",
    description:
      "Your order has been successfully confirmed.",
    icon: CheckCircle2,
    textColor: "text-blue-800",
    backgroundColor: "bg-blue-50",
    borderColor: "border-blue-200",
    iconColor: "text-blue-600",
    dotColor: "bg-blue-500",
  },

  processing: {
    label: "Processing",
    description:
      "We are preparing your order for dispatch.",
    icon: RefreshCw,
    textColor: "text-indigo-800",
    backgroundColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
    iconColor: "text-indigo-600",
    dotColor: "bg-indigo-500",
  },

  packed: {
    label: "Packed",
    description:
      "Your order has been packed and is ready for dispatch.",
    icon: Package,
    textColor: "text-violet-800",
    backgroundColor: "bg-violet-50",
    borderColor: "border-violet-200",
    iconColor: "text-violet-600",
    dotColor: "bg-violet-500",
  },

  shipped: {
    label: "Shipped",
    description:
      "Your order has been dispatched and is on its way.",
    icon: Truck,
    textColor: "text-sky-800",
    backgroundColor: "bg-sky-50",
    borderColor: "border-sky-200",
    iconColor: "text-sky-600",
    dotColor: "bg-sky-500",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    description:
      "Your order is on its way to your delivery address.",
    icon: MapPin,
    textColor: "text-teal-800",
    backgroundColor: "bg-teal-50",
    borderColor: "border-teal-200",
    iconColor: "text-teal-600",
    dotColor: "bg-teal-500",
  },

  delivered: {
    label: "Delivered",
    description:
      "Your order has been successfully delivered.",
    icon: PackageCheck,
    textColor: "text-emerald-800",
    backgroundColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    iconColor: "text-emerald-600",
    dotColor: "bg-emerald-500",
  },

  cancelled: {
    label: "Cancelled",
    description: "This order has been cancelled.",
    icon: XCircle,
    textColor: "text-red-800",
    backgroundColor: "bg-red-50",
    borderColor: "border-red-200",
    iconColor: "text-red-600",
    dotColor: "bg-red-500",
  },

  return_requested: {
    label: "Return Requested",
    description:
      "Your return request is awaiting review or processing.",
    icon: RotateCcw,
    textColor: "text-orange-800",
    backgroundColor: "bg-orange-50",
    borderColor: "border-orange-200",
    iconColor: "text-orange-600",
    dotColor: "bg-orange-500",
  },

  returned: {
    label: "Returned",
    description:
      "The order return has been completed.",
    icon: RotateCcw,
    textColor: "text-slate-800",
    backgroundColor: "bg-slate-50",
    borderColor: "border-slate-200",
    iconColor: "text-slate-600",
    dotColor: "bg-slate-500",
  },
};

// ================= FALLBACK =================

const UNKNOWN_STATUS: OrderStatusConfig = {
  label: "Unknown Status",
  description:
    "The current order status is unavailable.",
  icon: CircleHelp,
  textColor: "text-gray-700",
  backgroundColor: "bg-gray-50",
  borderColor: "border-gray-200",
  iconColor: "text-gray-500",
  dotColor: "bg-gray-400",
};

// ================= COMPACT SIZES =================

const SIZE_STYLES = {
  sm: {
    badge: "gap-1 px-2 py-0.5 text-[10px]",
    iconSize: 11,
    dotSize: "h-1.5 w-1.5",
    cardIconSize: 15,
    cardIconContainer: "h-7 w-7",
  },

  md: {
    badge: "gap-1.5 px-2.5 py-1 text-[11px]",
    iconSize: 12,
    dotSize: "h-1.5 w-1.5",
    cardIconSize: 18,
    cardIconContainer: "h-8 w-8",
  },

  lg: {
    badge: "gap-1.5 px-3 py-1 text-xs",
    iconSize: 14,
    dotSize: "h-2 w-2",
    cardIconSize: 20,
    cardIconContainer: "h-10 w-10",
  },
} satisfies Record<
  OrderStatusSize,
  {
    badge: string;
    iconSize: number;
    dotSize: string;
    cardIconSize: number;
    cardIconContainer: string;
  }
>;

// ================= HELPERS =================

export function getOrderStatusConfig(
  status: OrderStatusType,
): OrderStatusConfig {
  return ORDER_STATUS_CONFIG[status] ?? UNKNOWN_STATUS;
}

export function getOrderStatusLabel(
  status: OrderStatusType,
): string {
  return getOrderStatusConfig(status).label;
}

export function getOrderStatusDescription(
  status: OrderStatusType,
): string {
  return getOrderStatusConfig(status).description;
}

export function getOrderStatusColor(
  status: OrderStatusType,
): string {
  return getOrderStatusConfig(status).textColor;
}

// ================= MAIN COMPONENT =================

export default function OrderStatus({
  status,
  size = "md",
  variant = "badge",
  showIcon = true,
  showDescription = false,
  className = "",
}: OrderStatusProps) {
  const config = getOrderStatusConfig(status);

  const sizeConfig =
    SIZE_STYLES[size] ?? SIZE_STYLES.md;

  const Icon = config.icon;

  // ================= STATUS CARD =================

  if (variant === "card") {
    return (
      <div
        className={[
          "flex w-full min-w-0 items-start",
          "gap-2.5 rounded-xl border",
          "p-3 sm:gap-3 sm:p-3.5",
          config.backgroundColor,
          config.borderColor,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showIcon && (
          <div
            className={[
              "flex shrink-0 items-center",
              "justify-center rounded-lg bg-white",
              sizeConfig.cardIconContainer,
              config.iconColor,
            ].join(" ")}
          >
            <Icon
              size={sizeConfig.cardIconSize}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              aria-hidden="true"
              className={[
                "h-1.5 w-1.5 shrink-0 rounded-full",
                config.dotColor,
              ].join(" ")}
            />

            <p
              className={[
                "min-w-0 break-words",
                "text-xs font-semibold sm:text-sm",
                config.textColor,
              ].join(" ")}
            >
              {config.label}
            </p>
          </div>

          {showDescription && (
            <p className="mt-1 break-words text-xs leading-relaxed text-gray-600">
              {config.description}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ================= STATUS BADGE =================

  return (
    <div
      className={[
        "inline-flex min-w-0 max-w-full",
        "flex-col items-start gap-1",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        className={[
          "inline-flex min-w-0 max-w-full",
          "items-center rounded-full border",
          "font-semibold leading-normal",
          sizeConfig.badge,
          config.backgroundColor,
          config.textColor,
          config.borderColor,
        ].join(" ")}
      >
        {showIcon ? (
          <Icon
            size={sizeConfig.iconSize}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className={[
              "shrink-0 rounded-full",
              sizeConfig.dotSize,
              config.dotColor,
            ].join(" ")}
          />
        )}

        <span className="min-w-0 break-words">
          {config.label}
        </span>
      </span>

      {showDescription && (
        <span className="max-w-full break-words text-xs leading-relaxed text-gray-500">
          {config.description}
        </span>
      )}
    </div>
  );
}

// ================= EXPORTS =================

export {
  OrderStatus,
  OrderStatus as OrderStatusBadge,
};