"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import CheckoutPage, {
  type CheckoutPageProps,
  type CheckoutOrderRequest,
  type CheckoutOrderResponse,
  type ConfirmedCheckoutOrder,
} from "./CheckoutPage";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  clearCart,
  removeFromCart,
  setCartError,
} from "@/store/slices/cartSlice";

import { syncConfirmedOrder } from "@/store/slices/orderSlice";

import {
  submitCheckoutOrder,
  recoverPendingCheckoutOrder,
  completeCheckoutRequest,
} from "@/services/checkout-order.service";

import { checkoutAmountsMatch } from "@/services/checkout.service";

import { isLocalMode } from "@/config/dataSource";

import {
  IS_DEMO_PAYMENT,
  ENABLED_ONLINE_METHODS,
} from "@/services/payment.service";

import type { RootState } from "@/store";
import type { CartItem } from "@/types/cart";
import type { Order } from "@/types/order";

// TYPES

export type CheckoutClientProps = Omit<
  CheckoutPageProps,
  "submitOrder" | "onOrderConfirmed"
>;

type PaymentMethod =
  CheckoutOrderRequest["paymentMethod"];

interface CartLineSnapshot {
  id: string;
  productId: string;
  variantId: string;
  selectedColor: string;
  selectedSize: string;
  addedAt: string;
  quantity: number;
}

interface SubmissionSnapshot {
  userId: string | null;
  requestId: string;
  paymentMethod: PaymentMethod;
  cartItems: CartLineSnapshot[];
  confirmedOrderId: string | null;
  cartHandled: boolean;
}

type RecoveryState =
  | {
      scope: string;
      status: "ready";
    }
  | {
      scope: string;
      status: "found";
      order: Order;
    }
  | {
      scope: string;
      status: "error";
      message: string;
    };

// CURRENT CUSTOMER

function getCurrentUserId(
  state: RootState
): string | null {
  return state.auth.isAuthenticated && state.auth.user
    ? state.auth.user.id
    : null;
}

// CART SNAPSHOT

function createCartSnapshot(
  items: CartItem[]
): CartLineSnapshot[] {
  return items.map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId ?? "",
    selectedColor: item.selectedColor ?? "",
    selectedSize: item.selectedSize ?? "",
    addedAt: item.addedAt ?? "",
    quantity: item.quantity,
  }));
}

function cartSignature(
  items: CartLineSnapshot[]
): string {
  return JSON.stringify(
    items.map((item) => JSON.stringify(item)).sort()
  );
}

function cartMatches(
  items: CartItem[],
  snapshot: CartLineSnapshot[]
): boolean {
  return (
    cartSignature(createCartSnapshot(items)) ===
    cartSignature(snapshot)
  );
}

// ERROR HANDLING

function errorMessage(
  error: unknown,
  fallback: string
): string {
  return error instanceof Error && error.message
    ? error.message
    : fallback;
}

// DEMO PAYMENT CHECK

function hasDemoPayment(
  value: Order | ConfirmedCheckoutOrder
): boolean {
  return (
    value.isDemoOrder === true ||
    value.paymentMode === "demo" ||
    value.demoPayment != null ||
    Boolean(value.transactionId?.startsWith("demo_"))
  );
}

// ORDER CONFIRMATION VALIDATION

function validConfirmation(
  result: ConfirmedCheckoutOrder,
  method: PaymentMethod,
  total: number
): boolean {
  if (
    !result.orderId?.trim() ||
    !checkoutAmountsMatch(result.totalAmount, total)
  ) {
    return false;
  }

  if (method === "cod") {
    return (
      result.paymentStatus === "pending" &&
      !hasDemoPayment(result)
    );
  }

  if (hasDemoPayment(result)) {
    const demo = result.demoPayment;

    return (
      isLocalMode &&
      IS_DEMO_PAYMENT &&
      ENABLED_ONLINE_METHODS.includes(method) &&
      result.isDemoOrder === true &&
      result.paymentMode === "demo" &&
      result.paymentStatus === "pending" &&
      demo != null &&
      demo.mode === "demo" &&
      demo.provider === "demo" &&
      demo.status === "authorized" &&
      demo.method === method &&
      demo.currency === "INR" &&
      result.transactionId?.startsWith("demo_") === true &&
      demo.transactionId === result.transactionId &&
      demo.referenceId?.startsWith("demo_ref_") === true &&
      checkoutAmountsMatch(demo.amount, total)
    );
  }

  return (
    result.paymentStatus === "paid" &&
    Boolean(result.transactionId?.trim())
  );
}

// SAVED ORDER VERIFICATION

function savedOrderMatches(
  order: Order,
  confirmation: ConfirmedCheckoutOrder,
  submission: SubmissionSnapshot
): boolean {
  if (
    order.id !== confirmation.orderId ||
    (order.userId ?? null) !== submission.userId ||
    order.status === "cancelled" ||
    order.paymentMethod !== submission.paymentMethod ||
    order.paymentStatus !== confirmation.paymentStatus ||
    !checkoutAmountsMatch(
      order.summary.totalAmount,
      confirmation.totalAmount
    )
  ) {
    return false;
  }

  if (
    hasDemoPayment(order) !==
    hasDemoPayment(confirmation)
  ) {
    return false;
  }

  if (hasDemoPayment(confirmation)) {
    const demo = order.demoPayment;
    const expected = confirmation.demoPayment;

    return (
      demo != null &&
      expected != null &&
      order.isDemoOrder === true &&
      order.paymentMode === "demo" &&
      order.transactionId === confirmation.transactionId &&
      demo.transactionId === expected.transactionId &&
      demo.referenceId === expected.referenceId &&
      demo.status === "authorized" &&
      demo.provider === "demo" &&
      demo.mode === "demo" &&
      demo.method === submission.paymentMethod &&
      demo.currency === "INR" &&
      checkoutAmountsMatch(
        demo.amount,
        confirmation.totalAmount
      )
    );
  }

  return (
    submission.paymentMethod === "cod" ||
    order.transactionId === confirmation.transactionId
  );
}

// SHARED STYLES

const panel =
  "flex min-h-[55vh] items-center justify-center bg-[#F5F1EC] px-5 py-12";

const card =
  "w-full max-w-lg rounded-xl border border-[#DED9D3] bg-white p-8 text-center shadow-sm";

const button =
  "mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-[#800020] px-6 py-3 text-sm font-medium text-white hover:bg-[#590016] disabled:opacity-50";

const cartLink =
  "mt-4 inline-block text-sm font-medium text-[#800020] hover:underline";

// LOADING COMPONENT

function RecoveryLoading() {
  return (
    <section
      className={panel}
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <Loader2
          className="mx-auto animate-spin text-[#800020]"
          size={36}
        />

        <h2 className="mt-5 font-serif text-2xl">
          Preparing Checkout
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Checking your previous checkout request.
        </p>
      </div>
    </section>
  );
}

// ERROR COMPONENT

function RecoveryError({
  message,
  cartHref,
  onRetry,
}: {
  message: string;
  cartHref: string;
  onRetry: () => void;
}) {
  return (
    <section className={panel}>
      <div className={card} role="alert">
        <AlertCircle
          size={40}
          className="mx-auto text-[#800020]"
        />

        <h2 className="mt-5 font-serif text-2xl">
          Checkout Verification Required
        </h2>

        <p className="mt-3 text-sm text-gray-600">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className={button}
        >
          <RefreshCw size={16} />
          Try Again
        </button>

        <Link
          href={cartHref}
          className={cartLink}
        >
          Return to Cart
        </Link>
      </div>
    </section>
  );
}

// RECOVERED ORDER

function RecoveredOrder({
  order,
  cartHref,
  onStartNewCheckout,
  busy,
}: {
  order: Order;
  cartHref: string;
  onStartNewCheckout: () => void;
  busy: boolean;
}) {
  const cancelled = order.status === "cancelled";
  const demo = hasDemoPayment(order);

  const total = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(order.summary.totalAmount);

  return (
    <section className={panel}>
      <div className={card}>

        {cancelled ? (
          <AlertCircle
            size={48}
            className="mx-auto text-[#800020]"
          />
        ) : (
          <CheckCircle2
            size={48}
            className="mx-auto text-green-600"
          />
        )}

        <h2 className="mt-5 font-serif text-3xl">
          {cancelled
            ? "Previous Order Cancelled"
            : "Your Order Already Exists"}
        </h2>

        <p className="mt-3 text-sm text-gray-600">
          {cancelled
            ? "Your previous checkout was cancelled."
            : "Your previous order was saved. Do not submit it again."}
        </p>

        {demo && (
          <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
            Demo order — no real payment was collected.
          </p>
        )}

        <div className="mt-6 space-y-3 rounded-lg bg-[#F5F1EC] p-5 text-left text-sm">

          <div className="flex justify-between gap-4">
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>

          <div className="flex justify-between gap-4">
            <span>Order Total</span>

            <strong className="text-[#800020]">
              {total}
            </strong>
          </div>

        </div>

        {!cancelled && (
          <Link
            href={
              "/checkout/success?orderId=" +
              encodeURIComponent(order.id)
            }
            className={button}
          >
            <ShoppingBag size={16} />
            View Your Order
          </Link>
        )}

        <p className="mt-5 text-xs text-gray-600">
          Your cart is preserved. Review it before
          placing a new order.
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={onStartNewCheckout}
          className={
            cancelled
              ? button
              : "mt-3 text-sm font-medium text-[#800020] underline disabled:opacity-50"
          }
        >
          {busy
            ? "Preparing..."
            : cancelled
              ? "Start New Checkout"
              : "Review Cart for New Checkout"}
        </button>

        <Link
          href={cartHref}
          className={cartLink + " block"}
        >
          Return to Cart
        </Link>

      </div>
    </section>
  );
}

// MAIN CHECKOUT CLIENT

export default function CheckoutClient(
  props: CheckoutClientProps
) {
  const router = useRouter();
  const store = useAppStore();
  const dispatch = useAppDispatch();

  const userId = useAppSelector(getCurrentUserId);

  const scope = userId
    ? "customer:" + userId
    : "guest";

  const cartHref = props.cartHref ?? "/cart";

  const submissionRef =
    useRef<SubmissionSnapshot | null>(null);

  const submittingRef = useRef(false);
  const finalizingRef = useRef(false);
  const recoveryBusyRef = useRef(false);

  const [busy, setBusy] = useState(false);

  const [recovery, setRecovery] =
    useState<RecoveryState | null>(null);

  const [attempt, setAttempt] = useState(0);

  // RECOVER PREVIOUS ORDER

  useEffect(() => {
    let cancelled = false;

    const current = () =>
      !cancelled &&
      getCurrentUserId(store.getState()) === userId;

    void (async () => {
      try {
        const order =
          await recoverPendingCheckoutOrder(
            userId ?? undefined
          );

        if (!current()) return;

        setRecovery(
          order
            ? {
                scope,
                status: "found",
                order,
              }
            : {
                scope,
                status: "ready",
              }
        );
      } catch (error) {
        if (current()) {
          setRecovery({
            scope,
            status: "error",
            message: errorMessage(
              error,
              "Unable to verify previous checkout."
            ),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [scope, userId, store, attempt]);

  // RETRY RECOVERY

  const retryRecovery = useCallback(() => {
    setRecovery(null);

    setAttempt((previous) => previous + 1);
  }, []);

  // SUBMIT ORDER

  const handleSubmitOrder = useCallback(
    async (
      request: CheckoutOrderRequest
    ): Promise<CheckoutOrderResponse> => {
      if (
        submittingRef.current ||
        finalizingRef.current
      ) {
        return {
          status: "pending",
          message: "Checkout is already processing.",
        };
      }

      const state = store.getState();

      const currentUser =
        getCurrentUserId(state);

      if (
        (request.userId ?? null) !== currentUser
      ) {
        return {
          status: "rejected",
          message: "Your customer session changed.",
        };
      }

      const snapshot =
        createCartSnapshot(request.items);

      if (!cartMatches(state.cart.items, snapshot)) {
        return {
          status: "rejected",
          message:
            "Your cart has changed. Review your order.",
        };
      }

      const previous = submissionRef.current;

      if (
        previous?.userId === currentUser &&
        previous.requestId !== request.idempotencyKey
      ) {
        return {
          status: "pending",
          message:
            "Verify your previous order before submitting a new one.",
        };
      }

      const submission: SubmissionSnapshot =
        previous?.userId === currentUser
          ? previous
          : {
              userId: currentUser,
              requestId: request.idempotencyKey,
              paymentMethod: request.paymentMethod,
              cartItems: snapshot,
              confirmedOrderId: null,
              cartHandled: false,
            };

      if (
        submission.paymentMethod !==
          request.paymentMethod ||
        cartSignature(submission.cartItems) !==
          cartSignature(snapshot)
      ) {
        return {
          status: "pending",
          message:
            "Previous checkout details changed. Verify the pending order.",
        };
      }

      submissionRef.current = submission;
      submittingRef.current = true;

      try {
        const response =
          await submitCheckoutOrder(request);

        if (
          getCurrentUserId(store.getState()) !==
            currentUser ||
          submissionRef.current !== submission
        ) {
          return {
            status: "pending",
            message:
              "Session changed. Verify your order before continuing.",
          };
        }

        if (response.status === "confirmed") {
          if (
            !validConfirmation(
              response,
              request.paymentMethod,
              request.summary.totalAmount
            )
          ) {
            return {
              status: "pending",
              message:
                "Order confirmation requires verification.",
            };
          }

          submission.confirmedOrderId =
            response.orderId;
        }

        if (response.status === "rejected") {
          submissionRef.current = null;
        }

        return response;

      } catch (error) {
        return {
          status: "pending",
          message: errorMessage(
            error,
            "Unable to verify order. Please try again."
          ),
        };
      } finally {
        submittingRef.current = false;
      }
    },
    [store]
  );

  // FINALIZE CONFIRMED ORDER

  const handleOrderConfirmed = useCallback(
    async (
      confirmation: ConfirmedCheckoutOrder
    ): Promise<void> => {
      if (finalizingRef.current) {
        throw new Error(
          "Order synchronization is already processing."
        );
      }

      const submission = submissionRef.current;

      if (
        !submission ||
        submission.confirmedOrderId !==
          confirmation.orderId
      ) {
        throw new Error(
          "Order confirmation does not match the submitted order."
        );
      }

      finalizingRef.current = true;

      try {
        if (
          getCurrentUserId(store.getState()) !==
          submission.userId
        ) {
          throw new Error(
            "Customer session changed. Your cart was preserved."
          );
        }

        const savedOrder = await dispatch(
          syncConfirmedOrder(confirmation.orderId)
        ).unwrap();

        if (
          !savedOrderMatches(
            savedOrder,
            confirmation,
            submission
          )
        ) {
          throw new Error(
            "Saved order confirmation could not be verified."
          );
        }

        const latest = store.getState();

        if (
          getCurrentUserId(latest) !==
            submission.userId ||
          latest.checkout.orderId !==
            confirmation.orderId ||
          submissionRef.current !== submission
        ) {
          throw new Error(
            "Checkout state changed. Your cart was preserved."
          );
        }

        // CART MANAGEMENT

        if (!submission.cartHandled) {
          if (latest.cart.loading) {
            throw new Error(
              "Cart update is in progress. Your order was saved; review your cart."
            );
          }

          if (
            cartMatches(
              latest.cart.items,
              submission.cartItems
            )
          ) {
            dispatch(clearCart());

          } else {
            for (
              const purchased of submission.cartItems
            ) {
              const currentItem = store
                .getState()
                .cart.items.find(
                  (item) => item.id === purchased.id
                );

              if (
                currentItem &&
                cartMatches(
                  [currentItem],
                  [purchased]
                )
              ) {
                dispatch(
                  removeFromCart(purchased.id)
                );
              }
            }

            if (
              store.getState().cart.items.length > 0
            ) {
              dispatch(
                setCartError(
                  "Order confirmed. Please review your remaining cart items."
                )
              );
            }
          }

          submission.cartHandled = true;
        }

        // COMPLETE REQUEST

        await completeCheckoutRequest(
          submission.userId ?? undefined,
          confirmation.orderId
        );

        if (
          submissionRef.current === submission
        ) {
          submissionRef.current = null;
        }

      } finally {
        finalizingRef.current = false;
      }
    },
    [dispatch, store]
  );

  // START NEW CHECKOUT

  const startNewCheckout = useCallback(async () => {
    if (
      recovery?.status !== "found" ||
      recovery.scope !== scope ||
      recoveryBusyRef.current
    ) {
      return;
    }

    recoveryBusyRef.current = true;
    setBusy(true);

    try {
      if (
        getCurrentUserId(store.getState()) !== userId
      ) {
        throw new Error("Customer session changed.");
      }

      await completeCheckoutRequest(
        userId ?? undefined,
        recovery.order.id
      );

      if (
        getCurrentUserId(store.getState()) !== userId
      ) {
        return;
      }

      submissionRef.current = null;

      setRecovery({
        scope,
        status: "ready",
      });

      if (recovery.order.status !== "cancelled") {
        router.push(cartHref);
      }

    } catch (error) {
      if (
        getCurrentUserId(store.getState()) === userId
      ) {
        setRecovery({
          scope,
          status: "error",
          message: errorMessage(
            error,
            "Unable to start new checkout."
          ),
        });
      }
    } finally {
      recoveryBusyRef.current = false;
      setBusy(false);
    }
  }, [recovery, scope, userId, store, router, cartHref]);

  // LOADING STATE

  if (!recovery || recovery.scope !== scope) {
    return <RecoveryLoading />;
  }

  // ERROR STATE

  if (recovery.status === "error") {
    return (
      <RecoveryError
        message={recovery.message}
        cartHref={cartHref}
        onRetry={retryRecovery}
      />
    );
  }

  // RECOVERED ORDER STATE

  if (recovery.status === "found") {
    return (
      <RecoveredOrder
        order={recovery.order}
        cartHref={cartHref}
        onStartNewCheckout={startNewCheckout}
        busy={busy}
      />
    );
  }

  // CHECKOUT PAGE

  return (
    <CheckoutPage
      {...props}
      enabledOnlineMethods={
        isLocalMode && IS_DEMO_PAYMENT
          ? (
              props.enabledOnlineMethods ??
              ENABLED_ONLINE_METHODS
            ).filter((method) =>
              ENABLED_ONLINE_METHODS.includes(method)
            )
          : []
      }
      submitOrder={handleSubmitOrder}
      onOrderConfirmed={handleOrderConfirmed}
    />
  );
}

export { CheckoutClient };