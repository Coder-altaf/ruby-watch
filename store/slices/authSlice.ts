import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  User,
  AuthState,
  UpdateProfilePayload,
} from "@/types/auth";

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: AuthState = {
  user: null,

  isAuthenticated: false,
  isInitialized: false,

  rememberMe: false,

  loading: false,
  error: null,
  successMessage: null,
};

// ==========================================
// AUTH SLICE
// ==========================================

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    // ======================================
    // AUTH REQUEST START
    // ======================================

    authStart: (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    },

    // ======================================
    // LOGIN SUCCESS
    // ======================================

    loginSuccess: (
      state,
      action: PayloadAction<{
        user: User;
        rememberMe?: boolean;
      }>
    ) => {
      const { user, rememberMe = false } =
        action.payload;

      state.loading = false;
      state.isInitialized = true;

      if (!user.isActive) {
        state.user = null;
        state.isAuthenticated = false;
        state.rememberMe = false;
        state.error = "Your account is inactive.";
        state.successMessage = null;

        return;
      }

      state.user = user;

      state.isAuthenticated = true;
      state.rememberMe = rememberMe;

      state.error = null;

      state.successMessage =
        "Login successful.";
    },

    // ======================================
    // REGISTER SUCCESS
    // ======================================

    registerSuccess: (
      state,
      action: PayloadAction<User>
    ) => {
      const user = action.payload;

      state.loading = false;
      state.isInitialized = true;
      state.rememberMe = false;

      if (!user.isActive) {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
        state.successMessage =
          "Registration successful. Account activation is pending.";

        return;
      }

      state.user = user;
      state.isAuthenticated = true;

      state.error = null;

      state.successMessage =
        "Account created successfully.";
    },

    // ======================================
    // AUTH FAILURE
    // ======================================

    authFailure: (
      state,
      action: PayloadAction<string>
    ) => {
      state.loading = false;
      state.error = action.payload;
      state.successMessage = null;
    },

    // ======================================
    // SET CURRENT USER
    // ======================================

    setUser: (
      state,
      action: PayloadAction<User | null>
    ) => {
      const user = action.payload;

      state.user =
        user?.isActive ? user : null;

      state.isAuthenticated =
        Boolean(state.user);

      state.isInitialized = true;
      state.loading = false;

      if (!state.user) {
        state.rememberMe = false;
      }

      state.error = null;
      state.successMessage = null;
    },

    // ======================================
    // UPDATE USER PROFILE
    // ======================================

    updateUserProfile: (
      state,
      action: PayloadAction<UpdateProfilePayload>
    ) => {
      if (!state.user) {
        state.error = "User is not logged in.";
        return;
      }

      state.user = {
        ...state.user,
        ...action.payload,
      };

      state.error = null;

      state.successMessage =
        "Profile updated successfully.";
    },

    // ======================================
    // UPDATE USER AVATAR
    // ======================================

    updateUserAvatar: (
      state,
      action: PayloadAction<string>
    ) => {
      if (!state.user) return;

      state.user.avatar = action.payload;
    },

    // ======================================
    // RESTORE AUTH STATE
    // ======================================

    hydrateAuth: (
      state,
      action: PayloadAction<{
        user: User | null;
        rememberMe?: boolean;
      }>
    ) => {
      const user = action.payload.user;

      state.user =
        user?.isActive ? user : null;

      state.isAuthenticated =
        Boolean(state.user);

      state.rememberMe =
        state.isAuthenticated &&
        Boolean(action.payload.rememberMe);

      state.isInitialized = true;
      state.loading = false;

      state.error = null;
      state.successMessage = null;
    },

    // ======================================
    // LOGOUT
    // ======================================

    logout: () => ({
      ...initialState,

      isInitialized: true,

      successMessage:
        "Logged out successfully.",
    }),

    // ======================================
    // AUTH INITIALIZATION
    // ======================================

    setAuthInitialized: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.isInitialized = action.payload;
    },

    // ======================================
    // LOADING STATE
    // ======================================

    setAuthLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // REMEMBER ME
    // ======================================

    setRememberMe: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.rememberMe = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setAuthError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearAuthError: (state) => {
      state.error = null;
    },

    // ======================================
    // SUCCESS MESSAGE
    // ======================================

    setAuthSuccess: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.successMessage = action.payload;
    },

    clearAuthSuccess: (state) => {
      state.successMessage = null;
    },

    // ======================================
    // CLEAR ALL MESSAGES
    // ======================================

    clearAuthMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    // ======================================
    // RESET AUTH
    // ======================================

    resetAuth: () => ({
      ...initialState,
    }),
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  authStart,
  loginSuccess,
  registerSuccess,
  authFailure,

  setUser,
  updateUserProfile,
  updateUserAvatar,

  hydrateAuth,
  logout,

  setAuthInitialized,
  setAuthLoading,
  setRememberMe,

  setAuthError,
  clearAuthError,

  setAuthSuccess,
  clearAuthSuccess,

  clearAuthMessages,
  resetAuth,
} = authSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

export const selectAuth = (
  state: { auth: AuthState }
) => state.auth;

export const selectUser = (
  state: { auth: AuthState }
) => state.auth.user;

export const selectIsAuthenticated = (
  state: { auth: AuthState }
) => state.auth.isAuthenticated;

export const selectIsAuthInitialized = (
  state: { auth: AuthState }
) => state.auth.isInitialized;

export const selectAuthLoading = (
  state: { auth: AuthState }
) => state.auth.loading;

export const selectAuthError = (
  state: { auth: AuthState }
) => state.auth.error;

export const selectAuthSuccess = (
  state: { auth: AuthState }
) => state.auth.successMessage;

export const selectRememberMe = (
  state: { auth: AuthState }
) => state.auth.rememberMe;

export const selectUserRole = (
  state: { auth: AuthState }
) => state.auth.user?.role ?? null;

export const selectIsAdmin = (
  state: { auth: AuthState }
) =>
  state.auth.isAuthenticated &&
  state.auth.user?.role === "admin";

export const selectUserFullName = (
  state: { auth: AuthState }
): string => {
  const user = state.auth.user;

  if (!user) return "";

  return `${user.firstName} ${user.lastName}`.trim();
};

export const selectUserEmail = (
  state: { auth: AuthState }
) => state.auth.user?.email ?? "";

// ==========================================
// EXPORT REDUCER
// ==========================================

export default authSlice.reducer;