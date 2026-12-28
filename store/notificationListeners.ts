import {
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";

import {
  loginSuccess,
  registerSuccess,
} from "./slices/authSlice";

import {
  addNotification,
} from "./slices/notificationSlice";

import {
  addOrder,
  syncConfirmedOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  updateShippingDetails,
  cancelOrder,
  cancelCustomerOrder,
  requestOrderReturn,
  requestCustomerReturn,
  updateReturnStatus,
  type OrderReduxState,
} from "./slices/orderSlice";

import type { AuthState } from "@/types/auth";

import type { Order } from "@/types/order";

import type {
  NotificationState,
  NotificationType,
  CreateNotificationPayload,
} from "@/types/notification";

// ==========================================
// RUBY WATCH — NOTIFICATION LISTENERS
// ==========================================

// ==========================================
// LISTENER STATE
// ==========================================

interface NotificationListenerState {
  auth: AuthState;

  order: OrderReduxState;

  notification: NotificationState;
}

// ==========================================
// ORDER STATUS NOTIFICATION
// ==========================================

function getOrderStatusNotification(
  order: Order,
): {
  type: NotificationType;
  title: string;
  message: string;
} {
  const orderNumber = order.orderNumber;

  switch (order.status) {
    // PENDING

    case "pending":
      return {
        type: "order",

        title: "Order Received",

        message:
          `Your order #${orderNumber} has been received.`,
      };

    // CONFIRMED

    case "confirmed":
      return {
        type: "order",

        title: "Order Confirmed",

        message:
          `Your order #${orderNumber} has been confirmed successfully.`,
      };

    // PROCESSING

    case "processing":
      return {
        type: "order",

        title: "Order Processing",

        message:
          `We are preparing your order #${orderNumber}.`,
      };

    // PACKED

    case "packed":
      return {
        type: "delivery",

        title: "Order Packed",

        message:
          `Your order #${orderNumber} has been packed and is ready for shipping.`,
      };

    // SHIPPED

    case "shipped":
      return {
        type: "delivery",

        title: "Order Shipped",

        message:
          `Your order #${orderNumber} has been shipped and is on its way.`,
      };

    // OUT FOR DELIVERY

    case "out_for_delivery":
      return {
        type: "delivery",

        title: "Out for Delivery",

        message:
          `Your order #${orderNumber} is out for delivery.`,
      };

    // DELIVERED

    case "delivered":
      return {
        type: "delivery",

        title: "Order Delivered",

        message:
          `Your order #${orderNumber} has been delivered. Thank you for shopping with Ruby Watch!`,
      };

    // CANCELLED

    case "cancelled":
      return {
        type: "order",

        title: "Order Cancelled",

        message:
          `Your order #${orderNumber} has been cancelled.`,
      };

    // RETURNED

    case "returned":
      return {
        type: "order",

        title: "Order Returned",

        message:
          `Your order #${orderNumber} has been marked as returned.`,
      };

    // DEFAULT STATUS

    default:
      return {
        type: "order",

        title: "Order Status Updated",

        message:
          `The status of your order #${orderNumber} has been updated.`,
      };
  }
}

// ==========================================
// CHECK DUPLICATE NOTIFICATION
// ==========================================

function hasNotificationEvent(
  state: NotificationListenerState,

  userId: string,

  eventKey: string,
): boolean {
  return state.notification.notifications.some(
    (notification) =>
      notification.userId === userId &&
      notification.metadata?.eventKey === eventKey,
  );
}

// ==========================================
// CREATE NOTIFICATION LISTENERS
// ==========================================

export function createNotificationListeners() {
  const listenerMiddleware =
    createListenerMiddleware<NotificationListenerState>();

  // ========================================
  // LOGIN SUCCESS NOTIFICATION
  // ========================================

  listenerMiddleware.startListening({
    actionCreator: loginSuccess,

    effect: (action, listenerApi) => {
      const user = action.payload.user;

      const currentUser =
        listenerApi.getState().auth.user;

      // Validate authenticated customer.

      if (
        !user.isActive ||
        !currentUser?.isActive ||
        currentUser.id !== user.id
      ) {
        return;
      }

      listenerApi.dispatch(
        addNotification({
          userId: user.id,

          type: "account",

          title: "Login Successful",

          message:
            `Welcome back, ${user.firstName}! You have successfully signed in to Ruby Watch.`,

          href: "/account",

          priority: "normal",
        }),
      );
    },
  });

  // ========================================
  // REGISTRATION NOTIFICATION
  // ========================================

  listenerMiddleware.startListening({
    actionCreator: registerSuccess,

    effect: (action, listenerApi) => {
      const user = action.payload;

      const state =
        listenerApi.getState();

      // Validate registration session.

      if (
        !user.isActive ||
        !state.auth.user?.isActive ||
        state.auth.user.id !== user.id
      ) {
        return;
      }

      const eventKey =
        `welcome:${user.id}`;

      // Prevent duplicate welcome notification.

      if (
        hasNotificationEvent(
          state,
          user.id,
          eventKey,
        )
      ) {
        return;
      }

      listenerApi.dispatch(
        addNotification({
          userId: user.id,

          type: "account",

          title: "Welcome to Ruby Watch!",

          message:
            `Hello ${user.firstName}! Your account has been created successfully. Explore our premium collections and enjoy shopping.`,

          href: "/products",

          priority: "normal",

          metadata: {
            eventKey,
          },
        }),
      );
    },
  });

  // ========================================
  // ORDER NOTIFICATION LISTENER
  // ========================================

  listenerMiddleware.startListening({
    matcher: isAnyOf(
      addOrder.fulfilled,

      syncConfirmedOrder.fulfilled,

      updateOrderStatus.fulfilled,

      updateOrderPaymentStatus.fulfilled,

      updateShippingDetails.fulfilled,

      cancelOrder.fulfilled,

      cancelCustomerOrder.fulfilled,

      requestOrderReturn.fulfilled,

      requestCustomerReturn.fulfilled,

      updateReturnStatus.fulfilled,
    ),

    effect: (action, listenerApi) => {
      // ====================================
      // TYPE-SAFE ACTION VALIDATION
      // ====================================

      // Explicit validation ensures TypeScript
      // recognizes action.payload and action.meta.

      if (
        !(
          addOrder.fulfilled.match(action) ||

          syncConfirmedOrder.fulfilled.match(action) ||

          updateOrderStatus.fulfilled.match(action) ||

          updateOrderPaymentStatus.fulfilled.match(action) ||

          updateShippingDetails.fulfilled.match(action) ||

          cancelOrder.fulfilled.match(action) ||

          cancelCustomerOrder.fulfilled.match(action) ||

          requestOrderReturn.fulfilled.match(action) ||

          requestCustomerReturn.fulfilled.match(action) ||

          updateReturnStatus.fulfilled.match(action)
        )
      ) {
        return;
      }

      // ====================================
      // READ REDUX STATE
      // ====================================

      const previousState =
        listenerApi.getOriginalState();

      const state =
        listenerApi.getState();

      const user = state.auth.user;

      const order = action.payload;

      // ====================================
      // VALIDATE CUSTOMER SESSION
      // ====================================

      if (
        !user?.isActive ||

        !order.userId ||

        order.userId !== user.id ||

        previousState.auth.user?.id !== user.id
      ) {
        return;
      }

      // ====================================
      // VALIDATE SUCCESSFUL ORDER ACTION
      // ====================================

      const requestId =
        action.meta.requestId;

      if (
        !previousState.order.pendingOrderRequests[
          requestId
        ] ||

        state.order.listRevision <=
          previousState.order.listRevision
      ) {
        return;
      }

      // ====================================
      // CURRENT ORDER
      // ====================================

      const currentOrder =
        state.order.orders.find(
          (item) =>
            item.id === order.id &&
            item.userId === user.id,
        );

      if (!currentOrder) {
        return;
      }

      // ====================================
      // PREVIOUS ORDER
      // ====================================

      const previousOrder =
        previousState.order.orders.find(
          (item) =>
            item.id === order.id &&
            item.userId === user.id,
        );

      // ====================================
      // CREATE NOTIFICATION HELPER
      // ====================================

      function notify(
        eventKey: string,

        payload: Omit<
          CreateNotificationPayload,
          "userId" | "metadata"
        >,
      ) {
        const latestState =
          listenerApi.getState();

        const currentUser =
          latestState.auth.user;

        // Validate current customer again.

        if (
          !currentUser?.isActive ||
          currentUser.id !== order.userId
        ) {
          return;
        }

        // Prevent duplicate notifications.

        if (
          hasNotificationEvent(
            latestState,
            currentUser.id,
            eventKey,
          )
        ) {
          return;
        }

        listenerApi.dispatch(
          addNotification({
            ...payload,

            userId: currentUser.id,

            metadata: {
              eventKey,

              orderId: order.id,

              orderNumber: order.orderNumber,
            },
          }),
        );
      }

      // ====================================
      // ORDER PLACED SUCCESSFULLY
      // ====================================

      if (
        addOrder.fulfilled.match(action) ||

        syncConfirmedOrder.fulfilled.match(action)
      ) {
        if (
          currentOrder.status !== "cancelled"
        ) {
          notify(
            `order-placed:${order.id}`,

            {
              type: "order",

              title: "Order Placed Successfully",

              message:
                `Your order #${order.orderNumber} has been placed. Thank you for shopping with Ruby Watch!`,

              href: "/account/orders",

              priority: "high",
            },
          );
        }

        // ==================================
        // VERIFIED PAYMENT SUCCESS
        // ==================================

        if (
          currentOrder.status !== "cancelled" &&
          currentOrder.paymentStatus === "paid"
        ) {
          notify(
            `payment-paid:${order.id}`,

            {
              type: "payment",

              title: "Payment Successful",

              message:
                `Payment for your order #${order.orderNumber} has been received successfully.`,

              href: "/account/orders",

              priority: "high",
            },
          );
        }

        return;
      }

      // ====================================
      // PAYMENT STATUS UPDATE
      // ====================================

      if (
        updateOrderPaymentStatus
          .fulfilled
          .match(action)
      ) {
        // Verified successful payment.

        if (
          currentOrder.paymentStatus === "paid"
        ) {
          notify(
            `payment-paid:${order.id}`,

            {
              type: "payment",

              title: "Payment Successful",

              message:
                `Payment for your order #${order.orderNumber} has been received successfully.`,

              href: "/account/orders",

              priority: "high",
            },
          );
        } else if (
          previousOrder?.paymentStatus !==
          currentOrder.paymentStatus
        ) {
          // Other verified payment status changes.

          const eventVersion =
            currentOrder.updatedAt ??
            currentOrder.createdAt;

          notify(
            `payment-status:${order.id}:${currentOrder.paymentStatus}:${eventVersion}`,

            {
              type: "payment",

              title: "Payment Status Updated",

              message:
                `The payment status for order #${order.orderNumber} has been updated.`,

              href: "/account/orders",

              priority: "normal",
            },
          );
        }

        return;
      }

      // ====================================
      // ORDER CANCELLATION
      // ====================================

      if (
        cancelOrder.fulfilled.match(action) ||

        cancelCustomerOrder.fulfilled.match(action)
      ) {
        if (
          currentOrder.status === "cancelled"
        ) {
          notify(
            `order-status:${order.id}:cancelled`,

            {
              type: "order",

              title: "Order Cancelled",

              message:
                `Your order #${order.orderNumber} has been cancelled successfully.`,

              href: "/account/orders",

              priority: "high",
            },
          );
        }

        return;
      }

      // ====================================
      // RETURN REQUEST
      // ====================================

      if (
        requestOrderReturn
          .fulfilled
          .match(action) ||

        requestCustomerReturn
          .fulfilled
          .match(action)
      ) {
        const returnCount =
          currentOrder.returnRequests.length;

        const previousReturnCount =
          previousOrder?.returnRequests.length ?? 0;

        if (
          returnCount > previousReturnCount
        ) {
          notify(
            `return-request:${order.id}:${returnCount}`,

            {
              type: "order",

              title: "Return Request Submitted",

              message:
                `Your return request for order #${order.orderNumber} has been submitted successfully.`,

              href: "/account/orders",

              priority: "high",
            },
          );
        }

        return;
      }

      // ====================================
      // RETURN STATUS UPDATE
      // ====================================

      if (
        updateReturnStatus
          .fulfilled
          .match(action)
      ) {
        const eventVersion =
          currentOrder.updatedAt ??
          currentOrder.createdAt;

        notify(
          `return-status:${order.id}:${eventVersion}`,

          {
            type: "order",

            title: "Return Status Updated",

            message:
              `The return request for your order #${order.orderNumber} has been updated.`,

            href: "/account/orders",

            priority: "normal",
          },
        );

        return;
      }

      // ====================================
      // ORDER AND SHIPPING STATUS
      // ====================================

      if (
        updateOrderStatus
          .fulfilled
          .match(action) ||

        updateShippingDetails
          .fulfilled
          .match(action)
      ) {
        // Avoid notification if status is unchanged.

        if (
          previousOrder?.status ===
          currentOrder.status
        ) {
          return;
        }

        const notification =
          getOrderStatusNotification(
            currentOrder,
          );

        notify(
          `order-status:${order.id}:${currentOrder.status}`,

          {
            ...notification,

            href: "/account/orders",

            priority:
              currentOrder.status === "delivered" ||

              currentOrder.status === "cancelled" ||

              currentOrder.status === "out_for_delivery"

                ? "high"
                : "normal",
          },
        );
      }
    },
  });

  // ========================================
  // RETURN MIDDLEWARE
  // ========================================

  return listenerMiddleware;
}