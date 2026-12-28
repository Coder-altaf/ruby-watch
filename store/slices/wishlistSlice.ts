import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { Product } from "@/types/product";

import type {
  WishlistItem,
  WishlistState,
} from "@/types/wishlist";

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: WishlistState = {
  items: [],

  totalItems: 0,

  loading: false,
  error: null,
};

// ==========================================
// UPDATE WISHLIST COUNT
// ==========================================

function updateWishlistCount(
  state: WishlistState
): void {
  state.totalItems = state.items.length;
}

// ==========================================
// WISHLIST SLICE
// ==========================================

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState,

  reducers: {
    // ======================================
    // ADD TO WISHLIST
    // ======================================

    addToWishlist: {
      reducer: (
        state,
        action: PayloadAction<WishlistItem>
      ) => {
        state.error = null;

        const item = action.payload;

        if (!item.product.isActive) {
          state.error =
            "This product is no longer available.";

          return;
        }

        const exists = state.items.some(
          (wishlistItem) =>
            wishlistItem.productId ===
            item.productId
        );

        if (exists) {
          return;
        }

        state.items.unshift(item);

        updateWishlistCount(state);
      },

      prepare: (product: Product) => ({
        payload: {
          id: product.id,
          productId: product.id,
          product,
          addedAt: new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // REMOVE FROM WISHLIST
    // ======================================

    removeFromWishlist: (
      state,
      action: PayloadAction<string>
    ) => {
      state.items = state.items.filter(
        (item) =>
          item.productId !== action.payload
      );

      state.error = null;

      updateWishlistCount(state);
    },

    // ======================================
    // TOGGLE WISHLIST
    // ======================================

    toggleWishlist: {
      reducer: (
        state,
        action: PayloadAction<WishlistItem>
      ) => {
        const item = action.payload;

        state.error = null;

        const exists = state.items.some(
          (wishlistItem) =>
            wishlistItem.productId ===
            item.productId
        );

        if (exists) {
          state.items = state.items.filter(
            (wishlistItem) =>
              wishlistItem.productId !==
              item.productId
          );
        } else {
          if (!item.product.isActive) {
            state.error =
              "This product is no longer available.";

            return;
          }

          state.items.unshift(item);
        }

        updateWishlistCount(state);
      },

      prepare: (product: Product) => ({
        payload: {
          id: product.id,
          productId: product.id,
          product,
          addedAt: new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // UPDATE PRODUCT INFORMATION
    // ======================================

    updateWishlistProduct: (
      state,
      action: PayloadAction<Product>
    ) => {
      const product = action.payload;

      const item = state.items.find(
        (wishlistItem) =>
          wishlistItem.productId === product.id
      );

      if (item) {
        item.product = product;
      }
    },

    // ======================================
    // RESTORE SAVED WISHLIST
    // ======================================

    hydrateWishlist: (
      state,
      action: PayloadAction<WishlistItem[]>
    ) => {
      const uniqueItems = new Map<
        string,
        WishlistItem
      >();

      for (const item of action.payload) {
        uniqueItems.set(
          item.productId,
          item
        );
      }

      state.items = Array.from(
        uniqueItems.values()
      );

      state.error = null;

      updateWishlistCount(state);
    },

    // ======================================
    // CLEAR WISHLIST
    // ======================================

    clearWishlist: () => ({
      ...initialState,
      items: [],
    }),

    // ======================================
    // LOADING STATE
    // ======================================

    setWishlistLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setWishlistError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearWishlistError: (state) => {
      state.error = null;
    },
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  updateWishlistProduct,
  hydrateWishlist,
  clearWishlist,
  setWishlistLoading,
  setWishlistError,
  clearWishlistError,
} = wishlistSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

export const selectWishlist = (
  state: { wishlist: WishlistState }
) => state.wishlist;

export const selectWishlistItems = (
  state: { wishlist: WishlistState }
) => state.wishlist.items;

export const selectWishlistCount = (
  state: { wishlist: WishlistState }
) => state.wishlist.totalItems;

export const selectWishlistLoading = (
  state: { wishlist: WishlistState }
) => state.wishlist.loading;

export const selectWishlistError = (
  state: { wishlist: WishlistState }
) => state.wishlist.error;

export const selectIsInWishlist = (
  state: { wishlist: WishlistState },
  productId: string
): boolean =>
  state.wishlist.items.some(
    (item) => item.productId === productId
  );

// ==========================================
// EXPORT REDUCER
// ==========================================

export default wishlistSlice.reducer;