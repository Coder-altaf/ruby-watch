import type { Address } from "@/types/address";

import type {
  CheckoutCoupon,
  CheckoutPaymentMethod,
  CheckoutPaymentStatus,
  CheckoutSummary,
} from "@/types/checkout";

import type {
  DeliveryMethod,
  DeliveryLocation,
} from "@/types/delivery";

import type {
  PaymentMode,
} from "@/types/payment";

// ==========================================
// ORDER STATUS
// ==========================================

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "returned";

// ==========================================
// RETURN STATUS
// ==========================================

export type ReturnStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "completed";

// ==========================================
// REFUND STATUS
// ==========================================

export type RefundStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

// ==========================================
// REFUND METHOD
// ==========================================

export type RefundMethod =
  | "original_payment"
  | "bank_transfer"
  | "upi"
  | "wallet";

// ==========================================
// ORDER SORT OPTIONS
// ==========================================

export type OrderSort =
  | "newest"
  | "oldest"
  | "amount-high"
  | "amount-low";

// ==========================================
// DEMO PAYMENT STATUS
// ==========================================

export type DemoPaymentStatus =
  | "pending"
  | "authorized"
  | "failed"
  | "cancelled";

// ==========================================
// DEMO PAYMENT SNAPSHOT
// ==========================================

export interface DemoPaymentSnapshot {
  transactionId: string;

  provider: "demo";

  mode: "demo";

  method: Exclude<
    CheckoutPaymentMethod,
    "cod"
  >;

  status: DemoPaymentStatus;

  amount: number;

  currency: string;

  referenceId?: string;

  createdAt: string;

  authorizedAt?: string;

  updatedAt?: string;
}

// ==========================================
// ORDER ITEM
// ==========================================

export interface OrderItem {
  id: string;
  productId: string;

  name: string;
  slug: string;
  sku: string;

  image: string;
  category: string;
  brand: string;

  categoryId?: string;
  brandId?: string;

  price: number;
  originalPrice: number;

  quantity: number;

  totalAmount: number;

  originalTotal?: number;

  discountAmount?: number;

  variantId?: string;

  variantName?: string;

  selectedColor?: string;

  selectedSize?: string;

  returnAvailable: boolean;

  returnDeadline?: string;

  returnedQuantity?: number;
}

// ==========================================
// ORDER DELIVERY SNAPSHOT
// ==========================================

export interface OrderDeliverySnapshot {
  method: DeliveryMethod;

  methodName: string;

  pincode: string;

  pincodeVerified: boolean;

  location?: DeliveryLocation | null;

  originalDeliveryCharge?: number;

  deliveryCharge: number;

  deliveryDiscount?: number;

  isFreeDelivery: boolean;

  cashOnDeliveryAvailable: boolean;

  codCharge: number;

  estimatedDelivery?: string;

  estimatedDeliveryFrom?: string;

  estimatedDeliveryTo?: string;

  verifiedAt: string;
}

// ==========================================
// ORDER TRACKING
// ==========================================

export interface OrderTracking {
  id: string;

  status: OrderStatus;

  title: string;

  description?: string;

  location?: string;

  timestamp: string;

  updatedBy?: string;
}

// ==========================================
// ORDER SHIPMENT
// ==========================================

export interface OrderShipment {
  courierName?: string;

  trackingNumber?: string;

  trackingUrl?: string;

  shippedAt?: string;

  outForDeliveryAt?: string;

  deliveredAt?: string;

  estimatedDelivery?: string;
}

// ==========================================
// RETURN REQUEST
// ==========================================

export interface OrderReturnRequest {
  id: string;

  orderItemId: string;

  reason: string;

  description?: string;

  quantity: number;

  status: ReturnStatus;

  images?: string[];

  rejectionReason?: string;

  requestedAt: string;

  approvedAt?: string;

  rejectedAt?: string;

  completedAt?: string;

  updatedAt?: string;
}

// ==========================================
// ORDER REFUND
// ==========================================

export interface OrderRefund {
  id: string;

  orderId: string;

  returnRequestId?: string;

  amount: number;

  currency?: string;

  reason: string;

  method: RefundMethod;

  status: RefundStatus;

  transactionId?: string;

  providerRefundId?: string;

  failureReason?: string;

  requestedAt: string;

  processedAt?: string;

  completedAt?: string;

  updatedAt?: string;
}

// ==========================================
// ORDER INVOICE
// ==========================================

export interface OrderInvoice {
  id: string;

  invoiceNumber: string;

  invoiceUrl?: string;

  issuedAt: string;

  currency?: string;

  subtotal: number;

  discountAmount: number;

  deliveryCharge: number;

  codCharge?: number;

  taxAmount: number;

  totalAmount: number;
}

// ==========================================
// MAIN ORDER TYPE
// ==========================================

export interface Order {
  // ========================================
  // ORDER IDENTIFICATION
  // ========================================

  id: string;

  orderNumber: string;

  userId?: string;

  idempotencyKey?: string;

  source?:
    | "website"
    | "admin"
    | "mobile";

  // ========================================
  // CUSTOMER INFORMATION
  // ========================================

  customerName: string;

  customerEmail: string;

  customerPhone: string;

  // ========================================
  // ORDER PRODUCTS
  // ========================================

  items: OrderItem[];

  // ========================================
  // SHIPPING & BILLING
  // ========================================

  shippingAddress: Address;

  billingAddress: Address;

  sameAsShipping?: boolean;

  // ========================================
  // ORDER PRICE SNAPSHOT
  // ========================================

  summary: CheckoutSummary;

  currency?: string;

  // ========================================
  // PAYMENT INFORMATION
  // ========================================

  paymentMethod: CheckoutPaymentMethod;

  paymentStatus: CheckoutPaymentStatus;

  transactionId?: string;

  paymentProvider?: string;

  providerOrderId?: string;

  paidAmount?: number;

  paidAt?: string;

  paymentVerifiedAt?: string;

  // ========================================
  // DEMO PAYMENT INFORMATION
  // ========================================

  paymentMode?: PaymentMode;

  isDemoOrder?: boolean;

  demoPayment?: DemoPaymentSnapshot;

  // ========================================
  // DELIVERY INFORMATION
  // ========================================

  delivery?: OrderDeliverySnapshot;

  // ========================================
  // ORDER STATUS
  // ========================================

  status: OrderStatus;

  confirmedAt?: string;

  processingAt?: string;

  packedAt?: string;

  // ========================================
  // ORDER TRACKING
  // ========================================

  tracking: OrderTracking[];

  trackingNumber?: string;

  courierName?: string;

  shipment?: OrderShipment;

  // ========================================
  // COUPON INFORMATION
  // ========================================

  couponCode?: string;

  appliedCoupon?: CheckoutCoupon | null;

  // ========================================
  // ORDER NOTES
  // ========================================

  orderNotes?: string;

  adminNotes?: string;

  termsAccepted?: boolean;

  termsAcceptedAt?: string;

  // ========================================
  // DELIVERY DATES
  // ========================================

  estimatedDelivery?: string;

  shippedAt?: string;

  deliveredAt?: string;

  // ========================================
  // ORDER CANCELLATION
  // ========================================

  cancelledAt?: string;

  cancellationReason?: string;

  cancelledBy?: string;

  // ========================================
  // RETURN REQUESTS
  // ========================================

  returnRequests: OrderReturnRequest[];

  // ========================================
  // REFUND INFORMATION
  // ========================================

  refunds?: OrderRefund[];

  refundedAmount?: number;

  // ========================================
  // INVENTORY INFORMATION
  // ========================================

  inventoryDeducted?: boolean;

  inventoryDeductedAt?: string;

  inventoryRestored?: boolean;

  inventoryRestoredAt?: string;

  // ========================================
  // INVOICE INFORMATION
  // ========================================

  invoice?: OrderInvoice;

  // ========================================
  // ORDER TIMESTAMPS
  // ========================================

  createdAt: string;

  updatedAt?: string;
}

// ==========================================
// CREATE ORDER PAYLOAD
// ==========================================

// Prices, customer ownership, delivery and
// payment must be validated before saving.
//
// Demo authorization must never be treated
// as a verified real payment.

export interface CreateOrderPayload {
  idempotencyKey: string;

  userId?: string;

  customerName: string;

  customerEmail?: string;

  customerPhone: string;

  items: OrderItem[];

  shippingAddress: Address;

  billingAddress: Address;

  sameAsShipping: boolean;

  summary: CheckoutSummary;

  currency?: string;

  // ========================================
  // PAYMENT
  // ========================================

  paymentMethod: CheckoutPaymentMethod;

  paymentStatus:
    | "pending"
    | "paid";

  transactionId?: string;

  paymentProvider?: string;

  providerOrderId?: string;

  paidAmount?: number;

  paymentVerifiedAt?: string;

  // ========================================
  // DEMO PAYMENT
  // ========================================

  paymentMode?: PaymentMode;

  isDemoOrder?: boolean;

  demoPayment?: DemoPaymentSnapshot;

  // ========================================
  // DELIVERY
  // ========================================

  delivery: OrderDeliverySnapshot;

  // ========================================
  // COUPON
  // ========================================

  couponCode?: string;

  appliedCoupon?: CheckoutCoupon | null;

  // ========================================
  // ADDITIONAL INFORMATION
  // ========================================

  orderNotes?: string;

  termsAccepted: boolean;

  source?:
    | "website"
    | "admin"
    | "mobile";
}

// ==========================================
// CREATE ORDER RESULT
// ==========================================

export type CreateOrderResult =
  | {
      success: true;

      order: Order;

      duplicate?: boolean;

      message: string;
    }
  | {
      success: false;

      order: null;

      message: string;
    };

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

export interface UpdateOrderStatusPayload {
  orderId: string;

  status: OrderStatus;

  description?: string;

  location?: string;

  courierName?: string;

  trackingNumber?: string;

  updatedBy?: string;
}

// ==========================================
// UPDATE PAYMENT STATUS
// ==========================================

export interface UpdateOrderPaymentPayload {
  orderId: string;

  paymentStatus: CheckoutPaymentStatus;

  transactionId?: string;

  paymentProvider?: string;

  providerOrderId?: string;

  paidAmount?: number;

  paymentVerifiedAt?: string;
}

// ==========================================
// UPDATE DEMO PAYMENT
// ==========================================

export interface UpdateDemoPaymentPayload {
  orderId: string;

  demoPayment: DemoPaymentSnapshot;
}

// ==========================================
// UPDATE ORDER SHIPMENT
// ==========================================

export interface UpdateOrderShipmentPayload {
  orderId: string;

  courierName?: string;

  trackingNumber?: string;

  trackingUrl?: string;

  estimatedDelivery?: string;
}

// ==========================================
// CANCEL ORDER
// ==========================================

export interface CancelOrderPayload {
  orderId: string;

  reason: string;

  userId?: string;
}

// ==========================================
// CREATE RETURN REQUEST
// ==========================================

export interface CreateReturnRequestPayload {
  orderId: string;

  orderItemId: string;

  reason: string;

  description?: string;

  quantity: number;

  userId?: string;

  images?: string[];
}

// ==========================================
// UPDATE RETURN REQUEST
// ==========================================

export interface UpdateReturnRequestPayload {
  orderId: string;

  returnRequestId: string;

  status: ReturnStatus;

  rejectionReason?: string;
}

// ==========================================
// CREATE REFUND REQUEST
// ==========================================

export interface CreateRefundPayload {
  orderId: string;

  returnRequestId?: string;

  amount: number;

  reason: string;

  method: RefundMethod;
}

// ==========================================
// UPDATE REFUND STATUS
// ==========================================

export interface UpdateRefundStatusPayload {
  orderId: string;

  refundId: string;

  status: RefundStatus;

  transactionId?: string;

  providerRefundId?: string;

  failureReason?: string;
}

// ==========================================
// ORDER FILTERS
// ==========================================

export interface OrderFilters {
  status?: OrderStatus;

  paymentStatus?: CheckoutPaymentStatus;

  paymentMethod?: CheckoutPaymentMethod;

  deliveryMethod?: DeliveryMethod;

  // Demo / live order filtering

  paymentMode?: PaymentMode;

  isDemoOrder?: boolean;

  userId?: string;

  search?: string;

  fromDate?: string;

  toDate?: string;

  minAmount?: number;

  maxAmount?: number;

  sort?: OrderSort;

  page?: number;

  pageSize?: number;
}

// ==========================================
// ORDER PAGINATION
// ==========================================

export interface OrderPagination {
  page: number;

  pageSize: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

// ==========================================
// PAGINATED ORDERS
// ==========================================

export interface PaginatedOrders {
  orders: Order[];

  pagination: OrderPagination;
}

// ==========================================
// ORDER STATISTICS
// ==========================================

export interface OrderStatistics {
  totalOrders: number;

  pendingOrders: number;

  confirmedOrders: number;

  processingOrders: number;

  packedOrders: number;

  shippedOrders: number;

  outForDeliveryOrders: number;

  deliveredOrders: number;

  cancelledOrders: number;

  returnRequestedOrders: number;

  returnedOrders: number;

  pendingPayments: number;

  paidOrders: number;

  failedPayments: number;

  totalOrderValue: number;

  totalPaidAmount: number;

  totalRefundedAmount: number;

  // Separate demo statistics

  demoOrders?: number;

  demoAuthorizedOrders?: number;

  demoOrderValue?: number;

  liveOrders?: number;
}

// ==========================================
// ORDER ACTION RESULT
// ==========================================

export interface OrderActionResult {
  success: boolean;

  message: string;

  order?: Order;

  error?: string;
}

// ==========================================
// ORDER REDUX STATE
// ==========================================

export interface OrderState {
  orders: Order[];

  selectedOrderId: string | null;

  filters: OrderFilters;

  pagination?: OrderPagination;

  loading: boolean;

  isCreating?: boolean;

  isUpdating?: boolean;

  isCancelling?: boolean;

  error: string | null;

  successMessage: string | null;
}