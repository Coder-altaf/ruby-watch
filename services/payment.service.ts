import type { CheckoutPaymentMethod } from "@/types/checkout";

import type {
  PaymentSettings,
  PaymentMethodConfig,
  PaymentMethodAvailability,
  PaymentValidationInput,
  PaymentValidationResult,
  PaymentRequest,
  PaymentResult,
  PaymentTransaction,
  PaymentServiceContract,
} from "@/types/payment";

// PAYMENT ENVIRONMENT

export const IS_DEMO_PAYMENT =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_PAYMENT_MODE === "demo";

export const ENABLED_ONLINE_METHODS: readonly Exclude<
  CheckoutPaymentMethod,
  "cod"
>[] = IS_DEMO_PAYMENT
  ? ["upi", "card", "netbanking", "wallet"]
  : [];

// PAYMENT METHODS

export const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: "upi",
    name: "UPI Payment",
    description: "Pay using your preferred UPI application.",
    isEnabled: IS_DEMO_PAYMENT,
    isOnline: true,
    provider: "demo",
    minimumAmount: 1,
    maximumAmount: 100000,
    additionalCharge: 0,
    requiresPincodeVerification: true,
    displayOrder: 1,
  },
  {
    id: "card",
    name: "Credit / Debit Card",
    description: "Pay using a supported credit or debit card.",
    isEnabled: IS_DEMO_PAYMENT,
    isOnline: true,
    provider: "demo",
    minimumAmount: 1,
    maximumAmount: 500000,
    additionalCharge: 0,
    requiresPincodeVerification: true,
    displayOrder: 2,
  },
  {
    id: "netbanking",
    name: "Net Banking",
    description: "Pay using internet banking.",
    isEnabled: IS_DEMO_PAYMENT,
    isOnline: true,
    provider: "demo",
    minimumAmount: 1,
    maximumAmount: 500000,
    additionalCharge: 0,
    requiresPincodeVerification: true,
    displayOrder: 3,
  },
  {
    id: "wallet",
    name: "Mobile Wallet",
    description: "Pay using a supported mobile wallet.",
    isEnabled: IS_DEMO_PAYMENT,
    isOnline: true,
    provider: "demo",
    minimumAmount: 1,
    maximumAmount: 100000,
    additionalCharge: 0,
    requiresPincodeVerification: true,
    displayOrder: 4,
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    description: "Pay when your order is delivered.",
    isEnabled: true,
    isOnline: false,
    provider: "manual",
    minimumAmount: 1,
    maximumAmount: 10000,
    additionalCharge: 0,
    requiresPincodeVerification: true,
    displayOrder: 5,
  },
];

// PAYMENT SETTINGS

export const paymentSettings: PaymentSettings = {
  isEnabled: true,
  mode: IS_DEMO_PAYMENT ? "demo" : "live",
  currency: "INR",
  currencySymbol: "₹",
  defaultMethod: "cod",
  allowOnlinePayment: IS_DEMO_PAYMENT,
  allowCashOnDelivery: true,
  allowPaymentRetry: true,
  maximumRetryAttempts: 3,
  paymentTimeout: 300000,
  methods: PAYMENT_METHODS,
};

// PAYMENT CONFIGURATION HELPERS

export function getPaymentSettings(): PaymentSettings {
  return {
    ...paymentSettings,
    methods: paymentSettings.methods.map((method) => ({
      ...method,
    })),
  };
}

export function getPaymentMethods(): PaymentMethodConfig[] {
  return PAYMENT_METHODS.map((method) => ({
    ...method,
  })).sort(
    (first, second) =>
      first.displayOrder - second.displayOrder
  );
}

export function getPaymentMethodConfig(
  method: CheckoutPaymentMethod
): PaymentMethodConfig | null {
  const config = PAYMENT_METHODS.find(
    (item) => item.id === method
  );

  return config ? { ...config } : null;
}

export function getPaymentMethodName(
  method: CheckoutPaymentMethod
): string {
  return (
    getPaymentMethodConfig(method)?.name ??
    "Unknown Payment Method"
  );
}

export function isOnlinePaymentMethod(
  method: CheckoutPaymentMethod
): boolean {
  return (
    method === "upi" ||
    method === "card" ||
    method === "netbanking" ||
    method === "wallet"
  );
}

export function isValidPaymentAmount(
  amount: number
): boolean {
  return (
    Number.isFinite(amount) &&
    amount > 0 &&
    Number.isSafeInteger(Math.round(amount * 100))
  );
}

export function normalizePaymentAmount(
  amount: number
): number {
  return Math.round(amount * 100) / 100;
}

// FAILURE RESPONSE

function failedPayment(
  message: string
): PaymentResult {
  return {
    success: false,
    mode: paymentSettings.mode,
    status: "failed",
    transaction: null,
    message,
  };
}

// PAYMENT VALIDATION

export function validatePayment(
  input: PaymentValidationInput
): PaymentValidationResult {
  if (!paymentSettings.isEnabled) {
    return {
      valid: false,
      message: "Payment is currently disabled.",
    };
  }

  if (!input.method) {
    return {
      valid: false,
      message: "Please select a payment method.",
    };
  }

  const config = getPaymentMethodConfig(input.method);

  if (!config || !config.isEnabled) {
    return {
      valid: false,
      message: "Selected payment method is unavailable.",
    };
  }

  if (!isValidPaymentAmount(input.amount)) {
    return {
      valid: false,
      message: "Invalid payment amount.",
    };
  }

  const amount = normalizePaymentAmount(input.amount);

  // CURRENCY VALIDATION

  if (
    input.currency &&
    input.currency.toUpperCase() !== paymentSettings.currency
  ) {
    return {
      valid: false,
      message: "Unsupported payment currency.",
    };
  }

  // MINIMUM AMOUNT

  if (amount < config.minimumAmount) {
    return {
      valid: false,
      message: `Minimum payment amount is ₹${config.minimumAmount}.`,
    };
  }

  // MAXIMUM AMOUNT NULL CHECK

  if (
    config.maximumAmount !== null &&
    amount > config.maximumAmount
  ) {
    return {
      valid: false,
      message: `Maximum payment amount is ₹${config.maximumAmount}.`,
    };
  }

  // PINCODE VERIFICATION

  if (
    config.requiresPincodeVerification &&
    (
      !input.pincode ||
      !/^[1-9]\d{5}$/.test(input.pincode.trim()) ||
      input.isPincodeVerified !== true
    )
  ) {
    return {
      valid: false,
      message: "Please verify your delivery pincode.",
    };
  }

  // DELIVERY CONFIRMATION

  if (input.isDeliveryConfirmed !== true) {
    return {
      valid: false,
      message: "Please confirm your delivery details.",
    };
  }

  // CASH ON DELIVERY

  if (input.method === "cod") {
    if (!paymentSettings.allowCashOnDelivery) {
      return {
        valid: false,
        message: "Cash on Delivery is disabled.",
      };
    }

    if (input.cashOnDeliveryAvailable !== true) {
      return {
        valid: false,
        message:
          "Cash on Delivery is unavailable for your delivery selection.",
      };
    }
  }

  // ONLINE PAYMENT

  if (
    config.isOnline &&
    (
      !paymentSettings.allowOnlinePayment ||
      !IS_DEMO_PAYMENT
    )
  ) {
    return {
      valid: false,
      message: "Online payment gateway is not configured.",
    };
  }

  return {
    valid: true,
    message: "Payment method validated successfully.",
  };
}

// AVAILABLE METHODS

export function getAvailableMethods(
  input: PaymentValidationInput
): PaymentMethodAvailability[] {
  return getPaymentMethods().map((method) => {
    const validation = validatePayment({
      ...input,
      method: method.id,
    });

    return {
      method: method.id,

      isEnabled: method.isEnabled,

      isAvailable: validation.valid,

      isOnline: method.isOnline,

      additionalCharge: method.additionalCharge,

      ...(!validation.valid
        ? { reason: validation.message }
        : {}),
    };
  });
}

// TRANSACTION IDENTIFIER

function generatePaymentId(
  prefix: string
): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

// CREATE TRANSACTION

function createPaymentTransaction(
  request: PaymentRequest,
  config: PaymentMethodConfig
): PaymentTransaction {
  const timestamp = new Date().toISOString();

  return {
    id: generatePaymentId(
      config.isOnline ? "demo" : "cod"
    ),

    orderId: request.orderId,

    method: request.method,

    provider: config.provider,

    mode: paymentSettings.mode,

    status: "pending",

    amount: normalizePaymentAmount(request.amount),

    currency: request.currency.toUpperCase(),

    createdAt: timestamp,

    updatedAt: timestamp,
  };
}

// INITIATE PAYMENT

export async function initiatePayment(
  request: PaymentRequest
): Promise<PaymentResult> {

  if (!paymentSettings.isEnabled) {
    return failedPayment(
      "Payment is currently disabled."
    );
  }

  if (!request.orderId?.trim()) {
    return failedPayment(
      "Invalid order identifier."
    );
  }

  if (!isValidPaymentAmount(request.amount)) {
    return failedPayment(
      "Invalid payment amount."
    );
  }

  if (
    request.currency?.toUpperCase() !==
    paymentSettings.currency
  ) {
    return failedPayment(
      "Unsupported payment currency."
    );
  }

  const config = getPaymentMethodConfig(request.method);

  if (!config || !config.isEnabled) {
    return failedPayment(
      "Payment method is unavailable."
    );
  }

  const amount = normalizePaymentAmount(request.amount);

  // PAYMENT LIMIT VALIDATION

  if (
    amount < config.minimumAmount ||
    (
      config.maximumAmount !== null &&
      amount > config.maximumAmount
    )
  ) {
    return failedPayment(
      "Payment amount is outside the allowed limit."
    );
  }

  // CASH ON DELIVERY

  if (request.method === "cod") {
    if (!paymentSettings.allowCashOnDelivery) {
      return failedPayment(
        "Cash on Delivery is disabled."
      );
    }

    return {
      success: true,

      mode: paymentSettings.mode,

      status: "pending",

      transaction: createPaymentTransaction(
        request,
        config
      ),

      message:
        "COD payment initialized. Delivery eligibility must be verified before order placement.",
    };
  }

  // BLOCK UNCONFIGURED LIVE PAYMENT

  if (
    !IS_DEMO_PAYMENT ||
    !paymentSettings.allowOnlinePayment
  ) {
    return failedPayment(
      "Online payment gateway is not configured."
    );
  }

  // DEVELOPMENT-ONLY DEMO PAYMENT

  return {
    success: true,

    mode: "demo",

    status: "pending",

    transaction: createPaymentTransaction(
      request,
      config
    ),

    message:
      "Demo payment initialized successfully. No real money has been deducted.",
  };
}

// DEMO PAYMENT SIMULATION

export function simulateDemoPayment(
  transaction: PaymentTransaction,
  outcome: "success" | "failed" | "cancelled"
): PaymentResult {
  if (
    !IS_DEMO_PAYMENT ||
    transaction.mode !== "demo" ||
    transaction.provider !== "demo" ||
    !transaction.id.startsWith("demo_") ||
    !isOnlinePaymentMethod(transaction.method) ||
    transaction.status !== "pending" ||
    !isValidPaymentAmount(transaction.amount)
  ) {
    return failedPayment(
      "Invalid or unavailable demo transaction."
    );
  }

  const timestamp = new Date().toISOString();

  // CANCELLED PAYMENT

  if (outcome === "cancelled") {
    return {
      success: false,

      mode: "demo",

      status: "cancelled",

      transaction: {
        ...transaction,

        status: "cancelled",

        updatedAt: timestamp,
      },

      message: "Demo payment cancelled.",
    };
  }

  // FAILED PAYMENT

  if (outcome === "failed") {
    return {
      success: false,

      mode: "demo",

      status: "failed",

      transaction: {
        ...transaction,

        status: "failed",

        updatedAt: timestamp,
      },

      message:
        "Demo payment failed. Please try again.",
    };
  }

  // SUCCESSFUL DEMO AUTHORIZATION
  // No real payment is collected.

  return {
    success: true,

    mode: "demo",

    status: "authorized",

    transaction: {
      ...transaction,

      status: "authorized",

      referenceId: generatePaymentId("demo_ref"),

      updatedAt: timestamp,
    },

    message:
      "Demo payment authorized successfully. No real payment was processed.",
  };
}

// FORMAT PAYMENT AMOUNT

export function formatPaymentAmount(
  amount: number
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(
    Number.isFinite(amount) ? amount : 0
  );
}

// CHECK DEMO MODE

export function isDemoPaymentMode(): boolean {
  return IS_DEMO_PAYMENT;
}

// MAIN PAYMENT SERVICE

export const paymentService = {
  getSettings: getPaymentSettings,

  getMethods: getPaymentMethods,

  getMethodConfig: getPaymentMethodConfig,

  getMethodName: getPaymentMethodName,

  getAvailableMethods,

  validatePayment,

  initiatePayment,

  simulateDemoPayment,

  isOnlinePaymentMethod,

  isValidPaymentAmount,

  normalizePaymentAmount,

  formatPaymentAmount,

  isDemoPaymentMode,
} satisfies PaymentServiceContract &
  Record<string, unknown>;

export default paymentService;