import {
  STORAGE_KEYS,
} from "@/config/storageKeys";

import type {
  DatabaseTransaction,
} from "@/lib/localDatabase";

import type {
  Product,
  ProductVariant,
  ProductAttributeValue,
} from "@/types/product";

// ==========================================
// RUBY WATCH — INVENTORY SERVICE
// ==========================================

// ==========================================
// INVENTORY OPERATION TYPE
// ==========================================

export type InventoryOperation =
  | "order-deduction"
  | "cancellation-restoration";

// ==========================================
// INVENTORY REQUIREMENT
// ==========================================

export interface InventoryRequirement {
  productId: string;

  variantId?: string;

  quantity: number;
}

// ==========================================
// PRODUCT INVENTORY STATUS
// ==========================================

export interface ProductInventoryStatus {
  productId: string;

  hasVariants: boolean;

  productStock: number;

  variantStock: number;

  expectedStock: number;

  isConsistent: boolean;

  inStock: boolean;
}

// ==========================================
// RESOLVED INVENTORY TARGET
// ==========================================

interface InventoryTarget {
  product: Product;

  variant?: ProductVariant;

  variantIndex: number;

  availableStock: number;
}

// ==========================================
// INVENTORY SNAPSHOT
// ==========================================

export interface InventorySnapshot {
  productId: string;

  productName: string;

  name: string;

  slug: string;

  sku: string;

  image: string;

  category: string;

  brand: string;

  variantId?: string;

  variantName?: string;

  selectedColor?: string;

  selectedSize?: string;

  price: number;

  originalPrice: number;

  availableStock: number;

  productStock: number;

  returnAvailable: boolean;
}

// ==========================================
// VERIFIED INVENTORY REQUIREMENT
// ==========================================

export interface VerifiedInventoryRequirement
  extends InventoryRequirement {
  inventory: InventorySnapshot;
}

// ==========================================
// INVENTORY MOVEMENT PAYLOAD
// ==========================================

export interface InventoryMovementPayload
  extends InventoryRequirement {
  orderId: string;

  type: InventoryOperation;

  timestamp?: string;
}

// ==========================================
// INVENTORY MOVEMENT RECORD
// ==========================================

export interface InventoryMovementRecord {
  id: string;

  orderId: string;

  productId: string;

  variantId?: string;

  variantName?: string;

  sku: string;

  type: InventoryOperation;

  quantity: number;

  previousStock: number;

  currentStock: number;

  previousProductStock: number;

  currentProductStock: number;

  createdAt: string;
}

// ==========================================
// INVENTORY MOVEMENT RESULT
// ==========================================

export interface InventoryMovementResult {
  product: Product;

  movement: InventoryMovementRecord;
}

// ==========================================
// INVENTORY BATCH PAYLOAD
// ==========================================

export interface InventoryBatchPayload {
  orderId: string;

  items: readonly InventoryRequirement[];

  type: InventoryOperation;

  timestamp?: string;
}

// ==========================================
// INVENTORY VALIDATION ERROR
// ==========================================

export class InventoryValidationError
  extends Error {
  constructor(message: string) {
    super(message);

    this.name =
      "InventoryValidationError";
  }
}

// ==========================================
// VALIDATE IDENTIFIER
// ==========================================

function validateIdentifier(
  value: string,

  message: string
): void {
  if (
    typeof value !== "string" ||

    !value.trim()
  ) {
    throw new InventoryValidationError(
      message
    );
  }
}

// ==========================================
// VALIDATE STOCK
// ==========================================

function validateStock(
  stock: number,

  message: string
): void {
  if (
    !Number.isSafeInteger(stock) ||

    stock < 0
  ) {
    throw new InventoryValidationError(
      message
    );
  }
}

// ==========================================
// VALIDATE INVENTORY QUANTITY
// ==========================================

export function validateInventoryQuantity(
  quantity: number
): void {
  if (
    !Number.isSafeInteger(quantity) ||

    quantity <= 0
  ) {
    throw new InventoryValidationError(
      "Inventory quantity must be a positive integer."
    );
  }
}

// ==========================================
// VALIDATE PRICE
// ==========================================

function validatePrice(
  price: number,

  message: string
): void {
  if (
    !Number.isFinite(price) ||

    price < 0
  ) {
    throw new InventoryValidationError(
      message
    );
  }
}

// ==========================================
// NORMALIZE PRODUCT OPTION
// ==========================================

function normalizeOption(
  value?: string
): string | undefined {
  if (
    typeof value !== "string"
  ) {
    return undefined;
  }

  return value.trim() ||
    undefined;
}

// ==========================================
// NORMALIZE ATTRIBUTE VALUE
// ==========================================

function normalizeAttributeValue(
  value: ProductAttributeValue
): string | undefined {
  if (Array.isArray(value)) {
    return normalizeOption(
      value.join(", ")
    );
  }

  return normalizeOption(
    String(value)
  );
}

// ==========================================
// GET VARIANT ATTRIBUTE
// ==========================================

export function getVariantAttribute(
  variant: ProductVariant,

  attribute: string
): string | undefined {
  const attributes =
    variant.attributes;

  if (
    !attributes ||

    typeof attributes !== "object"
  ) {
    return undefined;
  }

  const key =
    Object.keys(
      attributes
    ).find(
      (item) =>
        item.toLowerCase() ===
        attribute.toLowerCase()
    );

  if (!key) {
    return undefined;
  }

  const value =
    attributes[key];

  if (
    value === undefined ||

    value === null
  ) {
    return undefined;
  }

  return normalizeAttributeValue(
    value
  );
}

// ==========================================
// CHECK PRODUCT HAS VARIANTS
// ==========================================

export function hasProductVariants(
  product: Product
): boolean {
  return (
    Array.isArray(
      product.variants
    ) &&

    product.variants.length > 0
  );
}

// ==========================================
// GET PRODUCT VARIANT
// ==========================================

export function getProductVariant(
  product: Product,

  variantId?: string
): ProductVariant | undefined {
  if (
    !variantId ||

    !Array.isArray(
      product.variants
    )
  ) {
    return undefined;
  }

  return product.variants.find(
    (variant) =>
      variant.id === variantId
  );
}

// ==========================================
// GET INVENTORY GROUP KEY
// ==========================================

export function getInventoryKey(
  productId: string,

  variantId?: string
): string {
  validateIdentifier(
    productId,

    "Product ID is required."
  );

  if (
    variantId !== undefined
  ) {
    validateIdentifier(
      variantId,

      "Variant ID is invalid."
    );
  }

  return JSON.stringify([
    productId,

    variantId ?? null,
  ]);
}

// ==========================================
// VALIDATE PRODUCT VARIANTS
// ==========================================

function validateProductVariants(
  product: Product
): void {
  if (
    product.variants !== undefined &&

    !Array.isArray(
      product.variants
    )
  ) {
    throw new InventoryValidationError(
      `Invalid variant data for ${product.name}.`
    );
  }

  const variants =
    product.variants ?? [];

  const variantIds =
    new Set<string>();

  for (
    const variant of variants
  ) {
    validateIdentifier(
      variant.id,

      `Invalid variant ID for ${product.name}.`
    );

    if (
      variantIds.has(
        variant.id
      )
    ) {
      throw new InventoryValidationError(
        `Duplicate variant ID for ${product.name}.`
      );
    }

    variantIds.add(
      variant.id
    );

    validateStock(
      variant.stock,

      `Invalid stock for ${product.name} - ${variant.name}.`
    );
  }
}

// ==========================================
// CALCULATE TOTAL VARIANT STOCK
// ==========================================

export function calculateVariantStock(
  product: Product
): number {
  validateProductVariants(
    product
  );

  const total =
    (
      product.variants ?? []
    ).reduce(
      (sum, variant) =>
        sum + variant.stock,

      0
    );

  validateStock(
    total,

    `Invalid combined variant stock for ${product.name}.`
  );

  return total;
}

// ==========================================
// GET PRODUCT INVENTORY STATUS
// ==========================================

export function getProductInventoryStatus(
  product: Product
): ProductInventoryStatus {
  validateIdentifier(
    product.id,

    "Product ID is required."
  );

  validateStock(
    product.stock,

    `Invalid product stock for ${product.name}.`
  );

  const hasVariants =
    hasProductVariants(
      product
    );

  const variantStock =
    calculateVariantStock(
      product
    );

  const expectedStock =
    hasVariants

      ? variantStock

      : product.stock;

  return {
    productId:
      product.id,

    hasVariants,

    productStock:
      product.stock,

    variantStock,

    expectedStock,

    isConsistent:
      product.stock ===
        expectedStock,

    inStock:
      expectedStock > 0,
  };
}

// ==========================================
// VALIDATE INVENTORY CONSISTENCY
// ==========================================

function validateInventoryConsistency(
  product: Product
): void {
  const status =
    getProductInventoryStatus(
      product
    );

  // For a variant-based product,
  // parent stock must match the total
  // of all variant stocks.

  if (
    !status.isConsistent
  ) {
    throw new InventoryValidationError(
      `Inventory mismatch for ${product.name}. Product stock is ${status.productStock}, but variant stock totals ${status.variantStock}.`
    );
  }
}

// ==========================================
// RESOLVE INVENTORY TARGET
// ==========================================

function resolveInventoryTarget(
  product: Product,

  variantId?: string
): InventoryTarget {
  validateInventoryConsistency(
    product
  );

  // ========================================
  // VARIANT PRODUCT
  // ========================================

  if (
    hasProductVariants(
      product
    )
  ) {
    if (!variantId) {
      throw new InventoryValidationError(
        `Please select a variant of ${product.name}.`
      );
    }

    validateIdentifier(
      variantId,

      "Invalid variant ID."
    );

    const variants =
      product.variants ?? [];

    const variantIndex =
      variants.findIndex(
        (variant) =>
          variant.id === variantId
      );

    if (
      variantIndex === -1
    ) {
      throw new InventoryValidationError(
        `Selected variant of ${product.name} is unavailable.`
      );
    }

    const variant =
      variants[variantIndex];

    return {
      product,

      variant,

      variantIndex,

      availableStock:
        variant.stock,
    };
  }

  // ========================================
  // STANDARD PRODUCT
  // ========================================

  if (
    variantId !== undefined
  ) {
    throw new InventoryValidationError(
      `${product.name} does not have the selected variant.`
    );
  }

  return {
    product,

    variantIndex: -1,

    availableStock:
      product.stock,
  };
}

// ==========================================
// RESOLVE PRODUCT PRICING
// ==========================================

function resolveInventoryPricing(
  target: InventoryTarget
): {
  price: number;

  originalPrice: number;
} {
  const {
    product,

    variant,
  } = target;

  const price =
    variant

      ? variant.price

      : product.price;

  const originalPrice =
    variant

      ? variant.originalPrice ??
        variant.price

      : product.originalPrice;

  validatePrice(
    price,

    `Invalid price for ${product.name}.`
  );

  validatePrice(
    originalPrice,

    `Invalid original price for ${product.name}.`
  );

  return {
    price,

    originalPrice:
      Math.max(
        price,

        originalPrice
      ),
  };
}

// ==========================================
// GET INVENTORY SNAPSHOT
// ==========================================

export function getInventorySnapshot(
  product: Product,

  variantId?: string
): InventorySnapshot {
  if (
    !product.isActive ||

    !product.inStock
  ) {
    throw new InventoryValidationError(
      `${product.name} is currently unavailable.`
    );
  }

  const target =
    resolveInventoryTarget(
      product,

      variantId
    );

  const { variant } =
    target;

  const {
    price,

    originalPrice,
  } = resolveInventoryPricing(
    target
  );

  const selectedColor =
    variant

      ? getVariantAttribute(
          variant,

          "color"
        ) ??
        normalizeOption(
          product.color
        )

      : normalizeOption(
          product.color
        );

  const selectedSize =
    variant

      ? getVariantAttribute(
          variant,

          "size"
        ) ??
        normalizeOption(
          product.size
        )

      : normalizeOption(
          product.size
        );

  return {
    productId:
      product.id,

    productName:
      product.name,

    name:
      variant

        ? `${product.name} - ${variant.name}`

        : product.name,

    slug:
      product.slug,

    sku:
      variant?.sku ??
        product.sku,

    image:
      variant?.image ||

      product.image ||

      product.images?.[0] ||

      "",

    category:
      product.category,

    brand:
      product.brand,

    ...(variant
      ? {
          variantId:
            variant.id,

          variantName:
            variant.name,
        }
      : {}),

    ...(selectedColor
      ? { selectedColor }
      : {}),

    ...(selectedSize
      ? { selectedSize }
      : {}),

    price,

    originalPrice,

    availableStock:
      target.availableStock,

    productStock:
      product.stock,

    returnAvailable:
      product.returnAvailable,
  };
}

// ==========================================
// GET AVAILABLE STOCK
// ==========================================

export function getAvailableInventoryStock(
  product: Product,

  variantId?: string
): number {
  if (
    !product.isActive ||

    !product.inStock
  ) {
    return 0;
  }

  const target =
    resolveInventoryTarget(
      product,

      variantId
    );

  return target.availableStock;
}

// ==========================================
// GROUP INVENTORY REQUIREMENTS
// ==========================================

export function groupInventoryRequirements(
  items: readonly InventoryRequirement[]
): InventoryRequirement[] {
  const grouped =
    new Map<
      string,
      InventoryRequirement
    >();

  for (
    const item of items
  ) {
    validateInventoryQuantity(
      item.quantity
    );

    const key =
      getInventoryKey(
        item.productId,

        item.variantId
      );

    const existing =
      grouped.get(key);

    const quantity =
      (
        existing?.quantity ?? 0
      ) + item.quantity;

    validateInventoryQuantity(
      quantity
    );

    grouped.set(
      key,

      {
        productId:
          item.productId,

        ...(item.variantId
          ? {
              variantId:
                item.variantId,
            }
          : {}),

        quantity,
      }
    );
  }

  return Array.from(
    grouped.values()
  );
}

// ==========================================
// VALIDATE INVENTORY REQUIREMENTS
// ==========================================

export function validateInventoryRequirements(
  products: readonly Product[],

  items: readonly InventoryRequirement[]
): VerifiedInventoryRequirement[] {
  const groupedRequirements =
    groupInventoryRequirements(
      items
    );

  if (
    groupedRequirements.length === 0
  ) {
    throw new InventoryValidationError(
      "No inventory requirements were provided."
    );
  }

  const productMap =
    new Map(
      products.map(
        (product) => [
          product.id,

          product,
        ]
      )
    );

  return groupedRequirements.map(
    (requirement) => {
      const product =
        productMap.get(
          requirement.productId
        );

      if (!product) {
        throw new InventoryValidationError(
          `Product not found: ${requirement.productId}`
        );
      }

      const inventory =
        getInventorySnapshot(
          product,

          requirement.variantId
        );

      if (
        requirement.quantity >
          inventory.availableStock
      ) {
        throw new InventoryValidationError(
          `Only ${inventory.availableStock} units of ${inventory.name} are available.`
        );
      }

      return {
        ...requirement,

        inventory,
      };
    }
  );
}

// ==========================================
// CHECK SINGLE INVENTORY REQUIREMENT
// ==========================================

export function validateInventoryRequirement(
  product: Product,

  requirement: InventoryRequirement
): InventorySnapshot {
  if (
    product.id !==
      requirement.productId
  ) {
    throw new InventoryValidationError(
      "Inventory product identifier mismatch."
    );
  }

  validateInventoryQuantity(
    requirement.quantity
  );

  const snapshot =
    getInventorySnapshot(
      product,

      requirement.variantId
    );

  if (
    requirement.quantity >
      snapshot.availableStock
  ) {
    throw new InventoryValidationError(
      `Only ${snapshot.availableStock} units of ${snapshot.name} are available.`
    );
  }

  return snapshot;
}

// ==========================================
// GET INVENTORY HISTORY
// WITHIN DATABASE TRANSACTION
// ==========================================

function getInventoryHistory(
  database: DatabaseTransaction,

  orderId: string,

  productId: string,

  variantId?: string
): InventoryMovementRecord[] {
  return database
    .getAll<InventoryMovementRecord>(
      STORAGE_KEYS.INVENTORY_HISTORY
    )
    .filter(
      (record) =>
        record.orderId === orderId &&

        record.productId === productId &&

        (
          record.variantId ?? null
        ) ===
        (
          variantId ?? null
        )
    );
}

// ==========================================
// VALIDATE INVENTORY MOVEMENT HISTORY
// ==========================================

function validateMovementHistory(
  database: DatabaseTransaction,

  payload: InventoryMovementPayload
): void {
  const history =
    getInventoryHistory(
      database,

      payload.orderId,

      payload.productId,

      payload.variantId
    );

  // ========================================
  // PREVENT DUPLICATE MOVEMENT
  // ========================================

  if (
    history.some(
      (record) =>
        record.type ===
          payload.type
    )
  ) {
    throw new InventoryValidationError(
      "This inventory operation has already been recorded."
    );
  }

  // ========================================
  // VERIFY ORIGINAL STOCK DEDUCTION
  // ========================================

  if (
    payload.type ===
      "cancellation-restoration"
  ) {
    const deductions =
      history.filter(
        (record) =>
          record.type ===
            "order-deduction"
      );

    const deductedQuantity =
      deductions.reduce(
        (total, record) => {
          validateInventoryQuantity(
            record.quantity
          );

          return (
            total +
              record.quantity
          );
        },

        0
      );

    if (
      deductions.length !== 1 ||

      deductedQuantity !==
        payload.quantity
    ) {
      throw new InventoryValidationError(
        "Original inventory deduction could not be verified. Stock restoration requires manual reconciliation."
      );
    }
  }
}

// ==========================================
// APPLY INVENTORY MOVEMENT
// ==========================================

// This function must be executed inside
// localDatabase.transaction().
//
// Required transaction keys:
//
// STORAGE_KEYS.PRODUCTS
// STORAGE_KEYS.INVENTORY_HISTORY
//
// The order service must also include
// its order and coupon collections.

export function applyInventoryMovement(
  database: DatabaseTransaction,

  payload: InventoryMovementPayload
): InventoryMovementResult {
  // ========================================
  // VALIDATE REQUEST
  // ========================================

  validateIdentifier(
    payload.orderId,

    "Inventory order ID is required."
  );

  validateIdentifier(
    payload.productId,

    "Inventory product ID is required."
  );

  validateInventoryQuantity(
    payload.quantity
  );

  if (
    payload.type !==
      "order-deduction" &&

    payload.type !==
      "cancellation-restoration"
  ) {
    throw new InventoryValidationError(
      "Invalid inventory operation."
    );
  }

  // ========================================
  // LOAD LATEST PRODUCT
  // ========================================

  const product =
    database.getById<Product>(
      STORAGE_KEYS.PRODUCTS,

      payload.productId
    );

  if (!product) {
    throw new InventoryValidationError(
      "The inventory product could not be found."
    );
  }

  // ========================================
  // RESOLVE PRODUCT OR VARIANT
  // ========================================

  const target =
    resolveInventoryTarget(
      product,

      payload.variantId
    );

  // ========================================
  // VALIDATE INVENTORY HISTORY
  // ========================================

  validateMovementHistory(
    database,

    payload
  );

  const isDeduction =
    payload.type ===
      "order-deduction";

  // ========================================
  // VERIFY DEDUCTION REQUIREMENTS
  // ========================================

  if (isDeduction) {
    validateInventoryRequirement(
      product,

      payload
    );
  }

  // Restoration is intentionally allowed
  // for inactive and out-of-stock products.

  // ========================================
  // CALCULATE UPDATED INVENTORY
  // ========================================

  const previousStock =
    target.availableStock;

  const nextStock =
    isDeduction

      ? previousStock -
        payload.quantity

      : previousStock +
        payload.quantity;

  validateStock(
    nextStock,

    `Insufficient or invalid inventory for ${product.name}.`
  );

  const nextProductStock =
    isDeduction

      ? product.stock -
        payload.quantity

      : product.stock +
        payload.quantity;

  validateStock(
    nextProductStock,

    `Invalid aggregate stock for ${product.name}.`
  );

  const timestamp =
    payload.timestamp ??
    new Date().toISOString();

  if (
    !Number.isFinite(
      Date.parse(timestamp)
    )
  ) {
    throw new InventoryValidationError(
      "Invalid inventory timestamp."
    );
  }

  // ========================================
  // CREATE PRODUCT UPDATE
  // ========================================

  const changes: Partial<
    Omit<Product, "id">
  > = {
    stock:
      nextProductStock,

    inStock:
      nextProductStock > 0,

    updatedAt:
      timestamp,
  };

  // ========================================
  // UPDATE SELECTED VARIANT STOCK
  // ========================================

  if (target.variant) {
    const variants =
      product.variants ?? [];

    changes.variants =
      variants.map(
        (variant, index) =>
          index ===
            target.variantIndex

            ? {
                ...variant,

                stock:
                  nextStock,
              }

            : variant
      );
  }

  // ========================================
  // VALIDATE UPDATED STOCK CONSISTENCY
  // ========================================

  const expectedProduct: Product = {
    ...product,

    ...changes,
  };

  validateInventoryConsistency(
    expectedProduct
  );

  // ========================================
  // UPDATE PRODUCT DATABASE
  // ========================================

  const updatedProduct =
    database.update<Product>(
      STORAGE_KEYS.PRODUCTS,

      product.id,

      changes
    );

  // ========================================
  // CREATE INVENTORY MOVEMENT HISTORY
  // ========================================

  const movement =
    database.create<InventoryMovementRecord>(
      STORAGE_KEYS.INVENTORY_HISTORY,

      {
        id:
          database.generateId(
            "inventory"
          ),

        orderId:
          payload.orderId,

        productId:
          product.id,

        ...(target.variant
          ? {
              variantId:
                target.variant.id,

              variantName:
                target.variant.name,
            }
          : {}),

        sku:
          target.variant?.sku ??
            product.sku,

        type:
          payload.type,

        quantity:
          payload.quantity,

        previousStock,

        currentStock:
          nextStock,

        previousProductStock:
          product.stock,

        currentProductStock:
          nextProductStock,

        createdAt:
          timestamp,
      }
    );

  // ========================================
  // RETURN UPDATED INVENTORY
  // ========================================

  return {
    product:
      updatedProduct,

    movement,
  };
}

// ==========================================
// DEDUCT ORDER INVENTORY
// ==========================================

export function deductOrderInventory(
  database: DatabaseTransaction,

  payload: Omit<
    InventoryMovementPayload,

    "type"
  >
): InventoryMovementResult {
  return applyInventoryMovement(
    database,

    {
      ...payload,

      type:
        "order-deduction",
    }
  );
}

// ==========================================
// RESTORE CANCELLED ORDER INVENTORY
// ==========================================

export function restoreOrderInventory(
  database: DatabaseTransaction,

  payload: Omit<
    InventoryMovementPayload,

    "type"
  >
): InventoryMovementResult {
  return applyInventoryMovement(
    database,

    {
      ...payload,

      type:
        "cancellation-restoration",
    }
  );
}

// ==========================================
// APPLY INVENTORY BATCH
// ==========================================

export function applyInventoryBatch(
  database: DatabaseTransaction,

  payload: InventoryBatchPayload
): InventoryMovementResult[] {
  validateIdentifier(
    payload.orderId,

    "Order ID is required."
  );

  const requirements =
    groupInventoryRequirements(
      payload.items
    );

  if (
    requirements.length === 0
  ) {
    throw new InventoryValidationError(
      "No inventory items were provided."
    );
  }

  const timestamp =
    payload.timestamp ??
    new Date().toISOString();

  return requirements.map(
    (requirement) =>
      applyInventoryMovement(
        database,

        {
          ...requirement,

          orderId:
            payload.orderId,

          type:
            payload.type,

          timestamp,
        }
      )
  );
}

// ==========================================
// DEDUCT COMPLETE ORDER INVENTORY
// ==========================================

export function deductInventoryBatch(
  database: DatabaseTransaction,

  payload: Omit<
    InventoryBatchPayload,

    "type"
  >
): InventoryMovementResult[] {
  return applyInventoryBatch(
    database,

    {
      ...payload,

      type:
        "order-deduction",
    }
  );
}

// ==========================================
// RESTORE COMPLETE ORDER INVENTORY
// ==========================================

export function restoreInventoryBatch(
  database: DatabaseTransaction,

  payload: Omit<
    InventoryBatchPayload,

    "type"
  >
): InventoryMovementResult[] {
  return applyInventoryBatch(
    database,

    {
      ...payload,

      type:
        "cancellation-restoration",
    }
  );
}

// ==========================================
// MAIN INVENTORY SERVICE EXPORT
// ==========================================

export const inventoryService = {
  // Product and variant helpers

  hasProductVariants,

  getProductVariant,

  getVariantAttribute,

  getInventoryKey,

  // Inventory status

  calculateVariantStock,

  getProductInventoryStatus,

  getAvailableInventoryStock,

  getInventorySnapshot,

  // Inventory validation

  validateInventoryQuantity,

  groupInventoryRequirements,

  validateInventoryRequirement,

  validateInventoryRequirements,

  // Inventory movements

  applyInventoryMovement,

  deductOrderInventory,

  restoreOrderInventory,

  // Batch inventory movements

  applyInventoryBatch,

  deductInventoryBatch,

  restoreInventoryBatch,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default inventoryService;