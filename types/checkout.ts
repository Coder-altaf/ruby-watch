import type { Address } from "@/types/address";

import type {
  CouponDiscountType,
  CouponApplicability,
} from "@/types/coupon";

import type {
  DeliveryMethod,
  DeliveryStatus,
  DeliveryCalculationResult,
  PincodeVerificationStatus,
} from "@/types/delivery";

// ==========================================
// RUBY WATCH — CHECKOUT TYPES
// ==========================================

// ==========================================
// CHECKOUT STEPS
// ==========================================

export type CheckoutStep =
  | "address"
  | "payment"
  | "review"
  | "success";

// ==========================================
// PAYMENT METHODS
// ==========================================

export type CheckoutPaymentMethod =
  | "cod"
  | "upi"
  | "card"
  | "netbanking"
  | "wallet";

// ==========================================
// PAYMENT STATUS
// ==========================================

export type CheckoutPaymentStatus =
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled";

// ==========================================
// CHECKOUT DELIVERY STATUS
// ==========================================

export type CheckoutDeliveryStatus =
  | "idle"
  | "calculating"
  | DeliveryStatus;

// ==========================================
// DELIVERY SELECTION
// ==========================================

export interface CheckoutDeliverySelection {
  pincode: string;

  selectedMethod: DeliveryMethod | null;
}

// ==========================================
// DELIVERY QUOTE REQUEST
// ==========================================

export interface CheckoutDeliveryQuoteRequest {
  requestId: string;

  pincode: string;

  method: DeliveryMethod | null;

  subtotal: number;

  couponDiscount: number;

  taxAmount: number;

  totalQuantity: number;

  paymentMethod: CheckoutPaymentMethod | null;
}

// ==========================================
// DELIVERY QUOTE RESPONSE
// ==========================================

export interface CheckoutDeliveryQuotePayload {
  requestId: string;

  paymentMethod: CheckoutPaymentMethod | null;

  totalQuantity: number;

  result: DeliveryCalculationResult;
}

// ==========================================
// DELIVERY FAILURE
// ==========================================

export interface CheckoutDeliveryFailurePayload {
  requestId: string;

  message: string;
}

// ==========================================
// CHECKOUT DELIVERY STATE
// ==========================================

export interface CheckoutDeliveryState {
  // Selected delivery location.

  pincode: string;

  selectedMethod: DeliveryMethod | null;

  // Delivery verification.

  status: CheckoutDeliveryStatus;

  pincodeStatus: PincodeVerificationStatus;

  // Request tracking.

  requestId: string | null;

  request: CheckoutDeliveryQuoteRequest | null;

  // Latest calculation.

  result: DeliveryCalculationResult | null;

  // Quote context.

  quotedPaymentMethod:
    CheckoutPaymentMethod | null;

  quotedTotalQuantity: number | null;

  // Error information.

  error: string | null;
}

// ==========================================
// CHECKOUT COUPON
// ==========================================

export interface CheckoutCoupon {
  // ========================================
  // COUPON IDENTIFICATION
  // ========================================

  id?: string;

  code: string;

  title?: string;

  description?: string;

  // ========================================
  // DISCOUNT CONFIGURATION
  // ========================================

  discountType: CouponDiscountType;

  discountValue: number;

  minimumOrderAmount?: number;

  maximumDiscount?: number;

  // ========================================
  // COUPON APPLICABILITY
  // ========================================

  applicability?: CouponApplicability;

  categoryIds?: string[];

  productIds?: string[];

  brandIds?: string[];

  // ========================================
  // VALIDATED DISCOUNT
  // ========================================

  discountAmount?: number;

  eligibleSubtotal?: number;

  eligibleProductIds?: string[];

  // Subtotal at the time of validation.

  validatedSubtotal?: number;

  // ========================================
  // COUPON VALIDITY
  // ========================================

  startsAt?: string;

  expiresAt?: string;

  appliedAt?: string;
}

// ==========================================
// ORDER SUMMARY
// ==========================================

export interface CheckoutSummary {
  // Product information.

  totalItems: number;

  totalQuantity: number;

  // Merchandise pricing.

  originalTotal: number;

  subtotal: number;

  // Discounts.

  productDiscount: number;

  couponDiscount: number;

  totalDiscount: number;

  // Delivery charges.

  deliveryCharge: number;

  // Additional COD charge.
  // Optional for legacy state compatibility.

  codCharge?: number;

  // Additional taxes.

  taxAmount: number;

  // Final or provisional order total,
  // depending on delivery verification.

  totalAmount: number;
}

// ==========================================
// CHECKOUT STATE
// ==========================================

export interface CheckoutState {
  // ========================================
  // CHECKOUT NAVIGATION
  // ========================================

  currentStep: CheckoutStep;

  completedSteps: CheckoutStep[];

  // ========================================
  // SHIPPING AND BILLING ADDRESS
  // ========================================

  shippingAddress: Address | null;

  billingAddress: Address | null;

  sameAsShipping: boolean;

  // ========================================
  // DELIVERY MANAGEMENT
  // ========================================

  // Optional until older persisted checkout
  // state is migrated to the new structure.

  delivery?: CheckoutDeliveryState;

  // ========================================
  // PAYMENT INFORMATION
  // ========================================

  paymentMethod: CheckoutPaymentMethod | null;

  paymentStatus: CheckoutPaymentStatus;

  // ========================================
  // COUPON MANAGEMENT
  // ========================================

  couponCode: string;

  appliedCoupon: CheckoutCoupon | null;

  // ========================================
  // ORDER PRICING
  // ========================================

  summary: CheckoutSummary;

  // ========================================
  // ADDITIONAL INFORMATION
  // ========================================

  orderNotes: string;

  // ========================================
  // ORDER CONFIRMATION
  // ========================================

  orderId: string | null;

  transactionId: string | null;

  // ========================================
  // PROCESSING STATE
  // ========================================

  isProcessing: boolean;

  loading: boolean;

  // ========================================
  // FEEDBACK
  // ========================================

  error: string | null;

  successMessage: string | null;
}

// ==========================================
// TYPE ALIASES
// ==========================================

export type CheckoutDeliveryMethod =
  DeliveryMethod;

export type CheckoutDeliveryResult =
  DeliveryCalculationResult;