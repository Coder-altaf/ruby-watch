"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";

import OrderSuccess, {
  OrderSuccessSkeleton,
  isConfirmedOrderValid,
  type ConfirmedOrderSnapshot,
  type OrderSuccessProps,
} from "./OrderSuccess";

import type { OrderSummaryProduct } from "./OrderSummary";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import { resetCheckout } from "@/store/slices/checkoutSlice";

import {
  getPersistedCheckoutOrderId,
  savePersistedCheckoutOrderId,
} from "@/store/persistence";

import { orderService } from "@/services/order.service";

import { checkoutAmountsMatch } from "@/services/checkout.service";

import {
  recoverPendingCheckoutOrder,
  completeCheckoutRequest,
} from "@/services/checkout-order.service";

import type { RootState } from "@/store";

import type {
  Order,
  OrderItem,
  DemoPaymentSnapshot,
} from "@/types/order";

import type { PaymentMode } from "@/types/payment";

// TYPES

export interface OrderSuccessClientProps
  extends Omit<
    OrderSuccessProps,
    "order" | "loading" | "onContinueShopping"
  > {
  requestedOrderId?: string;
}

export type CheckoutConfirmedOrderSnapshot =
  ConfirmedOrderSnapshot & {
    paymentMode?: PaymentMode;
    isDemoOrder?: boolean;
    demoPayment?: DemoPaymentSnapshot;
  };

type OrderLookupState =
  | {
      key: string;
      status: "ready";
      order: CheckoutConfirmedOrderSnapshot;
      recovered: boolean;
    }
  | {
      key: string;
      status: "unavailable";
    }
  | {
      key: string;
      status: "error";
      message: string;
    };

interface LoadConfirmedOrderParams {
  key: string;
  userId: string | null;
  requestedOrderId?: string;
  activeOrderId: string | null;
}

// CUSTOMER AND CHECKOUT

function getCurrentUserId(
  state: RootState
): string | null {
  return state.auth.isAuthenticated && state.auth.user
    ? state.auth.user.id
    : null;
}

function getActiveOrderId(
  state: RootState
): string | null {
  return state.checkout.currentStep === "success" &&
    !state.checkout.isProcessing
    ? state.checkout.orderId
    : null;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  return error instanceof Error && error.message
    ? error.message
    : fallback;
}

// ORDER PRODUCT SNAPSHOT

function createOrderProduct(
  item: OrderItem
): OrderSummaryProduct {
  const originalTotal = roundMoney(
    item.originalPrice * item.quantity
  );

  const variant = [
    item.selectedColor,
    item.selectedSize,
  ]
    .filter(Boolean)
    .join(" / ");

  return {
    id: item.id,
    name: item.name,
    image: item.image || null,
    quantity: item.quantity,
    price: item.price,
    originalPrice: item.originalPrice,
    total: item.totalAmount,
    originalTotal,

    discount: Math.max(
      0,
      roundMoney(originalTotal - item.totalAmount)
    ),

    ...(variant ? { variant } : {}),
  };
}

// PAYMENT VERIFICATION

function hasDemoPayment(order: Order): boolean {
  return (
    order.isDemoOrder === true ||
    order.paymentMode === "demo" ||
    order.demoPayment != null ||
    Boolean(order.transactionId?.startsWith("demo_"))
  );
}

function hasValidSavedPayment(order: Order): boolean {
  if (
    order.paymentStatus !== "pending" &&
    order.paymentStatus !== "paid"
  ) {
    return false;
  }

  // CASH ON DELIVERY

  if (order.paymentMethod === "cod") {
    return !hasDemoPayment(order);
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

// CONFIRMED ORDER SNAPSHOT

export function createConfirmedOrderSnapshot(
  order: Order
): CheckoutConfirmedOrderSnapshot | null {
  if (
    order.status === "cancelled" ||
    order.status === "returned"
  ) {
    return null;
  }

  if (
    order.paymentStatus !== "pending" &&
    order.paymentStatus !== "paid"
  ) {
    return null;
  }

  if (!hasValidSavedPayment(order)) {
    return null;
  }

  const snapshot: CheckoutConfirmedOrderSnapshot = {
    status: "confirmed",

    orderId: order.id,

    orderNumber: order.orderNumber,

    transactionId: order.transactionId ?? null,

    createdAt: order.createdAt,

    paymentMethod: order.paymentMethod,

    paymentStatus: order.paymentStatus,

    ...(order.paymentMode !== undefined
      ? { paymentMode: order.paymentMode }
      : {}),

    ...(order.isDemoOrder !== undefined
      ? { isDemoOrder: order.isDemoOrder }
      : {}),

    ...(order.demoPayment
      ? { demoPayment: { ...order.demoPayment } }
      : {}),

    summary: {
      ...order.summary,
    },

    shippingAddress: {
      ...order.shippingAddress,
    },

    billingAddress: {
      ...order.billingAddress,
    },

    sameAsShipping: order.sameAsShipping,

    deliveryMethodName: order.delivery?.methodName,

    estimatedDelivery: order.estimatedDelivery,

    couponCode: order.couponCode,

    orderNotes: order.orderNotes,

    products: order.items.map(createOrderProduct),
  };

  return isConfirmedOrderValid(snapshot)
    ? snapshot
    : null;
}

// LOAD AND VERIFY SAVED ORDER

async function loadConfirmedOrder({
  key,
  userId,
  requestedOrderId,
  activeOrderId,
}: LoadConfirmedOrderParams): Promise<OrderLookupState> {
  try {
    const sessionOrderId =
      getPersistedCheckoutOrderId(userId);

    let pendingOrder: Order | null = null;

    try {
      pendingOrder = await recoverPendingCheckoutOrder(
        userId ?? undefined
      );
    } catch (error) {
      if (
        !sessionOrderId &&
        !activeOrderId &&
        !requestedOrderId?.trim()
      ) {
        throw error;
      }
    }

    const orderId =
      requestedOrderId?.trim() ||
      activeOrderId ||
      pendingOrder?.id ||
      sessionOrderId;

    if (!orderId) {
      return {
        key,
        status: "unavailable",
      };
    }

    let order: Order | null = null;

    // REGISTERED CUSTOMER

    if (userId) {
      order = await orderService.getCustomerOrder(
        userId,
        orderId
      );

    } else {
      // GUEST CUSTOMER

      const hasGuestReference =
        orderId === activeOrderId ||
        orderId === sessionOrderId ||
        orderId === pendingOrder?.id;

      if (!hasGuestReference) {
        return {
          key,
          status: "unavailable",
        };
      }

      order = await orderService.getOrderById(orderId);
    }

    // CUSTOMER OWNERSHIP VERIFICATION

    if (
      !order ||
      order.id !== orderId ||
      (order.userId ?? null) !== userId
    ) {
      return {
        key,
        status: "unavailable",
      };
    }

    const snapshot =
      createConfirmedOrderSnapshot(order);

    if (!snapshot) {
      return {
        key,
        status: "unavailable",
      };
    }

    return {
      key,
      status: "ready",
      order: snapshot,

      recovered:
        pendingOrder?.id === order.id &&
        activeOrderId !== order.id,
    };

  } catch (error) {
    return {
      key,
      status: "error",

      message: getErrorMessage(
        error,
        "Unable to verify your saved order."
      ),
    };
  }
}

// FEEDBACK COMPONENT

function Feedback({
  message,
  error = false,
  onRetry,
}: {
  message: string;
  error?: boolean;
  onRetry?: () => void;
}) {
  return (
    <div className="bg-[#F5F1EC] px-4 pt-5 sm:px-6">

      <div
        role={error ? "alert" : "status"}
        className={`mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-lg border p-4 text-sm ${
          error
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-[#D4A64E]/40 bg-white text-gray-700"
        }`}
      >

        <div className="flex items-start gap-2">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p>{message}</p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-md bg-[#800020] px-4 py-2 font-medium text-white hover:bg-[#590016]"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        )}

      </div>
    </div>
  );
}

// MAIN ORDER SUCCESS CLIENT

export default function OrderSuccessClient({
  requestedOrderId,
  ...props
}: OrderSuccessClientProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const userId =
    useAppSelector(getCurrentUserId);

  const activeOrderId =
    useAppSelector(getActiveOrderId);

  const lookupKey = JSON.stringify([
    userId,
    requestedOrderId ?? null,
    activeOrderId,
  ]);

  const [lookup, setLookup] =
    useState<OrderLookupState | null>(null);

  const [retryAttempt, setRetryAttempt] =
    useState(0);

  const [actionError, setActionError] =
    useState<string | null>(null);

  const continuingRef = useRef(false);

  // LOAD VERIFIED ORDER

  useEffect(() => {
    let cancelled = false;

    const fetchOrder = async () => {
      const result = await loadConfirmedOrder({
        key: lookupKey,
        userId,
        requestedOrderId,
        activeOrderId,
      });

      if (cancelled) return;

      const currentState = store.getState();

      if (
        getCurrentUserId(currentState) !== userId ||
        getActiveOrderId(currentState) !== activeOrderId
      ) {
        return;
      }

      setActionError(null);

      if (
        result.status === "ready" &&
        (
          result.recovered ||
          result.order.orderId === activeOrderId
        )
      ) {
        try {
          const saved =
            savePersistedCheckoutOrderId(
              userId,
              result.order.orderId
            );

          if (!saved) {
            setActionError(
              "Order verified, but the browser could not save its confirmation reference."
            );
          }
        } catch {
          setActionError(
            "Order verified, but the browser could not save its confirmation reference."
          );
        }
      }

      setLookup(result);
    };

    void fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [
    lookupKey,
    userId,
    requestedOrderId,
    activeOrderId,
    retryAttempt,
    store,
  ]);

  // RETRY

  const handleRetry = useCallback(() => {
    setLookup(null);

    setActionError(null);

    setRetryAttempt(
      (previous) => previous + 1
    );
  }, []);

  // COMPLETE SESSION AND CONTINUE SHOPPING

  const handleContinueShopping = useCallback(
    async (): Promise<void> => {
      if (
        continuingRef.current ||
        lookup?.status !== "ready" ||
        lookup.key !== lookupKey
      ) {
        return;
      }

      continuingRef.current = true;

      setActionError(null);

      try {
        const currentState = store.getState();

        if (
          getCurrentUserId(currentState) !== userId
        ) {
          throw new Error(
            "Your customer session has changed."
          );
        }

        if (currentState.order.loading) {
          throw new Error(
            "Your order is still being synchronized. Please try again."
          );
        }

        const pendingOrder =
          await recoverPendingCheckoutOrder(
            userId ?? undefined
          );

        if (
          getCurrentUserId(store.getState()) !== userId
        ) {
          throw new Error(
            "Your customer session has changed."
          );
        }

        // FINALIZE RECOVERED CHECKOUT

        if (
          pendingOrder?.id === lookup.order.orderId
        ) {
          if (
            (pendingOrder.userId ?? null) !== userId ||
            !createConfirmedOrderSnapshot(pendingOrder)
          ) {
            throw new Error(
              "Your saved order has changed. Please verify it again."
            );
          }

          const referenceSaved =
            savePersistedCheckoutOrderId(
              userId,
              pendingOrder.id
            );

          if (!referenceSaved) {
            throw new Error(
              "Unable to save your order confirmation reference."
            );
          }

          await completeCheckoutRequest(
            userId ?? undefined,
            pendingOrder.id
          );
        }

        // RESET COMPLETED CHECKOUT

        const latest = store.getState();

        if (getCurrentUserId(latest) !== userId) {
          throw new Error(
            "Your customer session has changed."
          );
        }

        if (
          latest.checkout.orderId ===
            lookup.order.orderId &&
          latest.checkout.currentStep === "success" &&
          !latest.checkout.isProcessing
        ) {
          dispatch(resetCheckout());
        }

        // Keep recovered cart items for customer review.

        router.push(props.shoppingHref ?? "/");

      } catch (error) {
        setActionError(
          getErrorMessage(
            error,
            "Unable to complete the checkout session."
          )
        );

      } finally {
        continuingRef.current = false;
      }
    },
    [
      lookup,
      lookupKey,
      userId,
      store,
      dispatch,
      router,
      props.shoppingHref,
    ]
  );

  // LOADING

  if (
    !lookup ||
    lookup.key !== lookupKey
  ) {
    return <OrderSuccessSkeleton />;
  }

  // VERIFICATION ERROR

  if (lookup.status === "error") {
    return (
      <>
        <Feedback
          error
          message={lookup.message}
          onRetry={handleRetry}
        />

        <OrderSuccess
          {...props}
          order={null}
        />
      </>
    );
  }

  // ORDER UNAVAILABLE

  if (lookup.status === "unavailable") {
    return (
      <OrderSuccess
        {...props}
        order={null}
      />
    );
  }

  // VERIFIED ORDER SUCCESS

  return (
    <>
      {lookup.order.isDemoOrder && (
        <Feedback
          message="Demo payment authorized. No real payment was collected. This is a test order."
        />
      )}

      {lookup.recovered && (
        <Feedback
          message="Your previous order has been recovered. Please review your cart before placing another order."
        />
      )}

      {actionError && (
        <Feedback
          error
          message={actionError}
        />
      )}

      <OrderSuccess
        {...props}
        key={lookup.order.orderId}
        order={lookup.order}
        onContinueShopping={() => {
          void handleContinueShopping();
        }}
      />
    </>
  );
}

export { OrderSuccessClient };