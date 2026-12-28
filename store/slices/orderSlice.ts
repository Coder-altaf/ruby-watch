import {
  createSlice,
  createSelector,
  createAsyncThunk,
  isAnyOf,
  type PayloadAction,
} from "@reduxjs/toolkit";

import {
  orderService,
  type OrderShippingPayload,
  type OrderReturnStatusPayload,
} from "@/services/order.service";

import type {
  Order,
  OrderState,
  OrderStatus,
  OrderFilters,
  CancelOrderPayload,
  UpdateOrderStatusPayload,
  CreateReturnRequestPayload,
} from "@/types/order";

import type {
  CheckoutPaymentStatus,
} from "@/types/checkout";

// ==========================================
// RUBY WATCH — ORDER REDUX SLICE
// ==========================================

// ==========================================
// REDUX STATE EXTENSION
// ==========================================

export interface OrderReduxState
  extends OrderState {
  pendingOrderRequests: Record<
    string,
    true
  >;

  activeListRequestId: string | null;

  listRevision: number;

  activeListRevision: number;

  listScope: string | null;
}

// ==========================================
// THUNK CONFIGURATION
// ==========================================

interface OrderThunkConfig {
  rejectValue: string;
}

// ==========================================
// ORDER DETAILS PAYLOAD
// ==========================================

export interface FetchOrderPayload {
  orderId: string;

  userId?: string;
}

// ==========================================
// PAYMENT STATUS PAYLOAD
// ==========================================

export interface OrderPaymentStatusPayload {
  orderId: string;

  paymentStatus: CheckoutPaymentStatus;

  transactionId?: string;
}

// ==========================================
// CUSTOMER CANCELLATION PAYLOAD
// ==========================================

export interface CustomerCancelOrderPayload
  extends CancelOrderPayload {
  userId: string;
}

// ==========================================
// CUSTOMER RETURN PAYLOAD
// ==========================================

export interface CustomerReturnOrderPayload
  extends CreateReturnRequestPayload {
  userId: string;
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: OrderReduxState = {
  orders: [],

  selectedOrderId: null,

  filters: {},

  loading: false,

  error: null,

  successMessage: null,

  pendingOrderRequests: {},

  activeListRequestId: null,

  listRevision: 0,

  activeListRevision: 0,

  listScope: null,
};

// ==========================================
// ACTIVE ORDER STATUSES
// ==========================================

const activeStatuses: OrderStatus[] = [
  "pending",

  "confirmed",

  "processing",

  "packed",

  "shipped",

  "out_for_delivery",
];

// ==========================================
// ERROR MESSAGE HELPER
// ==========================================

function getErrorMessage(
  error: unknown,

  fallback: string
): string {
  if (
    error instanceof Error &&

    error.message
  ) {
    return error.message;
  }

  if (
    typeof error === "string" &&

    error.trim()
  ) {
    return error;
  }

  return fallback;
}

// ==========================================
// CLEAR STATE MESSAGES
// ==========================================

function clearMessages(
  state: OrderState
): void {
  state.error = null;

  state.successMessage = null;
}

// ==========================================
// NORMALIZE ORDER RECORDS
// ==========================================

function normalizeOrders(
  orders: Order[]
): Order[] {
  const uniqueOrders =
    new Map<string, Order>();

  for (const order of orders) {
    if (!order.id?.trim()) {
      continue;
    }

    uniqueOrders.set(
      order.id,

      order
    );
  }

  return Array.from(
    uniqueOrders.values()
  ).sort(
    (first, second) =>
      second.createdAt.localeCompare(
        first.createdAt
      )
  );
}

// ==========================================
// REPLACE ORDER CACHE
// ==========================================

function replaceOrderCache(
  state: OrderReduxState,

  orders: Order[]
): void {
  const visibleOrders =
    state.listScope?.startsWith(
      "customer:"
    )

      ? orders.filter(
          (order) =>
            `customer:${order.userId}` ===
            state.listScope
        )

      : orders;

  state.orders =
    normalizeOrders(
      visibleOrders
    );

  state.listRevision += 1;

  if (
    state.selectedOrderId &&

    !state.orders.some(
      (order) =>
        order.id ===
        state.selectedOrderId
    )
  ) {
    state.selectedOrderId =
      null;
  }
}

// ==========================================
// CHECK WHETHER ORDER BELONGS TO CACHE
// ==========================================

function belongsToCurrentScope(
  state: OrderReduxState,

  order: Order
): boolean {
  if (
    state.listScope?.startsWith(
      "customer:"
    )
  ) {
    return (
      state.listScope ===
      `customer:${order.userId}`
    );
  }

  return true;
}

// ==========================================
// UPSERT CONFIRMED ORDER
// ==========================================

function upsertOrderCache(
  state: OrderReduxState,

  order: Order
): boolean {
  if (
    !belongsToCurrentScope(
      state,
      order
    )
  ) {
    return false;
  }

  const index =
    state.orders.findIndex(
      (record) =>
        record.id === order.id
    );

  // Prevent an older response from
  // overwriting newer order information.

  if (index !== -1) {
    const existingOrder =
      state.orders[index];

    const existingTimestamp =
      existingOrder.updatedAt ??
      existingOrder.createdAt;

    const incomingTimestamp =
      order.updatedAt ??
      order.createdAt;

    if (
      incomingTimestamp <
      existingTimestamp
    ) {
      return false;
    }

    state.orders[index] =
      order;
  } else {
    state.orders.unshift(
      order
    );
  }

  state.orders =
    normalizeOrders(
      state.orders
    );

  state.listRevision += 1;

  return true;
}

// ==========================================
// START ASYNC REQUEST
// ==========================================

function startRequest(
  state: OrderReduxState,

  requestId: string
): void {
  state.pendingOrderRequests[
    requestId
  ] = true;

  state.loading = true;

  clearMessages(state);
}

// ==========================================
// COMPLETE ASYNC REQUEST
// ==========================================

function finishRequest(
  state: OrderReduxState,

  requestId: string
): boolean {
  if (
    !state.pendingOrderRequests[
      requestId
    ]
  ) {
    return false;
  }

  delete state.pendingOrderRequests[
    requestId
  ];

  state.loading =
    Object.keys(
      state.pendingOrderRequests
    ).length > 0;

  return true;
}

// ==========================================
// FETCH CUSTOMER ORDERS
// ==========================================

export const fetchOrders =
  createAsyncThunk<
    Order[],

    string,

    OrderThunkConfig
  >(
    "order/fetchOrders",

    async (
      userId,
      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .getOrdersByUserId(
            userId
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to load your orders."
          )
        );
      }
    }
  );

// ==========================================
// FETCH ALL ORDERS
// LOCAL ADMIN MANAGEMENT
// ==========================================

export const fetchAllOrders =
  createAsyncThunk<
    Order[],

    void,

    OrderThunkConfig
  >(
    "order/fetchAllOrders",

    async (
      _,
      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .getAllOrders();
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to load orders."
          )
        );
      }
    }
  );

// ==========================================
// FETCH SINGLE ORDER
// ==========================================

export const fetchOrderById =
  createAsyncThunk<
    Order,

    FetchOrderPayload,

    OrderThunkConfig
  >(
    "order/fetchOrderById",

    async (
      {
        orderId,
        userId,
      },

      { rejectWithValue }
    ) => {
      try {
        const order =
          userId

            ? await orderService
                .getCustomerOrder(
                  userId,

                  orderId
                )

            : await orderService
                .getOrderById(
                  orderId
                );

        if (!order) {
          return rejectWithValue(
            "Order not found."
          );
        }

        return order;
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to load order details."
          )
        );
      }
    }
  );

// ==========================================
// SYNCHRONIZE CREATED ORDER
// ==========================================

export const addOrder =
  createAsyncThunk<
    Order,

    Order,

    OrderThunkConfig
  >(
    "order/addOrder",

    async (
      order,
      { rejectWithValue }
    ) => {
      try {
        // Checkout service must save
        // the order before Redux accepts it.

        const savedOrder =
          await orderService
            .getOrderById(
              order.id
            );

        if (
          !savedOrder ||

          savedOrder.orderNumber !==
            order.orderNumber
        ) {
          return rejectWithValue(
            "Order has not been confirmed by the order service."
          );
        }

        return savedOrder;
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to synchronize the order."
          )
        );
      }
    }
  );

// ==========================================
// SYNC CONFIRMED CHECKOUT ORDER
// ==========================================

export const syncConfirmedOrder =
  createAsyncThunk<
    Order,

    string,

    OrderThunkConfig
  >(
    "order/syncConfirmedOrder",

    async (
      orderId,

      { rejectWithValue }
    ) => {
      try {
        const order =
          await orderService
            .getOrderById(
              orderId
            );

        if (!order) {
          return rejectWithValue(
            "Confirmed order could not be found."
          );
        }

        if (
          order.status ===
            "cancelled"
        ) {
          return rejectWithValue(
            "This order has been cancelled."
          );
        }

        return order;
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to synchronize the confirmed order."
          )
        );
      }
    }
  );

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

export const updateOrderStatus =
  createAsyncThunk<
    Order,

    UpdateOrderStatusPayload,

    OrderThunkConfig
  >(
    "order/updateOrderStatus",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .updateOrderStatus(
            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to update order status."
          )
        );
      }
    }
  );

// ==========================================
// SYNCHRONIZE PAYMENT STATUS
// ==========================================

export const updateOrderPaymentStatus =
  createAsyncThunk<
    Order,

    OrderPaymentStatusPayload,

    OrderThunkConfig
  >(
    "order/updateOrderPaymentStatus",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        const order =
          await orderService
            .getOrderById(
              payload.orderId
            );

        if (!order) {
          return rejectWithValue(
            "Order not found."
          );
        }

        // Never declare an order paid
        // through an unverified frontend action.

        if (
          order.paymentStatus !==
            payload.paymentStatus
        ) {
          return rejectWithValue(
            "Payment status must be verified by the payment service."
          );
        }

        if (
          payload.transactionId &&

          order.transactionId !==
            payload.transactionId
        ) {
          return rejectWithValue(
            "Payment transaction could not be verified."
          );
        }

        return order;
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to synchronize payment status."
          )
        );
      }
    }
  );

// ==========================================
// UPDATE SHIPPING DETAILS
// ==========================================

export const updateShippingDetails =
  createAsyncThunk<
    Order,

    OrderShippingPayload,

    OrderThunkConfig
  >(
    "order/updateShippingDetails",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .updateShippingDetails(
            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to update shipping details."
          )
        );
      }
    }
  );

// ==========================================
// CANCEL ORDER
// ==========================================

export const cancelOrder =
  createAsyncThunk<
    Order,

    CancelOrderPayload,

    OrderThunkConfig
  >(
    "order/cancelOrder",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .cancelOrder(
            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to cancel the order."
          )
        );
      }
    }
  );

// ==========================================
// CANCEL CUSTOMER ORDER
// ==========================================

export const cancelCustomerOrder =
  createAsyncThunk<
    Order,

    CustomerCancelOrderPayload,

    OrderThunkConfig
  >(
    "order/cancelCustomerOrder",

    async (
      {
        userId,

        ...payload
      },

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .cancelCustomerOrder(
            userId,

            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to cancel your order."
          )
        );
      }
    }
  );

// ==========================================
// REQUEST ORDER RETURN
// ==========================================

export const requestOrderReturn =
  createAsyncThunk<
    Order,

    CreateReturnRequestPayload,

    OrderThunkConfig
  >(
    "order/requestOrderReturn",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .requestOrderReturn(
            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to submit the return request."
          )
        );
      }
    }
  );

// ==========================================
// REQUEST CUSTOMER RETURN
// ==========================================

export const requestCustomerReturn =
  createAsyncThunk<
    Order,

    CustomerReturnOrderPayload,

    OrderThunkConfig
  >(
    "order/requestCustomerReturn",

    async (
      {
        userId,

        ...payload
      },

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .requestCustomerReturn(
            userId,

            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to submit your return request."
          )
        );
      }
    }
  );

// ==========================================
// UPDATE RETURN STATUS
// ==========================================

export const updateReturnStatus =
  createAsyncThunk<
    Order,

    OrderReturnStatusPayload,

    OrderThunkConfig
  >(
    "order/updateReturnStatus",

    async (
      payload,

      { rejectWithValue }
    ) => {
      try {
        return await orderService
          .updateReturnStatus(
            payload
          );
      } catch (error) {
        return rejectWithValue(
          getErrorMessage(
            error,

            "Unable to update return status."
          )
        );
      }
    }
  );

// ==========================================
// CREATE ORDER SLICE
// ==========================================

const orderSlice = createSlice({
  name: "order",

  initialState,

  // ========================================
  // SYNCHRONOUS REDUCERS
  // ========================================

  reducers: {
    // ======================================
    // SET ALL ORDER RECORDS
    // ======================================

    setOrders: (
      state,

      action: PayloadAction<Order[]>
    ) => {
      replaceOrderCache(
        state,

        action.payload
      );

      state.loading =
        Object.keys(
          state.pendingOrderRequests
        ).length > 0;

      clearMessages(state);
    },

    // ======================================
    // SELECT ORDER
    // ======================================

    setSelectedOrder: (
      state,

      action: PayloadAction<string>
    ) => {
      clearMessages(state);

      const order =
        state.orders.find(
          (record) =>
            record.id ===
            action.payload
        );

      if (!order) {
        state.selectedOrderId =
          null;

        state.error =
          "Order not found.";

        return;
      }

      state.selectedOrderId =
        order.id;
    },

    // ======================================
    // CLEAR SELECTED ORDER
    // ======================================

    clearSelectedOrder: (
      state
    ) => {
      state.selectedOrderId =
        null;
    },

    // ======================================
    // SET ORDER FILTERS
    // ======================================

    setOrderFilters: (
      state,

      action: PayloadAction<OrderFilters>
    ) => {
      state.filters =
        action.payload;
    },

    // ======================================
    // UPDATE ORDER FILTERS
    // ======================================

    updateOrderFilters: (
      state,

      action: PayloadAction<
        Partial<OrderFilters>
      >
    ) => {
      state.filters = {
        ...state.filters,

        ...action.payload,
      };

      if (
        action.payload.page ===
          undefined
      ) {
        state.filters.page = 1;
      }
    },

    // ======================================
    // CLEAR ORDER FILTERS
    // ======================================

    clearOrderFilters: (
      state
    ) => {
      state.filters = {};
    },

    // ======================================
    // SET ORDER PAGE
    // ======================================

    setOrderPage: (
      state,

      action: PayloadAction<number>
    ) => {
      state.filters.page =
        Number.isSafeInteger(
          action.payload
        ) &&

        action.payload > 0

          ? action.payload

          : 1;
    },

    // ======================================
    // SET ORDER PAGE SIZE
    // ======================================

    setOrderPageSize: (
      state,

      action: PayloadAction<number>
    ) => {
      state.filters.pageSize =
        Number.isSafeInteger(
          action.payload
        ) &&

        action.payload > 0

          ? Math.min(
              action.payload,

              100
            )

          : 12;

      state.filters.page = 1;
    },

    // ======================================
    // HYDRATE ORDER CACHE
    // ======================================

    hydrateOrders: (
      state,

      action: PayloadAction<Order[]>
    ) => {
      // Hydration is cache-only.
      // It must never replace persisted
      // database order records.

      replaceOrderCache(
        state,

        action.payload
      );

      state.loading =
        Object.keys(
          state.pendingOrderRequests
        ).length > 0;
    },

    // ======================================
    // SET ORDER LOADING
    // ======================================

    setOrderLoading: (
      state,

      action: PayloadAction<boolean>
    ) => {
      state.loading =
        action.payload ||

        Object.keys(
          state.pendingOrderRequests
        ).length > 0;
    },

    // ======================================
    // SET ORDER ERROR
    // ======================================

    setOrderError: (
      state,

      action: PayloadAction<
        string | null
      >
    ) => {
      state.error =
        action.payload;

      if (action.payload) {
        state.successMessage =
          null;
      }
    },

    // ======================================
    // SET ORDER SUCCESS
    // ======================================

    setOrderSuccess: (
      state,

      action: PayloadAction<
        string | null
      >
    ) => {
      state.successMessage =
        action.payload;

      if (action.payload) {
        state.error = null;
      }
    },

    // ======================================
    // CLEAR ORDER ERROR
    // ======================================

    clearOrderError: (
      state
    ) => {
      state.error = null;
    },

    // ======================================
    // CLEAR SUCCESS MESSAGE
    // ======================================

    clearOrderSuccess: (
      state
    ) => {
      state.successMessage =
        null;
    },

    // ======================================
    // CLEAR ALL MESSAGES
    // ======================================

    clearOrderMessages: (
      state
    ) => {
      clearMessages(state);
    },

    // ======================================
    // RESET REDUX ORDER CACHE
    // ======================================

    clearOrders: (): OrderReduxState => ({
      ...initialState,

      orders: [],

      filters: {},

      pendingOrderRequests: {},
    }),
  },

  // ========================================
  // ASYNCHRONOUS REDUCERS
  // ========================================

  extraReducers: (builder) => {
    // ======================================
    // ORDER LIST REQUEST PENDING
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrders.pending,

        fetchAllOrders.pending
      ),

      (state, action) => {
        const nextScope =
          typeof action.meta.arg ===
            "string"

            ? `customer:${action.meta.arg}`

            : "all";

        // Prevent records from an old
        // customer scope being displayed.

        if (
          state.listScope !==
          nextScope
        ) {
          state.orders = [];

          state.selectedOrderId =
            null;

          state.pendingOrderRequests =
            {};

          state.listRevision += 1;

          state.listScope =
            nextScope;
        }

        // Supersede any previous list read.

        if (
          state.activeListRequestId
        ) {
          delete state.pendingOrderRequests[
            state.activeListRequestId
          ];
        }

        state.activeListRequestId =
          action.meta.requestId;

        state.activeListRevision =
          state.listRevision;

        startRequest(
          state,

          action.meta.requestId
        );
      }
    );

    // ======================================
    // ORDER LIST REQUEST SUCCESS
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrders.fulfilled,

        fetchAllOrders.fulfilled
      ),

      (state, action) => {
        const requestId =
          action.meta.requestId;

        const requestExists =
          finishRequest(
            state,

            requestId
          );

        if (
          !requestExists ||

          state.activeListRequestId !==
            requestId
        ) {
          return;
        }

        state.activeListRequestId =
          null;

        // Ignore stale list responses
        // when a more recent mutation
        // has already changed the cache.

        if (
          state.activeListRevision !==
            state.listRevision
        ) {
          return;
        }

        replaceOrderCache(
          state,

          action.payload
        );

        state.error = null;
      }
    );

    // ======================================
    // ORDER LIST REQUEST FAILED
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrders.rejected,

        fetchAllOrders.rejected
      ),

      (state, action) => {
        const requestId =
          action.meta.requestId;

        const requestExists =
          finishRequest(
            state,

            requestId
          );

        if (
          !requestExists ||

          state.activeListRequestId !==
            requestId
        ) {
          return;
        }

        state.activeListRequestId =
          null;

        if (action.meta.aborted) {
          return;
        }

        state.error =
          action.payload ??

          action.error.message ??

          "Unable to load orders.";
      }
    );

    // ======================================
    // ORDER ACTION REQUEST PENDING
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrderById.pending,

        addOrder.pending,

        syncConfirmedOrder.pending,

        updateOrderStatus.pending,

        updateOrderPaymentStatus.pending,

        updateShippingDetails.pending,

        cancelOrder.pending,

        cancelCustomerOrder.pending,

        requestOrderReturn.pending,

        requestCustomerReturn.pending,

        updateReturnStatus.pending
      ),

      (state, action) => {
        startRequest(
          state,

          action.meta.requestId
        );
      }
    );

    // ======================================
    // ORDER ACTION REQUEST SUCCESS
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrderById.fulfilled,

        addOrder.fulfilled,

        syncConfirmedOrder.fulfilled,

        updateOrderStatus.fulfilled,

        updateOrderPaymentStatus.fulfilled,

        updateShippingDetails.fulfilled,

        cancelOrder.fulfilled,

        cancelCustomerOrder.fulfilled,

        requestOrderReturn.fulfilled,

        requestCustomerReturn.fulfilled,

        updateReturnStatus.fulfilled
      ),

      (state, action) => {
        const requestExists =
          finishRequest(
            state,

            action.meta.requestId
          );

        // Ignore a result that arrives
        // after logout or cache reset.

        if (!requestExists) {
          return;
        }

        const order =
          action.payload;

        const updated =
          upsertOrderCache(
            state,

            order
          );

        if (!updated) {
          return;
        }

        state.error = null;

        // ==================================
        // ORDER DETAILS FETCH
        // ==================================

        if (
          fetchOrderById.fulfilled.match(
            action
          )
        ) {
          state.selectedOrderId =
            order.id;

          return;
        }

        // ==================================
        // ORDER CREATION SYNCHRONIZATION
        // ==================================

        if (
          addOrder.fulfilled.match(
            action
          ) ||

          syncConfirmedOrder.fulfilled.match(
            action
          )
        ) {
          state.selectedOrderId =
            order.id;

          state.successMessage =
            "Order placed successfully.";

          return;
        }

        // ==================================
        // ORDER STATUS UPDATE
        // ==================================

        if (
          updateOrderStatus.fulfilled.match(
            action
          )
        ) {
          state.successMessage =
            "Order status updated successfully.";

          return;
        }

        // ==================================
        // PAYMENT STATUS SYNCHRONIZATION
        // ==================================

        if (
          updateOrderPaymentStatus
            .fulfilled
            .match(action)
        ) {
          state.successMessage =
            "Payment status synchronized.";

          return;
        }

        // ==================================
        // SHIPPING DETAILS UPDATE
        // ==================================

        if (
          updateShippingDetails
            .fulfilled
            .match(action)
        ) {
          state.successMessage =
            "Shipping details updated successfully.";

          return;
        }

        // ==================================
        // ORDER CANCELLATION
        // ==================================

        if (
          cancelOrder.fulfilled.match(
            action
          ) ||

          cancelCustomerOrder
            .fulfilled
            .match(action)
        ) {
          state.successMessage =
            "Order cancelled successfully.";

          return;
        }

        // ==================================
        // RETURN REQUEST
        // ==================================

        if (
          requestOrderReturn
            .fulfilled
            .match(action) ||

          requestCustomerReturn
            .fulfilled
            .match(action)
        ) {
          state.successMessage =
            "Return request submitted successfully.";

          return;
        }

        // ==================================
        // RETURN STATUS UPDATE
        // ==================================

        if (
          updateReturnStatus
            .fulfilled
            .match(action)
        ) {
          state.successMessage =
            "Return status updated successfully.";
        }
      }
    );

    // ======================================
    // ORDER ACTION REQUEST FAILED
    // ======================================

    builder.addMatcher(
      isAnyOf(
        fetchOrderById.rejected,

        addOrder.rejected,

        syncConfirmedOrder.rejected,

        updateOrderStatus.rejected,

        updateOrderPaymentStatus.rejected,

        updateShippingDetails.rejected,

        cancelOrder.rejected,

        cancelCustomerOrder.rejected,

        requestOrderReturn.rejected,

        requestCustomerReturn.rejected,

        updateReturnStatus.rejected
      ),

      (state, action) => {
        const requestExists =
          finishRequest(
            state,

            action.meta.requestId
          );

        if (
          !requestExists ||

          action.meta.aborted
        ) {
          return;
        }

        state.error =
          action.payload ??

          action.error.message ??

          "Unable to complete the order operation.";

        state.successMessage =
          null;
      }
    );
  },
});

// ==========================================
// EXPORT SYNCHRONOUS ACTIONS
// ==========================================

export const {
  setOrders,

  setSelectedOrder,

  clearSelectedOrder,

  setOrderFilters,

  updateOrderFilters,

  clearOrderFilters,

  setOrderPage,

  setOrderPageSize,

  hydrateOrders,

  setOrderLoading,

  setOrderError,

  setOrderSuccess,

  clearOrderError,

  clearOrderSuccess,

  clearOrderMessages,

  clearOrders,
} = orderSlice.actions;

// ==========================================
// ROOT STATE TYPE
// ==========================================

type OrderRootState = {
  order: OrderState;
};

// ==========================================
// SELECT ORDER STATE
// ==========================================

export const selectOrderState = (
  state: OrderRootState
) => state.order;

// ==========================================
// SELECT ALL ORDERS
// ==========================================

export const selectOrders = (
  state: OrderRootState
) => state.order.orders;

// ==========================================
// SELECT ORDER COUNT
// ==========================================

export const selectOrderCount = (
  state: OrderRootState
) => state.order.orders.length;

// ==========================================
// SELECT ORDER FILTERS
// ==========================================

export const selectOrderFilters = (
  state: OrderRootState
) => state.order.filters;

// ==========================================
// SELECT SELECTED ORDER ID
// ==========================================

export const selectSelectedOrderId = (
  state: OrderRootState
) => state.order.selectedOrderId;

// ==========================================
// SELECT ORDER LOADING
// ==========================================

export const selectOrderLoading = (
  state: OrderRootState
) => state.order.loading;

// ==========================================
// SELECT ORDER ERROR
// ==========================================

export const selectOrderError = (
  state: OrderRootState
) => state.order.error;

// ==========================================
// SELECT ORDER SUCCESS
// ==========================================

export const selectOrderSuccess = (
  state: OrderRootState
) => state.order.successMessage;

// ==========================================
// SELECT ORDER BY ID
// ==========================================

export const selectOrderById = (
  state: OrderRootState,

  orderId: string
): Order | null => {
  return (
    state.order.orders.find(
      (order) =>
        order.id === orderId
    ) ?? null
  );
};

// ==========================================
// SELECT ORDER BY NUMBER
// ==========================================

export const selectOrderByNumber = (
  state: OrderRootState,

  orderNumber: string
): Order | null => {
  const query =
    orderNumber
      .trim()
      .toLowerCase();

  return (
    state.order.orders.find(
      (order) =>
        order.orderNumber.toLowerCase() ===
        query
    ) ?? null
  );
};

// ==========================================
// SELECT CURRENT ORDER
// ==========================================

export const selectSelectedOrder =
  createSelector(
    [
      selectOrders,

      selectSelectedOrderId,
    ],

    (
      orders,

      selectedOrderId
    ) => {
      return (
        orders.find(
          (order) =>
            order.id ===
            selectedOrderId
        ) ?? null
      );
    }
  );

// ==========================================
// SELECT CUSTOMER ORDERS
// ==========================================

export const selectCustomerOrders =
  createSelector(
    [
      selectOrders,

      (
        _: OrderRootState,

        userId: string
      ) => userId,
    ],

    (
      orders,

      userId
    ) =>
      orders.filter(
        (order) =>
          order.userId === userId
      )
  );

// ==========================================
// SELECT FILTERED ORDERS
// ==========================================

export const selectFilteredOrders =
  createSelector(
    [
      selectOrders,

      selectOrderFilters,
    ],

    (
      orders,

      filters
    ) => {
      let records = [...orders];

      // ====================================
      // FILTER ORDER STATUS
      // ====================================

      if (filters.status) {
        records = records.filter(
          (order) =>
            order.status ===
            filters.status
        );
      }

      // ====================================
      // FILTER PAYMENT STATUS
      // ====================================

      if (filters.paymentStatus) {
        records = records.filter(
          (order) =>
            order.paymentStatus ===
            filters.paymentStatus
        );
      }

      // ====================================
      // FILTER PAYMENT METHOD
      // ====================================

      if (filters.paymentMethod) {
        records = records.filter(
          (order) =>
            order.paymentMethod ===
            filters.paymentMethod
        );
      }

      // ====================================
      // FILTER DELIVERY METHOD
      // ====================================

      if (filters.deliveryMethod) {
        records = records.filter(
          (order) =>
            order.delivery?.method ===
            filters.deliveryMethod
        );
      }

      // ====================================
      // FILTER CUSTOMER
      // ====================================

      if (filters.userId) {
        records = records.filter(
          (order) =>
            order.userId ===
            filters.userId
        );
      }

      // ====================================
      // SEARCH ORDERS
      // ====================================

      const query =
        filters.search
          ?.trim()
          .toLowerCase();

      if (query) {
        records = records.filter(
          (order) => {
            const searchableText = [
              order.orderNumber,

              order.customerName,

              order.customerEmail,

              order.customerPhone,

              order.trackingNumber ?? "",

              order.shippingAddress.city,

              order.shippingAddress.pincode,

              ...order.items.map(
                (item) =>
                  item.name
              ),
            ]
              .join(" ")
              .toLowerCase();

            return searchableText.includes(
              query
            );
          }
        );
      }

      // ====================================
      // FILTER START DATE
      // ====================================

      const fromDate =
        filters.fromDate?.slice(
          0,
          10
        );

      if (fromDate) {
        records = records.filter(
          (order) =>
            order.createdAt.slice(
              0,
              10
            ) >= fromDate
        );
      }

      // ====================================
      // FILTER END DATE
      // ====================================

      const toDate =
        filters.toDate?.slice(
          0,
          10
        );

      if (toDate) {
        records = records.filter(
          (order) =>
            order.createdAt.slice(
              0,
              10
            ) <= toDate
        );
      }

      // ====================================
      // FILTER MINIMUM AMOUNT
      // ====================================

      if (
        filters.minAmount !==
          undefined
      ) {
        const minimum =
          filters.minAmount;

        records = records.filter(
          (order) =>
            order.summary.totalAmount >=
            minimum
        );
      }

      // ====================================
      // FILTER MAXIMUM AMOUNT
      // ====================================

      if (
        filters.maxAmount !==
          undefined
      ) {
        const maximum =
          filters.maxAmount;

        records = records.filter(
          (order) =>
            order.summary.totalAmount <=
            maximum
        );
      }

      // ====================================
      // SORT ORDERS
      // ====================================

      switch (filters.sort) {
        case "oldest":
          return records.sort(
            (first, second) =>
              first.createdAt.localeCompare(
                second.createdAt
              )
          );

        case "amount-high":
          return records.sort(
            (first, second) =>
              second.summary.totalAmount -

              first.summary.totalAmount
          );

        case "amount-low":
          return records.sort(
            (first, second) =>
              first.summary.totalAmount -

              second.summary.totalAmount
          );

        default:
          return records.sort(
            (first, second) =>
              second.createdAt.localeCompare(
                first.createdAt
              )
          );
      }
    }
  );

// ==========================================
// SELECT FILTERED ORDER COUNT
// ==========================================

export const selectFilteredOrderCount =
  createSelector(
    [selectFilteredOrders],

    (orders) =>
      orders.length
  );

// ==========================================
// SELECT ORDER PAGINATION
// ==========================================

export const selectOrderPagination =
  createSelector(
    [
      selectFilteredOrders,

      selectOrderFilters,
    ],

    (
      orders,

      filters
    ) => {
      const pageSize =
        Number.isSafeInteger(
          filters.pageSize
        ) &&

        (filters.pageSize ?? 0) > 0

          ? Math.min(
              filters.pageSize!,

              100
            )

          : 12;

      const totalItems =
        orders.length;

      const totalPages =
        Math.ceil(
          totalItems / pageSize
        );

      const requestedPage =
        Number.isSafeInteger(
          filters.page
        ) &&

        (filters.page ?? 0) > 0

          ? filters.page!

          : 1;

      const currentPage =
        Math.min(
          requestedPage,

          Math.max(
            1,

            totalPages
          )
        );

      return {
        currentPage,

        pageSize,

        totalItems,

        totalPages,

        hasPreviousPage:
          currentPage > 1,

        hasNextPage:
          currentPage < totalPages,
      };
    }
  );

// ==========================================
// SELECT PAGINATED ORDERS
// ==========================================

export const selectPaginatedOrders =
  createSelector(
    [
      selectFilteredOrders,

      selectOrderPagination,
    ],

    (
      orders,

      pagination
    ) => {
      const start =
        (
          pagination.currentPage - 1
        ) * pagination.pageSize;

      return orders.slice(
        start,

        start +
          pagination.pageSize
      );
    }
  );

// ==========================================
// SELECT ACTIVE ORDERS
// ==========================================

export const selectActiveOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          activeStatuses.includes(
            order.status
          )
      )
  );

// ==========================================
// SELECT PENDING ORDERS
// ==========================================

export const selectPendingOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status === "pending"
      )
  );

// ==========================================
// SELECT CONFIRMED ORDERS
// ==========================================

export const selectConfirmedOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
          "confirmed"
      )
  );

// ==========================================
// SELECT PROCESSING ORDERS
// ==========================================

export const selectProcessingOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
            "processing" ||

          order.status === "packed"
      )
  );

// ==========================================
// SELECT SHIPPED ORDERS
// ==========================================

export const selectShippedOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
            "shipped" ||

          order.status ===
            "out_for_delivery"
      )
  );

// ==========================================
// SELECT DELIVERED ORDERS
// ==========================================

export const selectDeliveredOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
          "delivered"
      )
  );

// ==========================================
// SELECT CANCELLED ORDERS
// ==========================================

export const selectCancelledOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
          "cancelled"
      )
  );

// ==========================================
// SELECT RETURN ORDERS
// ==========================================

export const selectReturnOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.returnRequests.length >
            0
      )
  );

// ==========================================
// SELECT RETURNED ORDERS
// ==========================================

export const selectReturnedOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.status ===
          "returned"
      )
  );

// ==========================================
// SELECT PAID ORDERS
// ==========================================

export const selectPaidOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.paymentStatus === "paid"
      )
  );

// ==========================================
// SELECT PENDING PAYMENT ORDERS
// ==========================================

export const selectPendingPaymentOrders =
  createSelector(
    [selectOrders],

    (orders) =>
      orders.filter(
        (order) =>
          order.paymentStatus ===
            "pending" &&

          order.status !==
            "cancelled"
      )
  );

// ==========================================
// SELECT ORDER TRACKING
// ==========================================

export const selectOrderTracking =
  createSelector(
    [
      selectOrderById,
    ],

    (order) =>
      order

        ? [...order.tracking].sort(
            (first, second) =>
              first.timestamp.localeCompare(
                second.timestamp
              )
          )

        : []
  );

// ==========================================
// SELECT ORDER RETURN REQUESTS
// ==========================================

export const selectOrderReturnRequests =
  createSelector(
    [
      selectOrderById,
    ],

    (order) =>
      order?.returnRequests ?? []
  );

// ==========================================
// CHECK ORDER CANCELLATION ELIGIBILITY
// ==========================================

export const selectCanCancelOrder = (
  state: OrderRootState,

  orderId: string
): boolean => {
  const order =
    selectOrderById(
      state,

      orderId
    );

  return order

    ? orderService.canCancelOrder(
        order
      )

    : false;
};

// ==========================================
// SELECT RETURNABLE QUANTITY
// ==========================================

export const selectReturnableQuantity = (
  state: OrderRootState,

  orderId: string,

  orderItemId: string
): number => {
  const order =
    selectOrderById(
      state,

      orderId
    );

  if (!order) {
    return 0;
  }

  return orderService
    .getReturnableQuantity(
      order,

      orderItemId
    );
};

// ==========================================
// CHECK PRODUCT RETURN ELIGIBILITY
// ==========================================

export const selectCanReturnProduct = (
  state: OrderRootState,

  orderId: string,

  orderItemId: string
): boolean => {
  return (
    selectReturnableQuantity(
      state,

      orderId,

      orderItemId
    ) > 0
  );
};

// ==========================================
// SELECT ORDER STATISTICS
// ==========================================

export const selectOrderStatistics =
  createSelector(
    [selectOrders],

    (orders) => {
      const countStatus = (
        status: OrderStatus
      ): number =>
        orders.filter(
          (order) =>
            order.status === status
        ).length;

      const activeOrders =
        orders.filter(
          (order) =>
            activeStatuses.includes(
              order.status
            )
        ).length;

      const validOrders =
        orders.filter(
          (order) =>
            order.status !==
              "cancelled" &&

            order.status !==
              "returned"
        );

      const totalSpent =
        Math.round(
          validOrders.reduce(
            (total, order) =>
              total +
              order.summary.totalAmount,

            0
          ) * 100
        ) / 100;

      const totalDiscount =
        Math.round(
          validOrders.reduce(
            (total, order) =>
              total +
              order.summary.totalDiscount,

            0
          ) * 100
        ) / 100;

      return {
        totalOrders:
          orders.length,

        activeOrders,

        pendingOrders:
          countStatus("pending"),

        confirmedOrders:
          countStatus("confirmed"),

        processingOrders:
          countStatus("processing") +

          countStatus("packed"),

        shippedOrders:
          countStatus("shipped") +

          countStatus("out_for_delivery"),

        deliveredOrders:
          countStatus("delivered"),

        cancelledOrders:
          countStatus("cancelled"),

        returnOrders:
          countStatus("return_requested"),

        returnedOrders:
          countStatus("returned"),

        totalSpent,

        totalDiscount,

        averageOrderValue:
          validOrders.length > 0

            ? Math.round(
                (
                  totalSpent /
                  validOrders.length
                ) * 100
              ) / 100

            : 0,
      };
    }
  );

// ==========================================
// EXPORT REDUCER
// ==========================================

export default orderSlice.reducer;