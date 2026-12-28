"use client";

import {
  useDispatch,
  useSelector,
  useStore,
} from "react-redux";

import type {
  AppDispatch,
  AppStore,
  RootState,
} from "./index";

// ==========================================
// TYPED DISPATCH HOOK
// ==========================================

export const useAppDispatch =
  useDispatch.withTypes<AppDispatch>();

// ==========================================
// TYPED SELECTOR HOOK
// ==========================================

export const useAppSelector =
  useSelector.withTypes<RootState>();

// ==========================================
// TYPED STORE HOOK
// ==========================================

export const useAppStore =
  useStore.withTypes<AppStore>();