"use client";

import { useId, useState } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { useAppSelector } from "@/store/hooks";

import {
  selectCartItems,
} from "@/store/slices/cartSlice";

import {
  selectAppliedCoupon,
  selectBillingAddress,
  selectCheckoutSummary,
  selectOrderNotes,
  selectSameAsShipping,
  selectShippingAddress,
} from "@/store/slices/checkoutSlice";

import {
  useCheckoutDelivery,
} from "@/hooks/useCheckoutDelivery";

import {
  formatCartPrice,
  getCartItemDetails,
} from "@/components/cart/CartItem";

import {
  getCartListStatistics,
} from "@/components/cart/CartList";

import {
  calculateCartSummary,
} from "@/components/cart/CartSummary";

import FreeDeliveryProgress from "@/components/cart/FreeDeliveryProgress";

import {
  getPaymentMethodName,
} from "@/components/checkout/PaymentMethods";

import type {
  Address,
} from "@/types/address";

import type {
  CartItem,
} from "@/types/cart";

import type {
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DeliveryCalculationResult,
} from "@/types/delivery";

// ==========================================
// ORDER SUMMARY TYPES
// ==========================================

export type OrderSummaryVariant =
  | "default"
  | "compact";

export interface OrderSummaryProps {
  title?: string;

  description?: string;

  variant?: OrderSummaryVariant;

  cartHref?: string;

  addressHref?: string;

  paymentHref?: string;

  showHeader?: boolean;

  showProducts?: boolean;

  showProductImages?: boolean;

  showEditCart?: boolean;

  showCoupon?: boolean;

  showSavings?: boolean;

  showDeliveryInformation?: boolean;

  showFreeDeliveryProgress?: boolean;

  showShippingAddress?: boolean;

  showBillingAddress?: boolean;

  showPaymentMethod?: boolean;

  showOrderNotes?: boolean;

  showSecurity?: boolean;

  showEditAddress?: boolean;

  showEditPayment?: boolean;

  collapsibleProducts?: boolean;

  initiallyExpanded?: boolean;

  autoCalculateDelivery?: boolean;

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  sticky?: boolean;

  error?: string | null;

  className?: string;
}

// ==========================================
// PRODUCT SUMMARY TYPES
// ==========================================

export interface OrderSummaryProduct {
  id: string;

  name: string;

  image: string | null;

  quantity: number;

  price: number;

  originalPrice: number;

  total: number;

  originalTotal: number;

  discount: number;

  variant?: string;
}

// ==========================================
// PRICE ROW PROPS
// ==========================================

interface PriceRowProps {
  label: string;

  value: number | null;

  discount?: boolean;

  free?: boolean;

  emphasized?: boolean;

  pendingLabel?: string;
}

// ==========================================
// CURRENCY HELPERS
// ==========================================

function safeAmount(
  value: number,
): number {
  return Number.isFinite(value)
    ? Math.max(0, value)
    : 0;
}

function roundAmount(
  value: number,
): number {
  return Math.round(
    safeAmount(value) * 100,
  ) / 100;
}

function amountsMatch(
  first: unknown,

  second: unknown,
): boolean {
  return (
    typeof first === "number" &&
    typeof second === "number" &&
    Number.isFinite(first) &&
    Number.isFinite(second) &&
    Math.round(first * 100) ===
      Math.round(second * 100)
  );
}

// ==========================================
// PRODUCT DATA HELPERS
// ==========================================

function readField(
  value: unknown,

  key: string,
): unknown {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return undefined;
  }

  return (
    value as Record<string, unknown>
  )[key];
}

function firstText(
  ...values: unknown[]
): string | undefined {
  for (const value of values) {
    if (
      typeof value === "string" &&
      value.trim()
    ) {
      return value.trim();
    }
  }

  return undefined;
}

// ==========================================
// PRODUCT IMAGE RESOLUTION
// ==========================================

function resolveImage(
  value: unknown,
): string | null {
  if (typeof value === "string") {
    const image = value.trim();

    // Accept local public images
    // and HTTPS image URLs.

    if (
      (
        image.startsWith("/") &&
        !image.startsWith("//")
      ) ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return null;
  }

  return null;
}

function getImageCandidate(
  value: unknown,
): string | null {
  if (Array.isArray(value)) {
    for (const image of value) {
      const resolved =
        resolveImage(image) ??
        resolveImage(
          readField(image, "url"),
        ) ??
        resolveImage(
          readField(image, "src"),
        );

      if (resolved) {
        return resolved;
      }
    }

    return null;
  }

  return (
    resolveImage(value) ??
    resolveImage(
      readField(value, "url"),
    ) ??
    resolveImage(
      readField(value, "src"),
    )
  );
}

// ==========================================
// NORMALIZE CART PRODUCT
// ==========================================

export function getOrderSummaryProduct(
  item: CartItem,

  index = 0,
): OrderSummaryProduct {
  const details =
    getCartItemDetails(item);

  const product =
    readField(item, "product");

  const selectedVariant =
    readField(item, "variant");

  const quantity =
    Number.isSafeInteger(
      item.quantity,
    ) && item.quantity > 0
      ? item.quantity
      : 0;

  const price =
    safeAmount(details.price);

  const originalPrice =
    Math.max(
      price,

      safeAmount(
        details.originalPrice,
      ),
    );

  const total =
    roundAmount(price * quantity);

  const originalTotal =
    roundAmount(
      originalPrice * quantity,
    );

  const productId =
    firstText(
      readField(item, "productId"),

      readField(product, "id"),

      readField(details, "id"),
    );

  const variantId =
    firstText(
      readField(item, "variantId"),

      readField(selectedVariant, "id"),
    );

  const id =
    firstText(
      readField(item, "id"),

      readField(item, "cartItemId"),

      productId
        ? `${productId}-${variantId ?? "default"}-${index}`
        : undefined,
    ) ?? `cart-item-${index}`;

  const name =
    firstText(
      readField(details, "name"),

      readField(details, "productName"),

      readField(details, "title"),

      readField(item, "name"),

      readField(item, "productName"),

      readField(product, "name"),

      readField(product, "title"),
    ) ?? "Product";

  const image =
    getImageCandidate(
      readField(details, "image"),
    ) ??
    getImageCandidate(
      readField(details, "imageUrl"),
    ) ??
    getImageCandidate(
      readField(details, "thumbnail"),
    ) ??
    getImageCandidate(
      readField(details, "images"),
    ) ??
    getImageCandidate(
      readField(item, "image"),
    ) ??
    getImageCandidate(
      readField(product, "image"),
    ) ??
    getImageCandidate(
      readField(product, "images"),
    );

  const variant =
    firstText(
      readField(details, "variantName"),

      readField(item, "variantName"),

      readField(selectedVariant, "name"),

      readField(selectedVariant, "title"),
    );

  return {
    id,

    name,

    image,

    quantity,

    price,

    originalPrice,

    total,

    originalTotal,

    discount:
      roundAmount(
        originalTotal - total,
      ),

    variant,
  };
}

// ==========================================
// VALIDATE CHECKOUT PRICE SUMMARY
// ==========================================

export function isOrderSummaryConsistent(
  summary: CheckoutSummary,

  quote: DeliveryCalculationResult,
): boolean {
  if (
    !quote.success ||
    quote.status !== "available" ||
    quote.deliveryCharge === null ||
    quote.totalAmount === null
  ) {
    return false;
  }

  const expectedTotal =
    roundAmount(
      summary.subtotal -
        summary.couponDiscount +
        quote.deliveryCharge +
        (quote.codCharge ?? 0) +
        summary.taxAmount,
    );

  return (
    amountsMatch(
      summary.subtotal,
      quote.subtotal,
    ) &&

    amountsMatch(
      summary.couponDiscount,
      quote.couponDiscount,
    ) &&

    amountsMatch(
      summary.taxAmount,
      quote.taxAmount,
    ) &&

    amountsMatch(
      summary.deliveryCharge,
      quote.deliveryCharge,
    ) &&

    amountsMatch(
      summary.codCharge ?? 0,
      quote.codCharge ?? 0,
    ) &&

    amountsMatch(
      summary.totalAmount,
      quote.totalAmount,
    ) &&

    amountsMatch(
      expectedTotal,
      quote.totalAmount,
    )
  );
}

// ==========================================
// PRODUCT SUMMARY ITEM
// ==========================================

interface OrderSummaryItemProps {
  product: OrderSummaryProduct;

  showImage?: boolean;

  compact?: boolean;
}

export function OrderSummaryItem({
  product,

  showImage = true,

  compact = false,
}: OrderSummaryItemProps) {
  const [
    failedImage,
    setFailedImage,
  ] = useState<string | null>(null);

  const canShowImage =
    Boolean(product.image) &&
    failedImage !== product.image;

  return (
    <div className="flex items-start gap-3 py-4">
      {/* Product image */}

      {showImage && (
        <div
          className={[
            "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DED9D3] bg-[#F5F1EC]",

            compact
              ? "h-14 w-14"
              : "h-[72px] w-[72px]",
          ].join(" ")}
        >
          {canShowImage &&
          product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes={
                compact
                  ? "56px"
                  : "72px"
              }
              unoptimized
              className="object-contain p-1"
              onError={() =>
                setFailedImage(
                  product.image,
                )
              }
            />
          ) : (
            <Package
              size={24}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-gray-400"
            />
          )}
        </div>
      )}

      {/* Product information */}

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold leading-relaxed text-[#171717]">
          {product.name}
        </p>

        {product.variant && (
          <p className="mt-1 text-xs text-gray-500">
            {product.variant}
          </p>
        )}

        <p className="mt-1 text-xs text-gray-500">
          Qty: {product.quantity}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          {formatCartPrice(
            product.price,
          )}{" "}
          each
        </p>
      </div>

      {/* Product pricing */}

      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold tabular-nums text-[#800020]">
          {formatCartPrice(
            product.total,
          )}
        </p>

        {product.originalTotal >
          product.total && (
          <p className="mt-1 text-xs tabular-nums text-gray-400 line-through">
            {formatCartPrice(
              product.originalTotal,
            )}
          </p>
        )}

        {product.discount > 0 && (
          <p className="mt-1 text-[11px] font-medium text-green-700">
            Save{" "}
            {formatCartPrice(
              product.discount,
            )}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// PRICE ROW
// ==========================================

function PriceRow({
  label,

  value,

  discount = false,

  free = false,

  emphasized = false,

  pendingLabel = "Pending",
}: PriceRowProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span
        className={[
          "text-sm leading-relaxed",

          emphasized
            ? "font-semibold text-[#171717]"
            : "text-gray-600",
        ].join(" ")}
      >
        {label}
      </span>

      <span
        className={[
          "shrink-0 text-right text-sm tabular-nums",

          discount ||
          (free && value === 0)
            ? "font-medium text-green-700"
            : emphasized
              ? "font-semibold text-[#171717]"
              : "text-gray-700",
        ].join(" ")}
      >
        {value === null
          ? pendingLabel
          : free && value === 0
            ? "FREE"
            : `${discount && value > 0 ? "−" : ""}${formatCartPrice(value)}`}
      </span>
    </div>
  );
}

// ==========================================
// ADDRESS SUMMARY
// ==========================================

interface AddressSummaryProps {
  title: string;

  address: Address | null;

  href?: string;

  showEdit?: boolean;
}

function AddressSummary({
  title,

  address,

  href,

  showEdit = true,
}: AddressSummaryProps) {
  return (
    <div className="rounded-lg border border-[#DED9D3] p-4">
      <div className="flex items-start gap-3">
        <MapPin
          size={19}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#800020]"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#171717]">
              {title}
            </p>

            {showEdit && href && (
              <Link
                href={href}
                className="shrink-0 text-xs font-medium text-[#800020] hover:underline"
              >
                Edit
              </Link>
            )}
          </div>

          {address ? (
            <div className="mt-2 space-y-1">
              <p className="text-sm font-medium text-[#171717]">
                {address.fullName}
              </p>

              <p className="break-words text-xs leading-relaxed text-gray-600">
                {
                  [
                    address.addressLine1,

                    address.addressLine2,

                    address.landmark,

                    address.city,

                    address.state,

                    address.pincode,

                    address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")
                }
              </p>

              <p className="text-xs text-gray-600">
                Phone: {address.phone}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-gray-500">
              No address selected.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ORDER SUMMARY SKELETON
// ==========================================

export function OrderSummarySkeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading order summary"
      className={[
        "rounded-xl border border-[#DED9D3] bg-white p-5",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="animate-pulse space-y-5 motion-reduce:animate-none">
        <div className="h-6 w-40 rounded bg-gray-200" />

        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3"
            >
              <div className="h-16 w-16 shrink-0 rounded-lg bg-gray-100" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 max-w-full rounded bg-gray-200" />

                <div className="h-3 w-20 rounded bg-gray-100" />
              </div>

              <div className="h-4 w-14 rounded bg-gray-200" />
            </div>
          ))}
        </div>

        <div className="space-y-4 border-t border-[#DED9D3] pt-5">
          {[1, 2, 3, 4, 5].map(
            (item) => (
              <div
                key={item}
                className="flex justify-between gap-3"
              >
                <div className="h-4 w-28 rounded bg-gray-100" />

                <div className="h-4 w-16 rounded bg-gray-200" />
              </div>
            ),
          )}
        </div>

        <div className="h-16 rounded-lg bg-gray-100" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN ORDER SUMMARY COMPONENT
// ==========================================

export default function OrderSummary({
  title = "Order Summary",

  description =
    "Review your products and order total.",

  variant = "default",

  cartHref = "/cart",

  addressHref = "/checkout/address",

  paymentHref = "/checkout/payment",

  showHeader = true,

  showProducts = true,

  showProductImages = true,

  showEditCart = true,

  showCoupon = true,

  showSavings = true,

  showDeliveryInformation = true,

  showFreeDeliveryProgress = true,

  showShippingAddress = true,

  showBillingAddress = true,

  showPaymentMethod = true,

  showOrderNotes = true,

  showSecurity = true,

  showEditAddress = true,

  showEditPayment = true,

  collapsibleProducts = true,

  initiallyExpanded = true,

  autoCalculateDelivery = true,

  loading = false,

  disabled = false,

  animated = true,

  sticky = false,

  error = null,

  className = "",
}: OrderSummaryProps) {
  // ========================================
  // IDENTIFIERS & ANIMATION
  // ========================================

  const componentId = useId();

  const headingId =
    `${componentId}-heading`;

  const productsId =
    `${componentId}-products`;

  const reduceMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  const isCompact =
    variant === "compact";

  // ========================================
  // PRODUCTS EXPANDED STATE
  // ========================================

  const [
    productsExpanded,
    setProductsExpanded,
  ] = useState(initiallyExpanded);

  // ========================================
  // REDUX DATA
  // ========================================

  const items =
    useAppSelector(selectCartItems);

  const summary =
    useAppSelector(
      selectCheckoutSummary,
    );

  const appliedCoupon =
    useAppSelector(selectAppliedCoupon);

  const shippingAddress =
    useAppSelector(
      selectShippingAddress,
    );

  const billingAddress =
    useAppSelector(
      selectBillingAddress,
    );

  const sameAsShipping =
    useAppSelector(
      selectSameAsShipping,
    );

  const orderNotes =
    useAppSelector(selectOrderNotes);

  // ========================================
  // BASE CART TOTALS
  // ========================================

  // Calculate only the current cart base.
  // Do not calculate shipping separately.

  const baseSummary =
    calculateCartSummary(items);

  const statistics =
    getCartListStatistics(items);

  const products =
    items.map((item, index) =>
      getOrderSummaryProduct(
        item,
        index,
      ),
    );

  const isEmpty =
    items.length === 0;

  // ========================================
  // SHIPPING PINCODE
  // ========================================

  const shippingPincode =
    shippingAddress?.pincode.trim() ??
    "";

  const hasShippingAddress =
    Boolean(shippingAddress) &&
    /^[1-9]\d{5}$/.test(
      shippingPincode,
    );

  // ========================================
  // SHARED DELIVERY HOOK
  // ========================================

  const {
    pincode,

    selectedMethod,

    paymentMethod,

    deliveryResult,

    deliveryLoading,

    deliveryError,

    isDeliveryConfirmed,

    isPincodeVerified,

    isLocked,
  } = useCheckoutDelivery({
    enabled:
      !isEmpty &&
      hasShippingAddress,

    autoCalculate:
      autoCalculateDelivery,

    watchSettings: true,
  });

  // ========================================
  // VALIDATE CURRENT BASE SUMMARY
  // ========================================

  const isBaseSummaryCurrent =
    summary.totalItems ===
      baseSummary.totalProducts &&

    summary.totalQuantity ===
      baseSummary.totalQuantity &&

    amountsMatch(
      summary.subtotal,
      baseSummary.subtotal,
    ) &&

    amountsMatch(
      summary.originalTotal,
      baseSummary.originalTotal,
    ) &&

    amountsMatch(
      summary.productDiscount,
      baseSummary.productDiscount,
    );

  // ========================================
  // DELIVERY QUOTE VALIDATION
  // ========================================

  const hasMatchingPincode =
    hasShippingAddress &&
    pincode === shippingPincode;

  const quote =
    hasMatchingPincode &&
    deliveryResult?.pincode ===
      shippingPincode &&
    deliveryResult.method ===
      selectedMethod
      ? deliveryResult
      : null;

  const isLoading =
    loading || deliveryLoading;

  const isConfirmed =
    Boolean(
      !isEmpty &&
      !isLoading &&
      isBaseSummaryCurrent &&
      !statistics.hasUnavailableProducts &&
      isDeliveryConfirmed &&
      isPincodeVerified &&
      quote &&
      isOrderSummaryConsistent(
        summary,
        quote,
      ),
    );

  // ========================================
  // FINAL BILLING VALUES
  // ========================================

  const originalTotal =
    baseSummary.originalTotal;

  const subtotal =
    baseSummary.subtotal;

  const productDiscount =
    baseSummary.productDiscount;

  const couponDiscount =
    isBaseSummaryCurrent
      ? summary.couponDiscount
      : null;

  const deliveryCharge =
    isConfirmed
      ? quote?.deliveryCharge ?? null
      : null;

  const codCharge =
    isConfirmed
      ? quote?.codCharge ?? 0
      : null;

  const taxAmount =
    isBaseSummaryCurrent
      ? summary.taxAmount
      : null;

  const totalAmount =
    isConfirmed
      ? quote?.totalAmount ?? null
      : null;

  const totalSavings =
    roundAmount(
      productDiscount +
        (couponDiscount ?? 0),
    );

  const allowEditing =
    !disabled &&
    !isLocked &&
    !loading;

  const actualBillingAddress =
    sameAsShipping
      ? shippingAddress
      : billingAddress;

  const currentError =
    error ??
    (
      isLoading
        ? null
        : deliveryError
    );

  // ========================================
  // RENDER ORDER SUMMARY
  // ========================================

  return (
    <motion.aside
      initial={
        enableAnimation
          ? { opacity: 0, y: 8 }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration:
          enableAnimation ? 0.3 : 0,
      }}
      aria-labelledby={
        showHeader
          ? headingId
          : undefined
      }
      aria-label={
        showHeader
          ? undefined
          : title
      }
      aria-busy={isLoading}
      className={[
        "min-w-0 rounded-xl border border-[#DED9D3] bg-white",

        isCompact
          ? "p-4"
          : "p-5 sm:p-6",

        sticky
          ? "lg:sticky lg:top-28"
          : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          HEADER
      ================================== */}

      {showHeader && (
        <div className="mb-5 flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#800020]/10 text-[#800020]"
          >
            <ReceiptText
              size={23}
              strokeWidth={1.6}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id={headingId}
              className="font-serif text-xl font-semibold text-[#171717]"
            >
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {description}
              </p>
            )}
          </div>

          {showEditCart &&
            allowEditing &&
            !isEmpty && (
              <Link
                href={cartHref}
                className="shrink-0 text-xs font-medium text-[#800020] hover:underline"
              >
                Edit Cart
              </Link>
            )}
        </div>
      )}

      {/* ==================================
          EMPTY CART
      ================================== */}

      {isEmpty ? (
        <div className="py-8 text-center">
          <ShoppingBag
            size={40}
            strokeWidth={1.3}
            aria-hidden="true"
            className="mx-auto text-[#D4A64E]"
          />

          <h3 className="mt-4 font-serif text-xl text-[#171717]">
            Your cart is empty
          </h3>

          <p className="mt-2 text-xs text-gray-500">
            Add products before checking out.
          </p>

          {allowEditing && (
            <Link
              href={cartHref}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#800020] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#590016]"
            >
              View Cart

              <ArrowRight
                size={15}
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* ==============================
              PRODUCT LIST
          ============================== */}

          {showProducts && (
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#171717]">
                  Your Products (
                  {
                    baseSummary.totalQuantity
                  }
                  )
                </p>

                {collapsibleProducts && (
                  <button
                    type="button"
                    aria-expanded={
                      productsExpanded
                    }
                    aria-controls={
                      productsId
                    }
                    onClick={() =>
                      setProductsExpanded(
                        (previous) =>
                          !previous,
                      )
                    }
                    className="flex items-center gap-1 text-xs font-medium text-[#800020]"
                  >
                    {productsExpanded
                      ? "Hide"
                      : "Show"}

                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className={[
                        "transition-transform duration-200",
                        "motion-reduce:transition-none",

                        productsExpanded
                          ? "rotate-180"
                          : "",
                      ].join(" ")}
                    />
                  </button>
                )}
              </div>

              <div
                id={productsId}
                hidden={
                  collapsibleProducts &&
                  !productsExpanded
                }
              >
                <div className="mt-2 divide-y divide-[#DED9D3]">
                  {products.map(
                    (product) => (
                      <OrderSummaryItem
                        key={product.id}
                        product={product}
                        showImage={
                          showProductImages
                        }
                        compact={
                          isCompact
                        }
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==============================
              PRODUCT AVAILABILITY ERROR
          ============================== */}

          {statistics.hasUnavailableProducts && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
            >
              <AlertCircle
                size={17}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p className="text-xs leading-relaxed text-red-700">
                Some products are unavailable or exceed the available stock. Please update your cart before checkout.
              </p>
            </div>
          )}

          {/* ==============================
              APPLIED COUPON
          ============================== */}

          {showCoupon &&
            appliedCoupon && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                <div className="flex items-start gap-2.5">
                  <BadgePercent
                    size={20}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-green-700"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-green-800">
                      {appliedCoupon.code}
                    </p>

                    <p className="mt-1 text-xs text-green-700">
                      {couponDiscount !==
                        null &&
                      couponDiscount > 0
                        ? "Coupon applied"
                        : "Coupon validation pending"}
                    </p>
                  </div>

                  {couponDiscount !==
                    null &&
                    couponDiscount > 0 && (
                      <span className="shrink-0 text-sm font-semibold text-green-700">
                        −
                        {formatCartPrice(
                          couponDiscount,
                        )}
                      </span>
                    )}
                </div>
              </div>
            )}

          {/* ==============================
              FREE DELIVERY PROGRESS
          ============================== */}

          {showFreeDeliveryProgress &&
            isConfirmed &&
            quote?.freeDelivery && (
              <FreeDeliveryProgress
                freeDelivery={
                  quote.freeDelivery
                }
                estimated={false}
                compact={isCompact}
                animated={
                  enableAnimation
                }
                showSavings={
                  !isCompact
                }
              />
            )}

          {/* ==============================
              PRICE BREAKDOWN
          ============================== */}

          <div className="space-y-3 border-t border-[#DED9D3] pt-5">
            <h3 className="mb-4 text-sm font-semibold text-[#171717]">
              Price Details
            </h3>

            <PriceRow
              label={`Original Price (${baseSummary.totalQuantity} items)`}
              value={originalTotal}
            />

            {productDiscount > 0 && (
              <PriceRow
                label="Product Discount"
                value={
                  productDiscount
                }
                discount
              />
            )}

            <PriceRow
              label="Subtotal"
              value={subtotal}
              emphasized
            />

            <PriceRow
              label="Coupon Discount"
              value={couponDiscount}
              discount
            />

            <PriceRow
              label="Delivery Charge"
              value={deliveryCharge}
              free
              pendingLabel={
                isLoading
                  ? "Calculating..."
                  : "Pending"
              }
            />

            {(paymentMethod ===
              "cod" ||
              (codCharge ?? 0) > 0) && (
              <PriceRow
                label="COD Charge"
                value={codCharge}
                free
              />
            )}

            <PriceRow
              label="Tax"
              value={taxAmount}
            />
          </div>

          {/* ==============================
              TOTAL PAYABLE
          ============================== */}

          <div
            aria-live="polite"
            className="border-y border-[#DED9D3] py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-base font-semibold text-[#171717]">
                Total Payable
              </span>

              {totalAmount !== null ? (
                <span className="text-2xl font-semibold tabular-nums text-[#800020]">
                  {formatCartPrice(
                    totalAmount,
                  )}
                </span>
              ) : (
                <span className="text-sm font-medium text-gray-500">
                  Pending
                </span>
              )}
            </div>

            {!isConfirmed && (
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Final amount will be confirmed after delivery and pricing verification.
              </p>
            )}
          </div>

          {/* ==============================
              TOTAL SAVINGS
          ============================== */}

          {showSavings &&
            totalSavings > 0 && (
              <div className="flex items-start gap-2.5 rounded-lg bg-green-50 p-3">
                <BadgePercent
                  size={19}
                  aria-hidden="true"
                  className="shrink-0 text-green-700"
                />

                <p className="text-xs font-medium leading-relaxed text-green-800">
                  {isBaseSummaryCurrent
                    ? "You are saving "
                    : "Product savings: "}

                  <span className="font-semibold">
                    {formatCartPrice(
                      totalSavings,
                    )}
                  </span>

                  {isBaseSummaryCurrent
                    ? " on your order!"
                    : ""}
                </p>
              </div>
            )}

          {/* ==============================
              DELIVERY LOADING
          ============================== */}

          {isLoading && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-gray-600"
            >
              <Loader2
                size={17}
                aria-hidden="true"
                className="animate-spin text-[#800020] motion-reduce:animate-none"
              />

              Updating order total...
            </div>
          )}

          {/* ==============================
              ORDER SUMMARY SYNC STATUS
          ============================== */}

          {!isLoading &&
            !isBaseSummaryCurrent && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3"
              >
                <AlertCircle
                  size={17}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-amber-700"
                />

                <p className="text-xs leading-relaxed text-amber-800">
                  Checkout pricing needs to be synchronized with your latest cart.
                </p>
              </div>
            )}

          {/* ==============================
              PRICE MISMATCH
          ============================== */}

          {!isLoading &&
            isBaseSummaryCurrent &&
            isDeliveryConfirmed &&
            quote &&
            !isOrderSummaryConsistent(
              summary,
              quote,
            ) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
              >
                <AlertCircle
                  size={17}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-red-600"
                />

                <p className="text-xs leading-relaxed text-red-700">
                  Order pricing has changed. Please confirm delivery again before continuing.
                </p>
              </div>
            )}

          {/* ==============================
              DELIVERY INFORMATION
          ============================== */}

          {showDeliveryInformation && (
            <div className="rounded-lg border border-[#DED9D3] p-4">
              <div className="flex items-start gap-3">
                <Truck
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#800020]"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#171717]">
                    Delivery Details
                  </p>

                  {isConfirmed && quote ? (
                    <div className="mt-2 space-y-1">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-green-700">
                        <CheckCircle2
                          size={13}
                          aria-hidden="true"
                        />

                        {quote.methodName}
                      </p>

                      {quote.estimatedDelivery
                        ?.label && (
                        <p className="text-xs leading-relaxed text-gray-600">
                          Estimated arrival:{" "}
                          {
                            quote
                              .estimatedDelivery
                              .label
                          }
                        </p>
                      )}

                      {quote.location && (
                        <p className="text-xs text-gray-500">
                          {
                            quote.location
                              .city
                          }
                          ,{" "}
                          {
                            quote.location
                              .state
                          }
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-gray-500">
                      Delivery confirmation pending.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==============================
              SHIPPING ADDRESS
          ============================== */}

          {showShippingAddress && (
            <AddressSummary
              title="Shipping Address"
              address={
                shippingAddress
              }
              href={addressHref}
              showEdit={
                showEditAddress &&
                allowEditing
              }
            />
          )}

          {/* ==============================
              BILLING ADDRESS
          ============================== */}

          {showBillingAddress &&
            (
              sameAsShipping &&
              shippingAddress ? (
                <div className="rounded-lg border border-[#DED9D3] p-4">
                  <p className="text-sm font-semibold text-[#171717]">
                    Billing Address
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                    <CheckCircle2
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-green-700"
                    />

                    Same as shipping address
                  </p>
                </div>
              ) : (
                <AddressSummary
                  title="Billing Address"
                  address={
                    actualBillingAddress
                  }
                  href={addressHref}
                  showEdit={
                    showEditAddress &&
                    allowEditing
                  }
                />
              )
            )}

          {/* ==============================
              PAYMENT METHOD
          ============================== */}

          {showPaymentMethod && (
            <div className="rounded-lg border border-[#DED9D3] p-4">
              <div className="flex items-start gap-3">
                <CreditCard
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#800020]"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#171717]">
                      Payment Method
                    </p>

                    {showEditPayment &&
                      allowEditing && (
                        <Link
                          href={paymentHref}
                          className="text-xs font-medium text-[#800020] hover:underline"
                        >
                          Edit
                        </Link>
                      )}
                  </div>

                  <p className="mt-2 text-xs text-gray-600">
                    {getPaymentMethodName(
                      paymentMethod,
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==============================
              ORDER NOTES
          ============================== */}

          {showOrderNotes &&
            orderNotes.trim() && (
              <div className="rounded-lg border border-[#DED9D3] p-4">
                <p className="text-sm font-semibold text-[#171717]">
                  Order Notes
                </p>

                <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-gray-600">
                  {orderNotes}
                </p>
              </div>
            )}

          {/* ==============================
              ERROR
          ============================== */}

          {currentError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
            >
              <AlertCircle
                size={17}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p className="text-xs leading-relaxed text-red-700">
                {currentError}
              </p>
            </div>
          )}

          {/* ==============================
              SECURITY INFORMATION
          ============================== */}

          {showSecurity && (
            <div className="flex items-start justify-center gap-2 border-t border-[#DED9D3] pt-4">
              <ShieldCheck
                size={18}
                aria-hidden="true"
                className="shrink-0 text-[#800020]"
              />

              <p className="text-center text-xs leading-relaxed text-gray-500">
                Review your order details and final charges before confirming your purchase.
              </p>
            </div>
          )}
        </div>
      )}
    </motion.aside>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { OrderSummary };