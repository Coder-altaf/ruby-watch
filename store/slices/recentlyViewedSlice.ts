import {
  createSlice,
  createSelector,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { Product } from "@/types/product";

// ==========================================
// CONFIGURATION
// ==========================================

const MAX_RECENTLY_VIEWED = 20;

// ==========================================
// TYPES
// ==========================================

export interface RecentlyViewedItem {
  id: string;

  productId: string;

  product: Product;

  viewedAt: string;

  viewCount: number;
}

export interface RecentlyViewedState {
  items: RecentlyViewedItem[];

  totalItems: number;

  loading: boolean;

  error: string | null;
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: RecentlyViewedState = {
  items: [],

  totalItems: 0,

  loading: false,

  error: null,
};

// ==========================================
// UPDATE TOTAL COUNT
// ==========================================

function updateTotalItems(
  state: RecentlyViewedState
): void {
  state.totalItems = state.items.length;
}

// ==========================================
// RECENTLY VIEWED SLICE
// ==========================================

const recentlyViewedSlice = createSlice({
  name: "recentlyViewed",

  initialState,

  reducers: {
    // ======================================
    // ADD VIEWED PRODUCT
    // ======================================

    addRecentlyViewed: {
      reducer: (
        state,
        action: PayloadAction<RecentlyViewedItem>
      ) => {
        state.error = null;

        const item = action.payload;

        if (!item.product.isActive) {
          return;
        }

        const existingItem = state.items.find(
          (entry) =>
            entry.productId === item.productId
        );

        const updatedItem: RecentlyViewedItem = {
          ...item,

          viewCount: existingItem
            ? existingItem.viewCount + 1
            : 1,
        };

        // Remove previous entry
        state.items = state.items.filter(
          (entry) =>
            entry.productId !== item.productId
        );

        // Move latest viewed product to top
        state.items.unshift(updatedItem);

        // Maintain maximum history limit
        state.items = state.items.slice(
          0,
          MAX_RECENTLY_VIEWED
        );

        updateTotalItems(state);
      },

      prepare: (product: Product) => ({
        payload: {
          id: product.id,

          productId: product.id,

          product,

          viewedAt: new Date().toISOString(),

          viewCount: 1,
        },
      }),
    },

    // ======================================
    // REMOVE VIEWED PRODUCT
    // ======================================

    removeRecentlyViewed: (
      state,
      action: PayloadAction<string>
    ) => {
      state.items = state.items.filter(
        (item) =>
          item.productId !== action.payload
      );

      state.error = null;

      updateTotalItems(state);
    },

    // ======================================
    // UPDATE PRODUCT INFORMATION
    // ======================================

    updateRecentlyViewedProduct: (
      state,
      action: PayloadAction<Product>
    ) => {
      const product = action.payload;

      if (!product.isActive) {
        state.items = state.items.filter(
          (item) =>
            item.productId !== product.id
        );

        updateTotalItems(state);

        return;
      }

      const item = state.items.find(
        (entry) =>
          entry.productId === product.id
      );

      if (item) {
        item.product = product;
      }
    },

    // ======================================
    // RESTORE SAVED HISTORY
    // ======================================

    hydrateRecentlyViewed: (
      state,
      action: PayloadAction<
        RecentlyViewedItem[]
      >
    ) => {
      const uniqueItems = new Map<
        string,
        RecentlyViewedItem
      >();

      const sortedItems = [
        ...action.payload,
      ].sort(
        (a, b) =>
          b.viewedAt.localeCompare(a.viewedAt)
      );

      for (const item of sortedItems) {
        if (!item.product.isActive) {
          continue;
        }

        if (!uniqueItems.has(item.productId)) {
          uniqueItems.set(
            item.productId,
            item
          );
        }
      }

      state.items = Array.from(
        uniqueItems.values()
      ).slice(0, MAX_RECENTLY_VIEWED);

      state.loading = false;

      state.error = null;

      updateTotalItems(state);
    },

    // ======================================
    // CLEAR VIEWING HISTORY
    // ======================================

    clearRecentlyViewed: () => ({
      ...initialState,

      items: [],
    }),

    // ======================================
    // LOADING MANAGEMENT
    // ======================================

    setRecentlyViewedLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setRecentlyViewedError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearRecentlyViewedError: (state) => {
      state.error = null;
    },
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  addRecentlyViewed,
  removeRecentlyViewed,

  updateRecentlyViewedProduct,

  hydrateRecentlyViewed,
  clearRecentlyViewed,

  setRecentlyViewedLoading,

  setRecentlyViewedError,
  clearRecentlyViewedError,
} = recentlyViewedSlice.actions;

// ==========================================
// BASIC SELECTORS
// ==========================================

export const selectRecentlyViewedState = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
) => state.recentlyViewed;

export const selectRecentlyViewedItems = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
) => state.recentlyViewed.items;

export const selectRecentlyViewedCount = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
) => state.recentlyViewed.totalItems;

export const selectRecentlyViewedLoading = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
) => state.recentlyViewed.loading;

export const selectRecentlyViewedError = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
) => state.recentlyViewed.error;

// ==========================================
// SELECT RECENTLY VIEWED PRODUCTS
// ==========================================

export const selectRecentlyViewedProducts =
  createSelector(
    [selectRecentlyViewedItems],

    (items) =>
      items
        .filter(
          (item) => item.product.isActive
        )
        .map(
          (item) => item.product
        )
  );

// ==========================================
// SELECT LIMITED PRODUCTS
// ==========================================

export const selectLimitedRecentlyViewed =
  createSelector(
    [
      selectRecentlyViewedProducts,

      (
        _state: {
          recentlyViewed: RecentlyViewedState;
        },
        limit: number = 8
      ) => limit,
    ],

    (products, limit) =>
      products.slice(
        0,
        Number.isFinite(limit)
          ? Math.max(
              0,
              Math.floor(limit)
            )
          : 8
      )
  );

// ==========================================
// SELECT BY CATEGORY
// ==========================================

export const selectRecentlyViewedByCategory =
  createSelector(
    [
      selectRecentlyViewedProducts,

      (
        _state: {
          recentlyViewed: RecentlyViewedState;
        },
        category: string
      ) => category,
    ],

    (products, category) =>
      products.filter(
        (product) =>
          product.category.toLowerCase() ===
          category.toLowerCase() ||

          product.categoryId === category
      )
  );

// ==========================================
// SELECT MOST VIEWED PRODUCTS
// ==========================================

export const selectMostViewedProducts =
  createSelector(
    [selectRecentlyViewedItems],

    (items) =>
      [...items]
        .filter(
          (item) => item.product.isActive
        )
        .sort(
          (a, b) =>
            b.viewCount - a.viewCount
        )
        .map(
          (item) => item.product
        )
  );

// ==========================================
// EXCLUDE CURRENT PRODUCT
// ==========================================

export const selectRecentlyViewedExcluding =
  createSelector(
    [
      selectRecentlyViewedProducts,

      (
        _state: {
          recentlyViewed: RecentlyViewedState;
        },
        productId: string
      ) => productId,
    ],

    (products, productId) =>
      products.filter(
        (product) =>
          product.id !== productId
      )
  );

// ==========================================
// CHECK PRODUCT VIEW HISTORY
// ==========================================

export const selectIsRecentlyViewed = (
  state: {
    recentlyViewed: RecentlyViewedState;
  },

  productId: string
): boolean =>
  state.recentlyViewed.items.some(
    (item) =>
      item.productId === productId
  );

// ==========================================
// SELECT LAST VIEWED PRODUCT
// ==========================================

export const selectLastViewedProduct = (
  state: {
    recentlyViewed: RecentlyViewedState;
  }
): Product | null =>
  state.recentlyViewed.items[0]?.product ??
  null;

// ==========================================
// EXPORT REDUCER
// ==========================================

export default recentlyViewedSlice.reducer;