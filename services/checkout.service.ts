import { coupons } from "@/data/coupons";
import { isLocalMode } from "@/config/dataSource";

import {
  ENABLED_ONLINE_METHODS,
  IS_DEMO_PAYMENT,
} from "@/services/payment.service";

import { validateCoupon } from "@/services/coupon.service";
import { calculateDelivery } from "@/services/delivery.service";
import { getProductById } from "@/services/product.service";

import {
  getInventoryKey,
  getInventorySnapshot,
  groupInventoryRequirements,
  InventoryValidationError,
  type InventoryRequirement,
  type InventorySnapshot,
} from "@/services/inventory.service";

import {
  getCartItemPrice,
  getCartItemOriginalPrice,
} from "@/store/slices/cartSlice";

import type { Address } from "@/types/address";
import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

import type {
  CheckoutSummary,
  CheckoutPaymentMethod,
} from "@/types/checkout";

import type {
  DeliveryCalculationResult,
} from "@/types/delivery";

import type {
  CheckoutOrderRequest,
  CheckoutOrderResponse,
  ConfirmedCheckoutOrder,
} from "@/components/checkout/CheckoutPage";

// CHECKOUT TYPES

export type CheckoutServiceErrorCode =
  | "INVALID_REQUEST"
  | "EMPTY_CART"
  | "INVALID_QUANTITY"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_UNAVAILABLE"
  | "INSUFFICIENT_STOCK"
  | "PRODUCT_PRICE_CHANGED"
  | "INVALID_SHIPPING_ADDRESS"
  | "INVALID_BILLING_ADDRESS"
  | "INVALID_COUPON"
  | "COUPON_DISCOUNT_CHANGED"
  | "INVALID_DELIVERY"
  | "DELIVERY_CHARGE_CHANGED"
  | "COD_UNAVAILABLE"
  | "PAYMENT_UNAVAILABLE"
  | "TERMS_NOT_ACCEPTED"
  | "INVALID_ORDER_TOTAL"
  | "DUPLICATE_REQUEST"
  | "ORDER_STATUS_PENDING"
  | "ORDER_SERVICE_ERROR";

export interface CheckoutServiceError {
  code: CheckoutServiceErrorCode;
  message: string;
}

export interface VerifiedCheckoutProduct {
  productId: string;
  cartItemId?: string;
  variantId?: string;
  variantName?: string;
  productName: string;
  quantity: number;
  price: number;
  originalPrice: number;
  total: number;
  originalTotal: number;
  availableStock: number;
}

export interface VerifiedCheckoutData {
  request: CheckoutOrderRequest;
  products: VerifiedCheckoutProduct[];
  summary: CheckoutSummary;
  delivery: DeliveryCalculationResult;
  verifiedAt: string;
}

export type CheckoutValidationResult =
  | {
      success: true;
      data: VerifiedCheckoutData;
      error: null;
    }
  | {
      success: false;
      data: null;
      error: CheckoutServiceError;
    };

export interface CheckoutCouponContext {
  isFirstOrder?: boolean;
  userUsageCount?: number;
}

export interface CheckoutServiceOptions {
  enabledOnlineMethods?: readonly Exclude<
    CheckoutPaymentMethod,
    "cod"
  >[];

  requireTermsAcceptance?: boolean;

  getCouponContext?: (
    userId: string | undefined,
    couponCode: string,
  ) =>
    | CheckoutCouponContext
    | Promise<CheckoutCouponContext>;
}

export interface CheckoutOrderGateway {
  submit: (
    data: VerifiedCheckoutData,
  ) => Promise<CheckoutOrderResponse>;

  checkStatus?: (
    idempotencyKey: string,
  ) => Promise<CheckoutOrderResponse>;
}

interface CheckoutRequestRecord {
  signature: string;
  promise: Promise<CheckoutOrderResponse>;
}

// PAYMENT CONFIGURATION

const DEFAULT_ONLINE_METHODS: readonly Exclude<
  CheckoutPaymentMethod,
  "cod"
>[] =
  isLocalMode && IS_DEMO_PAYMENT
    ? ENABLED_ONLINE_METHODS
    : [];

// ERROR RESPONSE

function failure(
  code: CheckoutServiceErrorCode,
  message: string,
): CheckoutValidationResult {
  return {
    success: false,
    data: null,
    error: { code, message },
  };
}

// AMOUNT VALIDATION

function isValidAmount(
  amount: unknown,
): amount is number {
  return (
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount >= 0 &&
    Number.isSafeInteger(Math.round(amount * 100))
  );
}

export function roundCheckoutAmount(
  amount: number,
): number {
  if (!isValidAmount(amount)) {
    throw new Error("Invalid checkout amount.");
  }

  return Math.round(amount * 100) / 100;
}

export function checkoutAmountsMatch(
  first: unknown,
  second: unknown,
): boolean {
  return (
    isValidAmount(first) &&
    isValidAmount(second) &&
    Math.round(first * 100) === Math.round(second * 100)
  );
}

// PRODUCT IDENTIFICATION

function readField(
  value: unknown,
  key: string,
): unknown {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  return (value as Record<string, unknown>)[key];
}

export function getCheckoutProductId(
  item: CartItem,
): string | null {
  const productId = readField(item, "productId");

  if (
    typeof productId === "string" &&
    productId.trim()
  ) {
    return productId.trim();
  }

  const product = readField(item, "product");
  const nestedProductId = readField(product, "id");

  if (
    typeof nestedProductId === "string" &&
    nestedProductId.trim()
  ) {
    return nestedProductId.trim();
  }

  return null;
}

// PINCODE & PHONE VALIDATION

export function isCheckoutPincodeValid(
  pincode: string,
): boolean {
  return /^[1-9]\d{5}$/.test(pincode.trim());
}

function isCheckoutPhoneValid(
  phone: string,
): boolean {
  let normalized = phone.replace(/[\s()+-]/g, "");

  if (
    normalized.length === 12 &&
    normalized.startsWith("91")
  ) {
    normalized = normalized.slice(2);
  }

  if (
    normalized.length === 11 &&
    normalized.startsWith("0")
  ) {
    normalized = normalized.slice(1);
  }

  return /^[6-9]\d{9}$/.test(normalized);
}

// ADDRESS VALIDATION

export function validateCheckoutAddress(
  address: Address | null | undefined,
): {
  valid: boolean;
  message: string | null;
} {
  if (!address) {
    return {
      valid: false,
      message: "Address is required.",
    };
  }

  if (!address.fullName?.trim()) {
    return {
      valid: false,
      message: "Full name is required.",
    };
  }

  if (
    !address.phone ||
    !isCheckoutPhoneValid(address.phone)
  ) {
    return {
      valid: false,
      message: "Please enter a valid phone number.",
    };
  }

  if (
    address.alternatePhone &&
    !isCheckoutPhoneValid(address.alternatePhone)
  ) {
    return {
      valid: false,
      message: "Alternate phone number is invalid.",
    };
  }

  if (!address.addressLine1?.trim()) {
    return {
      valid: false,
      message: "Address line is required.",
    };
  }

  if (!address.city?.trim()) {
    return {
      valid: false,
      message: "City is required.",
    };
  }

  if (!address.state?.trim()) {
    return {
      valid: false,
      message: "State is required.",
    };
  }

  if (
    !address.pincode ||
    !isCheckoutPincodeValid(address.pincode)
  ) {
    return {
      valid: false,
      message: "Please enter a valid six-digit pincode.",
    };
  }

  if (!address.country?.trim()) {
    return {
      valid: false,
      message: "Country is required.",
    };
  }

  return {
    valid: true,
    message: null,
  };
}

function isAddressOwnedByUser(
  address: Address,
  userId?: string,
): boolean {
  return (
    (address.userId ?? null) === (userId ?? null)
  );
}

function checkoutAddressesMatch(
  first: Address,
  second: Address,
): boolean {
  return (
    first.id === second.id &&
    first.fullName === second.fullName &&
    first.phone === second.phone &&
    (first.alternatePhone ?? "") ===
      (second.alternatePhone ?? "") &&
    first.addressLine1 === second.addressLine1 &&
    (first.addressLine2 ?? "") ===
      (second.addressLine2 ?? "") &&
    (first.landmark ?? "") ===
      (second.landmark ?? "") &&
    first.city === second.city &&
    first.state === second.state &&
    first.pincode === second.pincode &&
    first.country === second.country
  );
}

// PAYMENT AVAILABILITY

export function isCheckoutPaymentAvailable(
  paymentMethod: CheckoutPaymentMethod,
  delivery: DeliveryCalculationResult,
  enabledOnlineMethods: readonly Exclude<
    CheckoutPaymentMethod,
    "cod"
  >[] = DEFAULT_ONLINE_METHODS,
): boolean {
  if (
    !delivery.success ||
    delivery.status !== "available"
  ) {
    return false;
  }

  if (paymentMethod === "cod") {
    return delivery.cashOnDeliveryAvailable === true;
  }

  return (
    isLocalMode &&
    IS_DEMO_PAYMENT &&
    ENABLED_ONLINE_METHODS.includes(paymentMethod) &&
    enabledOnlineMethods.includes(paymentMethod)
  );
}

// ORDER SUMMARY VALIDATION

function isCheckoutSummaryValid(
  summary: CheckoutSummary,
): boolean {
  const amounts = [
    summary.originalTotal,
    summary.subtotal,
    summary.productDiscount,
    summary.couponDiscount,
    summary.totalDiscount,
    summary.deliveryCharge,
    summary.codCharge ?? 0,
    summary.taxAmount,
    summary.totalAmount,
  ];

  return (
    amounts.every(isValidAmount) &&
    Number.isSafeInteger(summary.totalItems) &&
    Number.isSafeInteger(summary.totalQuantity) &&
    summary.totalItems > 0 &&
    summary.totalQuantity > 0 &&
    summary.originalTotal >= summary.subtotal &&
    summary.couponDiscount <= summary.subtotal &&
    checkoutAmountsMatch(
      summary.productDiscount,
      summary.originalTotal - summary.subtotal,
    ) &&
    checkoutAmountsMatch(
      summary.totalDiscount,
      summary.productDiscount + summary.couponDiscount,
    ) &&
    checkoutAmountsMatch(
      summary.totalAmount,
      summary.subtotal -
        summary.couponDiscount +
        summary.deliveryCharge +
        (summary.codCharge ?? 0) +
        summary.taxAmount,
    )
  );
}

// IDEMPOTENCY VALIDATION

function isIdempotencyKeyValid(
  key: string,
): boolean {
  return (
    typeof key === "string" &&
    /^[a-zA-Z0-9_-]{16,128}$/.test(key)
  );
}

// COMPLETE CHECKOUT VALIDATION

export async function validateCheckoutOrder(
  request: CheckoutOrderRequest,
  options: CheckoutServiceOptions = {},
): Promise<CheckoutValidationResult> {
  try {
    // Request validation

    if (
      !request ||
      !isIdempotencyKeyValid(request.idempotencyKey)
    ) {
      return failure(
        "INVALID_REQUEST",
        "Invalid checkout request.",
      );
    }

    // Terms acceptance

    const requireTermsAcceptance =
      options.requireTermsAcceptance ?? true;

    if (
      requireTermsAcceptance &&
      !request.termsAccepted
    ) {
      return failure(
        "TERMS_NOT_ACCEPTED",
        "Please confirm your order details.",
      );
    }

    // Cart validation

    if (
      !Array.isArray(request.items) ||
      request.items.length === 0
    ) {
      return failure(
        "EMPTY_CART",
        "Your shopping cart is empty.",
      );
    }

    if (!isCheckoutSummaryValid(request.summary)) {
      return failure(
        "INVALID_ORDER_TOTAL",
        "Invalid order price summary.",
      );
    }

    // Shipping address

    const shippingValidation =
      validateCheckoutAddress(request.shippingAddress);

    if (!shippingValidation.valid) {
      return failure(
        "INVALID_SHIPPING_ADDRESS",
        shippingValidation.message ??
          "Invalid shipping address.",
      );
    }

    if (
      !isAddressOwnedByUser(
        request.shippingAddress,
        request.userId,
      )
    ) {
      return failure(
        "INVALID_SHIPPING_ADDRESS",
        "Shipping address does not belong to the current checkout account.",
      );
    }

    // Billing address

    const billingValidation =
      validateCheckoutAddress(request.billingAddress);

    if (!billingValidation.valid) {
      return failure(
        "INVALID_BILLING_ADDRESS",
        billingValidation.message ??
          "Invalid billing address.",
      );
    }

    if (
      !isAddressOwnedByUser(
        request.billingAddress,
        request.userId,
      )
    ) {
      return failure(
        "INVALID_BILLING_ADDRESS",
        "Invalid billing address ownership.",
      );
    }

    if (
      request.sameAsShipping &&
      !checkoutAddressesMatch(
        request.shippingAddress,
        request.billingAddress,
      )
    ) {
      return failure(
        "INVALID_BILLING_ADDRESS",
        "Shipping and billing addresses do not match.",
      );
    }

    // Delivery pincode

    const pincode = request.deliveryPincode.trim();

    if (
      !isCheckoutPincodeValid(pincode) ||
      pincode !== request.shippingAddress.pincode.trim()
    ) {
      return failure(
        "INVALID_DELIVERY",
        "Delivery pincode does not match the shipping address.",
      );
    }

    // Delivery method

    if (
      request.deliveryMethod !== "standard" &&
      request.deliveryMethod !== "express"
    ) {
      return failure(
        "INVALID_DELIVERY",
        "Invalid delivery method.",
      );
    }

    // Payment method

    const validPaymentMethods:
      readonly CheckoutPaymentMethod[] = [
        "cod",
        "upi",
        "card",
        "netbanking",
        "wallet",
      ];

    if (
      !validPaymentMethods.includes(request.paymentMethod)
    ) {
      return failure(
        "PAYMENT_UNAVAILABLE",
        "Invalid payment method.",
      );
    }

    // Product quantities

    const quantities = new Map<string, number>();

    for (const item of request.items) {
      if (
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return failure(
          "INVALID_QUANTITY",
          "Invalid product quantity.",
        );
      }

      const productId = getCheckoutProductId(item);

      if (!productId) {
        return failure(
          "PRODUCT_NOT_FOUND",
          "A cart item has no valid product identifier.",
        );
      }

      const quantity =
        (quantities.get(productId) ?? 0) + item.quantity;

      if (!Number.isSafeInteger(quantity)) {
        return failure(
          "INVALID_QUANTITY",
          "Product quantity exceeds supported limits.",
        );
      }

      quantities.set(productId, quantity);
    }

    // Load products

    const products = new Map<string, Product>();

    const productResults = await Promise.all(
      Array.from(quantities.keys()).map(
        async (productId) => ({
          productId,
          product: await getProductById(productId),
        }),
      ),
    );

    for (const result of productResults) {
      const product = result.product;

      if (!product || product.id !== result.productId) {
        return failure(
          "PRODUCT_NOT_FOUND",
          `Product ${result.productId} is no longer available.`,
        );
      }

      if (!product.isActive || !product.inStock) {
        return failure(
          "PRODUCT_UNAVAILABLE",
          `${product.name} is unavailable.`,
        );
      }

      products.set(result.productId, product);
    }

    // Inventory requirements

    const requirements: InventoryRequirement[] = [];

    for (const item of request.items) {
      const productId = getCheckoutProductId(item);

      if (!productId) {
        return failure(
          "PRODUCT_NOT_FOUND",
          "Unable to verify a cart product.",
        );
      }

      requirements.push({
        productId,
        variantId: item.variantId,
        quantity: item.quantity,
      });
    }

    // Stock and variant verification

    const inventorySnapshots = new Map<
      string,
      InventorySnapshot
    >();

    try {
      const groupedRequirements =
        groupInventoryRequirements(requirements);

      for (const requirement of groupedRequirements) {
        const product = products.get(
          requirement.productId,
        );

        if (!product) {
          return failure(
            "PRODUCT_NOT_FOUND",
            "Unable to verify product inventory.",
          );
        }

        const inventory = getInventorySnapshot(
          product,
          requirement.variantId,
        );

        if (
          requirement.quantity > inventory.availableStock
        ) {
          return failure(
            "INSUFFICIENT_STOCK",
            `Only ${inventory.availableStock} units of ${inventory.name} are available.`,
          );
        }

        if (
          !isValidAmount(inventory.price) ||
          !isValidAmount(inventory.originalPrice) ||
          inventory.originalPrice < inventory.price
        ) {
          return failure(
            "PRODUCT_PRICE_CHANGED",
            `Current pricing is unavailable for ${inventory.name}.`,
          );
        }

        const inventoryKey = getInventoryKey(
          requirement.productId,
          requirement.variantId,
        );

        inventorySnapshots.set(
          inventoryKey,
          inventory,
        );
      }
    } catch (error) {
      if (error instanceof InventoryValidationError) {
        return failure(
          "PRODUCT_UNAVAILABLE",
          error.message,
        );
      }

      throw error;
    }

    // Product price verification

    const verifiedProducts: VerifiedCheckoutProduct[] = [];

    let subtotal = 0;
    let originalTotal = 0;
    let totalQuantity = 0;

    for (const item of request.items) {
      const productId = getCheckoutProductId(item);

      if (!productId) {
        return failure(
          "PRODUCT_NOT_FOUND",
          "Unable to verify a cart product.",
        );
      }

      const inventoryKey = getInventoryKey(
        productId,
        item.variantId,
      );

      const inventory =
        inventorySnapshots.get(inventoryKey);

      if (!inventory) {
        return failure(
          "PRODUCT_UNAVAILABLE",
          "Unable to verify selected product inventory.",
        );
      }

      const cartPrice = getCartItemPrice(item);

      const cartOriginalPrice =
        getCartItemOriginalPrice(item);

      if (
        !checkoutAmountsMatch(
          cartPrice,
          inventory.price,
        ) ||
        !checkoutAmountsMatch(
          cartOriginalPrice,
          inventory.originalPrice,
        )
      ) {
        return failure(
          "PRODUCT_PRICE_CHANGED",
          `The price of ${inventory.name} has changed. Please update your cart.`,
        );
      }

      const lineTotal = roundCheckoutAmount(
        inventory.price * item.quantity,
      );

      const lineOriginalTotal = roundCheckoutAmount(
        inventory.originalPrice * item.quantity,
      );

      subtotal += lineTotal;
      originalTotal += lineOriginalTotal;
      totalQuantity += item.quantity;

      if (!Number.isSafeInteger(totalQuantity)) {
        return failure(
          "INVALID_QUANTITY",
          "Total quantity exceeds supported limits.",
        );
      }

      verifiedProducts.push({
        productId,
        cartItemId: item.id,
        variantId: inventory.variantId,
        variantName: inventory.variantName,
        productName: inventory.name,
        quantity: item.quantity,
        price: inventory.price,
        originalPrice: inventory.originalPrice,
        total: lineTotal,
        originalTotal: lineOriginalTotal,
        availableStock: inventory.availableStock,
      });
    }

    subtotal = roundCheckoutAmount(subtotal);
    originalTotal = roundCheckoutAmount(originalTotal);

    const productDiscount = roundCheckoutAmount(
      originalTotal - subtotal,
    );

    // Verify cart totals

    if (
      request.summary.totalItems !== request.items.length ||
      request.summary.totalQuantity !== totalQuantity ||
      !checkoutAmountsMatch(
        request.summary.subtotal,
        subtotal,
      ) ||
      !checkoutAmountsMatch(
        request.summary.originalTotal,
        originalTotal,
      ) ||
      !checkoutAmountsMatch(
        request.summary.productDiscount,
        productDiscount,
      )
    ) {
      return failure(
        "INVALID_ORDER_TOTAL",
        "Product prices or quantities have changed.",
      );
    }

    // Coupon verification

    let couponDiscount = 0;

    const verifiedAt = new Date().toISOString();

    if (request.appliedCoupon) {
      const couponCode =
        request.appliedCoupon.code.trim();

      const couponContext =
        await options.getCouponContext?.(
          request.userId,
          couponCode,
        );

      const couponResult = validateCoupon(coupons, {
        code: couponCode,
        items: request.items,
        subtotal,
        userId: request.userId,
        isFirstOrder: couponContext?.isFirstOrder,
        userUsageCount: couponContext?.userUsageCount,
        currentDate: verifiedAt,
      });

      if (!couponResult.success) {
        return failure(
          "INVALID_COUPON",
          couponResult.message,
        );
      }

      const discountAmount =
        couponResult.appliedCoupon.discountAmount;

      if (
        !isValidAmount(discountAmount) ||
        discountAmount > subtotal
      ) {
        return failure(
          "INVALID_COUPON",
          "Invalid coupon discount amount.",
        );
      }

      couponDiscount =
        roundCheckoutAmount(discountAmount);
    }

    if (
      !checkoutAmountsMatch(
        request.summary.couponDiscount,
        couponDiscount,
      )
    ) {
      return failure(
        "COUPON_DISCOUNT_CHANGED",
        "Coupon discount has changed. Please review your order again.",
      );
    }

    // Existing delivery quote

    const previousQuote = request.deliveryQuote;

    if (
      !previousQuote ||
      !previousQuote.success ||
      previousQuote.status !== "available" ||
      !previousQuote.pincodeVerified ||
      previousQuote.pincode !== pincode ||
      previousQuote.method !== request.deliveryMethod ||
      !checkoutAmountsMatch(
        previousQuote.totalAmount,
        request.summary.totalAmount,
      )
    ) {
      return failure(
        "INVALID_DELIVERY",
        "The existing delivery quote is no longer valid.",
      );
    }

    // Fresh delivery calculation

    const delivery = await calculateDelivery({
      subtotal,
      couponDiscount,
      taxAmount: request.summary.taxAmount,
      totalQuantity,
      pincode,
      method: request.deliveryMethod,
      paymentMethod: request.paymentMethod,
    });

    if (
      !delivery.success ||
      delivery.status !== "available" ||
      !delivery.pincodeVerified ||
      delivery.pincode !== pincode ||
      delivery.method !== request.deliveryMethod ||
      !isValidAmount(delivery.deliveryCharge) ||
      !isValidAmount(delivery.totalAmount)
    ) {
      return failure(
        "INVALID_DELIVERY",
        delivery.error?.message ??
          delivery.message ??
          "Delivery is unavailable.",
      );
    }

    // Payment availability

    if (
      !isCheckoutPaymentAvailable(
        request.paymentMethod,
        delivery,
        options.enabledOnlineMethods ??
          DEFAULT_ONLINE_METHODS,
      )
    ) {
      return failure(
        request.paymentMethod === "cod"
          ? "COD_UNAVAILABLE"
          : "PAYMENT_UNAVAILABLE",
        request.paymentMethod === "cod"
          ? "Cash on Delivery is unavailable."
          : "The selected online payment method is unavailable.",
      );
    }

    // Delivery & COD charges

    const deliveryCharge = delivery.deliveryCharge;
    const codCharge = delivery.codCharge ?? 0;

    if (
      !isValidAmount(codCharge) ||
      (
        request.paymentMethod !== "cod" &&
        codCharge !== 0
      )
    ) {
      return failure(
        "INVALID_ORDER_TOTAL",
        "Invalid COD charge.",
      );
    }

    if (
      !checkoutAmountsMatch(
        request.summary.deliveryCharge,
        deliveryCharge,
      ) ||
      !checkoutAmountsMatch(
        request.summary.codCharge ?? 0,
        codCharge,
      )
    ) {
      return failure(
        "DELIVERY_CHARGE_CHANGED",
        "Delivery or COD charges have changed. Please review the updated amount.",
      );
    }

    // Final order summary

    const taxAmount = request.summary.taxAmount;

    const totalDiscount = roundCheckoutAmount(
      productDiscount + couponDiscount,
    );

    const totalAmount = roundCheckoutAmount(
      subtotal -
        couponDiscount +
        deliveryCharge +
        codCharge +
        taxAmount,
    );

    const verifiedSummary: CheckoutSummary = {
      totalItems: request.items.length,
      totalQuantity,
      originalTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      totalDiscount,
      deliveryCharge,
      codCharge,
      taxAmount,
      totalAmount,
    };

    // Final total verification

    if (
      !checkoutAmountsMatch(
        request.summary.totalAmount,
        totalAmount,
      ) ||
      !checkoutAmountsMatch(
        delivery.totalAmount,
        totalAmount,
      ) ||
      !checkoutAmountsMatch(
        delivery.subtotal,
        subtotal,
      ) ||
      !checkoutAmountsMatch(
        delivery.couponDiscount,
        couponDiscount,
      ) ||
      !checkoutAmountsMatch(
        delivery.taxAmount,
        taxAmount,
      )
    ) {
      return failure(
        "INVALID_ORDER_TOTAL",
        "The final payable amount could not be verified.",
      );
    }

    // Verified checkout data

    return {
      success: true,

      data: {
        request: {
          ...request,
          summary: verifiedSummary,
          deliveryQuote: delivery,
          orderNotes: request.orderNotes
            .trim()
            .slice(0, 500),
        },

        products: verifiedProducts,
        summary: verifiedSummary,
        delivery,
        verifiedAt,
      },

      error: null,
    };
  } catch (error) {
    return failure(
      "ORDER_SERVICE_ERROR",
      error instanceof Error
        ? error.message
        : "Checkout verification failed.",
    );
  }
}

// REQUEST SIGNATURE

function getRequestSignature(
  request: CheckoutOrderRequest,
): string {
  return JSON.stringify({
    userId: request.userId ?? null,
    items: request.items,
    shippingAddress: request.shippingAddress,
    billingAddress: request.billingAddress,
    sameAsShipping: request.sameAsShipping,
    paymentMethod: request.paymentMethod,
    deliveryMethod: request.deliveryMethod,
    deliveryPincode: request.deliveryPincode,
    couponCode: request.appliedCoupon?.code ?? null,
    summary: request.summary,
    orderNotes: request.orderNotes,
    termsAccepted: request.termsAccepted,
  });
}

// ORDER RESPONSE VALIDATION

export function validateOrderResponse(
  response: ConfirmedCheckoutOrder,
  request: CheckoutOrderRequest,
): boolean {
  if (
    response.status !== "confirmed" ||
    typeof response.orderId !== "string" ||
    !response.orderId.trim() ||
    !checkoutAmountsMatch(
      response.totalAmount,
      request.summary.totalAmount,
    )
  ) {
    return false;
  }

  const hasDemoPayment =
    response.paymentMode === "demo" ||
    response.isDemoOrder === true ||
    response.demoPayment != null ||
    (
      typeof response.transactionId === "string" &&
      response.transactionId.startsWith("demo_")
    );

  // Cash on Delivery

  if (request.paymentMethod === "cod") {
    return (
      response.paymentStatus === "pending" &&
      !hasDemoPayment
    );
  }

  // Local demo payment verification

  if (hasDemoPayment) {
    const demo = response.demoPayment;

    return (
      isLocalMode &&
      IS_DEMO_PAYMENT &&
      ENABLED_ONLINE_METHODS.includes(
        request.paymentMethod,
      ) &&
      response.paymentMode === "demo" &&
      response.isDemoOrder === true &&
      response.paymentStatus === "pending" &&
      demo != null &&
      demo.mode === "demo" &&
      demo.provider === "demo" &&
      demo.status === "authorized" &&
      demo.method === request.paymentMethod &&
      demo.currency === "INR" &&
      typeof response.transactionId === "string" &&
      response.transactionId.startsWith("demo_") &&
      demo.transactionId === response.transactionId &&
      typeof demo.referenceId === "string" &&
      demo.referenceId.startsWith("demo_ref_") &&
      checkoutAmountsMatch(
        demo.amount,
        response.totalAmount,
      )
    );
  }

  // Actual online payment response

  return (
    response.paymentStatus === "paid" &&
    typeof response.transactionId === "string" &&
    Boolean(response.transactionId.trim())
  );
}

// NORMALIZE RESPONSE

function normalizeOrderResponse(
  response: CheckoutOrderResponse,
  request: CheckoutOrderRequest,
): CheckoutOrderResponse {
  if (response?.status === "confirmed") {
    if (validateOrderResponse(response, request)) {
      return response;
    }

    return {
      status: "pending",
      message:
        "Order confirmation could not be verified.",
    };
  }

  if (response?.status === "rejected") {
    return {
      status: "rejected",
      message:
        response.message ||
        "Order request was rejected.",
    };
  }

  if (response?.status === "pending") {
    return {
      status: "pending",
      message:
        response.message ||
        "Waiting for order confirmation.",
    };
  }

  return {
    status: "pending",
    message: "The final order status is unknown.",
  };
}

// CHECKOUT SERVICE FACTORY

export function createCheckoutService(
  gateway: CheckoutOrderGateway,
  options: CheckoutServiceOptions = {},
) {
  const requests = new Map<
    string,
    CheckoutRequestRecord
  >();

  // Verify checkout

  async function verifyCheckout(
    request: CheckoutOrderRequest,
  ): Promise<CheckoutValidationResult> {
    return validateCheckoutOrder(request, options);
  }

  // Execute order

  async function executeOrder(
    request: CheckoutOrderRequest,
  ): Promise<CheckoutOrderResponse> {
    const verification =
      await verifyCheckout(request);

    if (!verification.success) {
      return {
        status: "rejected",
        message: verification.error.message,
      };
    }

    try {
      const response = await gateway.submit(
        verification.data,
      );

      return normalizeOrderResponse(
        response,
        verification.data.request,
      );
    } catch {
      return {
        status: "pending",
        message:
          "Unable to verify the order response. Check the existing order status before retrying.",
      };
    }
  }

  // Submit order

  async function submitOrder(
    request: CheckoutOrderRequest,
  ): Promise<CheckoutOrderResponse> {
    if (
      !isIdempotencyKeyValid(request.idempotencyKey)
    ) {
      return {
        status: "rejected",
        message: "Invalid order request key.",
      };
    }

    const key = request.idempotencyKey;
    const signature = getRequestSignature(request);

    const existingRequest = requests.get(key);

    if (existingRequest) {
      if (existingRequest.signature !== signature) {
        return {
          status: "pending",
          message:
            "This order request key is already associated with different checkout details. Verify the existing request.",
        };
      }

      return existingRequest.promise;
    }

    const promise = executeOrder(request);

    requests.set(key, {
      signature,
      promise,
    });

    const result = await promise;

    if (result.status === "rejected") {
      requests.delete(key);
    }

    return result;
  }

  // Check existing order status

  async function checkOrderStatus(
    request: CheckoutOrderRequest,
  ): Promise<CheckoutOrderResponse> {
    if (
      !isIdempotencyKeyValid(request.idempotencyKey)
    ) {
      return {
        status: "rejected",
        message: "Invalid order request key.",
      };
    }

    const key = request.idempotencyKey;
    const signature = getRequestSignature(request);
    const existingRequest = requests.get(key);

    if (
      existingRequest &&
      existingRequest.signature !== signature
    ) {
      return {
        status: "pending",
        message:
          "Order request details do not match the original request.",
      };
    }

    if (existingRequest) {
      const existingResult =
        await existingRequest.promise;

      if (existingResult.status !== "pending") {
        return existingResult;
      }
    }

    if (!gateway.checkStatus) {
      return {
        status: "pending",
        message:
          "Order status verification service is not configured.",
      };
    }

    try {
      const result = await gateway.checkStatus(key);

      const normalized = normalizeOrderResponse(
        result,
        request,
      );

      if (normalized.status === "rejected") {
        requests.delete(key);
      } else {
        requests.set(key, {
          signature,
          promise: Promise.resolve(normalized),
        });
      }

      return normalized;
    } catch {
      return {
        status: "pending",
        message:
          "Order status could not be retrieved. Please try checking the status again.",
      };
    }
  }

  return {
    verifyCheckout,
    submitOrder,
    checkOrderStatus,
  };
}

// SERVICE EXPORTS

export const checkoutService = {
  roundCheckoutAmount,
  checkoutAmountsMatch,
  getCheckoutProductId,
  isCheckoutPincodeValid,
  validateCheckoutAddress,
  isCheckoutPaymentAvailable,
  validateCheckoutOrder,
  validateOrderResponse,
  createCheckoutService,
};

export default checkoutService;