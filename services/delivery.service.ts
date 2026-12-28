import {
  getShippingSettings,
  getAvailableDeliveryMethods,
  type DeliveryMethodConfiguration,
} from "@/services/settings.service";

import {
  checkPincode as verifyDeliveryPincode,
} from "@/services/pincode.service";

import type {
  ShippingSettings,
} from "@/types/settings";

import type {
  DeliveryMethod,
  DeliveryStatus,
  DeliveryError,
  DeliveryErrorCode,
  DeliveryOption,
  DeliveryEstimate,
  DeliverySummary,
  DeliveryCalculationInput,
  DeliveryCalculationResult,
  DeliveryServiceContract,
  FreeDeliveryInfo,
  PincodeVerificationResult,
} from "@/types/delivery";

// ==========================================
// INTERNAL TYPES
// ==========================================

interface DeliveryAmounts {
  subtotal: number;

  couponDiscount: number;

  netSubtotal: number;

  taxAmount: number;
}

interface DeliveryOptionDetails {
  option: DeliveryOption;

  freeDelivery: FreeDeliveryInfo;
}

interface CodEligibility {
  available: boolean | null;

  error: DeliveryError | null;
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function roundAmount(amount: number): number {
  return Math.round(
    (amount + Number.EPSILON) * 100,
  ) / 100;
}

function isValidAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount >= 0;
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",

    currency: "INR",

    maximumFractionDigits: 2,
  }).format(amount);
}

function createError(
  code: DeliveryErrorCode,

  message: string,
): DeliveryError {
  return {
    code,

    message,
  };
}

// ==========================================
// DEFAULT FREE DELIVERY INFORMATION
// ==========================================

function createDefaultFreeDeliveryInfo(
  subtotal = 0,
): FreeDeliveryInfo {
  return {
    isEnabled: false,

    isEligible: false,

    minimumAmount: null,

    currentAmount: subtotal,

    remainingAmount: null,

    progress: null,

    savings: 0,

    message: "",
  };
}

// ==========================================
// DEFAULT DELIVERY RESULT
// ==========================================

function createDefaultResult(
  amounts: DeliveryAmounts,

  pincode: string | null = null,
): DeliveryCalculationResult {
  return {
    status: "unavailable",

    success: false,

    // Delivery information

    method: null,

    methodName: null,

    pincode,

    pincodeVerified: false,

    pincodeStatus: "not-checked",

    location: null,

    estimatedDelivery: null,

    availableMethods: [],

    // Cart amounts

    subtotal: amounts.subtotal,

    couponDiscount: amounts.couponDiscount,

    netSubtotal: amounts.netSubtotal,

    // Delivery charges

    originalDeliveryCharge: null,

    deliveryCharge: null,

    deliveryDiscount: 0,

    isFreeDelivery: false,

    // Cash on delivery

    cashOnDeliveryAvailable: null,

    codCharge: 0,

    // Order totals

    taxAmount: amounts.taxAmount,

    totalAmount: null,

    // Free delivery

    freeDelivery:
      createDefaultFreeDeliveryInfo(
        amounts.subtotal,
      ),

    // Messages

    message: "",

    error: null,
  };
}

// ==========================================
// CREATE ERROR RESULT
// ==========================================

function createErrorResult(
  result: DeliveryCalculationResult,

  code: DeliveryErrorCode,

  message: string,

  status: DeliveryStatus = "unavailable",
): DeliveryCalculationResult {
  return {
    ...result,

    status,

    success: false,

    totalAmount: null,

    message,

    error: createError(code, message),
  };
}

// ==========================================
// CALCULATE CART AMOUNTS
// ==========================================

function calculateCartAmounts(
  input: DeliveryCalculationInput,
): DeliveryAmounts | null {
  const subtotal = input.subtotal;

  const couponDiscount =
    input.couponDiscount ?? 0;

  const taxAmount = input.taxAmount ?? 0;

  if (
    !isValidAmount(subtotal) ||
    !isValidAmount(couponDiscount) ||
    !isValidAmount(taxAmount)
  ) {
    return null;
  }

  if (couponDiscount > subtotal) {
    return null;
  }

  return {
    subtotal: roundAmount(subtotal),

    couponDiscount:
      roundAmount(couponDiscount),

    netSubtotal: roundAmount(
      subtotal - couponDiscount,
    ),

    taxAmount: roundAmount(taxAmount),
  };
}

// ==========================================
// VALIDATE DELIVERY CONFIGURATION
// ==========================================

function validateCharge(
  charge: number,
): void {
  if (!isValidAmount(charge)) {
    throw new Error(
      "Invalid delivery charge configuration.",
    );
  }
}

// ==========================================
// CHECK EMPTY CART
// ==========================================

function isEmptyCart(
  input: DeliveryCalculationInput,
): boolean {
  if (input.totalQuantity !== undefined) {
    return input.totalQuantity === 0;
  }

  return input.subtotal === 0;
}

// ==========================================
// GET DELIVERY ESTIMATION
// ==========================================

function buildDeliveryEstimate(
  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,
): DeliveryEstimate {
  const rule = verification.isServiceable
    ? verification.rule
    : null;

  let minimumDays =
    configuration.estimatedDeliveryMin;

  let maximumDays =
    configuration.estimatedDeliveryMax;

  // Pincode-specific estimation.

  if (configuration.id === "express") {
    minimumDays =
      rule?.expressEstimatedDeliveryMin ??
      minimumDays;

    maximumDays =
      rule?.expressEstimatedDeliveryMax ??
      maximumDays;
  } else {
    minimumDays =
      rule?.estimatedDeliveryMin ??
      minimumDays;

    maximumDays =
      rule?.estimatedDeliveryMax ??
      maximumDays;
  }

  if (
    !Number.isInteger(minimumDays) ||
    !Number.isInteger(maximumDays) ||
    minimumDays < 0 ||
    maximumDays < minimumDays
  ) {
    throw new Error(
      "Invalid estimated delivery range.",
    );
  }

  const label =
    minimumDays === maximumDays
      ? `${minimumDays} ${
          minimumDays === 1 ? "day" : "days"
        }`
      : `${minimumDays}-${maximumDays} days`;

  return {
    minimumDays,

    maximumDays,

    label,
  };
}

// ==========================================
// CHECK METHOD AVAILABLE FOR PINCODE
// ==========================================

function checkMethodAvailability(
  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,
): boolean {
  if (!configuration.isEnabled) {
    return false;
  }

  // Allow delivery estimates before
  // the customer enters a pincode.

  if (verification.status === "not-checked") {
    return true;
  }

  if (!verification.isServiceable) {
    return false;
  }

  if (configuration.id === "express") {
    return verification.expressDeliveryAvailable;
  }

  return verification.standardDeliveryAvailable;
}

// ==========================================
// CALCULATE BASE DELIVERY CHARGE
// ==========================================

function calculateBaseDeliveryCharge(
  subtotal: number,

  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,
): {
  charge: number;

  chargeType: "fixed" | "percentage";
} {
  const rule = verification.isServiceable
    ? verification.rule
    : null;

  // Pincode-specific charges are
  // fixed currency amount overrides.

  const overrideCharge =
    configuration.id === "express"
      ? rule?.expressDeliveryCharge
      : rule?.deliveryCharge;

  if (overrideCharge !== undefined) {
    validateCharge(overrideCharge);

    return {
      charge: roundAmount(overrideCharge),

      chargeType: "fixed",
    };
  }

  validateCharge(configuration.charge);

  // Percentage-based delivery charge.

  if (
    configuration.chargeType === "percentage"
  ) {
    if (configuration.charge > 100) {
      throw new Error(
        "Delivery percentage cannot exceed 100.",
      );
    }

    return {
      charge: roundAmount(
        (subtotal * configuration.charge) /
          100,
      ),

      chargeType: "percentage",
    };
  }

  // Fixed delivery charge.

  return {
    charge: roundAmount(configuration.charge),

    chargeType: "fixed",
  };
}

// ==========================================
// BUILD FREE DELIVERY INFORMATION
// ==========================================

function buildFreeDeliveryInfo(
  subtotal: number,

  originalCharge: number,

  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,

  methodAvailable: boolean,
): FreeDeliveryInfo {
  if (
    !methodAvailable ||
    !configuration.freeShippingEnabled
  ) {
    return createDefaultFreeDeliveryInfo(
      subtotal,
    );
  }

  const rule = verification.isServiceable
    ? verification.rule
    : null;

  // Pincode-specific free delivery status.

  if (
    rule &&
    !rule.freeDeliveryAvailable
  ) {
    return createDefaultFreeDeliveryInfo(
      subtotal,
    );
  }

  // Pincode-specific minimum amount
  // applies to standard delivery.

  const minimumAmount =
    configuration.id === "standard"
      ? rule?.freeDeliveryMinAmount ??
        configuration.freeShippingAbove
      : configuration.freeShippingAbove;

  validateCharge(minimumAmount);

  const remainingAmount = roundAmount(
    Math.max(0, minimumAmount - subtotal),
  );

  const isEligible =
    subtotal > 0 &&
    subtotal >= minimumAmount;

  const progress =
    minimumAmount === 0
      ? subtotal > 0
        ? 100
        : 0
      : Math.min(
          100,

          roundAmount(
            (subtotal / minimumAmount) * 100,
          ),
        );

  let message: string;

  if (isEligible) {
    message =
      "Congratulations! You qualify for free delivery.";
  } else if (subtotal === 0) {
    message =
      "Add products to your cart to qualify for free delivery.";
  } else {
    message =
      `Add ${formatAmount(
        remainingAmount,
      )} more to unlock free delivery.`;
  }

  return {
    isEnabled: true,

    isEligible,

    minimumAmount,

    currentAmount: subtotal,

    remainingAmount,

    progress,

    savings: isEligible
      ? originalCharge
      : 0,

    message,
  };
}

// ==========================================
// CHECK COD ELIGIBILITY
// ==========================================

function calculateCodEligibility(
  orderAmount: number,

  shipping: ShippingSettings,

  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,
): CodEligibility {
  // Global COD configuration.

  if (
    shipping.isEnabled === false ||
    !shipping.codEnabled ||
    !configuration.isEnabled ||
    !configuration.codEnabled
  ) {
    return {
      available: false,

      error: createError(
        "COD_UNAVAILABLE",

        "Cash on delivery is unavailable for this delivery method.",
      ),
    };
  }

  if (orderAmount <= 0) {
    return {
      available: false,

      error: createError(
        "COD_UNAVAILABLE",

        "Cash on delivery requires a positive order amount.",
      ),
    };
  }

  // Minimum COD amount.

  const minimumAmount =
    shipping.codMinOrderAmount ?? 0;

  validateCharge(minimumAmount);

  if (orderAmount < minimumAmount) {
    return {
      available: false,

      error: createError(
        "COD_MINIMUM_ORDER_REQUIRED",

        `Cash on delivery requires a minimum order of ${formatAmount(
          minimumAmount,
        )}.`,
      ),
    };
  }

  // Maximum COD amount.

  const maximumAmount =
    shipping.codMaxOrderAmount ?? null;

  if (maximumAmount !== null) {
    validateCharge(maximumAmount);

    if (maximumAmount < minimumAmount) {
      throw new Error(
        "Invalid COD order amount range.",
      );
    }

    if (orderAmount > maximumAmount) {
      return {
        available: false,

        error: createError(
          "COD_MAXIMUM_ORDER_EXCEEDED",

          `Cash on delivery is available up to ${formatAmount(
            maximumAmount,
          )}.`,
        ),
      };
    }
  }

  // Pincode verification required.

  if (verification.status === "not-checked") {
    if (
      shipping.codRequirePincodeVerification ??
      true
    ) {
      return {
        available: null,

        error: createError(
          "PINCODE_VERIFICATION_PENDING",

          "Enter your pincode to check cash on delivery availability.",
        ),
      };
    }

    return {
      available: true,

      error: null,
    };
  }

  // Pincode-level COD availability.

  if (
    !verification.isServiceable ||
    !verification.cashOnDeliveryAvailable
  ) {
    return {
      available: false,

      error: createError(
        "COD_UNAVAILABLE",

        "Cash on delivery is not available for this pincode.",
      ),
    };
  }

  return {
    available: true,

    error: null,
  };
}

// ==========================================
// CALCULATE COD CHARGE
// ==========================================

function calculateCodCharge(
  shipping: ShippingSettings,

  verification: PincodeVerificationResult,
): number {
  const rule = verification.isServiceable
    ? verification.rule
    : null;

  const charge =
    rule?.codCharge ?? shipping.codCharge;

  validateCharge(charge);

  return roundAmount(charge);
}

// ==========================================
// BUILD DELIVERY OPTION
// ==========================================

function buildDeliveryOption(
  amounts: DeliveryAmounts,

  shipping: ShippingSettings,

  configuration: DeliveryMethodConfiguration,

  verification: PincodeVerificationResult,
): DeliveryOptionDetails {
  const methodAvailable =
    checkMethodAvailability(
      configuration,

      verification,
    );

  // Delivery calculation uses merchandise
  // subtotal before the coupon discount.

  const baseDelivery =
    calculateBaseDeliveryCharge(
      amounts.subtotal,

      configuration,

      verification,
    );

  const freeDelivery =
    buildFreeDeliveryInfo(
      amounts.subtotal,

      baseDelivery.charge,

      configuration,

      verification,

      methodAvailable,
    );

  const deliveryCharge = !methodAvailable
    ? null
    : freeDelivery.isEligible
      ? 0
      : baseDelivery.charge;

  const estimatedDelivery = methodAvailable
    ? buildDeliveryEstimate(
        configuration,

        verification,
      )
    : null;

  let cashOnDeliveryAvailable:
    | boolean
    | null = false;

  if (deliveryCharge !== null) {
    const orderAmount = roundAmount(
      amounts.netSubtotal +
        deliveryCharge +
        amounts.taxAmount,
    );

    cashOnDeliveryAvailable =
      calculateCodEligibility(
        orderAmount,

        shipping,

        configuration,

        verification,
      ).available;
  }

  const option: DeliveryOption = {
    id: configuration.id,

    name: configuration.name,

    description:
      configuration.id === "express"
        ? "Get your order delivered faster."
        : "Reliable delivery to your doorstep.",

    isEnabled: configuration.isEnabled,

    isAvailable: methodAvailable,

    chargeType: baseDelivery.chargeType,

    originalCharge: baseDelivery.charge,

    deliveryCharge,

    isFreeDelivery:
      methodAvailable &&
      deliveryCharge === 0,

    cashOnDeliveryAvailable,

    estimatedDelivery,

    ...(!methodAvailable
      ? {
          unavailableReason:
            "This delivery method is unavailable for the selected pincode.",
        }
      : {}),
  };

  return {
    option,

    freeDelivery,
  };
}

// ==========================================
// SELECT DELIVERY OPTION
// ==========================================

function selectDeliveryOption(
  options: DeliveryOptionDetails[],

  shipping: ShippingSettings,

  requestedMethod?: DeliveryMethod,
): DeliveryOptionDetails | null {
  const availableOptions =
    options.filter(
      ({ option }) =>
        option.isEnabled &&
        option.isAvailable,
    );

  // Explicit selection must not silently
  // switch to another method.

  if (requestedMethod !== undefined) {
    return (
      availableOptions.find(
        ({ option }) =>
          option.id === requestedMethod,
      ) ?? null
    );
  }

  const defaultMethod =
    shipping.defaultMethod ?? "standard";

  return (
    availableOptions.find(
      ({ option }) =>
        option.id === defaultMethod,
    ) ??
    availableOptions[0] ??
    null
  );
}

// ==========================================
// CHECK PINCODE
// ==========================================

export function checkPincode(
  pincode: string,
): Promise<PincodeVerificationResult> {
  return verifyDeliveryPincode(pincode);
}

// ==========================================
// MAIN DELIVERY CALCULATION
// ==========================================

export async function calculateDelivery(
  input: DeliveryCalculationInput,
): Promise<DeliveryCalculationResult> {
  const pincode =
    input.pincode?.trim() || null;

  const amounts =
    calculateCartAmounts(input);

  // ========================================
  // VALIDATE CART AMOUNTS
  // ========================================

  if (!amounts) {
    return createErrorResult(
      createDefaultResult(
        {
          subtotal: 0,

          couponDiscount: 0,

          netSubtotal: 0,

          taxAmount: 0,
        },

        pincode,
      ),

      "INVALID_SUBTOTAL",

      "Invalid cart subtotal, coupon discount or tax amount.",
    );
  }

  let result = createDefaultResult(
    amounts,

    pincode,
  );

  // ========================================
  // VALIDATE QUANTITY
  // ========================================

  if (
    input.totalQuantity !== undefined &&
    (
      !Number.isInteger(input.totalQuantity) ||
      input.totalQuantity < 0
    )
  ) {
    return createErrorResult(
      result,

      "INVALID_SUBTOTAL",

      "Invalid cart quantity.",
    );
  }

  // ========================================
  // EMPTY CART
  // ========================================

  if (isEmptyCart(input)) {
    if (
      amounts.subtotal !== 0 ||
      amounts.couponDiscount !== 0 ||
      amounts.taxAmount !== 0
    ) {
      return createErrorResult(
        result,

        "INVALID_SUBTOTAL",

        "Empty cart cannot contain order charges.",
      );
    }

    return {
      ...result,

      status: "not-required",

      success: true,

      originalDeliveryCharge: 0,

      deliveryCharge: 0,

      codCharge: 0,

      totalAmount: 0,

      cashOnDeliveryAvailable: false,

      message: "Your cart is empty.",
    };
  }

  try {
    // ======================================
    // LOAD DELIVERY SETTINGS
    // ======================================

    const [
      shipping,

      configurations,
    ] = await Promise.all([
      getShippingSettings(),

      getAvailableDeliveryMethods(),
    ]);

    // ======================================
    // CHECK DELIVERY ENABLED
    // ======================================

    if (shipping.isEnabled === false) {
      return createErrorResult(
        result,

        "DELIVERY_DISABLED",

        "Delivery is currently unavailable.",
      );
    }

    // ======================================
    // PINCODE VERIFICATION
    // ======================================

    const verification =
      await checkPincode(pincode ?? "");

    result = {
      ...result,

      pincodeStatus: verification.status,

      pincodeVerified:
        verification.isServiceable,

      location: verification.location,
    };

    // ======================================
    // INVALID PINCODE
    // ======================================

    if (verification.status === "invalid") {
      return createErrorResult(
        result,
        verification.error?.code ?? "INVALID_PINCODE",
        verification.message,
      );
    }

    // ======================================
    // HANDLE POSTAL API FAILURE
    // ======================================

    if (
      pincode &&
      verification.status === "not-checked"
    ) {
      return createErrorResult(
        result,
        verification.error?.code ??
          "PINCODE_VERIFICATION_PENDING",
        verification.message ||
          "Unable to verify your pincode. Please try again.",
      );
    }

    // ======================================
    // PINCODE NOT SERVICEABLE
    // ======================================

    if (
      verification.status === "not-serviceable"
    ) {
      return createErrorResult(
        result,
        verification.error?.code ??
          "PINCODE_NOT_SERVICEABLE",
        verification.message,
      );
    }


    // ======================================
    // BUILD AVAILABLE DELIVERY OPTIONS
    // ======================================

    const options = configurations.map(
      (configuration) =>
        buildDeliveryOption(
          amounts,

          shipping,

          configuration,

          verification,
        ),
    );

    result = {
      ...result,

      availableMethods: options.map(
        ({ option }) => option,
      ),
    };

    // ======================================
    // MINIMUM ORDER VALIDATION
    // ======================================

    const minimumOrderAmount =
      shipping.minimumOrderAmount ?? 0;

    validateCharge(minimumOrderAmount);

    if (
      amounts.subtotal < minimumOrderAmount
    ) {
      return createErrorResult(
        result,

        "MINIMUM_ORDER_REQUIRED",

        `Minimum order amount is ${formatAmount(
          minimumOrderAmount,
        )}.`,
      );
    }

    // ======================================
    // SELECT DELIVERY METHOD
    // ======================================

    const selected = selectDeliveryOption(
      options,

      shipping,

      input.method,
    );

    if (!selected) {
      return createErrorResult(
        result,

        "METHOD_UNAVAILABLE",

        "The selected delivery method is currently unavailable.",
      );
    }

    const {
      option,

      freeDelivery,
    } = selected;

    const configuration =
      configurations.find(
        (item) => item.id === option.id,
      );

    if (
      !configuration ||
      option.deliveryCharge === null
    ) {
      return createErrorResult(
        result,

        "METHOD_UNAVAILABLE",

        "Delivery charge could not be calculated.",
      );
    }

    // ======================================
    // DELIVERY CHARGE
    // ======================================

    const deliveryCharge =
      option.deliveryCharge;

    const deliveryDiscount = roundAmount(
      Math.max(
        0,

        option.originalCharge -
          deliveryCharge,
      ),
    );

    // ======================================
    // ORDER TOTAL BEFORE COD CHARGE
    // ======================================

    const orderAmount = roundAmount(
      amounts.netSubtotal +
        deliveryCharge +
        amounts.taxAmount,
    );

    const status: DeliveryStatus =
      verification.isServiceable
        ? "available"
        : "estimated";

    // ======================================
    // BUILD SELECTED DELIVERY RESULT
    // ======================================

    result = {
      ...result,

      status,

      method: option.id,

      methodName: option.name,

      estimatedDelivery:
        option.estimatedDelivery,

      originalDeliveryCharge:
        option.originalCharge,

      deliveryCharge,

      deliveryDiscount,

      isFreeDelivery: option.isFreeDelivery,

      cashOnDeliveryAvailable:
        option.cashOnDeliveryAvailable,

      freeDelivery,
    };

    // ======================================
    // CASH ON DELIVERY CALCULATION
    // ======================================

    let codCharge = 0;

    if (input.paymentMethod === "cod") {
      const codEligibility =
        calculateCodEligibility(
          orderAmount,

          shipping,

          configuration,

          verification,
        );

      if (codEligibility.available !== true) {
        const error =
          codEligibility.error ??
          createError(
            "COD_UNAVAILABLE",

            "Cash on delivery is unavailable.",
          );

        return createErrorResult(
          result,

          error.code,

          error.message,

          status,
        );
      }

      codCharge = calculateCodCharge(
        shipping,

        verification,
      );
    }

    // ======================================
    // FINAL ORDER TOTAL
    // ======================================

    const totalAmount = roundAmount(
      orderAmount + codCharge,
    );

    // ======================================
    // DELIVERY STATUS MESSAGE
    // ======================================

    let message: string;

    if (status === "estimated") {
      message =
        shipping.requirePincode !== false
          ? "Estimated delivery charges. Enter your pincode to confirm availability."
          : "Delivery charges are estimated until location verification.";
    } else if (option.isFreeDelivery) {
      message =
        "Free delivery is available for your order.";
    } else {
      message =
        `${option.name} is available for your order.`;
    }

    // ======================================
    // SUCCESSFUL DELIVERY CALCULATION
    // ======================================

    return {
      ...result,

      success: true,

      status,

      codCharge,

      totalAmount,

      message,

      error: null,
    };
  } catch (error) {
    return createErrorResult(
      result,

      "UNKNOWN_ERROR",

      error instanceof Error
        ? error.message
        : "Unable to calculate delivery.",
    );
  }
}

// ==========================================
// GET DELIVERY OPTIONS
// ==========================================

export async function getDeliveryOptions(
  input: DeliveryCalculationInput,
): Promise<DeliveryOption[]> {
  const result = await calculateDelivery(
    input,
  );

  return result.availableMethods;
}

// ==========================================
// GET DELIVERY CHARGE
// ==========================================

export async function getDeliveryCharge(
  input: DeliveryCalculationInput,
): Promise<number | null> {
  const result =
    await calculateDelivery(input);

  return result.deliveryCharge;
}

// ==========================================
// GET FREE DELIVERY INFORMATION
// ==========================================

export async function getFreeDeliveryInfo(
  input: DeliveryCalculationInput,
): Promise<FreeDeliveryInfo> {
  const result =
    await calculateDelivery(input);

  return result.freeDelivery;
}

// ==========================================
// GET ESTIMATED DELIVERY
// ==========================================

export async function getDeliveryEstimate(
  input: DeliveryCalculationInput,
): Promise<DeliveryEstimate | null> {
  const result =
    await calculateDelivery(input);

  return result.estimatedDelivery;
}

// ==========================================
// CHECK DELIVERY CONFIRMED
// ==========================================

export async function isDeliveryConfirmed(
  input: DeliveryCalculationInput,
): Promise<boolean> {
  const result =
    await calculateDelivery(input);

  return (
    result.success &&
    result.status === "available" &&
    result.pincodeVerified
  );
}

// ==========================================
// CHECK FREE DELIVERY
// ==========================================

export async function isFreeDeliveryAvailable(
  input: DeliveryCalculationInput,
): Promise<boolean> {
  const result =
    await calculateDelivery(input);

  return (
    result.success &&
    result.status !== "not-required" &&
    result.isFreeDelivery
  );
}

// ==========================================
// GET ORDER TOTAL
// ==========================================

export async function calculateOrderTotal(
  input: DeliveryCalculationInput,
): Promise<number | null> {
  const result =
    await calculateDelivery(input);

  return result.totalAmount;
}

// ==========================================
// GET DELIVERY SUMMARY
// ==========================================

export async function getDeliverySummary(
  input: DeliveryCalculationInput,
): Promise<DeliverySummary> {
  const result =
    await calculateDelivery(input);

  return {
    subtotal: result.subtotal,

    couponDiscount:
      result.couponDiscount,

    netSubtotal: result.netSubtotal,

    deliveryCharge:
      result.deliveryCharge,

    deliveryDiscount:
      result.deliveryDiscount,

    codCharge: result.codCharge,

    taxAmount: result.taxAmount,

    totalAmount: result.totalAmount,

    isFreeDelivery: result.isFreeDelivery,
  };
}

// ==========================================
// DELIVERY SERVICE
// ==========================================

export const deliveryService = {
  // Main calculation

  calculateDelivery,

  // Pincode management

  checkPincode,

  // Delivery methods

  getDeliveryOptions,

  getDeliveryCharge,

  getDeliveryEstimate,

  isDeliveryConfirmed,

  // Free delivery

  getFreeDeliveryInfo,

  isFreeDeliveryAvailable,

  // Order management

  calculateOrderTotal,

  getDeliverySummary,
} satisfies DeliveryServiceContract & {
  getDeliveryCharge: typeof getDeliveryCharge;

  getDeliveryEstimate: typeof getDeliveryEstimate;

  isDeliveryConfirmed: typeof isDeliveryConfirmed;

  getFreeDeliveryInfo: typeof getFreeDeliveryInfo;

  isFreeDeliveryAvailable:
    typeof isFreeDeliveryAvailable;

  calculateOrderTotal: typeof calculateOrderTotal;

  getDeliverySummary: typeof getDeliverySummary;
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default deliveryService;