"use client";

import {
  useEffect,
  useCallback,
} from "react";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectCheckoutSummary,
  selectCheckoutDelivery,
  selectCheckoutPincode,
  selectCheckoutDeliveryMethod,
  selectPaymentMethod,
  selectIsProcessing,
  selectCheckoutOrderId,
  selectIsCheckoutDeliveryConfirmed,

  setCheckoutPincode,
  setCheckoutDeliveryMethod,
  setCheckoutDeliverySelection,
  startCheckoutDeliveryQuote,
  setCheckoutDeliveryQuote,
  setCheckoutDeliveryFailure,
  clearCheckoutDeliveryQuote,
  resetCheckoutDelivery,
} from "@/store/slices/checkoutSlice";

import {
  calculateDelivery,
} from "@/services/delivery.service";

import {
  subscribeSettings,
} from "@/services/settings.service";

import type {
  CheckoutDeliverySelection,
  CheckoutDeliveryQuoteRequest,
} from "@/types/checkout";

import type {
  DeliveryMethod,
  DeliveryCalculationResult,
  DeliveryCalculationInput,
} from "@/types/delivery";

// ==========================================
// RUBY WATCH
// STEP 10.10.07.06
// SHARED REDUX DELIVERY HOOK
// ==========================================

// ==========================================
// HOOK OPTIONS
// ==========================================

export interface UseCheckoutDeliveryOptions {
  enabled?: boolean;

  autoCalculate?: boolean;

  watchSettings?: boolean;
}

// ==========================================
// REFRESH OPTIONS
// ==========================================

export interface RefreshDeliveryOptions {
  force?: boolean;
}

// ==========================================
// INTERNAL TYPES
// ==========================================

type CheckoutStore =
  ReturnType<typeof useAppStore>;

type DeliveryRequestContext = Omit<
  CheckoutDeliveryQuoteRequest,
  "requestId"
>;

interface ActiveDeliveryRequest {
  key: string;

  requestId: string;

  promise: Promise<
    DeliveryCalculationResult | null
  >;
}

interface SettingsSubscription {
  count: number;

  unsubscribe: () => void;
}

// ==========================================
// SHARED REQUEST MANAGEMENT
// ==========================================

// Multiple components using this hook
// share the same active delivery request.

const activeRequests = new WeakMap<
  CheckoutStore,
  ActiveDeliveryRequest
>();

// Track quotes calculated during the
// current application session.

const completedRequests = new WeakMap<
  CheckoutStore,
  string
>();

// Share one settings subscription
// per Redux store.

const settingsSubscriptions = new WeakMap<
  CheckoutStore,
  SettingsSubscription
>();

let requestSequence = 0;

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function roundAmount(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(
    Math.max(0, value) * 100,
  ) / 100;
}

function normalizePincode(
  pincode: string,
): string {
  return pincode.trim();
}

function sanitizePincode(
  pincode: string,
): string {
  return pincode
    .replace(/\D/g, "")
    .slice(0, 6);
}

// ==========================================
// CREATE REQUEST IDENTIFIER
// ==========================================

function createRequestId(): string {
  requestSequence += 1;

  return `delivery-${Date.now()}-${requestSequence}`;
}

// ==========================================
// BUILD DELIVERY CONTEXT
// ==========================================

function getDeliveryContext(
  store: CheckoutStore,
): DeliveryRequestContext | null {
  const state =
    store.getState();

  const checkout =
    state.checkout;

  const summary =
    checkout.summary;

  // Do not change an active order
  // or completed checkout.

  if (
    checkout.isProcessing ||
    checkout.orderId ||
    summary.totalQuantity <= 0
  ) {
    return null;
  }

  return {
    pincode:
      normalizePincode(
        checkout.delivery?.pincode ??
          checkout.shippingAddress?.pincode ??
          "",
      ),

    method:
      checkout.delivery?.selectedMethod ??
      null,

    subtotal:
      roundAmount(
        summary.subtotal,
      ),

    couponDiscount:
      roundAmount(
        summary.couponDiscount,
      ),

    taxAmount:
      roundAmount(
        summary.taxAmount,
      ),

    totalQuantity:
      summary.totalQuantity,

    paymentMethod:
      checkout.paymentMethod,
  };
}

// ==========================================
// CREATE REQUEST KEY
// ==========================================

function createRequestKey(
  context: DeliveryRequestContext,
): string {
  return JSON.stringify([
    normalizePincode(
      context.pincode,
    ),

    context.method,

    context.subtotal,

    context.couponDiscount,

    context.taxAmount,

    context.totalQuantity,

    context.paymentMethod,
  ]);
}

// ==========================================
// MATCH CURRENT DELIVERY CONTEXT
// ==========================================

function matchesDeliveryContext(
  request: CheckoutDeliveryQuoteRequest,

  context: DeliveryRequestContext,

  resolvedMethod?: DeliveryMethod | null,
): boolean {
  const requestedMethod =
    request.method ??
    resolvedMethod ??
    null;

  return (
    normalizePincode(
      request.pincode,
    ) ===
      normalizePincode(
        context.pincode,
      ) &&

    requestedMethod ===
      context.method &&

    roundAmount(
      request.subtotal,
    ) ===
      roundAmount(
        context.subtotal,
      ) &&

    roundAmount(
      request.couponDiscount,
    ) ===
      roundAmount(
        context.couponDiscount,
      ) &&

    roundAmount(
      request.taxAmount,
    ) ===
      roundAmount(
        context.taxAmount,
      ) &&

    request.totalQuantity ===
      context.totalQuantity &&

    request.paymentMethod ===
      context.paymentMethod
  );
}

// ==========================================
// GET CURRENT SESSION DELIVERY QUOTE
// ==========================================

function getCachedDeliveryQuote(
  store: CheckoutStore,

  context: DeliveryRequestContext,
): DeliveryCalculationResult | null {
  const delivery =
    store.getState().checkout.delivery;

  if (
    !delivery ||
    !delivery.result ||
    !delivery.request ||
    !delivery.requestId
  ) {
    return null;
  }

  // Never automatically trust a quote
  // restored from an earlier session.

  if (
    completedRequests.get(store) !==
    delivery.requestId
  ) {
    return null;
  }

  // Only reuse a quote calculated
  // for the exact current cart context.

  if (
    !matchesDeliveryContext(
      delivery.request,

      context,

      delivery.result.method,
    )
  ) {
    return null;
  }

  return delivery.result;
}

// ==========================================
// CONVERT REQUEST TO SERVICE INPUT
// ==========================================

function createCalculationInput(
  request: CheckoutDeliveryQuoteRequest,
): DeliveryCalculationInput {
  return {
    subtotal:
      request.subtotal,

    couponDiscount:
      request.couponDiscount,

    taxAmount:
      request.taxAmount,

    totalQuantity:
      request.totalQuantity,

    pincode:
      request.pincode,

    paymentMethod:
      request.paymentMethod,

    ...(request.method !== null
      ? {
          method: request.method,
        }
      : {}),
  };
}

// ==========================================
// CHECK ACTIVE REQUEST
// ==========================================

function isCurrentRequest(
  store: CheckoutStore,

  requestId: string,
): boolean {
  const checkout =
    store.getState().checkout;

  return (
    !checkout.isProcessing &&

    !checkout.orderId &&

    checkout.delivery?.requestId ===
      requestId &&

    checkout.delivery?.status ===
      "calculating"
  );
}

// ==========================================
// CENTRAL DELIVERY CALCULATION
// ==========================================

export async function requestCheckoutDeliveryQuote(
  store: CheckoutStore,

  options: RefreshDeliveryOptions = {},
): Promise<DeliveryCalculationResult | null> {
  const {
    force = false,
  } = options;

  // ========================================
  // GET LATEST CHECKOUT STATE
  // ========================================

  const context =
    getDeliveryContext(store);

  if (!context) {
    return null;
  }

  const key =
    createRequestKey(context);

  // ========================================
  // PREVENT DUPLICATE CALCULATIONS
  // ========================================

  const activeRequest =
    activeRequests.get(store);

  if (
    activeRequest &&
    activeRequest.key === key &&
    isCurrentRequest(
      store,

      activeRequest.requestId,
    )
  ) {
    return activeRequest.promise;
  }

  // ========================================
  // REUSE CURRENT VALID QUOTE
  // ========================================

  if (!force) {
    const cachedResult =
      getCachedDeliveryQuote(
        store,

        context,
      );

    if (cachedResult) {
      return cachedResult;
    }
  }

  // ========================================
  // CREATE NEW REQUEST
  // ========================================

  const requestId =
    createRequestId();

  const request: CheckoutDeliveryQuoteRequest = {
    ...context,

    requestId,
  };

  // ========================================
  // INITIALIZE REDUX DELIVERY REQUEST
  // ========================================

  store.dispatch(
    startCheckoutDeliveryQuote(
      request,
    ),
  );

  // The reducer can reject a request
  // if its cart context is outdated.

  if (
    !isCurrentRequest(
      store,

      requestId,
    )
  ) {
    return null;
  }

  // ========================================
  // CALCULATE DELIVERY
  // ========================================

  const promise =
    Promise.resolve()
      .then(() =>
        calculateDelivery(
          createCalculationInput(
            request,
          ),
        ),
      )
      .then((result) => {
        // ==================================
        // PREVENT STALE RESULTS
        // ==================================

        if (
          !isCurrentRequest(
            store,

            requestId,
          )
        ) {
          return null;
        }

        // Mark this result as calculated
        // during the current session.

        completedRequests.set(
          store,

          requestId,
        );

        // ==================================
        // UPDATE REDUX DELIVERY QUOTE
        // ==================================

        store.dispatch(
          setCheckoutDeliveryQuote({
            requestId,

            paymentMethod:
              request.paymentMethod,

            totalQuantity:
              request.totalQuantity,

            result,
          }),
        );

        // ==================================
        // VERIFY REDUX ACCEPTED RESULT
        // ==================================

        const delivery =
          store.getState()
            .checkout.delivery;

        if (
          delivery?.requestId !==
            requestId ||

          !delivery.result
        ) {
          if (
            completedRequests.get(store) ===
            requestId
          ) {
            completedRequests.delete(
              store,
            );
          }

          return null;
        }

        return delivery.result;
      })
      .catch((error: unknown) => {
        // Ignore errors from cancelled
        // or outdated requests.

        if (
          !isCurrentRequest(
            store,

            requestId,
          )
        ) {
          return null;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to calculate delivery. Please try again.";

        store.dispatch(
          setCheckoutDeliveryFailure({
            requestId,

            message,
          }),
        );

        return null;
      })
      .finally(() => {
        // Do not remove a newer request.

        const current =
          activeRequests.get(store);

        if (
          current?.requestId ===
          requestId
        ) {
          activeRequests.delete(
            store,
          );
        }
      });

  // ========================================
  // REGISTER ACTIVE REQUEST
  // ========================================

  activeRequests.set(
    store,

    {
      key,

      requestId,

      promise,
    },
  );

  return promise;
}

// ==========================================
// SHARED SETTINGS SUBSCRIPTION
// ==========================================

function registerSettingsSubscription(
  store: CheckoutStore,
): () => void {
  const existing =
    settingsSubscriptions.get(store);

  // Another component already has
  // an active settings subscription.

  if (existing) {
    existing.count += 1;
  } else {
    const unsubscribe =
      subscribeSettings(() => {
        const checkout =
          store.getState().checkout;

        if (
          checkout.isProcessing ||
          checkout.orderId
        ) {
          return;
        }

        // Settings changes invalidate
        // old delivery charges.

        completedRequests.delete(
          store,
        );

        store.dispatch(
          clearCheckoutDeliveryQuote(),
        );

        // Recalculate using updated settings.

        void requestCheckoutDeliveryQuote(
          store,

          {
            force: true,
          },
        );
      });

    settingsSubscriptions.set(
      store,

      {
        count: 1,

        unsubscribe,
      },
    );
  }

  // ========================================
  // SUBSCRIPTION CLEANUP
  // ========================================

  return () => {
    const current =
      settingsSubscriptions.get(store);

    if (!current) {
      return;
    }

    current.count -= 1;

    if (current.count <= 0) {
      current.unsubscribe();

      settingsSubscriptions.delete(
        store,
      );
    }
  };
}

// ==========================================
// MAIN REDUX DELIVERY HOOK
// ==========================================

export function useCheckoutDelivery({
  enabled = true,

  autoCalculate = true,

  watchSettings = true,
}: UseCheckoutDeliveryOptions = {}) {
  // ========================================
  // REDUX STORE
  // ========================================

  const store =
    useAppStore();

  const dispatch =
    useAppDispatch();

  // ========================================
  // REDUX SUMMARY
  // ========================================

  const summary =
    useAppSelector(
      selectCheckoutSummary,
    );

  // ========================================
  // REDUX DELIVERY STATE
  // ========================================

  const delivery =
    useAppSelector(
      selectCheckoutDelivery,
    );

  const pincode =
    useAppSelector(
      selectCheckoutPincode,
    );

  const selectedMethod =
    useAppSelector(
      selectCheckoutDeliveryMethod,
    );

  // ========================================
  // PAYMENT AND ORDER STATE
  // ========================================

  const paymentMethod =
    useAppSelector(
      selectPaymentMethod,
    );

  const isProcessing =
    useAppSelector(
      selectIsProcessing,
    );

  const orderId =
    useAppSelector(
      selectCheckoutOrderId,
    );

  const isConfirmedInRedux =
    useAppSelector(
      selectIsCheckoutDeliveryConfirmed,
    );

  // ========================================
  // COMPONENT STATUS
  // ========================================

  const isEmpty =
    summary.totalQuantity <= 0;

  const isLocked =
    isProcessing ||
    Boolean(orderId);

  // ========================================
  // CURRENT DELIVERY CONTEXT
  // ========================================

  const context: DeliveryRequestContext = {
    pincode:
      normalizePincode(
        pincode,
      ),

    method:
      selectedMethod,

    subtotal:
      roundAmount(
        summary.subtotal,
      ),

    couponDiscount:
      roundAmount(
        summary.couponDiscount,
      ),

    taxAmount:
      roundAmount(
        summary.taxAmount,
      ),

    totalQuantity:
      summary.totalQuantity,

    paymentMethod,
  };

  const requestKey =
    createRequestKey(context);

  // ========================================
  // CHECK CURRENT RESULT
  // ========================================

  const hasCurrentResult =
    Boolean(
      delivery.result &&

      delivery.request &&

      delivery.requestId &&

      completedRequests.get(store) ===
        delivery.requestId &&

      matchesDeliveryContext(
        delivery.request,

        context,

        delivery.result.method,
      ),
    );

  const deliveryResult =
    hasCurrentResult
      ? delivery.result
      : null;

  // ========================================
  // AUTO DELIVERY CALCULATION
  // ========================================

  useEffect(() => {
    if (
      !enabled ||
      !autoCalculate ||
      isEmpty ||
      isLocked
    ) {
      return;
    }

    // Every component shares the
    // same request for this context.

    if (requestKey) {
      void requestCheckoutDeliveryQuote(
        store,
      );
    }
  }, [
    store,

    enabled,

    autoCalculate,

    requestKey,

    isEmpty,

    isLocked,
  ]);

  // ========================================
  // WATCH SETTINGS CHANGES
  // ========================================

  useEffect(() => {
    if (
      !enabled ||
      !watchSettings
    ) {
      return;
    }

    return registerSettingsSubscription(
      store,
    );
  }, [
    store,

    enabled,

    watchSettings,
  ]);

  // ========================================
  // SET DELIVERY PINCODE
  // ========================================

  const setPincode =
    useCallback(
      (value: string) => {
        dispatch(
          setCheckoutPincode(
            sanitizePincode(value),
          ),
        );
      },

      [dispatch],
    );

  // ========================================
  // SET DELIVERY METHOD
  // ========================================

  const setDeliveryMethod =
    useCallback(
      (
        method: DeliveryMethod | null,
      ) => {
        dispatch(
          setCheckoutDeliveryMethod(
            method,
          ),
        );
      },

      [dispatch],
    );

  // ========================================
  // SET COMPLETE DELIVERY SELECTION
  // ========================================

  const setDeliverySelection =
    useCallback(
      (
        selection: CheckoutDeliverySelection,
      ) => {
        dispatch(
          setCheckoutDeliverySelection({
            pincode:
              sanitizePincode(
                selection.pincode,
              ),

            selectedMethod:
              selection.selectedMethod,
          }),
        );
      },

      [dispatch],
    );

  // ========================================
  // MANUAL DELIVERY REFRESH
  // ========================================

  const refreshDelivery =
    useCallback(
      (
        options: RefreshDeliveryOptions = {
          force: true,
        },
      ) => {
        return requestCheckoutDeliveryQuote(
          store,

          options,
        );
      },

      [store],
    );

  // ========================================
  // CLEAR CURRENT DELIVERY QUOTE
  // ========================================

  const clearDeliveryQuote =
    useCallback(() => {
      const checkout =
        store.getState().checkout;

      if (
        checkout.isProcessing ||
        checkout.orderId
      ) {
        return;
      }

      completedRequests.delete(
        store,
      );

      dispatch(
        clearCheckoutDeliveryQuote(),
      );
    }, [
      store,

      dispatch,
    ]);

  // ========================================
  // RESET DELIVERY SELECTION
  // ========================================

  const resetDelivery =
    useCallback(() => {
      const checkout =
        store.getState().checkout;

      if (
        checkout.isProcessing ||
        checkout.orderId
      ) {
        return;
      }

      completedRequests.delete(
        store,
      );

      dispatch(
        resetCheckoutDelivery(),
      );

      if (
        enabled &&
        autoCalculate
      ) {
        void requestCheckoutDeliveryQuote(
          store,

          {
            force: true,
          },
        );
      }
    }, [
      store,

      dispatch,

      enabled,

      autoCalculate,
    ]);

  // ========================================
  // DERIVED DELIVERY LOADING STATE
  // ========================================

  const deliveryLoading =
    enabled &&
    !isEmpty &&
    !isLocked &&
    (
      delivery.status === "calculating" ||

      (
        autoCalculate &&
        !hasCurrentResult &&
        delivery.status !== "unavailable"
      )
    );

  // ========================================
  // DERIVED DELIVERY ERROR
  // ========================================

  const deliveryError =
    deliveryLoading
      ? null
      : deliveryResult?.success === false
        ? deliveryResult.error?.message ??
          deliveryResult.message
        : delivery.error;

  // ========================================
  // CHECK DELIVERY QUOTE
  // ========================================

  const hasValidDeliveryQuote =
    Boolean(
      deliveryResult?.success &&

      (
        deliveryResult.status === "available" ||
        deliveryResult.status === "estimated"
      ) &&

      deliveryResult.deliveryCharge !== null &&

      deliveryResult.totalAmount !== null,
    );

  // ========================================
  // CHECK DELIVERY STATUS
  // ========================================

  const deliveryEstimated =
    hasValidDeliveryQuote &&
    deliveryResult?.status === "estimated";

  const deliveryUnavailable =
    !isEmpty &&
    !deliveryLoading &&
    !hasValidDeliveryQuote &&
    delivery.status === "unavailable";

  const isPincodeVerified =
    Boolean(
      deliveryResult?.pincodeVerified &&

      deliveryResult.pincodeStatus ===
        "serviceable",
    );

  const isDeliveryConfirmed =
    Boolean(
      hasValidDeliveryQuote &&

      isPincodeVerified &&

      isConfirmedInRedux,
    );

  // ========================================
  // DELIVERY CHARGES
  // ========================================

  const deliveryCharge =
    isEmpty
      ? 0
      : hasValidDeliveryQuote
        ? deliveryResult?.deliveryCharge ??
          null
        : null;

  const codCharge =
    hasValidDeliveryQuote
      ? deliveryResult?.codCharge ??
        0
      : 0;

  const totalAmount =
    isEmpty
      ? 0
      : hasValidDeliveryQuote
        ? deliveryResult?.totalAmount ??
          null
        : null;

  // ========================================
  // FREE DELIVERY INFORMATION
  // ========================================

  const freeDelivery =
    hasValidDeliveryQuote
      ? deliveryResult?.freeDelivery ??
        null
      : null;

  const isFreeDelivery =
    Boolean(
      hasValidDeliveryQuote &&

      deliveryResult?.isFreeDelivery,
    );

  // ========================================
  // DELIVERY METHODS
  // ========================================

  const availableMethods =
    deliveryResult?.availableMethods ??
    EMPTY_DELIVERY_METHODS;

  // ========================================
  // DELIVERY ESTIMATE
  // ========================================

  const estimatedDelivery =
    hasValidDeliveryQuote
      ? deliveryResult?.estimatedDelivery ??
        null
      : null;

  // ========================================
  // DELIVERY LOCATION
  // ========================================

  const location =
    deliveryResult?.location ??
    null;

  // ========================================
  // COD AVAILABILITY
  // ========================================

  const cashOnDeliveryAvailable =
    deliveryResult?.cashOnDeliveryAvailable ??
    null;

  // ========================================
  // HOOK RETURN VALUE
  // ========================================

  return {
    // Redux state.

    delivery,

    summary,

    pincode,

    selectedMethod,

    paymentMethod,

    // Delivery calculation.

    deliveryResult,

    deliveryLoading,

    deliveryError,

    deliveryStatus:
      delivery.status,

    deliveryEstimated,

    deliveryUnavailable,

    hasValidDeliveryQuote,

    // Pincode information.

    pincodeStatus:
      deliveryResult?.pincodeStatus ??
      "not-checked",

    isPincodeVerified,

    location,

    // Delivery confirmation.

    isDeliveryConfirmed,

    // Pricing.

    deliveryCharge,

    codCharge,

    totalAmount,

    // Free delivery.

    freeDelivery,

    isFreeDelivery,

    // Delivery methods.

    availableMethods,

    estimatedDelivery,

    // Cash on delivery.

    cashOnDeliveryAvailable,

    // Component status.

    isEmpty,

    isLocked,

    // Selection actions.

    setPincode,

    setDeliveryMethod,

    setDeliverySelection,

    // Delivery actions.

    refreshDelivery,

    clearDeliveryQuote,

    resetDelivery,
  };
}

// ==========================================
// STABLE EMPTY METHODS ARRAY
// ==========================================

const EMPTY_DELIVERY_METHODS: DeliveryCalculationResult[
  "availableMethods"
] = [];

// ==========================================
// HOOK RETURN TYPE
// ==========================================

export type UseCheckoutDeliveryReturn =
  ReturnType<
    typeof useCheckoutDelivery
  >;

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default useCheckoutDelivery;