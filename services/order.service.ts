import { STORAGE_KEYS } from "@/config/storageKeys";
import { isLocalMode } from "@/config/dataSource";

import {
  ENABLED_ONLINE_METHODS,
  IS_DEMO_PAYMENT,
  simulateDemoPayment,
} from "@/services/payment.service";

import { allProducts } from "@/data/products";
import { coupons } from "@/data/coupons";
import { websiteSettings } from "@/data/settings";

import {
  localDatabase,
  type DatabaseTransaction,
} from "@/lib/localDatabase";

import { validateCoupon } from "@/services/coupon.service";

import {
  getInventoryKey,
  getInventorySnapshot,
  groupInventoryRequirements,
  deductInventoryBatch,
  restoreInventoryBatch,
  InventoryValidationError,
  type InventoryRequirement,
  type InventorySnapshot,
} from "@/services/inventory.service";

import type {
  CheckoutOrderGateway,
  VerifiedCheckoutData,
} from "@/services/checkout.service";

import type {
  CheckoutOrderResponse,
} from "@/components/checkout/CheckoutPage";

import type { Product } from "@/types/product";
import type { PaymentTransaction } from "@/types/payment";

import type {
  Order,
  DemoPaymentSnapshot,
  OrderItem,
  OrderStatus,
  OrderFilters,
  OrderTracking,
  ReturnStatus,
  CancelOrderPayload,
  UpdateOrderStatusPayload,
  CreateReturnRequestPayload,
} from "@/types/order";

// STORAGE CONFIGURATION

const ORDER_KEY = STORAGE_KEYS.ORDERS;
const PRODUCT_KEY = STORAGE_KEYS.PRODUCTS;
const COUPON_KEY = STORAGE_KEYS.COUPONS;
const SETTINGS_KEY = STORAGE_KEYS.SETTINGS;
const COUPON_USAGE_KEY = STORAGE_KEYS.COUPON_USAGE;
const INVENTORY_KEY = STORAGE_KEYS.INVENTORY_HISTORY;

// SERVICE TYPES

export interface CouponUsageRecord {
  id: string;
  orderId: string;
  userId?: string;
  code: string;
  discountAmount: number;
  createdAt: string;
}

export interface OrderInventoryRecord {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  variantName?: string;
  sku?: string;
  previousProductStock?: number;
  currentProductStock?: number;
  type: "order-deduction" | "cancellation-restoration";
  quantity: number;
  previousStock: number;
  currentStock: number;
  createdAt: string;
}

export interface OrderShippingPayload {
  orderId: string;
  trackingNumber: string;
  courierName: string;
  estimatedDelivery?: string;
}

export interface OrderReturnStatusPayload {
  orderId: string;
  returnId: string;
  status: ReturnStatus;
}

export interface OrderListResult {
  orders: Order[];

  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    perPage: number;
  };
}

export interface OrderStatisticsResult {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  returnOrders: number;
  returnedOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  totalOrderValue: number;
  paidOrderValue: number;
  totalDiscount: number;
  averageOrderValue: number;
}

// VALIDATION ERROR

class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderValidationError";
  }
}

// ORDER STATUS CONFIGURATION

const statusTitles: Record<OrderStatus, string> = {
  pending: "Order Placed",
  confirmed: "Order Confirmed",
  processing: "Order Processing",
  packed: "Order Packed",
  shipped: "Order Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Order Delivered",
  cancelled: "Order Cancelled",
  return_requested: "Return Requested",
  returned: "Order Returned",
};

const statusTransitions: Record<
  OrderStatus,
  OrderStatus[]
> = {
  pending: ["confirmed"],
  confirmed: ["processing"],
  processing: ["packed"],
  packed: ["shipped"],
  shipped: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
  return_requested: [],
  returned: [],
};

const returnTransitions: Record<
  ReturnStatus,
  ReturnStatus[]
> = {
  requested: ["approved", "rejected"],
  approved: ["completed", "rejected"],
  rejected: [],
  completed: [],
};

const cancellableStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
];

const activeStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
];

// COMMON HELPERS

function currentDate(): string {
  return new Date().toISOString();
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeCouponCode(value: string): string {
  return value.trim().toUpperCase();
}

function roundAmount(value: number): number {
  if (!Number.isFinite(value)) {
    throw new OrderValidationError(
      "Invalid order amount.",
    );
  }

  return Math.round(value * 100) / 100;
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

function validateRequired(
  value: string,
  message: string,
): void {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    throw new OrderValidationError(message);
  }
}

function validateQuantity(quantity: number): void {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    throw new OrderValidationError(
      "Invalid product quantity.",
    );
  }
}

// LOCAL MODE VALIDATION

function ensureLocalMode(): void {
  if (!isLocalMode) {
    throw new OrderValidationError(
      "The backend order API is not configured.",
    );
  }

  if (typeof window === "undefined") {
    throw new OrderValidationError(
      "Order management requires a browser environment.",
    );
  }
}

// SAFE PROPERTY HELPERS

function readProperty(
  value: unknown,
  key: string,
): unknown {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return undefined;
  }

  return (value as Record<string, unknown>)[key];
}

function readString(
  value: unknown,
  key: string,
): string | undefined {
  const property = readProperty(value, key);

  return (
    typeof property === "string" &&
    property.trim()
  )
    ? property
    : undefined;
}

function getCartProductId(item: unknown): string {
  const directId = readString(item, "productId");

  if (directId) {
    return directId;
  }

  const product = readProperty(item, "product");
  const nestedId = readString(product, "id");

  if (nestedId) {
    return nestedId;
  }

  throw new OrderValidationError(
    "Invalid cart product identifier.",
  );
}

// INITIALIZE ORDERS

export function initializeOrders(): void {
  if (
    !isLocalMode ||
    typeof window === "undefined"
  ) {
    return;
  }

  localDatabase.seed<Order[]>(
    ORDER_KEY,
    [],
  );

  localDatabase.seed<CouponUsageRecord[]>(
    COUPON_USAGE_KEY,
    [],
  );

  localDatabase.seed<OrderInventoryRecord[]>(
    INVENTORY_KEY,
    [],
  );
}

function initializeProductCollection(
  database: DatabaseTransaction,
): void {
  if (!database.exists(PRODUCT_KEY)) {
    database.replaceAll<Product>(
      PRODUCT_KEY,
      allProducts,
    );
  }
}

// ORDER NUMBER

function generateOrderNumber(
  database: DatabaseTransaction,
  orders: Order[],
): string {
  const datePart = currentDate()
    .slice(0, 10)
    .replace(/-/g, "");

  let orderNumber = "";

  do {
    const randomPart = database
      .generateId("order")
      .replace(/-/g, "")
      .slice(-12)
      .toUpperCase();

    orderNumber = `RW-${datePart}-${randomPart}`;
  } while (
    orders.some(
      (order) => order.orderNumber === orderNumber,
    )
  );

  return orderNumber;
}

// TRACKING ENTRY

function createTrackingEntry(
  database: DatabaseTransaction,
  status: OrderStatus,
  timestamp: string,
  description?: string,
  location?: string,
): OrderTracking {
  return {
    id: database.generateId("tracking"),
    status,
    title: statusTitles[status],
    timestamp,

    ...(description ? { description } : {}),
    ...(location ? { location } : {}),
  };
}

// REQUIRED ORDER

function requireOrder(
  database: DatabaseTransaction,
  orderId: string,
): Order {
  validateRequired(
    orderId,
    "Order ID is required.",
  );

  const order = database.getById<Order>(
    ORDER_KEY,
    orderId,
  );

  if (!order) {
    throw new OrderValidationError(
      "Order not found.",
    );
  }

  return order;
}

// REQUIRED PRODUCT

function requireProduct(
  database: DatabaseTransaction,
  productId: string,
): Product {
  const product = database.getById<Product>(
    PRODUCT_KEY,
    productId,
  );

  if (!product) {
    throw new OrderValidationError(
      `Product not found: ${productId}`,
    );
  }

  return product;
}

// ORDER SORTING

function sortNewest(orders: Order[]): Order[] {
  return [...orders].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime(),
  );
}

// GET ALL ORDERS

export async function getAllOrders(): Promise<Order[]> {
  ensureLocalMode();

  if (localDatabase.hasPendingTransaction()) {
    await localDatabase.recoverPendingTransaction();
  }

  return sortNewest(
    localDatabase.getAll<Order>(ORDER_KEY),
  );
}

// GET ORDER BY ID

export async function getOrderById(
  orderId: string,
): Promise<Order | null> {
  validateRequired(
    orderId,
    "Order ID is required.",
  );

  const orders = await getAllOrders();

  return (
    orders.find(
      (order) => order.id === orderId,
    ) ?? null
  );
}

// GET ORDER BY NUMBER

export async function getOrderByNumber(
  orderNumber: string,
): Promise<Order | null> {
  validateRequired(
    orderNumber,
    "Order number is required.",
  );

  const query = normalizeText(orderNumber);
  const orders = await getAllOrders();

  return (
    orders.find(
      (order) =>
        normalizeText(order.orderNumber) === query,
    ) ?? null
  );
}

// GET CUSTOMER ORDERS

export async function getOrdersByUserId(
  userId: string,
): Promise<Order[]> {
  validateRequired(
    userId,
    "User ID is required.",
  );

  const orders = await getAllOrders();

  return orders.filter(
    (order) => order.userId === userId,
  );
}

export async function getCustomerOrder(
  userId: string,
  orderId: string,
): Promise<Order | null> {
  validateRequired(
    userId,
    "User ID is required.",
  );

  const order = await getOrderById(orderId);

  if (!order || order.userId !== userId) {
    return null;
  }

  return order;
}

// ACTIVE ORDERS

export async function getActiveOrders(
  userId: string,
): Promise<Order[]> {
  const orders = await getOrdersByUserId(userId);

  return orders.filter(
    (order) => activeStatuses.includes(order.status),
  );
}

// DELIVERED ORDERS

export async function getDeliveredOrders(
  userId: string,
): Promise<Order[]> {
  const orders = await getOrdersByUserId(userId);

  return orders.filter(
    (order) => order.status === "delivered",
  );
}

// CANCELLED ORDERS

export async function getCancelledOrders(
  userId: string,
): Promise<Order[]> {
  const orders = await getOrdersByUserId(userId);

  return orders.filter(
    (order) => order.status === "cancelled",
  );
}

// ORDER FILTERS

function filterOrderRecords(
  orders: Order[],
  filters: OrderFilters = {},
): Order[] {
  let records = [...orders];

  if (filters.status) {
    records = records.filter(
      (order) => order.status === filters.status,
    );
  }

  if (filters.paymentStatus) {
    records = records.filter(
      (order) =>
        order.paymentStatus === filters.paymentStatus,
    );
  }

  if (filters.paymentMethod) {
    records = records.filter(
      (order) =>
        order.paymentMethod === filters.paymentMethod,
    );
  }

  if (filters.userId) {
    records = records.filter(
      (order) => order.userId === filters.userId,
    );
  }

  if (filters.deliveryMethod) {
    records = records.filter(
      (order) =>
        order.delivery?.method === filters.deliveryMethod,
    );
  }

  const search =
    filters.search?.trim().toLowerCase();

  if (search) {
    records = records.filter((order) => {
      const searchableText = [
        order.id,
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.shippingAddress.city,
        order.shippingAddress.state,
        order.shippingAddress.pincode,
        order.trackingNumber ?? "",
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }

  if (filters.fromDate) {
    const fromDate = filters.fromDate;

    records = records.filter(
      (order) =>
        order.createdAt.slice(0, 10) >=
        fromDate.slice(0, 10),
    );
  }

  if (filters.toDate) {
    const toDate = filters.toDate;

    records = records.filter(
      (order) =>
        order.createdAt.slice(0, 10) <=
        toDate.slice(0, 10),
    );
  }

  if (filters.minAmount !== undefined) {
    const minimum = filters.minAmount;

    records = records.filter(
      (order) =>
        order.summary.totalAmount >= minimum,
    );
  }

  if (filters.maxAmount !== undefined) {
    const maximum = filters.maxAmount;

    records = records.filter(
      (order) =>
        order.summary.totalAmount <= maximum,
    );
  }

  switch (filters.sort) {
    case "oldest":
      return records.sort(
        (first, second) =>
          new Date(first.createdAt).getTime() -
          new Date(second.createdAt).getTime(),
      );

    case "amount-high":
      return records.sort(
        (first, second) =>
          second.summary.totalAmount -
          first.summary.totalAmount,
      );

    case "amount-low":
      return records.sort(
        (first, second) =>
          first.summary.totalAmount -
          second.summary.totalAmount,
      );

    default:
      return sortNewest(records);
  }
}

// FILTERED ORDERS

export async function getOrders(
  filters: OrderFilters = {},
): Promise<Order[]> {
  const orders = await getAllOrders();

  return filterOrderRecords(orders, filters);
}

// PAGINATION

export async function getPaginatedOrders(
  filters: OrderFilters = {},
): Promise<OrderListResult> {
  const orders = await getOrders(filters);

  const page =
    Number.isSafeInteger(filters.page) &&
    (filters.page ?? 0) > 0
      ? filters.page!
      : 1;

  const pageSize =
    Number.isSafeInteger(filters.pageSize) &&
    (filters.pageSize ?? 0) > 0
      ? Math.min(filters.pageSize!, 100)
      : 12;

  const start = (page - 1) * pageSize;

  return {
    orders: orders.slice(start, start + pageSize),

    pagination: {
      currentPage: page,
      totalPages: Math.ceil(orders.length / pageSize),
      totalItems: orders.length,
      perPage: pageSize,
    },
  };
}

// COUPON CONTEXT

function buildCouponContext(
  orders: Order[],
  usageRecords: CouponUsageRecord[],
  userId: string | undefined,
  code: string,
) {
  if (!userId) {
    return {
      isFirstOrder: false,
      userUsageCount: undefined,
    };
  }

  const customerOrders = orders.filter(
    (order) => order.userId === userId,
  );

  const userUsageCount = usageRecords.filter(
    (record) =>
      record.userId === userId &&
      normalizeCouponCode(record.code) ===
        normalizeCouponCode(code),
  ).length;

  return {
    isFirstOrder: customerOrders.length === 0,
    userUsageCount,
  };
}

export async function getOrderCouponContext(
  userId: string | undefined,
  code: string,
) {
  const orders = await getAllOrders();

  const usageRecords =
    localDatabase.getAll<CouponUsageRecord>(
      COUPON_USAGE_KEY,
    );

  return buildCouponContext(
    orders,
    usageRecords,
    userId,
    code,
  );
}

// CREATE ORDER ITEMS

function createOrderItems(
  database: DatabaseTransaction,
  data: VerifiedCheckoutData,
): OrderItem[] {
  const {
    request,
    products: verifiedProducts,
  } = data;

  if (
    request.items.length === 0 ||
    request.items.length !== verifiedProducts.length
  ) {
    throw new OrderValidationError(
      "Invalid or empty order.",
    );
  }

  const requirements: InventoryRequirement[] = [];
  const cartItemIds = new Set<string>();

  for (const cartItem of request.items) {
    validateQuantity(cartItem.quantity);

    validateRequired(
      cartItem.id,
      "Invalid cart item identifier.",
    );

    if (cartItemIds.has(cartItem.id)) {
      throw new OrderValidationError(
        "Duplicate cart item detected.",
      );
    }

    cartItemIds.add(cartItem.id);

    const productId =
      getCartProductId(cartItem).trim();

    requirements.push({
      productId,
      variantId: cartItem.variantId,
      quantity: cartItem.quantity,
    });
  }

  const groupedRequirements =
    groupInventoryRequirements(requirements);

  const inventorySnapshots = new Map<
    string,
    InventorySnapshot
  >();

  for (const requirement of groupedRequirements) {
    const product = requireProduct(
      database,
      requirement.productId,
    );

    const inventory = getInventorySnapshot(
      product,
      requirement.variantId,
    );

    if (
      requirement.quantity >
      inventory.availableStock
    ) {
      throw new OrderValidationError(
        `Only ${inventory.availableStock} units of ${inventory.name} are available.`,
      );
    }

    if (
      !Number.isFinite(inventory.price) ||
      inventory.price < 0 ||
      !Number.isFinite(inventory.originalPrice) ||
      inventory.originalPrice < inventory.price
    ) {
      throw new OrderValidationError(
        `Invalid price for ${inventory.name}.`,
      );
    }

    inventorySnapshots.set(
      getInventoryKey(
        requirement.productId,
        requirement.variantId,
      ),
      inventory,
    );
  }

  return request.items.map(
    (cartItem, index): OrderItem => {
      const productId =
        getCartProductId(cartItem).trim();

      const verified = verifiedProducts[index];

      const inventoryKey = getInventoryKey(
        productId,
        cartItem.variantId,
      );

      const inventory =
        inventorySnapshots.get(inventoryKey);

      if (!verified || !inventory) {
        throw new OrderValidationError(
          "Unable to verify order product.",
        );
      }

      if (
        verified.cartItemId !== cartItem.id ||
        verified.productId !== productId ||
        (verified.variantId ?? null) !==
          (inventory.variantId ?? null) ||
        verified.quantity !== cartItem.quantity
      ) {
        throw new OrderValidationError(
          "Cart contents changed during checkout.",
        );
      }

      if (
        !amountsMatch(
          inventory.price,
          verified.price,
        ) ||
        !amountsMatch(
          inventory.originalPrice,
          verified.originalPrice,
        )
      ) {
        throw new OrderValidationError(
          `The price of ${inventory.name} has changed. Please review your cart.`,
        );
      }

      const totalAmount = roundAmount(
        inventory.price * cartItem.quantity,
      );

      const originalTotal = roundAmount(
        inventory.originalPrice * cartItem.quantity,
      );

      if (
        !amountsMatch(totalAmount, verified.total) ||
        !amountsMatch(
          originalTotal,
          verified.originalTotal,
        )
      ) {
        throw new OrderValidationError(
          "Order item totals changed during checkout.",
        );
      }

      const selectedColor = readString(
        cartItem,
        "selectedColor",
      );

      const selectedSize = readString(
        cartItem,
        "selectedSize",
      );

      if (inventory.variantId) {
        if (
          normalizeText(selectedColor ?? "") !==
            normalizeText(inventory.selectedColor ?? "") ||
          normalizeText(selectedSize ?? "") !==
            normalizeText(inventory.selectedSize ?? "")
        ) {
          throw new OrderValidationError(
            `Selected options for ${inventory.name} have changed. Please update your cart.`,
          );
        }
      }

      return {
        id: database.generateId("order-item"),

        productId: inventory.productId,
        name: inventory.productName,
        slug: inventory.slug,
        sku: inventory.sku,
        image: inventory.image,
        category: inventory.category,
        brand: inventory.brand,

        price: inventory.price,
        originalPrice: inventory.originalPrice,
        quantity: cartItem.quantity,
        totalAmount,

        returnAvailable:
          inventory.returnAvailable,

        ...(inventory.variantId
          ? { variantId: inventory.variantId }
          : {}),

        ...(inventory.variantName
          ? { variantName: inventory.variantName }
          : {}),

        ...(selectedColor ? { selectedColor } : {}),
        ...(selectedSize ? { selectedSize } : {}),
      };
    },
  );
}

// VALIDATE ORDER SUMMARY

function validateOrderSummary(
  items: OrderItem[],
  data: VerifiedCheckoutData,
): void {
  const { summary } = data;

  const numericValues = [
    summary.totalItems,
    summary.totalQuantity,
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

  if (
    numericValues.some(
      (value) =>
        !Number.isFinite(value) ||
        value < 0,
    )
  ) {
    throw new OrderValidationError(
      "Invalid checkout summary.",
    );
  }

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const subtotal = roundAmount(
    items.reduce(
      (total, item) => total + item.totalAmount,
      0,
    ),
  );

  const originalTotal = roundAmount(
    items.reduce(
      (total, item) =>
        total +
        roundAmount(
          item.originalPrice * item.quantity,
        ),
      0,
    ),
  );

  const productDiscount = roundAmount(
    originalTotal - subtotal,
  );

  const totalDiscount = roundAmount(
    productDiscount + summary.couponDiscount,
  );

  const totalAmount = roundAmount(
    subtotal -
      summary.couponDiscount +
      summary.deliveryCharge +
      (summary.codCharge ?? 0) +
      summary.taxAmount,
  );

  if (
    summary.totalItems !== items.length ||
    summary.totalQuantity !== totalQuantity ||
    !amountsMatch(summary.subtotal, subtotal) ||
    !amountsMatch(
      summary.originalTotal,
      originalTotal,
    ) ||
    !amountsMatch(
      summary.productDiscount,
      productDiscount,
    ) ||
    !amountsMatch(
      summary.totalDiscount,
      totalDiscount,
    ) ||
    !amountsMatch(
      summary.totalAmount,
      totalAmount,
    ) ||
    summary.couponDiscount > subtotal
  ) {
    throw new OrderValidationError(
      "Order totals changed. Please review your checkout.",
    );
  }
}

// VALIDATE COUPON

function validateOrderCoupon(
  database: DatabaseTransaction,
  data: VerifiedCheckoutData,
  orders: Order[],
  timestamp: string,
) {
  const { request, summary } = data;

  const coupon = request.appliedCoupon;

  if (!coupon) {
    if (summary.couponDiscount !== 0) {
      throw new OrderValidationError(
        "Invalid coupon discount.",
      );
    }

    return null;
  }

  const currentCoupons = database.read(
    COUPON_KEY,
    coupons,
  );

  const usageRecords =
    database.getAll<CouponUsageRecord>(
      COUPON_USAGE_KEY,
    );

  const context = buildCouponContext(
    orders,
    usageRecords,
    request.userId,
    coupon.code,
  );

  const validation = validateCoupon(
    currentCoupons,
    {
      code: coupon.code,

      items: request.items.map((item) => ({
        ...item,

        product: requireProduct(
          database,
          getCartProductId(item).trim(),
        ),
      })),

      subtotal: summary.subtotal,
      userId: request.userId,
      currentDate: timestamp,
      isFirstOrder: context.isFirstOrder,
      userUsageCount: context.userUsageCount,
    },
  );

  if (!validation.success) {
    throw new OrderValidationError(
      validation.message,
    );
  }

  if (
    !amountsMatch(
      validation.discountAmount,
      summary.couponDiscount,
    )
  ) {
    throw new OrderValidationError(
      "Coupon discount changed. Please apply your coupon again.",
    );
  }

  return validation.appliedCoupon;
}

// DELIVERY & PAYMENT VALIDATION

function validateOrderDelivery(
  database: DatabaseTransaction,
  data: VerifiedCheckoutData,
): void {
  const { request, summary, delivery } = data;

  const isCOD = request.paymentMethod === "cod";

  if (
    request.paymentMethod !== "cod" &&
    (
      !isLocalMode ||
      !IS_DEMO_PAYMENT ||
      !ENABLED_ONLINE_METHODS.includes(
        request.paymentMethod,
      )
    )
  ) {
    throw new OrderValidationError(
      "Online payment gateway is not connected.",
    );
  }

  const settingsRecords = database.read(
    SETTINGS_KEY,
    [websiteSettings],
  );

  const settings = settingsRecords.find(
    (record) => record.id === websiteSettings.id,
  );

  if (
    !settings?.shipping.isEnabled ||
    (
      request.deliveryMethod === "express" &&
      !settings.shipping.expressEnabled
    )
  ) {
    throw new OrderValidationError(
      "The selected delivery method is unavailable.",
    );
  }

  if (
    !delivery.success ||
    delivery.status !== "available" ||
    !delivery.pincodeVerified
  ) {
    throw new OrderValidationError(
      "Delivery is unavailable for this pincode.",
    );
  }

  if (
    isCOD &&
    (
      !settings.shipping.codEnabled ||
      delivery.cashOnDeliveryAvailable !== true
    )
  ) {
    throw new OrderValidationError(
      "Cash on delivery is unavailable for this pincode.",
    );
  }

  if (
    !isCOD &&
    (
      (summary.codCharge ?? 0) !== 0 ||
      (delivery.codCharge ?? 0) !== 0
    )
  ) {
    throw new OrderValidationError(
      "COD charges cannot be applied to online payments.",
    );
  }

  if (
    delivery.pincode !==
      request.shippingAddress.pincode ||
    delivery.method !== request.deliveryMethod
  ) {
    throw new OrderValidationError(
      "Delivery details changed. Please verify your address again.",
    );
  }

  if (
    typeof delivery.deliveryCharge !== "number" ||
    typeof delivery.totalAmount !== "number" ||
    !amountsMatch(
      delivery.deliveryCharge,
      summary.deliveryCharge,
    ) ||
    !amountsMatch(
      delivery.codCharge ?? 0,
      summary.codCharge ?? 0,
    ) ||
    !amountsMatch(
      delivery.totalAmount,
      summary.totalAmount,
    )
  ) {
    throw new OrderValidationError(
      "Delivery or COD charges changed. Please review your order.",
    );
  }
}

// CREATE DEMO PAYMENT SNAPSHOT

function createDemoPaymentSnapshot(
  database: DatabaseTransaction,
  data: VerifiedCheckoutData,
  orderId: string,
  timestamp: string,
): DemoPaymentSnapshot | null {
  const { request, summary } = data;

  if (request.paymentMethod === "cod") {
    return null;
  }

  if (
    !isLocalMode ||
    !IS_DEMO_PAYMENT ||
    !ENABLED_ONLINE_METHODS.includes(
      request.paymentMethod,
    )
  ) {
    throw new OrderValidationError(
      "Demo online payments are unavailable.",
    );
  }

  const transaction: PaymentTransaction = {
    id: `demo_${database.generateId("payment")}`,
    orderId,
    method: request.paymentMethod,

    provider: "demo",
    mode: "demo",
    status: "pending",

    amount: summary.totalAmount,
    currency: "INR",

    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const result = simulateDemoPayment(
    transaction,
    "success",
  );

  const authorized = result.transaction;

  if (
    !result.success ||
    result.status !== "authorized" ||
    result.mode !== "demo" ||
    !authorized ||
    authorized.id !== transaction.id ||
    authorized.orderId !== orderId ||
    authorized.method !== request.paymentMethod ||
    authorized.provider !== "demo" ||
    authorized.mode !== "demo" ||
    authorized.status !== "authorized" ||
    authorized.currency !== "INR" ||
    !amountsMatch(
      authorized.amount,
      summary.totalAmount,
    ) ||
    typeof authorized.referenceId !== "string" ||
    !authorized.referenceId.startsWith("demo_ref_")
  ) {
    throw new OrderValidationError(
      result.message ||
        "Demo payment authorization failed.",
    );
  }

  return {
    transactionId: authorized.id,

    provider: "demo",
    mode: "demo",

    method: request.paymentMethod,

    status: "authorized",

    amount: authorized.amount,
    currency: "INR",

    referenceId: authorized.referenceId,

    createdAt: timestamp,

    authorizedAt:
      authorized.updatedAt ?? timestamp,

    updatedAt:
      authorized.updatedAt ?? timestamp,
  };
}

// VERIFY DEMO PAYMENT

function hasValidDemoPayment(
  order: Order,
): boolean {
  const demo = order.demoPayment;

  return (
    order.isDemoOrder === true &&
    order.paymentMode === "demo" &&
    order.paymentStatus === "pending" &&
    order.paymentMethod !== "cod" &&
    demo != null &&
    demo.provider === "demo" &&
    demo.mode === "demo" &&
    demo.status === "authorized" &&
    demo.method === order.paymentMethod &&
    demo.currency === "INR" &&
    typeof order.transactionId === "string" &&
    order.transactionId.startsWith("demo_") &&
    demo.transactionId === order.transactionId &&
    typeof demo.referenceId === "string" &&
    demo.referenceId.startsWith("demo_ref_") &&
    amountsMatch(
      demo.amount,
      order.summary.totalAmount,
    )
  );
}

// ORDER CONFIRMATION

function createConfirmedResponse(
  order: Order,
): CheckoutOrderResponse {
  if (order.status === "cancelled") {
    return {
      status: "rejected",
      message: "This order has already been cancelled.",
    };
  }

  const hasDemoMarker =
    order.isDemoOrder === true ||
    order.paymentMode === "demo" ||
    order.demoPayment != null ||
    (
      typeof order.transactionId === "string" &&
      order.transactionId.startsWith("demo_")
    );

  if (
    order.paymentMethod === "cod"
      ? hasDemoMarker ||
        (
          order.paymentStatus !== "pending" &&
          order.paymentStatus !== "paid"
        )
      : !isLocalMode ||
        !IS_DEMO_PAYMENT ||
        !ENABLED_ONLINE_METHODS.includes(
          order.paymentMethod,
        ) ||
        !hasValidDemoPayment(order)
  ) {
    return {
      status: "pending",
      message: "Order payment status requires verification.",
    };
  }

  return {
    status: "confirmed",

    orderId: order.id,

    paymentStatus:
      order.paymentStatus === "paid"
        ? "paid"
        : "pending",

    totalAmount: order.summary.totalAmount,

    ...(order.transactionId
      ? { transactionId: order.transactionId }
      : {}),

    ...(order.paymentMode !== undefined
      ? { paymentMode: order.paymentMode }
      : {}),

    ...(order.isDemoOrder !== undefined
      ? { isDemoOrder: order.isDemoOrder }
      : {}),

    ...(order.demoPayment
      ? { demoPayment: order.demoPayment }
      : {}),
  };
}

// CREATE ORDER

export async function createOrder(
  data: VerifiedCheckoutData,
): Promise<CheckoutOrderResponse> {
  try {
    ensureLocalMode();

    const { request, summary, delivery } = data;

    validateRequired(
      request.idempotencyKey,
      "Checkout request ID is required.",
    );

    if (!request.termsAccepted) {
      throw new OrderValidationError(
        "Please accept the terms and conditions.",
      );
    }

    return await localDatabase.transaction(
      [
        ORDER_KEY,
        PRODUCT_KEY,
        COUPON_KEY,
        COUPON_USAGE_KEY,
        SETTINGS_KEY,
        INVENTORY_KEY,
      ],

      (database): CheckoutOrderResponse => {
        const orders = database.getAll<Order>(
          ORDER_KEY,
        );

        // Duplicate order protection

        const existingOrder = orders.find(
          (order) =>
            order.idempotencyKey ===
            request.idempotencyKey,
        );

        if (existingOrder) {
          if (
            existingOrder.userId !== request.userId ||
            existingOrder.customerPhone !==
              request.shippingAddress.phone ||
            existingOrder.paymentMethod !==
              request.paymentMethod ||
            !amountsMatch(
              existingOrder.summary.totalAmount,
              summary.totalAmount,
            )
          ) {
            return {
              status: "pending",
              message:
                "Checkout request conflicts with an existing order.",
            };
          }

          return createConfirmedResponse(
            existingOrder,
          );
        }

        // Initialize products

        initializeProductCollection(database);

        const timestamp = currentDate();

        // Verify products

        const orderItems = createOrderItems(
          database,
          data,
        );

        // Verify pricing

        validateOrderSummary(orderItems, data);

        // Verify delivery

        validateOrderDelivery(database, data);

        const verifiedDeliveryMethodName =
          delivery.methodName;

        if (
          typeof verifiedDeliveryMethodName !== "string" ||
          !verifiedDeliveryMethodName.trim() ||
          (
            request.paymentMethod === "cod" &&
            delivery.cashOnDeliveryAvailable !== true
          )
        ) {
          throw new OrderValidationError(
            "Invalid delivery information. Please verify delivery again.",
          );
        }

        // Verify coupon

        const appliedCoupon = validateOrderCoupon(
          database,
          data,
          orders,
          timestamp,
        );

        // Generate order IDs

        const orderId = database.generateId("order");

        const orderNumber = generateOrderNumber(
          database,
          orders,
        );

        // Create demo payment if online method selected

        const demoPayment =
          createDemoPaymentSnapshot(
            database,
            data,
            orderId,
            timestamp,
          );

        // Create permanent order snapshot

        const order: Order = {
          id: orderId,
          orderNumber,

          idempotencyKey:
            request.idempotencyKey,

          ...(request.userId
            ? { userId: request.userId }
            : {}),

          customerName:
            request.shippingAddress.fullName,

          customerEmail:
            readString(request, "customerEmail") ?? "",

          customerPhone:
            request.shippingAddress.phone,

          items: orderItems,

          shippingAddress: {
            ...request.shippingAddress,
          },

          billingAddress: {
            ...request.billingAddress,
          },

          sameAsShipping:
            request.sameAsShipping,

          summary: {
            ...summary,
          },

          // Payment details

          paymentMethod: request.paymentMethod,

          paymentStatus: "pending",

          ...(demoPayment
            ? {
                paymentMode: "demo" as const,
                isDemoOrder: true,
                paymentProvider: "demo",
                transactionId:
                  demoPayment.transactionId,
                demoPayment,
              }
            : {}),

          status: "pending",

          // Delivery details

          delivery: {
            method: request.deliveryMethod,

            methodName:
              verifiedDeliveryMethodName,

            pincode:
              request.shippingAddress.pincode,

            pincodeVerified: true,

            deliveryCharge:
              summary.deliveryCharge,

            isFreeDelivery:
              delivery.isFreeDelivery,

            cashOnDeliveryAvailable:
              delivery.cashOnDeliveryAvailable === true,

            codCharge:
              summary.codCharge ?? 0,

            verifiedAt:
              data.verifiedAt,
          },

          // Tracking

          tracking: [
            createTrackingEntry(
              database,
              "pending",
              timestamp,
              "Your order has been placed successfully.",
            ),
          ],

          // Coupon

          ...(appliedCoupon
            ? { couponCode: appliedCoupon.code }
            : {}),

          // Order notes

          ...(request.orderNotes
            ? { orderNotes: request.orderNotes }
            : {}),

          termsAccepted: true,
          termsAcceptedAt: timestamp,

          // Inventory

          inventoryDeducted: true,
          inventoryDeductedAt: timestamp,
          inventoryRestored: false,

          returnRequests: [],

          createdAt: timestamp,
          updatedAt: timestamp,
        };

        // Deduct inventory

        deductInventoryBatch(database, {
          orderId: order.id,
          items: orderItems,
          timestamp,
        });

        // Save coupon usage

        if (appliedCoupon) {
          database.create<CouponUsageRecord>(
            COUPON_USAGE_KEY,
            {
              id: database.generateId("coupon-usage"),

              orderId: order.id,

              ...(request.userId
                ? { userId: request.userId }
                : {}),

              code: appliedCoupon.code,
              discountAmount: summary.couponDiscount,
              createdAt: timestamp,
            },
          );
        }

        // Save order

        const createdOrder = database.create<Order>(
          ORDER_KEY,
          order,
        );

        return createConfirmedResponse(createdOrder);
      },
    );
  } catch (error) {
    if (
      error instanceof OrderValidationError ||
      error instanceof InventoryValidationError
    ) {
      return {
        status: "rejected",
        message: error.message,
      };
    }

    return {
      status: "pending",
      message:
        "Unable to confirm the order. Please check your order status before retrying.",
    };
  }
}

// CHECK ORDER STATUS

export async function checkOrderStatus(
  idempotencyKey: string,
): Promise<CheckoutOrderResponse> {
  try {
    ensureLocalMode();

    validateRequired(
      idempotencyKey,
      "Checkout request ID is required.",
    );

    return await localDatabase.transaction(
      [ORDER_KEY],

      (database): CheckoutOrderResponse => {
        const order = database.find<Order>(
          ORDER_KEY,
          (record) =>
            record.idempotencyKey === idempotencyKey,
        );

        if (!order) {
          return {
            status: "rejected",
            message:
              "No order was found for this checkout request.",
          };
        }

        return createConfirmedResponse(order);
      },
    );
  } catch {
    return {
      status: "pending",
      message:
        "Order status could not be verified. Please try again.",
    };
  }
}

// UPDATE ORDER STATUS

export async function updateOrderStatus(
  payload: UpdateOrderStatusPayload,
): Promise<Order> {
  ensureLocalMode();

  return localDatabase.transaction(
    [ORDER_KEY],

    (database) => {
      const order = requireOrder(
        database,
        payload.orderId,
      );

      if (order.status === payload.status) {
        return order;
      }

      if (
        !statusTransitions[order.status].includes(
          payload.status,
        )
      ) {
        throw new OrderValidationError(
          "Invalid order status transition.",
        );
      }

      const timestamp = currentDate();

      const changes: Partial<Omit<Order, "id">> = {
        status: payload.status,
        updatedAt: timestamp,

        tracking: [
          ...order.tracking,

          createTrackingEntry(
            database,
            payload.status,
            timestamp,
            payload.description,
            payload.location,
          ),
        ],
      };

      switch (payload.status) {
        case "confirmed":
          changes.confirmedAt = timestamp;
          break;

        case "processing":
          changes.processingAt = timestamp;
          break;

        case "packed":
          changes.packedAt = timestamp;
          break;

        case "shipped":
          changes.shippedAt = timestamp;
          break;

        case "delivered":
          changes.deliveredAt = timestamp;
          break;
      }

      return database.update<Order>(
        ORDER_KEY,
        order.id,
        changes,
      );
    },
  );
}

// UPDATE SHIPPING DETAILS

export async function updateShippingDetails(
  payload: OrderShippingPayload,
): Promise<Order> {
  ensureLocalMode();

  validateRequired(
    payload.trackingNumber,
    "Tracking number is required.",
  );

  validateRequired(
    payload.courierName,
    "Courier name is required.",
  );

  return localDatabase.transaction(
    [ORDER_KEY],

    (database) => {
      const order = requireOrder(
        database,
        payload.orderId,
      );

      if (
        [
          "cancelled",
          "returned",
          "delivered",
        ].includes(order.status)
      ) {
        throw new OrderValidationError(
          "Shipping details cannot be changed for this order.",
        );
      }

      return database.update<Order>(
        ORDER_KEY,
        order.id,
        {
          trackingNumber:
            payload.trackingNumber.trim(),

          courierName:
            payload.courierName.trim(),

          ...(payload.estimatedDelivery
            ? {
                estimatedDelivery:
                  payload.estimatedDelivery,
              }
            : {}),

          updatedAt: currentDate(),
        },
      );
    },
  );
}

// CANCELLATION ELIGIBILITY

export function canCancelOrder(
  order: Order,
): boolean {
  return (
    cancellableStatuses.includes(order.status) &&
    order.paymentStatus === "pending" &&
    (
      (
        order.paymentMethod === "cod" &&
        order.isDemoOrder !== true &&
        order.paymentMode !== "demo" &&
        order.demoPayment == null
      ) ||
      hasValidDemoPayment(order)
    )
  );
}

// CANCEL ORDER

export async function cancelOrder(
  payload: CancelOrderPayload,
): Promise<Order> {
  ensureLocalMode();

  validateRequired(
    payload.reason,
    "Cancellation reason is required.",
  );

  return localDatabase.transaction(
    [
      ORDER_KEY,
      PRODUCT_KEY,
      INVENTORY_KEY,
    ],

    (database) => {
      const order = requireOrder(
        database,
        payload.orderId,
      );

      if (order.status === "cancelled") {
        return order;
      }

      if (!canCancelOrder(order)) {
        throw new OrderValidationError(
          "This order cannot be cancelled automatically.",
        );
      }

      const timestamp = currentDate();

      let inventoryRestored =
        order.inventoryRestored === true;

      // Restore inventory only once

      if (
        order.inventoryDeducted === true &&
        !inventoryRestored
      ) {
        restoreInventoryBatch(database, {
          orderId: order.id,
          items: order.items,
          timestamp,
        });

        inventoryRestored = true;
      }

      return database.update<Order>(
        ORDER_KEY,
        order.id,
        {
          status: "cancelled",

          cancelledAt: timestamp,

          cancellationReason:
            payload.reason.trim(),

          ...(order.demoPayment
            ? {
                demoPayment: {
                  ...order.demoPayment,
                  status: "cancelled" as const,
                  updatedAt: timestamp,
                },
              }
            : {}),

          inventoryRestored,

          ...(inventoryRestored
            ? {
                inventoryRestoredAt: timestamp,
              }
            : {}),

          updatedAt: timestamp,

          tracking: [
            ...order.tracking,

            createTrackingEntry(
              database,
              "cancelled",
              timestamp,
              payload.reason.trim(),
            ),
          ],
        },
      );
    },
  );
}

// CUSTOMER ORDER CANCELLATION

export async function cancelCustomerOrder(
  userId: string,
  payload: CancelOrderPayload,
): Promise<Order> {
  const order = await getCustomerOrder(
    userId,
    payload.orderId,
  );

  if (!order) {
    throw new OrderValidationError(
      "Order not found for this customer.",
    );
  }

  return cancelOrder(payload);
}

// RETURNABLE QUANTITY

export function getReturnableQuantity(
  order: Order,
  orderItemId: string,
): number {
  if (
    order.status !== "delivered" &&
    order.status !== "return_requested"
  ) {
    return 0;
  }

  const item = order.items.find(
    (record) => record.id === orderItemId,
  );

  if (!item?.returnAvailable) {
    return 0;
  }

  if (
    item.returnDeadline &&
    Date.parse(item.returnDeadline) < Date.now()
  ) {
    return 0;
  }

  const requestedQuantity = order.returnRequests
    .filter(
      (record) =>
        record.orderItemId === orderItemId &&
        record.status !== "rejected",
    )
    .reduce(
      (total, record) => total + record.quantity,
      0,
    );

  return Math.max(
    0,
    item.quantity - requestedQuantity,
  );
}

// RETURN ELIGIBILITY

export function canReturnProduct(
  order: Order,
  orderItemId: string,
): boolean {
  return (
    getReturnableQuantity(
      order,
      orderItemId,
    ) > 0
  );
}

// REQUEST ORDER RETURN

export async function requestOrderReturn(
  payload: CreateReturnRequestPayload,
): Promise<Order> {
  ensureLocalMode();

  validateQuantity(payload.quantity);

  validateRequired(
    payload.reason,
    "Return reason is required.",
  );

  return localDatabase.transaction(
    [ORDER_KEY],

    (database) => {
      const order = requireOrder(
        database,
        payload.orderId,
      );

      const returnableQuantity =
        getReturnableQuantity(
          order,
          payload.orderItemId,
        );

      if (
        payload.quantity > returnableQuantity
      ) {
        throw new OrderValidationError(
          "The requested product quantity is not eligible for return.",
        );
      }

      const timestamp = currentDate();

      return database.update<Order>(
        ORDER_KEY,
        order.id,
        {
          status: "return_requested",

          updatedAt: timestamp,

          returnRequests: [
            ...order.returnRequests,

            {
              id: database.generateId("return"),

              orderItemId: payload.orderItemId,

              reason: payload.reason.trim(),

              ...(payload.description
                ? {
                    description: payload.description,
                  }
                : {}),

              quantity: payload.quantity,

              status: "requested",

              requestedAt: timestamp,
            },
          ],

          tracking: [
            ...order.tracking,

            createTrackingEntry(
              database,
              "return_requested",
              timestamp,
              payload.reason.trim(),
            ),
          ],
        },
      );
    },
  );
}

// CUSTOMER RETURN REQUEST

export async function requestCustomerReturn(
  userId: string,
  payload: CreateReturnRequestPayload,
): Promise<Order> {
  const order = await getCustomerOrder(
    userId,
    payload.orderId,
  );

  if (!order) {
    throw new OrderValidationError(
      "Order not found for this customer.",
    );
  }

  return requestOrderReturn(payload);
}

// UPDATE RETURN STATUS

export async function updateReturnStatus(
  payload: OrderReturnStatusPayload,
): Promise<Order> {
  ensureLocalMode();

  return localDatabase.transaction(
    [ORDER_KEY],

    (database) => {
      const order = requireOrder(
        database,
        payload.orderId,
      );

      const returnRequest = order.returnRequests.find(
        (record) =>
          record.id === payload.returnId,
      );

      if (!returnRequest) {
        throw new OrderValidationError(
          "Return request not found.",
        );
      }

      if (returnRequest.status === payload.status) {
        return order;
      }

      if (
        !returnTransitions[
          returnRequest.status
        ].includes(payload.status)
      ) {
        throw new OrderValidationError(
          "Invalid return status transition.",
        );
      }

      const timestamp = currentDate();

      const updatedReturns = order.returnRequests.map(
        (record) =>
          record.id === payload.returnId
            ? {
                ...record,
                status: payload.status,
                updatedAt: timestamp,
              }
            : record,
      );

      const allItemsReturned = order.items.every(
        (item) => {
          const returnedQuantity = updatedReturns
            .filter(
              (record) =>
                record.orderItemId === item.id &&
                record.status === "completed",
            )
            .reduce(
              (total, record) =>
                total + record.quantity,
              0,
            );

          return returnedQuantity >= item.quantity;
        },
      );

      const hasPendingReturn = updatedReturns.some(
        (record) =>
          record.status === "requested" ||
          record.status === "approved",
      );

      const nextStatus: OrderStatus =
        allItemsReturned
          ? "returned"
          : hasPendingReturn
            ? "return_requested"
            : "delivered";

      return database.update<Order>(
        ORDER_KEY,
        order.id,
        {
          status: nextStatus,

          returnRequests: updatedReturns,

          updatedAt: timestamp,

          tracking: [
            ...order.tracking,

            createTrackingEntry(
              database,
              nextStatus,
              timestamp,
              `Return request ${payload.status}.`,
            ),
          ],
        },
      );
    },
  );
}

// ORDER TRACKING

export async function getOrderTracking(
  orderId: string,
): Promise<OrderTracking[]> {
  const order = await getOrderById(orderId);

  if (!order) {
    throw new OrderValidationError(
      "Order not found.",
    );
  }

  return [...order.tracking].sort(
    (first, second) =>
      new Date(first.timestamp).getTime() -
      new Date(second.timestamp).getTime(),
  );
}

// CUSTOMER ORDER COUNT

export async function getCustomerOrderCount(
  userId: string,
): Promise<number> {
  const orders = await getOrdersByUserId(userId);

  return orders.length;
}

// TOTAL ORDER COUNT

export async function getOrderCount(): Promise<number> {
  const orders = await getAllOrders();

  return orders.length;
}

// ORDER STATISTICS

export async function getOrderStatistics(
  filters: OrderFilters = {},
): Promise<OrderStatisticsResult> {
  const orders = await getOrders(filters);

  const validOrders = orders.filter(
    (order) =>
      order.status !== "cancelled" &&
      order.status !== "returned",
  );

  // Demo payments are never counted as paid revenue.

  const paidOrders = validOrders.filter(
    (order) =>
      order.paymentStatus === "paid" &&
      order.isDemoOrder !== true &&
      order.paymentMode !== "demo" &&
      order.demoPayment == null,
  );

  const totalOrderValue = roundAmount(
    validOrders.reduce(
      (total, order) =>
        total + order.summary.totalAmount,
      0,
    ),
  );

  const paidOrderValue = roundAmount(
    paidOrders.reduce(
      (total, order) =>
        total + order.summary.totalAmount,
      0,
    ),
  );

  const totalDiscount = roundAmount(
    validOrders.reduce(
      (total, order) =>
        total + order.summary.totalDiscount,
      0,
    ),
  );

  const countStatus = (
    status: OrderStatus,
  ): number =>
    orders.filter(
      (order) => order.status === status,
    ).length;

  return {
    totalOrders: orders.length,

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

    paidOrders: paidOrders.length,

    unpaidOrders:
      validOrders.length - paidOrders.length,

    totalOrderValue,

    paidOrderValue,

    totalDiscount,

    averageOrderValue:
      validOrders.length > 0
        ? roundAmount(
            totalOrderValue / validOrders.length,
          )
        : 0,
  };
}

// CUSTOMER STATISTICS

export async function getCustomerOrderStatistics(
  userId: string,
): Promise<OrderStatisticsResult> {
  validateRequired(
    userId,
    "User ID is required.",
  );

  return getOrderStatistics({
    userId,
  });
}

// COUPON USAGE RECORDS

export async function getCouponUsageRecords(): Promise<
  CouponUsageRecord[]
> {
  ensureLocalMode();

  if (localDatabase.hasPendingTransaction()) {
    await localDatabase.recoverPendingTransaction();
  }

  return localDatabase.getAll<CouponUsageRecord>(
    COUPON_USAGE_KEY,
  );
}

// ORDER INVENTORY HISTORY

export async function getOrderInventoryHistory(
  orderId: string,
): Promise<OrderInventoryRecord[]> {
  ensureLocalMode();

  validateRequired(
    orderId,
    "Order ID is required.",
  );

  if (localDatabase.hasPendingTransaction()) {
    await localDatabase.recoverPendingTransaction();
  }

  return localDatabase
    .getAll<OrderInventoryRecord>(INVENTORY_KEY)
    .filter(
      (record) => record.orderId === orderId,
    );
}

// ORDER SUBSCRIPTION

export function subscribeToOrders(
  callback: () => void,
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === ORDER_KEY ||
      key === "*"
    ) {
      callback();
    }
  });
}

// ORDER GATEWAY

export const orderGateway: CheckoutOrderGateway = {
  submit: createOrder,
  checkStatus: checkOrderStatus,
};

// SERVICE EXPORTS

export const orderService = {
  initialize: initializeOrders,

  initializeOrders,

  createOrder,
  checkOrderStatus,

  getAllOrders,
  getOrders,
  getPaginatedOrders,

  getOrderById,
  getOrderByNumber,
  getOrdersByUserId,
  getCustomerOrder,

  getActiveOrders,
  getDeliveredOrders,
  getCancelledOrders,

  updateOrderStatus,
  updateShippingDetails,

  canCancelOrder,
  cancelOrder,
  cancelCustomerOrder,

  getReturnableQuantity,
  canReturnProduct,

  requestOrderReturn,
  requestCustomerReturn,
  updateReturnStatus,

  getOrderTracking,

  getOrderCount,
  getCustomerOrderCount,

  getOrderStatistics,
  getCustomerOrderStatistics,

  getOrderCouponContext,
  getCouponUsageRecords,

  getOrderInventoryHistory,

  subscribe: subscribeToOrders,
  subscribeToOrders,

  gateway: orderGateway,
};

export default orderService;