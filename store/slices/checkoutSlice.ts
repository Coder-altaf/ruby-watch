import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { isLocalMode } from "@/config/dataSource";
import { coupons } from "@/data/coupons";

import {
  ENABLED_ONLINE_METHODS,
  IS_DEMO_PAYMENT,
} from "@/services/payment.service";

import {
  validateCoupon as validateCatalogCoupon,
} from "@/services/coupon.service";

import type { Address } from "@/types/address";
import type { CartItem } from "@/types/cart";
import type { DemoPaymentSnapshot } from "@/types/order";
import type { PaymentMode } from "@/types/payment";
import type { DeliveryMethod } from "@/types/delivery";

import type {
  CheckoutState,
  CheckoutStep,
  CheckoutSummary,
  CheckoutCoupon,
  CheckoutPaymentMethod,
  CheckoutPaymentStatus,
  CheckoutDeliveryState,
  CheckoutDeliverySelection,
  CheckoutDeliveryQuoteRequest,
  CheckoutDeliveryQuotePayload,
  CheckoutDeliveryFailurePayload,
} from "@/types/checkout";

// CHECKOUT CONFIGURATION

const checkoutSteps: CheckoutStep[] = [
  "address",
  "payment",
  "review",
  "success",
];

// INITIAL DELIVERY STATE

const initialDeliveryState: CheckoutDeliveryState = {
  pincode: "",
  selectedMethod: null,
  status: "idle",
  pincodeStatus: "not-checked",
  requestId: null,
  request: null,
  result: null,
  quotedPaymentMethod: null,
  quotedTotalQuantity: null,
  error: null,
};

// INITIAL SUMMARY

const initialSummary: CheckoutSummary = {
  totalItems: 0,
  totalQuantity: 0,
  originalTotal: 0,
  subtotal: 0,
  productDiscount: 0,
  couponDiscount: 0,
  totalDiscount: 0,
  deliveryCharge: 0,
  codCharge: 0,
  taxAmount: 0,
  totalAmount: 0,
};

// INITIAL CHECKOUT STATE

const initialState: CheckoutState = {
  currentStep: "address",
  completedSteps: [],

  shippingAddress: null,
  billingAddress: null,
  sameAsShipping: true,

  delivery: {
    ...initialDeliveryState,
  },

  paymentMethod: null,
  paymentStatus: "pending",

  couponCode: "",
  appliedCoupon: null,

  summary: {
    ...initialSummary,
  },

  orderNotes: "",

  orderId: null,
  transactionId: null,

  isProcessing: false,
  loading: false,

  error: null,
  successMessage: null,
};

// PAYLOAD TYPES

export interface CheckoutOrderSuccessPayload {
  orderId: string;
  transactionId?: string;
  paymentStatus: "pending" | "paid";
  paymentMode?: PaymentMode;
  isDemoOrder?: boolean;
  demoPayment?: DemoPaymentSnapshot;
}

export interface CouponVerificationContext {
  isFirstOrder?: boolean;
  userUsageCount?: number;
  userId?: string;
}

export interface ApplyValidatedCouponPayload
  extends CouponVerificationContext {
  code: string;
  items: CartItem[];
  currentDate: string;
}

export interface SyncCartSummaryPayload
  extends CouponVerificationContext {
  totalItems: number;
  totalQuantity: number;
  subtotal: number;
  originalTotal: number;
  deliveryCharge?: number;
  items?: CartItem[];
  currentDate?: string;
}

// AMOUNT HELPERS

function roundAmount(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(Math.max(0, value) * 100) / 100;
}

function normalizeCount(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, Math.floor(value));
}

function amountsMatch(
  first: number,
  second: number,
): boolean {
  return (
    Number.isFinite(first) &&
    Number.isFinite(second) &&
    Math.round(first * 100) ===
      Math.round(second * 100)
  );
}

function isValidAmount(
  value: number | null | undefined,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

// NORMALIZATION

function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

function normalizePincode(pincode: string): string {
  return pincode.trim();
}

function isValidPincode(pincode: string): boolean {
  return /^[1-9]\d{5}$/.test(
    normalizePincode(pincode),
  );
}

// CHECKOUT LOCK

function isCheckoutLocked(
  state: CheckoutState,
): boolean {
  return (
    state.isProcessing ||
    state.orderId !== null
  );
}

// ENSURE DELIVERY STATE

function ensureDeliveryState(
  state: CheckoutState,
): CheckoutDeliveryState {
  if (!state.delivery) {
    state.delivery = {
      ...initialDeliveryState,

      pincode:
        state.shippingAddress?.pincode.trim() ?? "",
    };
  }

  return state.delivery;
}

// INVALIDATE CHECKOUT REVIEW

function invalidateReview(
  state: CheckoutState,
): void {
  state.completedSteps =
    state.completedSteps.filter(
      (step) =>
        step !== "review" &&
        step !== "success",
    );

  state.orderId = null;
  state.transactionId = null;
  state.paymentStatus = "pending";
  state.successMessage = null;

  if (state.currentStep === "success") {
    state.currentStep = "review";
  }
}

// INVALIDATE DELIVERY QUOTE

function invalidateDeliveryQuote(
  state: CheckoutState,
): void {
  const delivery = ensureDeliveryState(state);

  delivery.status =
    state.summary.totalQuantity > 0
      ? "idle"
      : "not-required";

  delivery.pincodeStatus = "not-checked";
  delivery.requestId = null;
  delivery.request = null;
  delivery.result = null;
  delivery.quotedPaymentMethod = null;
  delivery.quotedTotalQuantity = null;
  delivery.error = null;

  state.summary.codCharge = 0;
}

// VERIFY DELIVERY REQUEST

function deliveryRequestMatchesState(
  state: CheckoutState,
  request: CheckoutDeliveryQuoteRequest,
): boolean {
  const delivery = state.delivery;

  if (!delivery) {
    return false;
  }

  return (
    Boolean(request.requestId.trim()) &&

    request.totalQuantity > 0 &&

    Number.isSafeInteger(request.totalQuantity) &&

    request.totalQuantity ===
      state.summary.totalQuantity &&

    normalizePincode(request.pincode) ===
      normalizePincode(delivery.pincode) &&

    (
      request.method === null ||
      request.method === delivery.selectedMethod
    ) &&

    (
      request.paymentMethod === null ||
      request.paymentMethod === state.paymentMethod
    ) &&

    isValidAmount(request.subtotal) &&
    isValidAmount(request.couponDiscount) &&
    isValidAmount(request.taxAmount) &&

    amountsMatch(
      request.subtotal,
      state.summary.subtotal,
    ) &&

    amountsMatch(
      request.couponDiscount,
      state.summary.couponDiscount,
    ) &&

    amountsMatch(
      request.taxAmount,
      state.summary.taxAmount,
    )
  );
}

// CLEAR COUPON

function clearAppliedCoupon(
  state: CheckoutState,
): void {
  state.appliedCoupon = null;
  state.couponCode = "";
  state.summary.couponDiscount = 0;
}

// COUPON VALIDATION

function validateCoupon(
  coupon: CheckoutCoupon,
  subtotal: number,
): string | null {
  if (
    !/^[A-Z0-9_-]{1,50}$/.test(
      normalizeCouponCode(coupon.code),
    )
  ) {
    return "Invalid coupon code.";
  }

  if (
    coupon.discountType !== "percentage" &&
    coupon.discountType !== "fixed"
  ) {
    return "Invalid coupon discount type.";
  }

  if (
    !Number.isFinite(coupon.discountValue) ||
    coupon.discountValue <= 0
  ) {
    return "Invalid coupon discount.";
  }

  if (
    coupon.discountType === "percentage" &&
    coupon.discountValue > 100
  ) {
    return "Invalid coupon percentage.";
  }

  if (
    coupon.maximumDiscount !== undefined &&
    (
      !Number.isFinite(coupon.maximumDiscount) ||
      coupon.maximumDiscount < 0
    )
  ) {
    return "Invalid maximum discount.";
  }

  if (
    coupon.minimumOrderAmount !== undefined &&
    (
      !Number.isFinite(coupon.minimumOrderAmount) ||
      coupon.minimumOrderAmount < 0
    )
  ) {
    return "Invalid minimum order amount.";
  }

  if (
    subtotal < (coupon.minimumOrderAmount ?? 0)
  ) {
    return `Minimum order amount is ₹${coupon.minimumOrderAmount}.`;
  }

  if (subtotal <= 0) {
    return "Your cart is empty.";
  }

  if (
    coupon.eligibleSubtotal !== undefined &&
    (
      !Number.isFinite(coupon.eligibleSubtotal) ||
      coupon.eligibleSubtotal <= 0 ||
      coupon.eligibleSubtotal > subtotal
    )
  ) {
    return "Invalid eligible product amount.";
  }

  if (
    coupon.discountAmount !== undefined &&
    (
      !Number.isFinite(coupon.discountAmount) ||
      coupon.discountAmount <= 0 ||
      coupon.discountAmount > subtotal
    )
  ) {
    return "Invalid validated coupon discount.";
  }

  if (
    coupon.validatedSubtotal !== undefined &&
    (
      !Number.isFinite(coupon.validatedSubtotal) ||
      !amountsMatch(
        coupon.validatedSubtotal,
        subtotal,
      )
    )
  ) {
    return "Your cart has changed. Please revalidate the coupon.";
  }

  if (
    coupon.applicability &&
    coupon.applicability !== "all" &&
    (
      coupon.eligibleSubtotal === undefined ||
      !coupon.eligibleProductIds?.length ||
      coupon.validatedSubtotal === undefined
    )
  ) {
    return "Coupon product eligibility must be verified.";
  }

  return null;
}

// CALCULATE COUPON DISCOUNT

function calculateCouponDiscount(
  coupon: CheckoutCoupon | null,
  subtotal: number,
): number {
  if (!coupon || subtotal <= 0) {
    return 0;
  }

  if (validateCoupon(coupon, subtotal)) {
    return 0;
  }

  const eligibleSubtotal = Math.min(
    coupon.eligibleSubtotal ?? subtotal,
    subtotal,
  );

  let discount =
    coupon.discountType === "percentage"
      ? (eligibleSubtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.maximumDiscount !== undefined) {
    discount = Math.min(
      discount,
      coupon.maximumDiscount,
    );
  }

  if (coupon.discountAmount !== undefined) {
    discount = Math.min(
      discount,
      coupon.discountAmount,
    );
  }

  return roundAmount(
    Math.min(
      discount,
      eligibleSubtotal,
      subtotal,
    ),
  );
}

// CHECKOUT TOTALS

function calculateCheckoutTotals(
  state: CheckoutState,
): void {
  const summary = state.summary;

  summary.subtotal = roundAmount(
    summary.subtotal,
  );

  summary.originalTotal = Math.max(
    summary.subtotal,
    roundAmount(summary.originalTotal),
  );

  summary.deliveryCharge = roundAmount(
    summary.deliveryCharge,
  );

  summary.taxAmount = roundAmount(
    summary.taxAmount,
  );

  if (summary.totalQuantity <= 0) {
    state.summary = {
      ...initialSummary,
    };

    clearAppliedCoupon(state);
    invalidateDeliveryQuote(state);

    return;
  }

  summary.productDiscount = roundAmount(
    summary.originalTotal - summary.subtotal,
  );

  if (state.appliedCoupon) {
    const error = validateCoupon(
      state.appliedCoupon,
      summary.subtotal,
    );

    if (error) {
      clearAppliedCoupon(state);
      state.error = error;
    }
  }

  summary.couponDiscount =
    calculateCouponDiscount(
      state.appliedCoupon,
      summary.subtotal,
    );

  summary.totalDiscount = roundAmount(
    summary.productDiscount +
      summary.couponDiscount,
  );

  const delivery = ensureDeliveryState(state);

  if (
    delivery.request &&
    !deliveryRequestMatchesState(
      state,
      delivery.request,
    )
  ) {
    invalidateDeliveryQuote(state);
  }

  const currentDelivery =
    ensureDeliveryState(state);

  const deliveryResult =
    currentDelivery.result;

  const hasValidDeliveryResult = Boolean(
    deliveryResult?.success &&
    currentDelivery.request &&
    (
      currentDelivery.status === "available" ||
      currentDelivery.status === "estimated"
    ),
  );

  summary.codCharge =
    hasValidDeliveryResult &&
    state.paymentMethod === "cod" &&
    currentDelivery.quotedPaymentMethod === "cod"
      ? roundAmount(deliveryResult?.codCharge ?? 0)
      : 0;

  summary.totalAmount = roundAmount(
    summary.subtotal -
      summary.couponDiscount +
      summary.deliveryCharge +
      summary.codCharge +
      summary.taxAmount,
  );
}

// UPDATE DELIVERY SELECTION

function updateDeliverySelection(
  state: CheckoutState,
  selection: CheckoutDeliverySelection,
): void {
  const delivery = ensureDeliveryState(state);

  const pincode = normalizePincode(
    selection.pincode,
  );

  const selectedMethod =
    selection.selectedMethod;

  if (
    selectedMethod !== null &&
    selectedMethod !== "standard" &&
    selectedMethod !== "express"
  ) {
    delivery.error = "Invalid delivery method.";
    return;
  }

  if (
    delivery.pincode === pincode &&
    delivery.selectedMethod === selectedMethod
  ) {
    return;
  }

  delivery.pincode = pincode;
  delivery.selectedMethod = selectedMethod;

  invalidateDeliveryQuote(state);
  invalidateReview(state);
  calculateCheckoutTotals(state);

  state.error = null;
}

// REJECT DELIVERY QUOTE

function rejectDeliveryQuote(
  state: CheckoutState,
  message: string,
): void {
  invalidateDeliveryQuote(state);

  const delivery =
    ensureDeliveryState(state);

  delivery.status = "unavailable";
  delivery.error = message;

  invalidateReview(state);
  calculateCheckoutTotals(state);
}

// VALIDATE DELIVERY BEFORE ORDER

function validateDeliveryForOrder(
  state: CheckoutState,
  requirePaymentMethod: boolean = true,
): string | null {
  const delivery = state.delivery;
  const result = delivery?.result;

  if (
    !delivery ||
    !delivery.request ||
    !result
  ) {
    return "Please calculate and confirm delivery before placing your order.";
  }

  if (
    !result.success ||
    delivery.status !== "available" ||
    result.status !== "available" ||
    !result.pincodeVerified ||
    delivery.pincodeStatus !== "serviceable" ||
    result.pincodeStatus !== "serviceable"
  ) {
    return "Please confirm delivery availability for your shipping address.";
  }

  const shippingPincode =
    state.shippingAddress?.pincode.trim() ?? "";

  if (!isValidPincode(shippingPincode)) {
    return "Please select a shipping address with a valid pincode.";
  }

  if (
    shippingPincode !== delivery.pincode ||
    shippingPincode !== result.pincode
  ) {
    return "Your delivery pincode does not match your shipping address.";
  }

  if (
    !delivery.selectedMethod ||
    delivery.selectedMethod !== result.method
  ) {
    return "Please select a valid delivery method.";
  }

  if (
    !deliveryRequestMatchesState(
      state,
      delivery.request,
    )
  ) {
    return "Your cart has changed. Please recalculate delivery.";
  }

  if (
    (requirePaymentMethod && !state.paymentMethod) ||
    delivery.quotedPaymentMethod !== state.paymentMethod
  ) {
    return "Please recalculate delivery for your selected payment method.";
  }

  if (
    delivery.quotedTotalQuantity !==
    state.summary.totalQuantity
  ) {
    return "Your product quantity has changed. Please recalculate delivery.";
  }

  if (
    !isValidAmount(result.deliveryCharge) ||
    !amountsMatch(
      result.deliveryCharge,
      state.summary.deliveryCharge,
    )
  ) {
    return "Delivery charges have changed. Please review your order.";
  }

  if (
    state.paymentMethod === "cod" &&
    result.cashOnDeliveryAvailable !== true
  ) {
    return "Cash on delivery is unavailable for this order.";
  }

  if (
    state.paymentMethod !== "cod" &&
    result.codCharge !== 0
  ) {
    return "Invalid cash on delivery charge.";
  }

  if (
    !isValidAmount(result.codCharge) ||
    !amountsMatch(
      result.codCharge,
      state.summary.codCharge ?? 0,
    )
  ) {
    return "Cash on delivery charges have changed.";
  }

  if (
    !amountsMatch(
      result.subtotal,
      state.summary.subtotal,
    ) ||
    !amountsMatch(
      result.couponDiscount,
      state.summary.couponDiscount,
    ) ||
    !amountsMatch(
      result.taxAmount,
      state.summary.taxAmount,
    )
  ) {
    return "Order pricing has changed. Please recalculate delivery.";
  }

  const expectedTotal = roundAmount(
    state.summary.subtotal -
      state.summary.couponDiscount +
      state.summary.deliveryCharge +
      (state.summary.codCharge ?? 0) +
      state.summary.taxAmount,
  );

  if (
    !isValidAmount(result.totalAmount) ||
    !amountsMatch(
      result.totalAmount,
      expectedTotal,
    ) ||
    !amountsMatch(
      state.summary.totalAmount,
      expectedTotal,
    )
  ) {
    return "Your final checkout amount is no longer valid.";
  }

  return null;
}

// RESOLVE CATALOG COUPON

function resolveCatalogCoupon(
  payload: ApplyValidatedCouponPayload,
  subtotal: number,
):
  | {
      success: true;
      coupon: CheckoutCoupon;
      message: string;
    }
  | {
      success: false;
      message: string;
    } {
  if (
    !payload.currentDate ||
    !Number.isFinite(Date.parse(payload.currentDate))
  ) {
    return {
      success: false,
      message: "Invalid coupon validation date.",
    };
  }

  const result = validateCatalogCoupon(
    coupons,
    {
      code: payload.code,
      items: payload.items,
      subtotal,
      userId: payload.userId,
      isFirstOrder: payload.isFirstOrder,
      userUsageCount: payload.userUsageCount,
      currentDate: payload.currentDate,
    },
  );

  if (!result.success) {
    return {
      success: false,
      message: result.message,
    };
  }

  const sourceCoupon = result.coupon;

  return {
    success: true,

    message: result.message,

    coupon: {
      ...result.appliedCoupon,

      description: sourceCoupon.description,

      applicability:
        sourceCoupon.applicability ?? "all",

      categoryIds: sourceCoupon.categoryIds,
      productIds: sourceCoupon.productIds,
      brandIds: sourceCoupon.brandIds,

      startsAt: sourceCoupon.startsAt,
      expiresAt: sourceCoupon.expiresAt,

      validatedSubtotal: subtotal,
    },
  };
}

// CHECKOUT STEP VALIDATION

function validateStep(
  state: CheckoutState,
  step: CheckoutStep,
): string | null {
  switch (step) {
    case "address": {
      if (!state.shippingAddress) {
        return "Please select a shipping address.";
      }

      if (
        !state.sameAsShipping &&
        !state.billingAddress
      ) {
        return "Please select a billing address.";
      }

      return null;
    }

    case "payment": {
      if (!state.paymentMethod) {
        return "Please select a payment method.";
      }

      if (
        state.paymentMethod !== "cod" &&
        (
          !isLocalMode ||
          !IS_DEMO_PAYMENT ||
          !ENABLED_ONLINE_METHODS.includes(
            state.paymentMethod,
          )
        )
      ) {
        return "The selected online payment method is unavailable.";
      }

      return null;
    }

    case "review": {
      if (state.summary.totalQuantity <= 0) {
        return "Your cart is empty.";
      }

      if (
        !Number.isFinite(state.summary.totalAmount) ||
        state.summary.totalAmount < 0
      ) {
        return "Invalid checkout total.";
      }

      if (state.appliedCoupon) {
        const couponError = validateCoupon(
          state.appliedCoupon,
          state.summary.subtotal,
        );

        if (couponError) {
          return couponError;
        }
      }

      const addressError = validateStep(
        state,
        "address",
      );

      if (addressError) {
        return addressError;
      }

      const paymentError = validateStep(
        state,
        "payment",
      );

      if (paymentError) {
        return paymentError;
      }

      return validateDeliveryForOrder(state);
    }

    case "success": {
      if (!state.orderId) {
        return "Order has not been placed.";
      }

      return null;
    }

    default:
      return "Invalid checkout step.";
  }
}

// CHECKOUT SLICE

const checkoutSlice = createSlice({
  name: "checkout",

  initialState,

  reducers: {

    // SHIPPING ADDRESS

    setShippingAddress: (
      state,
      action: PayloadAction<Address>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.shippingAddress = action.payload;

      if (state.sameAsShipping) {
        state.billingAddress = action.payload;
      }

      const delivery = ensureDeliveryState(state);

      const pincode = normalizePincode(
        action.payload.pincode,
      );

      if (delivery.pincode !== pincode) {
        delivery.pincode = pincode;
        invalidateDeliveryQuote(state);
      }

      state.error = null;

      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // BILLING ADDRESS

    setBillingAddress: (
      state,
      action: PayloadAction<Address>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.billingAddress = action.payload;
      state.sameAsShipping = false;
      state.error = null;

      invalidateReview(state);
    },

    // SAME AS SHIPPING

    setSameAsShipping: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.sameAsShipping = action.payload;

      state.billingAddress = action.payload
        ? state.shippingAddress
        : null;

      state.error = null;

      invalidateReview(state);
    },

    // DELIVERY SELECTION

    setCheckoutDeliverySelection: (
      state,
      action: PayloadAction<CheckoutDeliverySelection>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      updateDeliverySelection(
        state,
        action.payload,
      );
    },

    // PINCODE

    setCheckoutPincode: (
      state,
      action: PayloadAction<string>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const delivery =
        ensureDeliveryState(state);

      updateDeliverySelection(state, {
        pincode: action.payload,
        selectedMethod: delivery.selectedMethod,
      });
    },

    // DELIVERY METHOD

    setCheckoutDeliveryMethod: (
      state,
      action: PayloadAction<DeliveryMethod | null>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const delivery =
        ensureDeliveryState(state);

      updateDeliverySelection(state, {
        pincode: delivery.pincode,
        selectedMethod: action.payload,
      });
    },

    // START DELIVERY QUOTE

    startCheckoutDeliveryQuote: (
      state,
      action: PayloadAction<CheckoutDeliveryQuoteRequest>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const delivery = ensureDeliveryState(state);
      const request = action.payload;

      if (
        request.method !== delivery.selectedMethod ||
        !deliveryRequestMatchesState(
          state,
          request,
        )
      ) {
        return;
      }

      invalidateDeliveryQuote(state);

      delivery.status = "calculating";
      delivery.requestId = request.requestId;

      delivery.request = {
        ...request,
        pincode: normalizePincode(request.pincode),
      };

      delivery.error = null;

      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // SET DELIVERY QUOTE

    setCheckoutDeliveryQuote: (
      state,
      action: PayloadAction<CheckoutDeliveryQuotePayload>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const delivery =
        ensureDeliveryState(state);

      const payload = action.payload;
      const request = delivery.request;
      const result = payload.result;

      if (
        !request ||
        delivery.status !== "calculating" ||
        delivery.requestId !== payload.requestId ||
        request.requestId !== payload.requestId
      ) {
        return;
      }

      if (
        !deliveryRequestMatchesState(state, request) ||
        request.paymentMethod !== payload.paymentMethod ||
        request.totalQuantity !== payload.totalQuantity
      ) {
        invalidateDeliveryQuote(state);
        calculateCheckoutTotals(state);

        return;
      }

      if (!result.success) {
        delivery.status = "unavailable";
        delivery.pincodeStatus = result.pincodeStatus;
        delivery.result = result;

        delivery.error =
          result.error?.message ?? result.message;

        delivery.quotedPaymentMethod = null;
        delivery.quotedTotalQuantity = null;

        state.summary.codCharge = 0;

        calculateCheckoutTotals(state);
        return;
      }

      if (
        result.status !== "estimated" &&
        result.status !== "available"
      ) {
        rejectDeliveryQuote(
          state,
          "Invalid delivery calculation status.",
        );
        return;
      }

      if (
        result.status === "available" &&
        (
          !result.pincodeVerified ||
          result.pincodeStatus !== "serviceable"
        )
      ) {
        rejectDeliveryQuote(
          state,
          "Delivery availability could not be verified.",
        );
        return;
      }

      if (
        result.status === "estimated" &&
        result.pincodeVerified
      ) {
        rejectDeliveryQuote(
          state,
          "Invalid estimated delivery result.",
        );
        return;
      }

      if (
        result.method !== "standard" &&
        result.method !== "express"
      ) {
        rejectDeliveryQuote(
          state,
          "Invalid delivery method.",
        );
        return;
      }

      if (
        request.method !== null &&
        request.method !== result.method
      ) {
        rejectDeliveryQuote(
          state,
          "Your selected delivery method has changed.",
        );
        return;
      }

      if (
        (result.pincode ?? "") !== request.pincode
      ) {
        rejectDeliveryQuote(
          state,
          "Delivery pincode does not match.",
        );
        return;
      }

      // Verify cart pricing

      if (
        !amountsMatch(
          result.subtotal,
          request.subtotal,
        ) ||
        !amountsMatch(
          result.couponDiscount,
          request.couponDiscount,
        ) ||
        !amountsMatch(
          result.taxAmount,
          request.taxAmount,
        ) ||
        !amountsMatch(
          result.netSubtotal,
          request.subtotal - request.couponDiscount,
        )
      ) {
        rejectDeliveryQuote(
          state,
          "The cart amount changed during delivery calculation.",
        );
        return;
      }

      // Verify charges

      if (
        !isValidAmount(result.deliveryCharge) ||
        !isValidAmount(result.codCharge) ||
        !isValidAmount(result.totalAmount)
      ) {
        rejectDeliveryQuote(
          state,
          "Invalid delivery or order charges.",
        );
        return;
      }

      if (
        request.paymentMethod === "cod" &&
        result.cashOnDeliveryAvailable !== true
      ) {
        rejectDeliveryQuote(
          state,
          "Cash on delivery is unavailable.",
        );
        return;
      }

      if (
        request.paymentMethod !== "cod" &&
        result.codCharge !== 0
      ) {
        rejectDeliveryQuote(
          state,
          "Unexpected cash on delivery charge.",
        );
        return;
      }

      const expectedTotal = roundAmount(
        request.subtotal -
          request.couponDiscount +
          result.deliveryCharge +
          result.codCharge +
          request.taxAmount,
      );

      if (
        !amountsMatch(
          expectedTotal,
          result.totalAmount,
        )
      ) {
        rejectDeliveryQuote(
          state,
          "Delivery calculation total does not match.",
        );
        return;
      }

      // Save verified delivery

      delivery.selectedMethod = result.method;
      delivery.status = result.status;
      delivery.pincodeStatus = result.pincodeStatus;
      delivery.result = result;

      delivery.quotedPaymentMethod =
        payload.paymentMethod;

      delivery.quotedTotalQuantity =
        payload.totalQuantity;

      delivery.error = null;

      state.summary.deliveryCharge =
        roundAmount(result.deliveryCharge);

      state.summary.codCharge =
        roundAmount(result.codCharge);

      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // DELIVERY FAILURE

    setCheckoutDeliveryFailure: (
      state,
      action: PayloadAction<CheckoutDeliveryFailurePayload>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const delivery = ensureDeliveryState(state);

      if (
        delivery.requestId !== action.payload.requestId ||
        delivery.status !== "calculating"
      ) {
        return;
      }

      rejectDeliveryQuote(
        state,
        action.payload.message,
      );
    },

    // CLEAR DELIVERY QUOTE

    clearCheckoutDeliveryQuote: (state) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      invalidateDeliveryQuote(state);
      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // RESET DELIVERY

    resetCheckoutDelivery: (state) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.delivery = {
        ...initialDeliveryState,

        pincode:
          state.shippingAddress?.pincode.trim() ?? "",
      };

      state.summary.codCharge = 0;

      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // SET PAYMENT METHOD

    setPaymentMethod: (
      state,
      action: PayloadAction<CheckoutPaymentMethod>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      if (state.paymentMethod === action.payload) {
        return;
      }

      state.paymentMethod = action.payload;
      state.error = null;

      invalidateDeliveryQuote(state);
      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // PAYMENT STATUS

    setPaymentStatus: (
      state,
      action: PayloadAction<CheckoutPaymentStatus>,
    ) => {
      if (state.orderId) {
        return;
      }

      state.paymentStatus = action.payload;
    },

    // COUPON CODE

    setCouponCode: (
      state,
      action: PayloadAction<string>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.couponCode = normalizeCouponCode(
        action.payload,
      );

      state.error = null;
    },

    // APPLY COUPON

    applyCoupon: (
      state,
      action: PayloadAction<CheckoutCoupon>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.error = null;
      state.successMessage = null;

      if (state.summary.totalQuantity <= 0) {
        state.error = "Your cart is empty.";
        return;
      }

      const error = validateCoupon(
        action.payload,
        state.summary.subtotal,
      );

      if (error) {
        state.error = error;
        return;
      }

      state.error =
        "Please validate this coupon against your current cart.";
    },

    // APPLY VERIFIED COUPON

    applyValidatedCoupon: {
      reducer: (
        state,
        action: PayloadAction<ApplyValidatedCouponPayload>,
      ) => {
        if (isCheckoutLocked(state)) {
          return;
        }

        state.error = null;
        state.successMessage = null;

        if (
          state.summary.totalQuantity <= 0 ||
          !action.payload.items.length
        ) {
          state.error = "Your cart is empty.";
          return;
        }

        const code = normalizeCouponCode(
          action.payload.code,
        );

        const result = resolveCatalogCoupon(
          {
            ...action.payload,
            code,
          },
          state.summary.subtotal,
        );

        if (!result.success) {
          state.error = result.message;
          return;
        }

        state.appliedCoupon = result.coupon;
        state.couponCode = result.coupon.code;

        invalidateDeliveryQuote(state);
        invalidateReview(state);
        calculateCheckoutTotals(state);

        if (!state.appliedCoupon) {
          return;
        }

        state.successMessage = result.message;
      },

      prepare: (
        payload: Omit<
          ApplyValidatedCouponPayload,
          "currentDate"
        >,
      ) => ({
        payload: {
          ...payload,
          currentDate: new Date().toISOString(),
        },
      }),
    },

    // REVALIDATE APPLIED COUPON

    revalidateAppliedCoupon: {
      reducer: (
        state,
        action: PayloadAction<
          Omit<ApplyValidatedCouponPayload, "code">
        >,
      ) => {
        if (
          isCheckoutLocked(state) ||
          !state.appliedCoupon
        ) {
          return;
        }

        const result = resolveCatalogCoupon(
          {
            ...action.payload,
            code: state.appliedCoupon.code,
          },
          state.summary.subtotal,
        );

        if (!result.success) {
          clearAppliedCoupon(state);
          invalidateDeliveryQuote(state);
          invalidateReview(state);
          calculateCheckoutTotals(state);

          state.error = result.message;

          return;
        }

        const previousDiscount =
          state.summary.couponDiscount;

        state.appliedCoupon = result.coupon;
        state.couponCode = result.coupon.code;
        state.error = null;

        calculateCheckoutTotals(state);

        if (
          !amountsMatch(
            previousDiscount,
            state.summary.couponDiscount,
          )
        ) {
          invalidateDeliveryQuote(state);
          invalidateReview(state);
          calculateCheckoutTotals(state);
        }
      },

      prepare: (
        payload: Omit<
          ApplyValidatedCouponPayload,
          "code" | "currentDate"
        >,
      ) => ({
        payload: {
          ...payload,
          currentDate: new Date().toISOString(),
        },
      }),
    },

    // REMOVE COUPON

    removeCoupon: (state) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      clearAppliedCoupon(state);

      state.error = null;

      invalidateDeliveryQuote(state);
      invalidateReview(state);
      calculateCheckoutTotals(state);

      state.successMessage =
        "Coupon removed successfully.";
    },

    // SYNCHRONIZE CART

    syncCartSummary: {
      reducer: (
        state,
        action: PayloadAction<SyncCartSummaryPayload>,
      ) => {
        if (isCheckoutLocked(state)) {
          return;
        }

        const payload = action.payload;

        const previousSubtotal =
          state.summary.subtotal;

        const previousQuantity =
          state.summary.totalQuantity;

        const previousItems =
          state.summary.totalItems;

        const previousOriginalTotal =
          state.summary.originalTotal;

        const previousDeliveryCharge =
          state.summary.deliveryCharge;

        const previousCouponDiscount =
          state.summary.couponDiscount;

        state.summary.totalItems =
          normalizeCount(payload.totalItems);

        state.summary.totalQuantity =
          normalizeCount(payload.totalQuantity);

        state.summary.subtotal =
          roundAmount(payload.subtotal);

        state.summary.originalTotal =
          roundAmount(payload.originalTotal);

        state.summary.deliveryCharge = roundAmount(
          payload.deliveryCharge ??
          state.summary.deliveryCharge,
        );

        const cartChanged =
          !amountsMatch(
            previousSubtotal,
            state.summary.subtotal,
          ) ||
          !amountsMatch(
            previousOriginalTotal,
            state.summary.originalTotal,
          ) ||
          previousQuantity !==
            state.summary.totalQuantity ||
          previousItems !==
            state.summary.totalItems;

        const deliveryChanged =
          !amountsMatch(
            previousDeliveryCharge,
            state.summary.deliveryCharge,
          );

        if (cartChanged || deliveryChanged) {
          invalidateDeliveryQuote(state);
        }

        if (
          cartChanged ||
          deliveryChanged ||
          payload.items !== undefined
        ) {
          invalidateReview(state);
        }

        state.error = null;

        if (state.summary.totalQuantity <= 0) {
          clearAppliedCoupon(state);
          calculateCheckoutTotals(state);
          return;
        }

        // Revalidate coupon

        if (state.appliedCoupon) {
          if (payload.items !== undefined) {
            const result = resolveCatalogCoupon(
              {
                code: state.appliedCoupon.code,
                items: payload.items,
                userId: payload.userId,
                isFirstOrder: payload.isFirstOrder,
                userUsageCount: payload.userUsageCount,
                currentDate: payload.currentDate ?? "",
              },
              state.summary.subtotal,
            );

            if (result.success) {
              state.appliedCoupon = result.coupon;
              state.couponCode = result.coupon.code;
            } else {
              clearAppliedCoupon(state);
              invalidateDeliveryQuote(state);

              state.error = result.message;
            }
          } else {
            clearAppliedCoupon(state);
            invalidateDeliveryQuote(state);
            invalidateReview(state);

            state.error =
              "Please reapply your coupon after updating the cart.";
          }
        }

        calculateCheckoutTotals(state);

        if (
          !amountsMatch(
            previousCouponDiscount,
            state.summary.couponDiscount,
          )
        ) {
          invalidateDeliveryQuote(state);
          invalidateReview(state);
          calculateCheckoutTotals(state);
        }
      },

      prepare: (
        payload: SyncCartSummaryPayload,
      ) => ({
        payload: {
          ...payload,

          currentDate:
            payload.currentDate ??
            new Date().toISOString(),
        },
      }),
    },

    // DELIVERY CHARGE

    setCheckoutDeliveryCharge: (
      state,
      action: PayloadAction<number>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const deliveryCharge =
        roundAmount(action.payload);

      if (
        amountsMatch(
          deliveryCharge,
          state.summary.deliveryCharge,
        )
      ) {
        return;
      }

      state.summary.deliveryCharge =
        deliveryCharge;

      invalidateDeliveryQuote(state);
      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // TAX AMOUNT

    setTaxAmount: (
      state,
      action: PayloadAction<number>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const taxAmount =
        roundAmount(action.payload);

      if (
        amountsMatch(
          taxAmount,
          state.summary.taxAmount,
        )
      ) {
        return;
      }

      state.summary.taxAmount = taxAmount;

      invalidateDeliveryQuote(state);
      invalidateReview(state);
      calculateCheckoutTotals(state);
    },

    // ORDER NOTES

    setOrderNotes: (
      state,
      action: PayloadAction<string>,
    ) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      state.orderNotes =
        action.payload.slice(0, 500);

      invalidateReview(state);
    },

    // SET CHECKOUT STEP

    setCheckoutStep: (
      state,
      action: PayloadAction<CheckoutStep>,
    ) => {
      if (state.isProcessing) {
        return;
      }

      const targetStep = action.payload;

      if (
        state.orderId &&
        targetStep !== "success"
      ) {
        return;
      }

      const targetIndex =
        checkoutSteps.indexOf(targetStep);

      if (targetIndex < 0) {
        state.error = "Invalid checkout step.";
        return;
      }

      if (
        targetStep === "success" &&
        !state.orderId
      ) {
        state.error = "Order has not been placed.";
        return;
      }

      if (
        targetStep !== "success" &&
        state.summary.totalQuantity <= 0
      ) {
        state.error = "Your cart is empty.";
        return;
      }

      if (
        targetStep === "success" &&
        state.orderId
      ) {
        state.currentStep = "success";
        state.error = null;
        return;
      }

      for (
        let index = 0;
        index < targetIndex;
        index++
      ) {
        const error = validateStep(
          state,
          checkoutSteps[index],
        );

        if (error) {
          state.error = error;
          return;
        }
      }

      state.currentStep = targetStep;
      state.error = null;
    },

    // NEXT STEP

    nextCheckoutStep: (state) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      if (state.summary.totalQuantity <= 0) {
        state.error = "Your cart is empty.";
        return;
      }

      const error = validateStep(
        state,
        state.currentStep,
      );

      if (error) {
        state.error = error;
        return;
      }

      const currentIndex =
        checkoutSteps.indexOf(state.currentStep);

      if (
        currentIndex < 0 ||
        currentIndex >= 2
      ) {
        return;
      }

      if (
        !state.completedSteps.includes(state.currentStep)
      ) {
        state.completedSteps.push(state.currentStep);
      }

      state.currentStep =
        checkoutSteps[currentIndex + 1];

      state.error = null;
    },

    // PREVIOUS STEP

    previousCheckoutStep: (state) => {
      if (isCheckoutLocked(state)) {
        return;
      }

      const currentIndex =
        checkoutSteps.indexOf(state.currentStep);

      if (currentIndex > 0) {
        state.currentStep =
          checkoutSteps[currentIndex - 1];
      }

      state.error = null;
    },

    // START ORDER PROCESSING

    orderStart: {
      reducer: (
        state,
        action: PayloadAction<{
          currentDate: string;
          items?: CartItem[];
          userId?: string;
          isFirstOrder?: boolean;
          userUsageCount?: number;
        }>,
      ) => {
        if (isCheckoutLocked(state)) {
          return;
        }

        // Revalidate coupon before order

        if (state.appliedCoupon) {
          if (!action.payload.items) {
            state.error =
              "Please verify your cart and coupon before placing the order.";

            return;
          }

          const result = resolveCatalogCoupon(
            {
              code: state.appliedCoupon.code,
              items: action.payload.items,
              currentDate: action.payload.currentDate,
              userId: action.payload.userId,
              isFirstOrder: action.payload.isFirstOrder,
              userUsageCount: action.payload.userUsageCount,
            },
            state.summary.subtotal,
          );

          if (!result.success) {
            clearAppliedCoupon(state);
            invalidateDeliveryQuote(state);
            invalidateReview(state);
            calculateCheckoutTotals(state);

            state.error = result.message;

            return;
          }

          const previousDiscount =
            state.summary.couponDiscount;

          state.appliedCoupon = result.coupon;
          state.couponCode = result.coupon.code;

          calculateCheckoutTotals(state);

          if (
            !amountsMatch(
              previousDiscount,
              state.summary.couponDiscount,
            )
          ) {
            invalidateDeliveryQuote(state);
            invalidateReview(state);
            calculateCheckoutTotals(state);

            state.error =
              "Your coupon discount has changed. Please review the updated total.";

            return;
          }
        }

        // Final checkout validation

        const error = validateStep(
          state,
          "review",
        );

        if (error) {
          state.error = error;
          return;
        }

        // Start processing

        state.currentStep = "review";
        state.isProcessing = true;
        state.loading = true;
        state.error = null;
        state.successMessage = null;

        state.paymentStatus =
          state.paymentMethod === "cod"
            ? "pending"
            : "processing";
      },

      prepare: (
        payload?: CouponVerificationContext & {
          items?: CartItem[];
        },
      ) => ({
        payload: {
          ...payload,
          currentDate: new Date().toISOString(),
        },
      }),
    },

    // ORDER SUCCESS

    orderSuccess: (
      state,
      action: PayloadAction<CheckoutOrderSuccessPayload>,
    ) => {
      if (!state.isProcessing) {
        return;
      }

      const payload = action.payload;
      const method = state.paymentMethod;

      const hasDemoPayment =
        payload.paymentMode === "demo" ||
        payload.isDemoOrder === true ||
        payload.demoPayment != null ||
        (
          typeof payload.transactionId === "string" &&
          payload.transactionId.startsWith("demo_")
        );

      const demo = payload.demoPayment;

      // Verify demo payment

      const validDemoPayment =
        isLocalMode &&
        IS_DEMO_PAYMENT &&
        method !== null &&
        method !== "cod" &&
        ENABLED_ONLINE_METHODS.includes(method) &&
        payload.paymentMode === "demo" &&
        payload.isDemoOrder === true &&
        payload.paymentStatus === "pending" &&
        demo != null &&
        demo.mode === "demo" &&
        demo.provider === "demo" &&
        demo.status === "authorized" &&
        demo.method === method &&
        demo.currency === "INR" &&
        typeof payload.transactionId === "string" &&
        payload.transactionId.startsWith("demo_") &&
        demo.transactionId === payload.transactionId &&
        typeof demo.referenceId === "string" &&
        demo.referenceId.startsWith("demo_ref_") &&
        isValidAmount(demo.amount) &&
        amountsMatch(
          demo.amount,
          state.summary.totalAmount,
        );

      let error: string | null = null;

      // Validate order ID

      if (
        typeof payload.orderId !== "string" ||
        !payload.orderId.trim()
      ) {
        error = "Invalid order ID.";
      } else if (!method) {
        error = "No payment method is selected.";
      } else if (method === "cod") {
        if (
          hasDemoPayment ||
          payload.paymentStatus !== "pending"
        ) {
          error =
            "Invalid Cash on Delivery confirmation.";
        }
      } else if (hasDemoPayment) {
        if (!validDemoPayment) {
          error =
            "Demo payment authorization is not confirmed.";
        }
      } else if (
        payload.paymentStatus !== "paid" ||
        typeof payload.transactionId !== "string" ||
        !payload.transactionId.trim()
      ) {
        error = "Online payment is not confirmed.";
      }

      // Failed validation

      if (error) {
        state.error = error;
        state.isProcessing = false;
        state.loading = false;
        state.paymentStatus = "pending";
        state.successMessage = null;

        return;
      }

      // Save confirmed order

      state.orderId = payload.orderId;

      state.transactionId =
        payload.transactionId ?? null;

      state.paymentStatus =
        payload.paymentStatus;

      state.isProcessing = false;
      state.loading = false;
      state.currentStep = "success";

      state.completedSteps = [
        ...checkoutSteps,
      ];

      state.error = null;

      state.successMessage =
        hasDemoPayment
          ? "Demo order placed successfully. No real payment was collected."
          : "Order placed successfully.";
    },

    // ORDER FAILURE

    orderFailure: (
      state,
      action: PayloadAction<string>,
    ) => {
      if (
        !state.isProcessing ||
        state.orderId
      ) {
        return;
      }

      state.isProcessing = false;
      state.loading = false;

      state.paymentStatus =
        state.paymentMethod === "cod"
          ? "pending"
          : "failed";

      state.error = action.payload;
      state.successMessage = null;
    },

    // LOADING

    setCheckoutLoading: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      state.loading = action.payload;
    },

    // SET ERROR

    setCheckoutError: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.error = action.payload;
    },

    // CLEAR ERROR

    clearCheckoutError: (state) => {
      state.error = null;
    },

    // CLEAR MESSAGES

    clearCheckoutMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    // RESET CHECKOUT

    resetCheckout: () => ({
      ...initialState,

      completedSteps: [],

      delivery: {
        ...initialDeliveryState,
      },

      summary: {
        ...initialSummary,
      },
    }),
  },
});

// EXPORT ACTIONS

export const {
  setShippingAddress,
  setBillingAddress,
  setSameAsShipping,

  setCheckoutDeliverySelection,
  setCheckoutPincode,
  setCheckoutDeliveryMethod,

  startCheckoutDeliveryQuote,
  setCheckoutDeliveryQuote,
  setCheckoutDeliveryFailure,
  clearCheckoutDeliveryQuote,
  resetCheckoutDelivery,

  setPaymentMethod,
  setPaymentStatus,

  setCouponCode,
  applyCoupon,
  applyValidatedCoupon,
  revalidateAppliedCoupon,
  removeCoupon,

  syncCartSummary,
  setCheckoutDeliveryCharge,
  setTaxAmount,

  setOrderNotes,

  setCheckoutStep,
  nextCheckoutStep,
  previousCheckoutStep,

  orderStart,
  orderSuccess,
  orderFailure,

  setCheckoutLoading,
  setCheckoutError,
  clearCheckoutError,
  clearCheckoutMessages,

  resetCheckout,
} = checkoutSlice.actions;

// SELECTOR STATE

type CheckoutRootState = {
  checkout: CheckoutState;
};

// CHECKOUT SELECTORS

export const selectCheckout = (
  state: CheckoutRootState,
) => state.checkout;

export const selectCheckoutStep = (
  state: CheckoutRootState,
) => state.checkout.currentStep;

export const selectCompletedSteps = (
  state: CheckoutRootState,
) => state.checkout.completedSteps;

// ADDRESS SELECTORS

export const selectShippingAddress = (
  state: CheckoutRootState,
) => state.checkout.shippingAddress;

export const selectBillingAddress = (
  state: CheckoutRootState,
) => state.checkout.billingAddress;

export const selectSameAsShipping = (
  state: CheckoutRootState,
) => state.checkout.sameAsShipping;

// DELIVERY SELECTORS

export const selectCheckoutDelivery = (
  state: CheckoutRootState,
): CheckoutDeliveryState =>
  state.checkout.delivery ??
  initialDeliveryState;

export const selectCheckoutPincode = (
  state: CheckoutRootState,
): string =>
  state.checkout.delivery?.pincode ??
  state.checkout.shippingAddress?.pincode ??
  "";

export const selectCheckoutDeliveryMethod = (
  state: CheckoutRootState,
): DeliveryMethod | null =>
  state.checkout.delivery?.selectedMethod ??
  null;

export const selectCheckoutDeliveryStatus = (
  state: CheckoutRootState,
) => selectCheckoutDelivery(state).status;

export const selectCheckoutPincodeStatus = (
  state: CheckoutRootState,
) => selectCheckoutDelivery(state).pincodeStatus;

export const selectCheckoutDeliveryResult = (
  state: CheckoutRootState,
) => selectCheckoutDelivery(state).result;

export const selectCheckoutDeliveryLoading = (
  state: CheckoutRootState,
): boolean =>
  selectCheckoutDelivery(state).status ===
  "calculating";

export const selectCheckoutDeliveryError = (
  state: CheckoutRootState,
) => selectCheckoutDelivery(state).error;

export const selectCheckoutDeliveryOptions = (
  state: CheckoutRootState,
) =>
  selectCheckoutDeliveryResult(state)
    ?.availableMethods ??
  EMPTY_DELIVERY_OPTIONS;

const EMPTY_DELIVERY_OPTIONS: NonNullable<
  CheckoutDeliveryState["result"]
>["availableMethods"] = [];

// DELIVERY AVAILABILITY

export const selectIsPincodeVerified = (
  state: CheckoutRootState,
): boolean =>
  Boolean(
    state.checkout.delivery?.result?.pincodeVerified &&
    state.checkout.delivery.pincodeStatus === "serviceable",
  );

export const selectIsCheckoutDeliveryConfirmed = (
  state: CheckoutRootState,
): boolean =>
  validateDeliveryForOrder(
    state.checkout,
    false,
  ) === null;

export const selectIsFreeDelivery = (
  state: CheckoutRootState,
): boolean =>
  Boolean(
    selectCheckoutDeliveryResult(state)?.success &&
    selectCheckoutDeliveryResult(state)?.isFreeDelivery,
  );

export const selectCheckoutFreeDelivery = (
  state: CheckoutRootState,
) =>
  selectCheckoutDeliveryResult(state)?.freeDelivery ??
  null;

export const selectCheckoutDeliveryEstimate = (
  state: CheckoutRootState,
) =>
  selectCheckoutDeliveryResult(state)?.estimatedDelivery ??
  null;

export const selectIsCheckoutCodAvailable = (
  state: CheckoutRootState,
): boolean | null =>
  selectCheckoutDeliveryResult(state)
    ?.cashOnDeliveryAvailable ??
  null;

// PAYMENT SELECTORS

export const selectPaymentMethod = (
  state: CheckoutRootState,
) => state.checkout.paymentMethod;

export const selectPaymentStatus = (
  state: CheckoutRootState,
) => state.checkout.paymentStatus;

// SUMMARY SELECTORS

export const selectCheckoutSummary = (
  state: CheckoutRootState,
) => state.checkout.summary;

export const selectCheckoutTotal = (
  state: CheckoutRootState,
) => state.checkout.summary.totalAmount;

export const selectCheckoutSubtotal = (
  state: CheckoutRootState,
) => state.checkout.summary.subtotal;

export const selectCheckoutDeliveryCharge = (
  state: CheckoutRootState,
) => state.checkout.summary.deliveryCharge;

export const selectCheckoutCodCharge = (
  state: CheckoutRootState,
): number =>
  state.checkout.summary.codCharge ?? 0;

export const selectCheckoutTaxAmount = (
  state: CheckoutRootState,
) => state.checkout.summary.taxAmount;

export const selectCheckoutTotalDiscount = (
  state: CheckoutRootState,
) => state.checkout.summary.totalDiscount;

// COUPON SELECTORS

export const selectAppliedCoupon = (
  state: CheckoutRootState,
) => state.checkout.appliedCoupon;

export const selectCouponDiscount = (
  state: CheckoutRootState,
) => state.checkout.summary.couponDiscount;

export const selectCouponCode = (
  state: CheckoutRootState,
) => state.checkout.couponCode;

export const selectHasAppliedCoupon = (
  state: CheckoutRootState,
): boolean =>
  Boolean(state.checkout.appliedCoupon);

export const selectCouponEligibleSubtotal = (
  state: CheckoutRootState,
): number =>
  state.checkout.appliedCoupon?.eligibleSubtotal ??
  0;

const EMPTY_PRODUCT_IDS: string[] = [];

export const selectCouponEligibleProductIds = (
  state: CheckoutRootState,
): string[] =>
  state.checkout.appliedCoupon?.eligibleProductIds ??
  EMPTY_PRODUCT_IDS;

// ORDER SELECTORS

export const selectOrderNotes = (
  state: CheckoutRootState,
) => state.checkout.orderNotes;

export const selectCheckoutOrderId = (
  state: CheckoutRootState,
) => state.checkout.orderId;

export const selectCheckoutTransactionId = (
  state: CheckoutRootState,
) => state.checkout.transactionId;

export const selectIsOrderPlaced = (
  state: CheckoutRootState,
): boolean =>
  Boolean(state.checkout.orderId);

// LOADING SELECTORS

export const selectIsProcessing = (
  state: CheckoutRootState,
) => state.checkout.isProcessing;

export const selectCheckoutLoading = (
  state: CheckoutRootState,
) => state.checkout.loading;

// ERROR & SUCCESS SELECTORS

export const selectCheckoutError = (
  state: CheckoutRootState,
) => state.checkout.error;

export const selectCheckoutSuccess = (
  state: CheckoutRootState,
) => state.checkout.successMessage;

// DELIVERY VALIDATION ERROR

export const selectDeliveryValidationError = (
  state: CheckoutRootState,
): string | null =>
  validateDeliveryForOrder(state.checkout);

// CAN PLACE ORDER

export const selectCanPlaceOrder = (
  state: CheckoutRootState,
): boolean =>
  !state.checkout.isProcessing &&
  !state.checkout.loading &&
  !state.checkout.orderId &&
  validateStep(
    state.checkout,
    "review",
  ) === null;

// EXPORT REDUCER

export default checkoutSlice.reducer;