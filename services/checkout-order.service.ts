import { isLocalMode } from "@/config/dataSource";

import {
  ENABLED_ONLINE_METHODS,
  IS_DEMO_PAYMENT,
} from "@/services/payment.service";

import {
  createCheckoutService,
  checkoutAmountsMatch,
  getCheckoutProductId,
  validateOrderResponse,
} from "@/services/checkout.service";

import {
  orderService,
  orderGateway,
} from "@/services/order.service";

import type { Address } from "@/types/address";
import type { Order } from "@/types/order";

import type {
  CheckoutOrderRequest,
  CheckoutOrderResponse,
  ConfirmedCheckoutOrder,
} from "@/components/checkout/CheckoutPage";

// CONFIGURATION

const CHECKOUT_REQUEST_PREFIX =
  "ruby-watch:pending-checkout";

const CHECKOUT_KEY_PATTERN =
  /^[a-zA-Z0-9_-]{16,128}$/;

const SUMMARY_FIELDS = [
  "totalItems",
  "totalQuantity",
  "originalTotal",
  "subtotal",
  "productDiscount",
  "couponDiscount",
  "totalDiscount",
  "deliveryCharge",
  "codCharge",
  "taxAmount",
  "totalAmount",
] as const;

// CONNECTED CHECKOUT SERVICE

const connectedCheckoutService =
  createCheckoutService(orderGateway, {
    enabledOnlineMethods:
      isLocalMode && IS_DEMO_PAYMENT
        ? ENABLED_ONLINE_METHODS
        : [],

    requireTermsAcceptance: true,

    getCouponContext:
      orderService.getOrderCouponContext,
  });

// ACTIVE REQUEST MANAGEMENT

interface ActiveCheckoutRequest {
  idempotencyKey: string;
  promise: Promise<CheckoutOrderResponse>;
}

const activeRequests = new Map<
  string,
  ActiveCheckoutRequest
>();

// BROWSER CHECK

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// CHECKOUT SCOPE

function getCheckoutScope(
  userId?: string,
): string {
  return userId
    ? `user:${encodeURIComponent(userId)}`
    : "guest";
}

// PENDING STORAGE KEY

function getPendingStorageKey(
  userId?: string,
): string {
  return (
    `${CHECKOUT_REQUEST_PREFIX}:` +
    getCheckoutScope(userId)
  );
}

// REQUEST VALIDATION

function isValidRequestKey(
  key: string,
): boolean {
  return (
    typeof key === "string" &&
    CHECKOUT_KEY_PATTERN.test(key)
  );
}

// RESPONSE HELPERS

function rejectedResponse(
  message: string,
): CheckoutOrderResponse {
  return {
    status: "rejected",
    message,
  };
}

function pendingResponse(
  message: string,
): CheckoutOrderResponse {
  return {
    status: "pending",
    message,
  };
}

// GET PENDING CHECKOUT REQUEST

export function getPendingCheckoutRequestId(
  userId?: string,
): string | null {
  if (!isBrowser()) {
    return null;
  }

  const key = window.sessionStorage.getItem(
    getPendingStorageKey(userId),
  );

  if (!key) {
    return null;
  }

  if (!isValidRequestKey(key)) {
    throw new Error(
      "The saved checkout request is invalid.",
    );
  }

  return key;
}

// SAVE PENDING CHECKOUT

function savePendingCheckoutRequest(
  userId: string | undefined,
  idempotencyKey: string,
): void {
  if (!isBrowser()) {
    throw new Error(
      "Checkout requires a browser environment.",
    );
  }

  if (!isValidRequestKey(idempotencyKey)) {
    throw new Error(
      "Invalid checkout request ID.",
    );
  }

  window.sessionStorage.setItem(
    getPendingStorageKey(userId),
    idempotencyKey,
  );
}

// REMOVE PENDING CHECKOUT

function removePendingCheckoutRequest(
  userId: string | undefined,
  expectedKey: string,
): void {
  if (!isBrowser()) {
    return;
  }

  const storageKey =
    getPendingStorageKey(userId);

  const currentKey =
    window.sessionStorage.getItem(storageKey);

  if (currentKey === expectedKey) {
    window.sessionStorage.removeItem(storageKey);
  }
}

// STRING HELPERS

function normalizeString(
  value: string | undefined,
): string {
  return value?.trim() ?? "";
}

function readString(
  value: unknown,
  key: string,
): string {
  if (!value || typeof value !== "object") {
    return "";
  }

  const property = (
    value as Record<string, unknown>
  )[key];

  return typeof property === "string"
    ? property.trim()
    : "";
}

// ADDRESS SIGNATURE

function addressSignature(
  address: Address,
): string {
  return JSON.stringify([
    normalizeString(address.id),
    normalizeString(address.fullName),
    normalizeString(address.phone),
    normalizeString(address.alternatePhone),
    normalizeString(address.addressLine1),
    normalizeString(address.addressLine2),
    normalizeString(address.landmark),
    normalizeString(address.city),
    normalizeString(address.state),
    normalizeString(address.pincode),
    normalizeString(address.country),
  ]);
}

// REQUEST ITEMS SIGNATURE

function requestItemsSignature(
  request: CheckoutOrderRequest,
): string {
  const items = request.items.map(
    (item) =>
      JSON.stringify([
        getCheckoutProductId(item),
        item.quantity,
        readString(item, "variantId"),
        readString(item, "selectedColor"),
        readString(item, "selectedSize"),
      ]),
  );

  return JSON.stringify(items.sort());
}

// ORDER ITEMS SIGNATURE

function orderItemsSignature(
  order: Order,
): string {
  const items = order.items.map(
    (item) =>
      JSON.stringify([
        item.productId,
        item.quantity,
        normalizeString(item.variantId),
        normalizeString(item.selectedColor),
        normalizeString(item.selectedSize),
      ]),
  );

  return JSON.stringify(items.sort());
}

// FIND EXISTING ORDER

async function findOrderByRequestId(
  idempotencyKey: string,
): Promise<Order | null> {
  const orders =
    await orderService.getAllOrders();

  return (
    orders.find(
      (order) =>
        order.idempotencyKey === idempotencyKey,
    ) ?? null
  );
}

// VERIFY EXISTING ORDER DETAILS

function orderMatchesRequest(
  order: Order,
  request: CheckoutOrderRequest,
): boolean {
  // Request ID

  if (
    order.idempotencyKey !== request.idempotencyKey
  ) {
    return false;
  }

  // Customer ownership

  if (
    (order.userId ?? null) !==
    (request.userId ?? null)
  ) {
    return false;
  }

  // Payment method

  if (order.paymentMethod !== request.paymentMethod) {
    return false;
  }

  // Delivery verification

  if (
    order.delivery?.method !== request.deliveryMethod ||
    order.delivery?.pincode !== request.deliveryPincode
  ) {
    return false;
  }

  // Address verification

  if (
    addressSignature(order.shippingAddress) !==
      addressSignature(request.shippingAddress) ||
    addressSignature(order.billingAddress) !==
      addressSignature(request.billingAddress)
  ) {
    return false;
  }

  if (
    order.sameAsShipping !== request.sameAsShipping
  ) {
    return false;
  }

  // Product verification

  if (
    orderItemsSignature(order) !==
    requestItemsSignature(request)
  ) {
    return false;
  }

  // Coupon verification

  const savedCoupon = normalizeString(
    order.couponCode,
  ).toUpperCase();

  const requestedCoupon = normalizeString(
    request.appliedCoupon?.code,
  ).toUpperCase();

  if (savedCoupon !== requestedCoupon) {
    return false;
  }

  // Order notes

  if (
    normalizeString(order.orderNotes) !==
    request.orderNotes.trim().slice(0, 500)
  ) {
    return false;
  }

  // Terms acceptance

  if (!order.termsAccepted || !request.termsAccepted) {
    return false;
  }

  // Amount verification

  return SUMMARY_FIELDS.every((field) =>
    checkoutAmountsMatch(
      order.summary[field] ?? 0,
      request.summary[field] ?? 0,
    ),
  );
}

// CONFIRM SAVED ORDER

function confirmSavedOrder(
  order: Order,
  request: CheckoutOrderRequest,
): CheckoutOrderResponse {
  if (!orderMatchesRequest(order, request)) {
    return pendingResponse(
      "An existing checkout order has different details. Please recover the previous order before continuing.",
    );
  }

  if (order.status === "cancelled") {
    return pendingResponse(
      "The previous checkout order has been cancelled. Review and clear the previous checkout before starting a new order.",
    );
  }

  // Local COD and demo orders remain unpaid

  if (order.paymentStatus !== "pending") {
    return pendingResponse(
      "The saved order payment status requires verification.",
    );
  }

  // Demo payment verification

  if (
    order.paymentMethod !== "cod" &&
    (
      !isLocalMode ||
      !IS_DEMO_PAYMENT ||
      !ENABLED_ONLINE_METHODS.includes(
        order.paymentMethod,
      ) ||
      order.paymentMode !== "demo" ||
      order.isDemoOrder !== true ||
      !order.demoPayment
    )
  ) {
    return pendingResponse(
      "The saved demo payment could not be verified.",
    );
  }

  // Build confirmed response

  const response: ConfirmedCheckoutOrder = {
    status: "confirmed",

    orderId: order.id,

    paymentStatus: order.paymentStatus,

    totalAmount: order.summary.totalAmount,

    ...(order.paymentMode !== undefined
      ? {
          paymentMode: order.paymentMode,
        }
      : {}),

    ...(order.isDemoOrder !== undefined
      ? {
          isDemoOrder: order.isDemoOrder,
        }
      : {}),

    ...(order.demoPayment
      ? {
          demoPayment: order.demoPayment,
        }
      : {}),

    ...(order.transactionId
      ? {
          transactionId: order.transactionId,
        }
      : {}),
  };

  // Final response validation

  if (!validateOrderResponse(response, request)) {
    return pendingResponse(
      "Unable to verify the saved order confirmation.",
    );
  }

  return response;
}

// GATEWAY CONFIRMATION

async function verifyGatewayConfirmation(
  response: CheckoutOrderResponse,
  request: CheckoutOrderRequest,
): Promise<CheckoutOrderResponse> {
  const savedOrder =
    await findOrderByRequestId(
      request.idempotencyKey,
    );

  if (savedOrder) {
    if (
      response.status === "confirmed" &&
      response.orderId !== savedOrder.id
    ) {
      return pendingResponse(
        "Order confirmation does not match the saved order.",
      );
    }

    return confirmSavedOrder(savedOrder, request);
  }

  if (response.status === "confirmed") {
    return pendingResponse(
      "The order confirmation was received, but the saved order could not be verified.",
    );
  }

  return response;
}

// VERIFY CHECKOUT

export async function verifyCheckout(
  request: CheckoutOrderRequest,
) {
  return connectedCheckoutService.verifyCheckout(
    request,
  );
}

// EXECUTE CHECKOUT ORDER

async function executeCheckoutOrder(
  request: CheckoutOrderRequest,
): Promise<CheckoutOrderResponse> {
  try {
    const pendingKey =
      getPendingCheckoutRequestId(
        request.userId,
      );

    const effectiveRequest: CheckoutOrderRequest = {
      ...request,
      idempotencyKey:
        pendingKey ?? request.idempotencyKey,
    };

    // Check previously created order

    const existingOrder =
      await findOrderByRequestId(
        effectiveRequest.idempotencyKey,
      );

    if (existingOrder) {
      savePendingCheckoutRequest(
        request.userId,
        effectiveRequest.idempotencyKey,
      );

      return confirmSavedOrder(
        existingOrder,
        effectiveRequest,
      );
    }

    // Store pending request

    savePendingCheckoutRequest(
      request.userId,
      effectiveRequest.idempotencyKey,
    );

    // Submit to order gateway

    const response =
      await connectedCheckoutService.submitOrder(
        effectiveRequest,
      );

    // Verify persisted order

    const verifiedResponse =
      await verifyGatewayConfirmation(
        response,
        effectiveRequest,
      );

    // Clear only definitive rejection

    if (verifiedResponse.status === "rejected") {
      removePendingCheckoutRequest(
        request.userId,
        effectiveRequest.idempotencyKey,
      );
    }

    return verifiedResponse;
  } catch {
    return pendingResponse(
      "Unable to confirm the checkout. Please check the existing order status before retrying.",
    );
  }
}

// SUBMIT CHECKOUT ORDER

export async function submitCheckoutOrder(
  request: CheckoutOrderRequest,
): Promise<CheckoutOrderResponse> {
  if (!isBrowser()) {
    return rejectedResponse(
      "Checkout is only available in the browser.",
    );
  }

  if (!isLocalMode) {
    return rejectedResponse(
      "The backend order gateway is not configured.",
    );
  }

  if (
    !request ||
    !isValidRequestKey(request.idempotencyKey)
  ) {
    return rejectedResponse(
      "Invalid checkout request.",
    );
  }

  // Customer scope

  const scope = getCheckoutScope(request.userId);

  const activeRequest = activeRequests.get(scope);

  // Duplicate request protection

  if (activeRequest) {
    if (
      activeRequest.idempotencyKey ===
      request.idempotencyKey
    ) {
      return activeRequest.promise;
    }

    return pendingResponse(
      "Another checkout request is currently being processed.",
    );
  }

  // Execute request

  const promise = executeCheckoutOrder(request);

  activeRequests.set(scope, {
    idempotencyKey: request.idempotencyKey,
    promise,
  });

  try {
    return await promise;
  } finally {
    const currentRequest = activeRequests.get(scope);

    if (currentRequest?.promise === promise) {
      activeRequests.delete(scope);
    }
  }
}

// CHECK ORDER STATUS

export async function checkCheckoutOrderStatus(
  request: CheckoutOrderRequest,
): Promise<CheckoutOrderResponse> {
  if (!isBrowser() || !isLocalMode) {
    return pendingResponse(
      "Order status service is unavailable.",
    );
  }

  try {
    const activeRequest = activeRequests.get(
      getCheckoutScope(request.userId),
    );

    if (activeRequest) {
      if (
        activeRequest.idempotencyKey !==
        request.idempotencyKey
      ) {
        return pendingResponse(
          "Another checkout request is being processed.",
        );
      }

      return activeRequest.promise;
    }

    // Check saved pending request

    const pendingKey =
      getPendingCheckoutRequestId(
        request.userId,
      );

    const effectiveRequest: CheckoutOrderRequest = {
      ...request,
      idempotencyKey:
        pendingKey ?? request.idempotencyKey,
    };

    if (
      !isValidRequestKey(
        effectiveRequest.idempotencyKey,
      )
    ) {
      return rejectedResponse(
        "Invalid checkout request ID.",
      );
    }

    // Check existing saved order

    const existingOrder =
      await findOrderByRequestId(
        effectiveRequest.idempotencyKey,
      );

    if (existingOrder) {
      return confirmSavedOrder(
        existingOrder,
        effectiveRequest,
      );
    }

    // Get latest gateway status

    const response =
      await connectedCheckoutService.checkOrderStatus(
        effectiveRequest,
      );

    return await verifyGatewayConfirmation(
      response,
      effectiveRequest,
    );
  } catch {
    return pendingResponse(
      "The checkout status could not be verified. Please try checking again.",
    );
  }
}

// RECOVER PENDING CHECKOUT ORDER

export async function recoverPendingCheckoutOrder(
  userId?: string,
): Promise<Order | null> {
  if (!isBrowser() || !isLocalMode) {
    return null;
  }

  const requestId =
    getPendingCheckoutRequestId(userId);

  if (!requestId) {
    return null;
  }

  const order =
    await findOrderByRequestId(requestId);

  if (!order) {
    return null;
  }

  // Customer ownership verification

  if (
    (order.userId ?? null) !== (userId ?? null)
  ) {
    throw new Error(
      "The pending checkout order does not belong to the current customer.",
    );
  }

  return order;
}

// COMPLETE CHECKOUT REQUEST

export async function completeCheckoutRequest(
  userId: string | undefined,
  orderId: string,
): Promise<void> {
  const requestId =
    getPendingCheckoutRequestId(userId);

  if (!requestId) {
    return;
  }

  const order =
    await findOrderByRequestId(requestId);

  if (
    !order ||
    order.id !== orderId ||
    (order.userId ?? null) !== (userId ?? null)
  ) {
    throw new Error(
      "The checkout request could not be finalized.",
    );
  }

  // Remove verified completed request

  removePendingCheckoutRequest(
    userId,
    requestId,
  );
}

// EXPORT CHECKOUT ORDER SERVICE

export const checkoutOrderService = {
  verifyCheckout,

  submitOrder: submitCheckoutOrder,

  checkOrderStatus: checkCheckoutOrderStatus,

  getPendingCheckoutRequestId,

  recoverPendingCheckoutOrder,

  completeCheckoutRequest,
};

export default checkoutOrderService;