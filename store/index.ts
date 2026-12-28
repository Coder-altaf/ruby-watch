import { configureStore } from "@reduxjs/toolkit";

// ==========================================
// REDUCERS
// ==========================================

import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import wishlistReducer from "./slices/wishlistSlice";
import addressReducer from "./slices/addressSlice";
import filterReducer from "./slices/filterSlice";
import searchReducer from "./slices/searchSlice";
import checkoutReducer from "./slices/checkoutSlice";
import orderReducer from "./slices/orderSlice";
import recentlyViewedReducer from "./slices/recentlyViewedSlice";
import notificationReducer from "./slices/notificationSlice";

// ==========================================
// NOTIFICATION LISTENERS
// ==========================================

import {
  createNotificationListeners,
} from "./notificationListeners";

import {
  createWishlistNotificationListeners,
} from "./wishlistNotificationListeners";

// ==========================================
// CREATE REDUX STORE
// ==========================================

export const makeStore = () => {
  const notificationListeners =
    createNotificationListeners();

  const wishlistNotificationListeners =
    createWishlistNotificationListeners();

  return configureStore({
    reducer: {
      auth: authReducer,

      cart: cartReducer,

      wishlist: wishlistReducer,

      address: addressReducer,

      filter: filterReducer,

      search: searchReducer,

      checkout: checkoutReducer,

      order: orderReducer,

      recentlyViewed: recentlyViewedReducer,

      notification: notificationReducer,
    },

    // ======================================
    // MIDDLEWARE
    // ======================================

    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: true,

        immutableCheck: true,

        thunk: true,
      }).prepend(
        notificationListeners.middleware,

        wishlistNotificationListeners.middleware,
      ),

    devTools:
      process.env.NODE_ENV !== "production",
  });
};

// ==========================================
// TYPESCRIPT TYPES
// ==========================================

export type AppStore =
  ReturnType<typeof makeStore>;

export type RootState =
  ReturnType<AppStore["getState"]>;

export type AppDispatch =
  AppStore["dispatch"];