"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Download,
  FileText,
  MapPin,
  Package,
  Printer,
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
  selectCheckoutDeliveryResult,
} from "@/store/slices/checkoutSlice";

import {
  checkoutAmountsMatch,
} from "@/services/checkout.service";

import {
  formatCartPrice,
} from "@/components/cart/CartItem";

import CheckoutSteps from "./CheckoutSteps";

import {
  getPaymentMethodName,
} from "./PaymentMethods";

import {
  OrderSummaryItem,
  type OrderSummaryProduct,
} from "./OrderSummary";

import type { Address } from "@/types/address";

import type {
  CheckoutPaymentMethod,
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DemoPaymentSnapshot,
} from "@/types/order";

import type { PaymentMode } from "@/types/payment";

// TYPES

export interface ConfirmedOrderSnapshot {
  status: "confirmed";
  orderId: string;
  orderNumber?: string;
  transactionId?: string | null;
  createdAt?: string;
  paymentMethod: CheckoutPaymentMethod;
  paymentStatus: "pending" | "paid";
  paymentMode?: PaymentMode;
  isDemoOrder?: boolean;
  demoPayment?: DemoPaymentSnapshot;
  summary: CheckoutSummary;
  shippingAddress?: Address | null;
  billingAddress?: Address | null;
  sameAsShipping?: boolean;
  deliveryMethodName?: string;
  estimatedDelivery?: string;
  couponCode?: string;
  orderNotes?: string;
  products?: readonly OrderSummaryProduct[];
}

export interface OrderSuccessProps {
  order?: ConfirmedOrderSnapshot | null;
  title?: string;
  description?: string;
  shoppingHref?: string;
  cartHref?: string;
  ordersHref?: string;
  trackingHref?: string;
  invoiceHref?: string;
  showCheckoutSteps?: boolean;
  showOrderId?: boolean;
  showTransactionId?: boolean;
  showOrderDate?: boolean;
  showProducts?: boolean;
  showOrderSummary?: boolean;
  showPaymentInformation?: boolean;
  showShippingAddress?: boolean;
  showBillingAddress?: boolean;
  showDeliveryInformation?: boolean;
  showOrderNotes?: boolean;
  showContinueShopping?: boolean;
  showViewOrders?: boolean;
  showTrackOrder?: boolean;
  showInvoiceDownload?: boolean;
  showPrint?: boolean;
  showSecurity?: boolean;
  loading?: boolean;
  animated?: boolean;
  onContinueShopping?: () => void;
  className?: string;
}

type CopyStatus = "idle" | "copied" | "error";

// PAYMENT VALIDATION

function hasDemoPayment(
  order: ConfirmedOrderSnapshot
): boolean {
  return (
    order.isDemoOrder === true ||
    order.paymentMode === "demo" ||
    order.demoPayment != null ||
    Boolean(order.transactionId?.startsWith("demo_"))
  );
}

export function isConfirmedOrderValid(
  order: ConfirmedOrderSnapshot | null
): order is ConfirmedOrderSnapshot {
  if (
    !order ||
    order.status !== "confirmed" ||
    typeof order.orderId !== "string" ||
    !order.orderId.trim() ||
    !order.summary ||
    !Number.isFinite(order.summary.totalAmount) ||
    order.summary.totalAmount < 0
  ) {
    return false;
  }

  if (
    !["cod", "upi", "card", "netbanking", "wallet"]
      .includes(order.paymentMethod)
  ) {
    return false;
  }

  // CASH ON DELIVERY

  if (order.paymentMethod === "cod") {
    return (
      !hasDemoPayment(order) &&
      (
        order.paymentStatus === "pending" ||
        order.paymentStatus === "paid"
      )
    );
  }

  // DEMO ONLINE PAYMENT

  if (hasDemoPayment(order)) {
    const demo = order.demoPayment;

    return (
      order.isDemoOrder === true &&
      order.paymentMode === "demo" &&
      order.paymentStatus === "pending" &&
      demo != null &&
      demo.provider === "demo" &&
      demo.mode === "demo" &&
      demo.status === "authorized" &&
      demo.method === order.paymentMethod &&
      demo.currency === "INR" &&
      order.transactionId?.startsWith("demo_") === true &&
      demo.transactionId === order.transactionId &&
      demo.referenceId?.startsWith("demo_ref_") === true &&
      checkoutAmountsMatch(
        demo.amount,
        order.summary.totalAmount
      )
    );
  }

  // SAVED REAL ONLINE PAYMENT

  return (
    order.paymentStatus === "paid" &&
    Boolean(order.transactionId?.trim())
  );
}

// DATE FORMAT

export function formatOrderDate(
  value?: string
): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

// SHARED UI STYLES

const card =
  "rounded-xl border border-[#DED9D3] bg-white p-5 sm:p-6";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-medium text-white hover:bg-[#590016]";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED9D3] px-4 py-2.5 text-sm font-medium text-[#800020] hover:border-[#800020]";

// SECTION TITLE

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#800020]/10 text-[#800020]">
        {icon}
      </div>

      <div className="min-w-0">
        <h2 className="font-serif text-xl font-semibold text-[#171717]">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-xs text-gray-500">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

// PRICE ROW

function SuccessPriceRow({
  label,
  value,
  discount = false,
  free = false,
  emphasized = false,
}: {
  label: string;
  value: number;
  discount?: boolean;
  free?: boolean;
  emphasized?: boolean;
}) {
  const valid =
    Number.isFinite(value) && value >= 0;

  const color =
    discount || (free && value === 0)
      ? "font-medium text-green-700"
      : emphasized
        ? "font-semibold text-[#171717]"
        : "text-gray-700";

  return (
    <div className="flex items-start justify-between gap-3 text-sm">

      <span
        className={
          emphasized
            ? "font-semibold text-[#171717]"
            : "text-gray-600"
        }
      >
        {label}
      </span>

      <span
        className={`shrink-0 text-right tabular-nums ${color}`}
      >
        {!valid
          ? "Unavailable"
          : free && value === 0
            ? "FREE"
            : `${discount && value > 0 ? "−" : ""}${formatCartPrice(value)}`}
      </span>

    </div>
  );
}

// ADDRESS CARD

function SuccessAddressCard({
  title,
  address,
}: {
  title: string;
  address: Address;
}) {
  return (
    <section className={card}>

      <SectionTitle
        icon={<MapPin size={20} />}
        title={title}
      />

      <div className="mt-3 space-y-2 text-sm">

        <p className="font-medium text-[#171717]">
          {address.fullName}
        </p>

        <p className="break-words text-xs leading-relaxed text-gray-600">
          {[
            address.addressLine1,
            address.addressLine2,
            address.landmark,
            address.city,
            address.state,
            address.pincode,
            address.country,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>

        <p className="text-xs text-gray-600">
          Phone: {address.phone}
        </p>

        {address.alternatePhone && (
          <p className="text-xs text-gray-600">
            Alternate Phone: {address.alternatePhone}
          </p>
        )}

      </div>
    </section>
  );
}

// LOADING SKELETON

export function OrderSuccessSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading order confirmation"
      className="min-h-dvh bg-[#F5F1EC] px-4 py-8 sm:px-6"
    >
      <div className="mx-auto max-w-5xl space-y-6">

        <div
          className={
            card +
            " animate-pulse text-center motion-reduce:animate-none"
          }
        >
          <div className="mx-auto h-20 w-20 rounded-full bg-gray-200" />

          <div className="mx-auto mt-5 h-8 w-56 max-w-full rounded bg-gray-200" />

          <div className="mx-auto mt-3 h-4 w-72 max-w-full rounded bg-gray-100" />

          <div className="mx-auto mt-6 h-12 w-52 max-w-full rounded bg-gray-100" />
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {[1, 2].map((item) => (
            <div
              key={item}
              className={
                card +
                " h-52 animate-pulse motion-reduce:animate-none"
              }
            />
          ))}

        </div>
      </div>
    </main>
  );
}

// ORDER UNAVAILABLE

function OrderUnavailable({
  processing,
  cartHref,
  shoppingHref,
  ordersHref,
}: {
  processing: boolean;
  cartHref: string;
  shoppingHref: string;
  ordersHref?: string;
}) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F1EC] px-4 py-12">

      <div className={card + " w-full max-w-md text-center"}>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F1EC] text-[#800020]">

          {processing
            ? <Clock3 size={30} />
            : <AlertCircle size={30} />}
        </div>

        <h1 className="mt-5 font-serif text-2xl font-semibold">
          {processing
            ? "Order Verification Pending"
            : "Order Confirmation Unavailable"}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {processing
            ? "Your order status has not been confirmed. Verify the existing order before placing another order."
            : "We could not find a confirmed order for this checkout session."}
        </p>

        <div className="mt-6 flex flex-col gap-3">

          {ordersHref && (
            <Link
              href={ordersHref}
              className={primaryButton}
            >
              View My Orders
              <ArrowRight size={16} />
            </Link>
          )}

          {!processing && (
            <>
              <Link
                href={cartHref}
                className={secondaryButton}
              >
                Return to Cart
              </Link>

              <Link
                href={shoppingHref}
                className="text-sm font-medium text-[#800020] hover:underline"
              >
                Continue Shopping
              </Link>
            </>
          )}

        </div>
      </div>
    </main>
  );
}

// MAIN ORDER SUCCESS COMPONENT

export default function OrderSuccess({
  order,
  title = "Thank You for Your Order!",
  description = "Your order has been placed successfully.",
  shoppingHref = "/",
  cartHref = "/cart",
  ordersHref,
  trackingHref,
  invoiceHref,
  showCheckoutSteps = true,
  showOrderId = true,
  showTransactionId = true,
  showOrderDate = true,
  showProducts = true,
  showOrderSummary = true,
  showPaymentInformation = true,
  showShippingAddress = true,
  showBillingAddress = true,
  showDeliveryInformation = true,
  showOrderNotes = true,
  showContinueShopping = true,
  showViewOrders = true,
  showTrackOrder = true,
  showInvoiceDownload = true,
  showPrint = true,
  showSecurity = true,
  loading = false,
  animated = true,
  onContinueShopping,
  className = "",
}: OrderSuccessProps) {
  const checkout = useAppSelector(
    (state) => state.checkout
  );

  const deliveryQuote = useAppSelector(
    selectCheckoutDeliveryResult
  );

  const reduceMotion = useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  const [copyStatus, setCopyStatus] =
    useState<CopyStatus>("idle");

  // REDUX FALLBACK
  // Demo orders require a saved order snapshot.

  let reduxOrder: ConfirmedOrderSnapshot | null = null;

  if (
    checkout.currentStep === "success" &&
    checkout.orderId &&
    checkout.paymentMethod &&
    !checkout.isProcessing &&
    (
      checkout.paymentStatus === "pending" ||
      checkout.paymentStatus === "paid"
    ) &&
    !checkout.transactionId?.startsWith("demo_")
  ) {
    const quote =
      deliveryQuote?.success &&
      deliveryQuote.status === "available" &&
      deliveryQuote.pincodeVerified &&
      deliveryQuote.pincode ===
        checkout.shippingAddress?.pincode.trim()
        ? deliveryQuote
        : null;

    reduxOrder = {
      status: "confirmed",

      orderId: checkout.orderId,

      transactionId: checkout.transactionId,

      paymentMethod: checkout.paymentMethod,

      paymentStatus: checkout.paymentStatus,

      summary: checkout.summary,

      shippingAddress: checkout.shippingAddress,

      billingAddress: checkout.sameAsShipping
        ? checkout.shippingAddress
        : checkout.billingAddress,

      sameAsShipping: checkout.sameAsShipping,

      deliveryMethodName:
        quote?.methodName ?? undefined,

      estimatedDelivery:
        quote?.estimatedDelivery?.label,

      couponCode: checkout.appliedCoupon?.code,

      orderNotes: checkout.orderNotes,
    };
  }

  const confirmedOrder =
    order !== undefined
      ? order
      : reduxOrder;

  const processing =
    checkout.isProcessing ||
    checkout.paymentStatus === "processing";

  if (loading) {
    return <OrderSuccessSkeleton />;
  }

  if (!isConfirmedOrderValid(confirmedOrder)) {
    return (
      <OrderUnavailable
        processing={processing}
        cartHref={cartHref}
        shoppingHref={shoppingHref}
        ordersHref={ordersHref}
      />
    );
  }

  const {
    orderId,
    orderNumber,
    transactionId,
    createdAt,
    paymentMethod,
    paymentStatus,
    summary,
    shippingAddress,
    billingAddress,
    sameAsShipping,
    estimatedDelivery,
    deliveryMethodName,
    couponCode,
    orderNotes,
    products,
  } = confirmedOrder;

  const isDemo =
    hasDemoPayment(confirmedOrder);

  const isPaid =
    !isDemo && paymentStatus === "paid";

  const isCod =
    paymentMethod === "cod";

  const formattedDate =
    formatOrderDate(createdAt);

  const savings = Math.max(
    0,
    summary.productDiscount +
    summary.couponDiscount
  );

  const canShowSteps =
    showCheckoutSteps &&
    checkout.currentStep === "success" &&
    checkout.orderId === orderId;

  // COPY ORDER NUMBER

  const handleCopyOrderId = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable.");
      }

      await navigator.clipboard.writeText(
        orderNumber ?? orderId
      );

      setCopyStatus("copied");

    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <main
      className={`min-h-dvh bg-[#F5F1EC] px-4 py-8 sm:px-6 lg:px-8 print:min-h-0 print:bg-white print:p-0 ${className}`}
    >
      <div className="mx-auto max-w-5xl space-y-6">

        {/* CHECKOUT STEPS */}

        {canShowSteps && (
          <CheckoutSteps
            allowNavigation={false}
            showHeader={false}
            animated={animated}
            className="print:hidden"
          />
        )}

        {/* ORDER CONFIRMATION */}

        <motion.section
          initial={
            enableAnimation
              ? { opacity: 0, y: 10 }
              : false
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: enableAnimation ? 0.4 : 0,
          }}
          className="rounded-2xl border border-[#DED9D3] bg-white px-5 py-8 text-center sm:px-8 sm:py-12"
        >

          <motion.div
            initial={
              enableAnimation
                ? { scale: 0.7 }
                : false
            }
            animate={{ scale: 1 }}
            transition={{
              duration: enableAnimation ? 0.35 : 0,
            }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-green-200 bg-green-50 text-green-700"
          >
            <CheckCircle2
              size={48}
              strokeWidth={1.5}
            />
          </motion.div>

          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#800020] sm:text-4xl">
            {isDemo
              ? "Demo Order Confirmed"
              : title}
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-gray-600">
            {isDemo
              ? "This is a test order. No real payment was collected."
              : description}
          </p>

          {!isDemo && (
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">

              <CheckCircle2 size={14} />

              Order Confirmed

            </div>
          )}

          {/* ORDER NUMBER */}

          {showOrderId && (
            <div className="mx-auto mt-6 max-w-md rounded-xl border border-[#DED9D3] bg-[#F5F1EC] p-4">

              <p className="text-xs font-medium text-gray-500">
                Order Number
              </p>

              <div className="mt-2 flex items-center justify-center gap-3">

                <p className="min-w-0 break-all text-lg font-semibold text-[#800020]">
                  {orderNumber ?? orderId}
                </p>

                <button
                  type="button"
                  aria-label="Copy order reference"
                  onClick={() => {
                    void handleCopyOrderId();
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DED9D3] bg-white text-[#800020] hover:border-[#800020] print:hidden"
                >
                  {copyStatus === "copied" ? (
                    <Check
                      size={17}
                      className="text-green-700"
                    />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>

              </div>

              {copyStatus === "copied" && (
                <p
                  role="status"
                  className="mt-2 text-xs text-green-700 print:hidden"
                >
                  Order Number copied successfully.
                </p>
              )}

              {copyStatus === "error" && (
                <p
                  role="alert"
                  className="mt-2 text-xs text-red-600 print:hidden"
                >
                  Unable to copy. Select the order number manually.
                </p>
              )}

              {showOrderDate && formattedDate && (
                <p className="mt-3 text-xs text-gray-500">
                  Placed on {formattedDate}
                </p>
              )}

            </div>
          )}

          {!showOrderId &&
            showOrderDate &&
            formattedDate && (
              <p className="mt-3 text-xs text-gray-500">
                Placed on {formattedDate}
              </p>
            )}

          {/* SHOPPING ACTIONS */}

          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">

            {showContinueShopping &&
              (onContinueShopping ? (
                <button
                  type="button"
                  onClick={onContinueShopping}
                  className={primaryButton}
                >
                  <ShoppingBag size={17} />
                  Continue Shopping
                </button>
              ) : (
                <Link
                  href={shoppingHref}
                  className={primaryButton}
                >
                  <ShoppingBag size={17} />
                  Continue Shopping
                </Link>
              ))}

            {showViewOrders && ordersHref && (
              <Link
                href={ordersHref}
                className={secondaryButton}
              >
                <Package size={17} />
                View My Orders
                <ArrowRight size={16} />
              </Link>
            )}

          </div>
        </motion.section>

        {/* PAYMENT AND DELIVERY */}

        {(showPaymentInformation ||
          showDeliveryInformation) && (

          <div
            className={`grid gap-5 ${
              showPaymentInformation &&
              showDeliveryInformation
                ? "md:grid-cols-2"
                : ""
            }`}
          >

            {/* PAYMENT DETAILS */}

            {showPaymentInformation && (
              <section className={card}>

                <SectionTitle
                  icon={<CreditCard size={21} />}
                  title="Payment Details"
                  subtitle={getPaymentMethodName(paymentMethod)}
                />

                <div
                  className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                    isDemo
                      ? "bg-amber-50 text-amber-800"
                      : isPaid
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {isDemo || isPaid
                    ? <CheckCircle2 size={14} />
                    : <Clock3 size={14} />}

                  {isDemo
                    ? "Demo Payment Authorized"
                    : isPaid
                      ? "Payment Confirmed"
                      : "Payment Pending"}
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  {isDemo
                    ? "Simulated Amount"
                    : isPaid
                      ? "Amount Paid"
                      : "Amount Payable"}
                </p>

                <p className="mt-1 text-xl font-semibold text-[#800020]">
                  {formatCartPrice(summary.totalAmount)}
                </p>

                {isDemo && (
                  <p className="mt-3 text-xs text-amber-800">
                    Actual amount collected: {formatCartPrice(0)}
                  </p>
                )}

                {isCod && !isPaid && (
                  <p className="mt-3 text-xs text-gray-600">
                    Payment will be collected when your order is delivered.
                  </p>
                )}

                {showTransactionId && transactionId && (
                  <div className="mt-4 border-t border-[#DED9D3] pt-3">

                    <p className="text-xs text-gray-500">
                      {isDemo
                        ? "Demo Transaction ID"
                        : "Transaction ID"}
                    </p>

                    <p className="mt-1 break-all text-xs font-medium">
                      {transactionId}
                    </p>

                    {isDemo &&
                      confirmedOrder.demoPayment?.referenceId && (
                        <>
                          <p className="mt-3 text-xs text-gray-500">
                            Demo Reference
                          </p>

                          <p className="mt-1 break-all text-xs font-medium">
                            {confirmedOrder.demoPayment.referenceId}
                          </p>
                        </>
                      )}

                  </div>
                )}

              </section>
            )}

            {/* DELIVERY DETAILS */}

            {showDeliveryInformation && (
              <section className={card}>

                <SectionTitle
                  icon={<Truck size={21} />}
                  title={
                    isDemo
                      ? "Demo Delivery Details"
                      : "Delivery Details"
                  }
                />

                {deliveryMethodName && (
                  <p className="mt-3 text-sm font-medium">
                    {deliveryMethodName}
                  </p>
                )}

                {estimatedDelivery ? (
                  <>
                    <p className="mt-4 text-xs text-gray-500">
                      {isDemo
                        ? "Test Delivery Estimate"
                        : "Estimated Delivery"}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#800020]">
                      {estimatedDelivery}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      Estimate recorded during checkout.
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-xs text-gray-500">
                    Delivery estimate is currently unavailable.
                  </p>
                )}

                {shippingAddress && (
                  <p className="mt-3 flex items-start gap-1.5 text-xs text-gray-600">

                    <MapPin
                      size={14}
                      className="shrink-0 text-[#800020]"
                    />

                    {shippingAddress.city},{" "}
                    {shippingAddress.state}
                    {" — "}
                    {shippingAddress.pincode}

                  </p>
                )}

                {!isDemo &&
                  showTrackOrder &&
                  trackingHref && (
                    <Link
                      href={trackingHref}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#800020] hover:underline print:hidden"
                    >
                      Track Order
                      <ArrowRight size={16} />
                    </Link>
                  )}

              </section>
            )}

          </div>
        )}

        {/* SHIPPING AND BILLING ADDRESSES */}

        {(
          (showShippingAddress && shippingAddress) ||
          (showBillingAddress && billingAddress)
        ) && (
          <div className="grid gap-5 md:grid-cols-2">

            {showShippingAddress &&
              shippingAddress && (
                <SuccessAddressCard
                  title="Shipping Address"
                  address={shippingAddress}
                />
              )}

            {showBillingAddress &&
              billingAddress &&
              (
                sameAsShipping &&
                showShippingAddress &&
                shippingAddress ? (
                  <section className={card}>

                    <SectionTitle
                      icon={<MapPin size={20} />}
                      title="Billing Address"
                    />

                    <p className="mt-3 flex items-center gap-2 text-xs text-gray-600">

                      <CheckCircle2
                        size={15}
                        className="text-green-700"
                      />

                      Same as shipping address

                    </p>

                  </section>
                ) : (
                  <SuccessAddressCard
                    title="Billing Address"
                    address={billingAddress}
                  />
                )
              )}

          </div>
        )}

        {/* ORDERED PRODUCTS */}

        {showProducts &&
          products &&
          products.length > 0 && (
            <section className={card}>

              <SectionTitle
                icon={<Package size={22} />}
                title="Ordered Products"
              />

              <div className="mt-3 divide-y divide-[#DED9D3]">

                {products.map((product) => (
                  <OrderSummaryItem
                    key={product.id}
                    product={product}
                    showImage
                  />
                ))}

              </div>
            </section>
          )}

        {/* ORDER SUMMARY */}

        {showOrderSummary && (
          <section className={card}>

            <SectionTitle
              icon={<ReceiptText size={21} />}
              title="Order Summary"
              subtitle={`${summary.totalQuantity} ${
                summary.totalQuantity === 1
                  ? "item"
                  : "items"
              }`}
            />

            <div className="mt-6 space-y-3">

              <SuccessPriceRow
                label="Original Price"
                value={summary.originalTotal}
              />

              {summary.productDiscount > 0 && (
                <SuccessPriceRow
                  label="Product Discount"
                  value={summary.productDiscount}
                  discount
                />
              )}

              <SuccessPriceRow
                label="Subtotal"
                value={summary.subtotal}
                emphasized
              />

              {summary.couponDiscount > 0 && (
                <SuccessPriceRow
                  label={
                    couponCode
                      ? `Coupon (${couponCode})`
                      : "Coupon Discount"
                  }
                  value={summary.couponDiscount}
                  discount
                />
              )}

              <SuccessPriceRow
                label="Delivery Charge"
                value={summary.deliveryCharge}
                free
              />

              {(isCod ||
                (summary.codCharge ?? 0) > 0) && (
                  <SuccessPriceRow
                    label="COD Charge"
                    value={summary.codCharge ?? 0}
                    free
                  />
                )}

              <SuccessPriceRow
                label="Tax"
                value={summary.taxAmount}
              />

            </div>

            {/* TOTAL AMOUNT */}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-[#DED9D3] py-4">

              <span className="font-semibold">
                {isDemo
                  ? "Test Order Total"
                  : "Order Total"}
              </span>

              <span className="text-2xl font-semibold text-[#800020]">
                {formatCartPrice(summary.totalAmount)}
              </span>

            </div>

            {savings > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-medium text-green-800">

                <CheckCircle2
                  size={18}
                  className="shrink-0"
                />

                {isDemo
                  ? "Simulated savings:"
                  : "You saved"}

                {" "}

                {formatCartPrice(savings)}

              </div>
            )}

            {/* PRINT AND INVOICE */}

            {(
              showPrint ||
              (!isDemo &&
                showInvoiceDownload &&
                invoiceHref)
            ) && (
              <div className="mt-5 flex flex-wrap gap-3 print:hidden">

                {showPrint && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className={secondaryButton}
                  >
                    <Printer size={17} />

                    {isDemo
                      ? "Print Demo Confirmation"
                      : "Print Confirmation"}
                  </button>
                )}

                {!isDemo &&
                  showInvoiceDownload &&
                  invoiceHref && (
                    <Link
                      href={invoiceHref}
                      className={secondaryButton}
                    >
                      <Download size={17} />
                      Download Invoice
                    </Link>
                  )}

              </div>
            )}

          </section>
        )}

        {/* ORDER NOTES */}

        {showOrderNotes && orderNotes?.trim() && (
          <section className={card}>

            <SectionTitle
              icon={<FileText size={19} />}
              title="Order Notes"
            />

            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
              {orderNotes}
            </p>

          </section>
        )}

        {/* SECURITY FOOTER */}

        {showSecurity && (
          <div className="flex items-start justify-center gap-2 px-4 pb-5 text-center print:hidden">

            <ShieldCheck
              size={19}
              className="shrink-0 text-[#800020]"
            />

            <p className="text-xs text-gray-500">
              Please keep your order number for future order enquiries.
            </p>

          </div>
        )}

      </div>
    </main>
  );
}

export { OrderSuccess };