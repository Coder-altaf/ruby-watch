import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  CartState,
  CartItem,
  AddToCartPayload,
  UpdateCartQuantityPayload,
} from "@/types/cart";

import type {
  Product,
  ProductVariant,
} from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 10.02.04
// CENTRALIZED VARIANT AWARE CART
// ==========================================

// ==========================================
// TYPES
// ==========================================

type CartRootState = {
  cart: CartState;
};

export interface CartValidationResult {
  success: boolean;
  message?: string;
  availableStock: number;
  currentQuantity: number;
  remainingStock: number;
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: CartState = {
  items: [],

  totalItems: 0,
  totalQuantity: 0,

  subtotal: 0,
  originalTotal: 0,
  totalDiscount: 0,

  deliveryCharge: 0,
  totalAmount: 0,

  loading: false,
  error: null,
};

// ==========================================
// NUMBER UTILITIES
// ==========================================

function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(
    (value + Number.EPSILON) * 100,
  ) / 100;
}

function normalizeStock(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(
    0,
    Math.floor(value),
  );
}

function isValidQuantity(
  quantity: number,
): boolean {
  return (
    Number.isSafeInteger(quantity) &&
    quantity > 0
  );
}

function normalizeOption(
  value?: string,
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value.trim() || undefined;
}

// ==========================================
// FIND PRODUCT VARIANT
// ==========================================

export function getCartProductVariant(
  product: Product,
  variantId?: string,
): ProductVariant | undefined {
  if (!variantId) {
    return undefined;
  }

  if (!Array.isArray(product.variants)) {
    return undefined;
  }

  return product.variants.find(
    (variant) =>
      variant?.id === variantId,
  );
}

// ==========================================
// VARIANT ATTRIBUTE
// ==========================================

function getVariantAttribute(
  variant: ProductVariant | undefined,
  attribute: string,
): string | undefined {
  if (
    !variant ||
    !variant.attributes
  ) {
    return undefined;
  }

  const key = Object.keys(
    variant.attributes,
  ).find(
    (item) =>
      item.toLowerCase() ===
      attribute.toLowerCase(),
  );

  if (!key) {
    return undefined;
  }

  const value =
    variant.attributes[key];

  if (
    value === undefined ||
    value === null
  ) {
    return undefined;
  }

  return normalizeOption(
    Array.isArray(value)
      ? value.join(", ")
      : String(value),
  );
}

// ==========================================
// VALIDATE PRODUCT VARIANT
// ==========================================

function hasProductVariants(
  product: Product,
): boolean {
  return (
    Array.isArray(product.variants) &&
    product.variants.length > 0
  );
}

function isValidProductVariant(
  product: Product,
  variantId?: string,
): boolean {
  if (variantId) {
    return Boolean(
      getCartProductVariant(
        product,
        variantId,
      ),
    );
  }

  return !hasProductVariants(product);
}

// ==========================================
// RESOLVE SELECTED PRODUCT OPTIONS
// ==========================================

function resolveCartOptions(
  product: Product,
  variantId?: string,
  selectedColor?: string,
  selectedSize?: string,
) {
  const variant =
    getCartProductVariant(
      product,
      variantId,
    );

  const finalColor = variant
    ? getVariantAttribute(
        variant,
        "color",
      ) ?? normalizeOption(product.color)
    : normalizeOption(selectedColor) ??
      normalizeOption(product.color);

  const finalSize = variant
    ? getVariantAttribute(
        variant,
        "size",
      ) ?? normalizeOption(product.size)
    : normalizeOption(selectedSize) ??
      normalizeOption(product.size);

  return {
    selectedColor: finalColor,
    selectedSize: finalSize,
  };
}

// ==========================================
// CART ITEM PRICE
// ==========================================

export function getCartItemPrice(
  item: CartItem,
): number {
  const variant =
    getCartProductVariant(
      item.product,
      item.variantId,
    );

  return variant
    ? variant.price
    : item.product.price;
}

// ==========================================
// CART ITEM ORIGINAL PRICE
// ==========================================

export function getCartItemOriginalPrice(
  item: CartItem,
): number {
  const variant =
    getCartProductVariant(
      item.product,
      item.variantId,
    );

  const price =
    getCartItemPrice(item);

  const originalPrice = variant
    ? variant.originalPrice ??
      variant.price
    : item.product.originalPrice;

  return Number.isFinite(originalPrice)
    ? Math.max(price, originalPrice)
    : price;
}

// ==========================================
// CART ITEM IMAGE
// ==========================================

export function getCartItemImage(
  item: CartItem,
): string {
  const variant =
    getCartProductVariant(
      item.product,
      item.variantId,
    );

  return (
    variant?.image ||
    item.product.image ||
    item.product.images?.[0] ||
    ""
  );
}

// ==========================================
// CART ITEM SKU
// ==========================================

export function getCartItemSku(
  item: CartItem,
): string {
  const variant =
    getCartProductVariant(
      item.product,
      item.variantId,
    );

  return (
    variant?.sku ??
    item.product.sku
  );
}

// ==========================================
// CART ITEM NAME
// ==========================================

export function getCartItemName(
  item: CartItem,
): string {
  const variant =
    getCartProductVariant(
      item.product,
      item.variantId,
    );

  return variant
    ? `${item.product.name} - ${variant.name}`
    : item.product.name;
}

// ==========================================
// AVAILABLE PRODUCT / VARIANT STOCK
// ==========================================

export function getCartAvailableStock(
  product: Product,
  variantId?: string,
): number {
  if (
    !product ||
    !product.isActive ||
    !product.inStock
  ) {
    return 0;
  }

  // Variant-specific stock.

  if (variantId) {
    const variant =
      getCartProductVariant(
        product,
        variantId,
      );

    if (!variant) {
      return 0;
    }

    return normalizeStock(
      variant.stock,
    );
  }

  // Variant products require selection.

  if (hasProductVariants(product)) {
    return 0;
  }

  // Standard product stock.

  return normalizeStock(
    product.stock,
  );
}

// ==========================================
// CART ITEM STOCK
// ==========================================

export function getCartItemStock(
  item: CartItem,
): number {
  return getCartAvailableStock(
    item.product,
    item.variantId,
  );
}

// ==========================================
// PRODUCT PRICE VALIDATION
// ==========================================

export function isValidCartPrice(
  product: Product,
  variantId?: string,
): boolean {
  if (
    !isValidProductVariant(
      product,
      variantId,
    )
  ) {
    return false;
  }

  const variant =
    getCartProductVariant(
      product,
      variantId,
    );

  const price = variant
    ? variant.price
    : product.price;

  return (
    Number.isFinite(price) &&
    price >= 0
  );
}

// ==========================================
// CART ITEM TOTAL
// ==========================================

export function getCartItemTotal(
  item: CartItem,
): number {
  return roundMoney(
    getCartItemPrice(item) *
      item.quantity,
  );
}

// ==========================================
// CART ITEM ORIGINAL TOTAL
// ==========================================

export function getCartItemOriginalTotal(
  item: CartItem,
): number {
  return roundMoney(
    getCartItemOriginalPrice(item) *
      item.quantity,
  );
}

// ==========================================
// CART ITEM SAVINGS
// ==========================================

export function getCartItemSavings(
  item: CartItem,
): number {
  return roundMoney(
    Math.max(
      0,
      getCartItemOriginalTotal(item) -
        getCartItemTotal(item),
    ),
  );
}

// ==========================================
// GENERATE UNIQUE CART ITEM ID
// ==========================================

function generateCartItemId(
  payload: AddToCartPayload,
): string {
  const {
    product,
    variantId,
  } = payload;

  // Same variant always has same ID.

  if (variantId) {
    return JSON.stringify([
      product.id,
      variantId,
      null,
      null,
    ]);
  }

  // Resolve default color and size first.
  // This prevents duplicate cart entries
  // from homepage and product details.

  const options =
    resolveCartOptions(
      product,
      undefined,
      payload.selectedColor,
      payload.selectedSize,
    );

  return JSON.stringify([
    product.id,

    null,

    options.selectedColor
      ?.toLowerCase() ?? null,

    options.selectedSize
      ?.toLowerCase() ?? null,
  ]);
}

// ==========================================
// GENERATE STOCK GROUP KEY
// ==========================================

function getStockGroupKey(
  productId: string,
  variantId?: string,
): string {
  return JSON.stringify([
    productId,
    variantId ?? null,
  ]);
}

// ==========================================
// PRODUCT / VARIANT CART QUANTITY
// ==========================================

function getProductCartQuantity(
  state: CartState,
  productId: string,
  variantId?: string,
  excludeItemId?: string,
): number {
  return state.items
    .filter(
      (item) =>
        item.productId === productId &&
        (item.variantId ?? null) ===
          (variantId ?? null) &&
        item.id !== excludeItemId,
    )
    .reduce(
      (total, item) =>
        total + item.quantity,
      0,
    );
}

// ==========================================
// REMAINING PRODUCT STOCK
// ==========================================

function getRemainingProductStock(
  state: CartState,
  product: Product,
  variantId?: string,
): number {
  const availableStock =
    getCartAvailableStock(
      product,
      variantId,
    );

  const currentQuantity =
    getProductCartQuantity(
      state,
      product.id,
      variantId,
    );

  return Math.max(
    0,
    availableStock -
      currentQuantity,
  );
}

// ==========================================
// CENTRAL ADD TO CART VALIDATION
// ==========================================

export function validateCartAddition(
  state: CartState,
  payload: AddToCartPayload,
): CartValidationResult {
  const {
    product,
    quantity = 1,
    variantId,
  } = payload;

  const result: CartValidationResult = {
    success: false,

    availableStock: 0,

    currentQuantity: 0,

    remainingStock: 0,
  };

  // Loading validation.

  if (state.loading) {
    return {
      ...result,

      message:
        "Please wait and try again.",
    };
  }

  // Product validation.

  if (
    !product ||
    typeof product.id !== "string" ||
    !product.id.trim()
  ) {
    return {
      ...result,

      message:
        "Invalid product.",
    };
  }

  // Product active validation.

  if (!product.isActive) {
    return {
      ...result,

      message:
        "This product is unavailable.",
    };
  }

  // Quantity validation.

  if (!isValidQuantity(quantity)) {
    return {
      ...result,

      message:
        "Invalid product quantity.",
    };
  }

  // Variant required validation.

  if (
    hasProductVariants(product) &&
    !variantId
  ) {
    return {
      ...result,

      message:
        "Please select a product variant.",
    };
  }

  // Variant validity.

  if (
    !isValidProductVariant(
      product,
      variantId,
    )
  ) {
    return {
      ...result,

      message:
        "Selected product variant is invalid.",
    };
  }

  // Price validation.

  if (
    !isValidCartPrice(
      product,
      variantId,
    )
  ) {
    return {
      ...result,

      message:
        "Invalid product price.",
    };
  }

  // Available stock.

  const availableStock =
    getCartAvailableStock(
      product,
      variantId,
    );

  // Current quantity.

  const currentQuantity =
    getProductCartQuantity(
      state,
      product.id,
      variantId,
    );

  // Remaining stock.

  const remainingStock =
    Math.max(
      0,
      availableStock -
        currentQuantity,
    );

  const stockResult = {
    availableStock,
    currentQuantity,
    remainingStock,
  };

  // Out-of-stock validation.

  if (availableStock <= 0) {
    return {
      success: false,

      ...stockResult,

      message:
        "Selected product is out of stock.",
    };
  }

  // Maximum stock validation.

  if (remainingStock <= 0) {
    return {
      success: false,

      ...stockResult,

      message:
        "Maximum available stock reached.",
    };
  }

  // Requested quantity validation.

  if (quantity > remainingStock) {
    return {
      success: false,

      ...stockResult,

      message:
        `Only ${remainingStock} additional item(s) available.`,
    };
  }

  // Validation successful.

  return {
    success: true,

    ...stockResult,
  };
}

// ==========================================
// VALIDATE CART ITEM QUANTITY
// ==========================================

function validateItemQuantity(
  state: CartState,
  item: CartItem,
  quantity: number,
): string | null {
  if (!isValidQuantity(quantity)) {
    return "Invalid quantity.";
  }

  // Allow quantity reductions even
  // when stock has become unavailable.

  if (quantity < item.quantity) {
    return null;
  }

  if (!item.product.isActive) {
    return "This product is unavailable.";
  }

  if (
    !isValidProductVariant(
      item.product,
      item.variantId,
    )
  ) {
    return "Selected product variant is invalid.";
  }

  if (
    !isValidCartPrice(
      item.product,
      item.variantId,
    )
  ) {
    return "Invalid product price.";
  }

  const availableStock =
    getCartItemStock(item);

  if (availableStock <= 0) {
    return "Selected product is out of stock.";
  }

  const otherQuantity =
    getProductCartQuantity(
      state,
      item.productId,
      item.variantId,
      item.id,
    );

  const maximumQuantity =
    Math.max(
      0,
      availableStock -
        otherQuantity,
    );

  if (quantity > maximumQuantity) {
    return maximumQuantity <=
      item.quantity
      ? "Maximum available stock reached."
      : `Maximum allowed quantity is ${maximumQuantity}.`;
  }

  return null;
}

// ==========================================
// CALCULATE CART TOTALS
// ==========================================

function calculateCartTotals(
  state: CartState,
): void {
  let totalQuantity = 0;

  let subtotal = 0;

  let originalTotal = 0;

  for (const item of state.items) {
    totalQuantity += item.quantity;

    subtotal += getCartItemTotal(item);

    originalTotal +=
      getCartItemOriginalTotal(item);
  }

  state.totalItems =
    state.items.length;

  state.totalQuantity =
    totalQuantity;

  state.subtotal =
    roundMoney(subtotal);

  state.originalTotal =
    roundMoney(originalTotal);

  state.totalDiscount =
    roundMoney(
      Math.max(
        0,
        state.originalTotal -
          state.subtotal,
      ),
    );

  if (state.items.length === 0) {
    state.deliveryCharge = 0;
  }

  if (
    !Number.isFinite(
      state.deliveryCharge,
    ) ||
    state.deliveryCharge < 0
  ) {
    state.deliveryCharge = 0;
  }

  state.deliveryCharge =
    roundMoney(
      state.deliveryCharge,
    );

  state.totalAmount =
    roundMoney(
      state.subtotal +
        state.deliveryCharge,
    );
}

// ==========================================
// CHECK CART LOADING
// ==========================================

function canModifyCart(
  state: CartState,
): boolean {
  if (state.loading) {
    state.error =
      "Please wait and try again.";

    return false;
  }

  return true;
}

// ==========================================
// VALIDATE PERSISTED CART ITEM
// ==========================================

function isValidPersistedCartItem(
  item: CartItem,
): boolean {
  if (
    !item ||
    typeof item !== "object" ||
    !item.product ||
    typeof item.product !== "object"
  ) {
    return false;
  }

  const product = item.product;

  if (
    typeof product.id !== "string" ||
    !product.id.trim()
  ) {
    return false;
  }

  if (
    typeof product.name !== "string" ||
    typeof product.slug !== "string"
  ) {
    return false;
  }

  if (
    !product.isActive ||
    !product.inStock
  ) {
    return false;
  }

  if (
    !isValidQuantity(
      item.quantity,
    )
  ) {
    return false;
  }

  if (
    item.variantId !== undefined &&
    typeof item.variantId !== "string"
  ) {
    return false;
  }

  if (
    !isValidProductVariant(
      product,
      item.variantId,
    )
  ) {
    return false;
  }

  if (
    !isValidCartPrice(
      product,
      item.variantId,
    )
  ) {
    return false;
  }

  return (
    getCartAvailableStock(
      product,
      item.variantId,
    ) > 0
  );
}

// ==========================================
// NORMALIZE CART ITEM
// ==========================================

function normalizeCartItem(
  item: CartItem,
): CartItem {
  const product = item.product;

  const variantId =
    item.variantId || undefined;

  const options =
    resolveCartOptions(
      product,
      variantId,
      item.selectedColor,
      item.selectedSize,
    );

  const id =
    generateCartItemId({
      product,

      variantId,

      ...options,
    });

  return {
    ...item,

    id,

    productId: product.id,

    product,

    variantId,

    quantity: item.quantity,

    ...options,

    addedAt:
      typeof item.addedAt === "string"
        ? item.addedAt
        : "",
  };
}

// ==========================================
// MERGE DUPLICATE CART ITEMS
// ==========================================

function mergeCartItems(
  items: CartItem[],
): CartItem[] {
  const itemMap =
    new Map<string, CartItem>();

  for (const rawItem of items) {
    const item =
      normalizeCartItem(rawItem);

    const existingItem =
      itemMap.get(item.id);

    if (existingItem) {
      existingItem.quantity +=
        item.quantity;
    } else {
      itemMap.set(
        item.id,
        { ...item },
      );
    }
  }

  return Array.from(
    itemMap.values(),
  );
}

// ==========================================
// CART SLICE
// ==========================================

const cartSlice = createSlice({
  name: "cart",

  initialState,

  reducers: {
    // ======================================
    // ADD TO CART
    // ======================================

    addToCart: {
      reducer: (
        state,

        action: PayloadAction<
          AddToCartPayload & {
            addedAt: string;
          }
        >,
      ) => {
        state.error = null;

        const {
          product,

          quantity = 1,

          variantId,

          selectedColor,

          selectedSize,

          addedAt,
        } = action.payload;

        // Centralized validation.

        const validation =
          validateCartAddition(
            state,
            action.payload,
          );

        if (!validation.success) {
          state.error =
            validation.message ??
            "Unable to add product.";

          return;
        }

        // Normalize selected options.

        const options =
          resolveCartOptions(
            product,
            variantId,
            selectedColor,
            selectedSize,
          );

        // Generate normalized cart ID.

        const id =
          generateCartItemId({
            product,

            variantId,

            ...options,
          });

        // Refresh matching product snapshots.

        for (const item of state.items) {
          if (
            item.productId ===
            product.id
          ) {
            item.product = product;
          }
        }

        // Find matching cart item.

        const existingItem =
          state.items.find(
            (item) =>
              item.id === id,
          );

        if (existingItem) {
          // Merge matching product variant.

          existingItem.quantity +=
            quantity;

          existingItem.product =
            product;

          existingItem.selectedColor =
            options.selectedColor;

          existingItem.selectedSize =
            options.selectedSize;
        } else {
          // Add a separate cart item.

          const newItem: CartItem = {
            id,

            productId: product.id,

            product,

            quantity,

            variantId,

            ...options,

            addedAt,
          };

          state.items.push(newItem);
        }

        // Recalculate cart totals.

        calculateCartTotals(state);
      },

      prepare: (
        payload: AddToCartPayload,
      ) => ({
        payload: {
          ...payload,

          addedAt:
            new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // REMOVE FROM CART
    // ======================================

    removeFromCart: (
      state,

      action: PayloadAction<string>,
    ) => {
      state.error = null;

      if (!canModifyCart(state)) {
        return;
      }

      const exists =
        state.items.some(
          (item) =>
            item.id === action.payload,
        );

      if (!exists) {
        state.error =
          "Cart item not found.";

        return;
      }

      state.items =
        state.items.filter(
          (item) =>
            item.id !== action.payload,
        );

      calculateCartTotals(state);
    },

    // ======================================
    // INCREASE QUANTITY
    // ======================================

    increaseQuantity: (
      state,

      action: PayloadAction<string>,
    ) => {
      state.error = null;

      if (!canModifyCart(state)) {
        return;
      }

      const item =
        state.items.find(
          (cartItem) =>
            cartItem.id === action.payload,
        );

      if (!item) {
        state.error =
          "Cart item not found.";

        return;
      }

      const requestedQuantity =
        item.quantity + 1;

      const validationError =
        validateItemQuantity(
          state,
          item,
          requestedQuantity,
        );

      if (validationError) {
        state.error =
          validationError;

        return;
      }

      item.quantity =
        requestedQuantity;

      calculateCartTotals(state);
    },

    // ======================================
    // DECREASE QUANTITY
    // ======================================

    decreaseQuantity: (
      state,

      action: PayloadAction<string>,
    ) => {
      state.error = null;

      if (!canModifyCart(state)) {
        return;
      }

      const item =
        state.items.find(
          (cartItem) =>
            cartItem.id === action.payload,
        );

      if (!item) {
        state.error =
          "Cart item not found.";

        return;
      }

      if (item.quantity > 1) {
        item.quantity -= 1;
      } else {
        // Preserve existing behaviour:
        // decreasing quantity 1 removes item.

        state.items =
          state.items.filter(
            (cartItem) =>
              cartItem.id !== action.payload,
          );
      }

      calculateCartTotals(state);
    },

    // ======================================
    // UPDATE QUANTITY
    // ======================================

    updateQuantity: (
      state,

      action: PayloadAction<
        UpdateCartQuantityPayload
      >,
    ) => {
      state.error = null;

      if (!canModifyCart(state)) {
        return;
      }

      const {
        id,
        quantity,
      } = action.payload;

      const item =
        state.items.find(
          (cartItem) =>
            cartItem.id === id,
        );

      if (!item) {
        state.error =
          "Cart item not found.";

        return;
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity < 0
      ) {
        state.error =
          "Invalid quantity.";

        return;
      }

      // Quantity zero removes the item.

      if (quantity === 0) {
        state.items =
          state.items.filter(
            (cartItem) =>
              cartItem.id !== id,
          );

        calculateCartTotals(state);

        return;
      }

      // Validate requested quantity.

      const validationError =
        validateItemQuantity(
          state,
          item,
          quantity,
        );

      if (validationError) {
        state.error =
          validationError;

        return;
      }

      item.quantity = quantity;

      calculateCartTotals(state);
    },

    // ======================================
    // UPDATE PRODUCT DATA IN CART
    // ======================================

    updateCartProduct: (
      state,

      action: PayloadAction<Product>,
    ) => {
      const product =
        action.payload;

      state.error = null;

      if (
        !product ||
        !product.id
      ) {
        state.error =
          "Invalid product data.";

        return;
      }

      const usedStock =
        new Map<string, number>();

      const updatedItems: CartItem[] =
        [];

      let removedItems = 0;

      let reducedItems = 0;

      let priceChanged = false;

      for (const item of state.items) {
        // Preserve unrelated products.

        if (
          item.productId !==
          product.id
        ) {
          updatedItems.push(item);

          continue;
        }

        // Validate updated product.

        if (
          !product.isActive ||
          !isValidProductVariant(
            product,
            item.variantId,
          ) ||
          !isValidCartPrice(
            product,
            item.variantId,
          )
        ) {
          removedItems++;

          continue;
        }

        // Read latest product stock.

        const availableStock =
          getCartAvailableStock(
            product,
            item.variantId,
          );

        const stockKey =
          getStockGroupKey(
            product.id,
            item.variantId,
          );

        const alreadyUsed =
          usedStock.get(stockKey) ?? 0;

        const remainingStock =
          Math.max(
            0,
            availableStock -
              alreadyUsed,
          );

        if (remainingStock <= 0) {
          removedItems++;

          continue;
        }

        const quantity =
          Math.min(
            item.quantity,
            remainingStock,
          );

        if (quantity < item.quantity) {
          reducedItems++;
        }

        // Update product snapshot.

        const updatedItem =
          normalizeCartItem({
            ...item,

            product,

            quantity,
          });

        if (
          getCartItemPrice(item) !==
          getCartItemPrice(updatedItem)
        ) {
          priceChanged = true;
        }

        updatedItems.push(
          updatedItem,
        );

        usedStock.set(
          stockKey,

          alreadyUsed + quantity,
        );
      }

      // Normalize and merge cart items.

      state.items =
        mergeCartItems(
          updatedItems,
        );

      // Inform customer about changes.

      const messages: string[] = [];

      if (removedItems > 0) {
        messages.push(
          `${removedItems} unavailable cart item(s) removed.`,
        );
      }

      if (reducedItems > 0) {
        messages.push(
          "Cart quantities adjusted to available stock.",
        );
      }

      if (priceChanged) {
        messages.push(
          "Product prices have been updated.",
        );
      }

      if (messages.length > 0) {
        state.error =
          messages.join(" ");
      }

      calculateCartTotals(state);
    },

    // ======================================
    // DELIVERY CHARGE
    // ======================================

    setDeliveryCharge: (
      state,

      action: PayloadAction<number>,
    ) => {
      state.error = null;

      const charge =
        action.payload;

      if (
        !Number.isFinite(charge) ||
        charge < 0
      ) {
        state.error =
          "Invalid delivery charge.";

        return;
      }

      state.deliveryCharge =
        state.items.length > 0
          ? roundMoney(charge)
          : 0;

      calculateCartTotals(state);
    },

    // ======================================
    // RESTORE SAVED CART
    // ======================================

    hydrateCart: (
      state,

      action: PayloadAction<CartItem[]>,
    ) => {
      state.items = [];

      state.error = null;

      state.loading = false;

      state.deliveryCharge = 0;

      if (
        !Array.isArray(action.payload)
      ) {
        calculateCartTotals(state);

        return;
      }

      const usedStock =
        new Map<string, number>();

      const restoredItems: CartItem[] =
        [];

      let adjusted = false;

      // Use one snapshot per product
      // during restoration.

      const productSnapshots =
        new Map<string, Product>();

      for (const item of action.payload) {
        if (
          !isValidPersistedCartItem(item)
        ) {
          adjusted = true;

          continue;
        }

        const productId =
          item.product.id;

        const currentProduct =
          productSnapshots.get(productId);

        if (
          !currentProduct ||
          (
            item.product.updatedAt ?? ""
          ) >
            (
              currentProduct.updatedAt ?? ""
            )
        ) {
          productSnapshots.set(
            productId,
            item.product,
          );
        }
      }

      for (const rawItem of action.payload) {
        if (
          !isValidPersistedCartItem(
            rawItem,
          )
        ) {
          continue;
        }

        const product =
          productSnapshots.get(
            rawItem.product.id,
          ) ?? rawItem.product;

        const item =
          normalizeCartItem({
            ...rawItem,

            product,
          });

        if (
          !isValidPersistedCartItem(item)
        ) {
          adjusted = true;

          continue;
        }

        const availableStock =
          getCartItemStock(item);

        const stockKey =
          getStockGroupKey(
            product.id,
            item.variantId,
          );

        const alreadyUsed =
          usedStock.get(stockKey) ?? 0;

        const remainingStock =
          Math.max(
            0,
            availableStock -
              alreadyUsed,
          );

        if (remainingStock <= 0) {
          adjusted = true;

          continue;
        }

        const quantity =
          Math.min(
            item.quantity,
            remainingStock,
          );

        if (quantity < item.quantity) {
          adjusted = true;
        }

        restoredItems.push({
          ...item,

          quantity,
        });

        usedStock.set(
          stockKey,

          alreadyUsed + quantity,
        );
      }

      // Merge duplicate persisted entries.

      state.items =
        mergeCartItems(
          restoredItems,
        );

      if (adjusted) {
        state.error =
          "Your saved cart was adjusted using available saved product information.";
      }

      calculateCartTotals(state);
    },

    // ======================================
    // CLEAR CART
    // ======================================

    clearCart: () => ({
      ...initialState,

      items: [],
    }),

    // ======================================
    // LOADING STATE
    // ======================================

    setCartLoading: (
      state,

      action: PayloadAction<boolean>,
    ) => {
      state.loading =
        action.payload;
    },

    // ======================================
    // SET ERROR
    // ======================================

    setCartError: (
      state,

      action: PayloadAction<
        string | null
      >,
    ) => {
      state.error =
        action.payload;
    },

    // ======================================
    // CLEAR ERROR
    // ======================================

    clearCartError: (state) => {
      state.error = null;
    },
  },
});

// ==========================================
// EXPORT CART ACTIONS
// ==========================================

export const {
  addToCart,

  removeFromCart,

  increaseQuantity,

  decreaseQuantity,

  updateQuantity,

  updateCartProduct,

  setDeliveryCharge,

  hydrateCart,

  clearCart,

  setCartLoading,

  setCartError,

  clearCartError,
} = cartSlice.actions;

// ==========================================
// CART STATE SELECTOR
// ==========================================

export const selectCart = (
  state: CartRootState,
) => state.cart;

// ==========================================
// CART ITEMS SELECTOR
// ==========================================

export const selectCartItems = (
  state: CartRootState,
) => state.cart.items;

// ==========================================
// CART TOTAL QUANTITY
// ==========================================

export const selectCartCount = (
  state: CartRootState,
) => state.cart.totalQuantity;

// ==========================================
// CART UNIQUE ITEM COUNT
// ==========================================

export const selectCartUniqueItemCount = (
  state: CartRootState,
) => state.cart.totalItems;

// ==========================================
// CART SUBTOTAL
// ==========================================

export const selectCartSubtotal = (
  state: CartRootState,
) => state.cart.subtotal;

// ==========================================
// CART ORIGINAL TOTAL
// ==========================================

export const selectCartOriginalTotal = (
  state: CartRootState,
) => state.cart.originalTotal;

// ==========================================
// CART DISCOUNT
// ==========================================

export const selectCartDiscount = (
  state: CartRootState,
) => state.cart.totalDiscount;

// ==========================================
// CART DELIVERY CHARGE
// ==========================================

export const selectCartDeliveryCharge = (
  state: CartRootState,
) => state.cart.deliveryCharge;

// ==========================================
// CART TOTAL AMOUNT
// ==========================================

export const selectCartTotal = (
  state: CartRootState,
) => state.cart.totalAmount;

// ==========================================
// CART ERROR
// ==========================================

export const selectCartError = (
  state: CartRootState,
) => state.cart.error;

// ==========================================
// CART LOADING
// ==========================================

export const selectCartLoading = (
  state: CartRootState,
) => state.cart.loading;

// ==========================================
// CART ITEM BY ID
// ==========================================

export const selectCartItemById = (
  state: CartRootState,

  itemId: string,
) =>
  state.cart.items.find(
    (item) =>
      item.id === itemId,
  );

// ==========================================
// PRODUCT / VARIANT QUANTITY
// ==========================================

export const selectProductCartQuantity = (
  state: CartRootState,

  productId: string,

  variantId?: string,
): number =>
  getProductCartQuantity(
    state.cart,
    productId,
    variantId,
  );

// ==========================================
// REMAINING PRODUCT STOCK
// ==========================================

export const selectRemainingProductStock = (
  state: CartRootState,

  product: Product,

  variantId?: string,
): number =>
  getRemainingProductStock(
    state.cart,
    product,
    variantId,
  );

// ==========================================
// CHECK PRODUCT IN CART
// ==========================================

export const selectIsProductInCart = (
  state: CartRootState,

  productId: string,

  variantId?: string,
): boolean =>
  getProductCartQuantity(
    state.cart,
    productId,
    variantId,
  ) > 0;

// ==========================================
// ALL VARIANTS PRODUCT QUANTITY
// ==========================================

export const selectTotalProductCartQuantity = (
  state: CartRootState,

  productId: string,
): number =>
  state.cart.items
    .filter(
      (item) =>
        item.productId === productId,
    )
    .reduce(
      (total, item) =>
        total + item.quantity,
      0,
    );

// ==========================================
// CHECK CART ITEM AVAILABILITY
// ==========================================

export function isCartItemAvailable(
  item: CartItem,
): boolean {
  if (
    !isValidQuantity(item.quantity) ||
    !isValidCartPrice(
      item.product,
      item.variantId,
    )
  ) {
    return false;
  }

  const stock =
    getCartItemStock(item);

  return (
    stock > 0 &&
    item.quantity <= stock
  );
}

// ==========================================
// CHECK COMPLETE CART AVAILABILITY
// ==========================================

export const selectHasUnavailableCartItems = (
  state: CartRootState,
): boolean =>
  state.cart.items.some(
    (item) => {
      if (
        !isCartItemAvailable(item)
      ) {
        return true;
      }

      const totalProductQuantity =
        getProductCartQuantity(
          state.cart,

          item.productId,

          item.variantId,
        );

      return (
        totalProductQuantity >
        getCartItemStock(item)
      );
    },
  );

// ==========================================
// CHECK EMPTY CART
// ==========================================

export const selectIsCartEmpty = (
  state: CartRootState,
): boolean =>
  state.cart.items.length === 0;

// ==========================================
// CHECK ADD TO CART AVAILABILITY
// ==========================================

export const selectCanAddProductToCart = (
  state: CartRootState,

  product: Product,

  variantId?: string,

  quantity = 1,
): boolean =>
  validateCartAddition(
    state.cart,
    {
      product,

      variantId,

      quantity,
    },
  ).success;

// ==========================================
// CHECK CART READY FOR CHECKOUT
// ==========================================

export const selectIsCartReadyForCheckout = (
  state: CartRootState,
): boolean =>
  !state.cart.loading &&
  state.cart.items.length > 0 &&
  !selectHasUnavailableCartItems(state);

// ==========================================
// EXPORT REDUCER
// ==========================================

export default cartSlice.reducer;