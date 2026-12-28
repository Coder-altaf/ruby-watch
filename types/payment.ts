import type { CheckoutPaymentMethod } from "@/types/checkout";

// ==========================================
// PAYMENT MODE
// ==========================================

export type PaymentMode = "demo" | "live";

// ==========================================
// PAYMENT METHOD
// ==========================================

export type PaymentMethod = CheckoutPaymentMethod;

export type PaymentProvider =
  | "manual"
  | "demo"
  | "razorpay"
  | "cashfree"
  | "stripe"
  | "payu";

// ==========================================
// PAYMENT STATUS
// ==========================================

export type PaymentStatus =
  | "pending"
  | "processing"
  | "authorized"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded";

// ==========================================
// PAYMENT METHOD CONFIGURATION
// ==========================================

export interface PaymentMethodConfig {
  id: PaymentMethod;

  name: string;

  description: string;

  isEnabled: boolean;

  isOnline: boolean;

  provider: PaymentProvider;

  minimumAmount: number;

  maximumAmount: number | null;

  additionalCharge: number;

  requiresPincodeVerification: boolean;

  displayOrder: number;

  icon?: string;

  badge?: string;
}

// ==========================================
// PAYMENT SETTINGS
// ==========================================

export interface PaymentSettings {
  isEnabled: boolean;

  mode: PaymentMode;

  currency: string;

  currencySymbol: string;

  defaultMethod: PaymentMethod | null;

  allowOnlinePayment: boolean;

  allowCashOnDelivery: boolean;

  allowPaymentRetry: boolean;

  maximumRetryAttempts: number;

  paymentTimeout: number;

  methods: PaymentMethodConfig[];
}

// ==========================================
// PAYMENT AVAILABILITY
// ==========================================

export interface PaymentMethodAvailability {
  method: PaymentMethod;

  isEnabled: boolean;

  isAvailable: boolean;

  isOnline: boolean;

  additionalCharge: number;

  reason?: string;
}

// ==========================================
// PAYMENT VALIDATION
// ==========================================

export interface PaymentValidationInput {
  method: PaymentMethod | null;

  amount: number;

  currency?: string;

  pincode?: string;

  isPincodeVerified?: boolean;

  isDeliveryConfirmed?: boolean;

  cashOnDeliveryAvailable?: boolean | null;
}

export interface PaymentValidationResult {
  valid: boolean;

  message: string;

  error?: PaymentError;
}

// ==========================================
// PAYMENT ERROR
// ==========================================

export type PaymentErrorCode =
  | "PAYMENT_DISABLED"
  | "PAYMENT_METHOD_REQUIRED"
  | "PAYMENT_METHOD_UNAVAILABLE"
  | "INVALID_AMOUNT"
  | "INVALID_CURRENCY"
  | "MINIMUM_AMOUNT_REQUIRED"
  | "MAXIMUM_AMOUNT_EXCEEDED"
  | "DELIVERY_NOT_CONFIRMED"
  | "PINCODE_NOT_VERIFIED"
  | "COD_UNAVAILABLE"
  | "GATEWAY_NOT_CONFIGURED"
  | "PAYMENT_FAILED"
  | "PAYMENT_CANCELLED"
  | "PAYMENT_TIMEOUT"
  | "INVALID_TRANSACTION"
  | "PAYMENT_VERIFICATION_FAILED"
  | "UNKNOWN_ERROR";

export interface PaymentError {
  code: PaymentErrorCode;

  message: string;

  retryable?: boolean;
}

// ==========================================
// PAYMENT REQUEST
// ==========================================

export interface PaymentRequest {
  orderId: string;

  method: PaymentMethod;

  amount: number;

  currency: string;

  customerName?: string;

  customerEmail?: string;

  customerPhone?: string;
}

// ==========================================
// PAYMENT TRANSACTION
// ==========================================

export interface PaymentTransaction {
  id: string;

  orderId: string;

  method: PaymentMethod;

  provider: PaymentProvider;

  mode: PaymentMode;

  status: PaymentStatus;

  amount: number;

  currency: string;

  gatewayOrderId?: string;

  gatewayPaymentId?: string;

  referenceId?: string;

  createdAt: string;

  updatedAt?: string;

  paidAt?: string;

  error?: PaymentError;
}

// ==========================================
// PAYMENT RESULT
// ==========================================

export interface PaymentResult {
  success: boolean;

  mode: PaymentMode;

  status: PaymentStatus;

  transaction: PaymentTransaction | null;

  message: string;

  error?: PaymentError;
}

// ==========================================
// PAYMENT SUMMARY
// ==========================================

export interface PaymentSummary {
  subtotal: number;

  couponDiscount: number;

  deliveryCharge: number;

  codCharge: number;

  taxAmount: number;

  paymentCharge: number;

  totalAmount: number;

  currency: string;
}

// ==========================================
// PAYMENT SERVICE CONTRACT
// ==========================================

export interface PaymentServiceContract {
  getAvailableMethods(
    input: PaymentValidationInput,
  ): PaymentMethodAvailability[];

  validatePayment(
    input: PaymentValidationInput,
  ): PaymentValidationResult;

  initiatePayment(
    request: PaymentRequest,
  ): Promise<PaymentResult>;
}