import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  ProductFilters,
  ProductSort,
  AttributeFilterValue,
} from "@/types/filter";

// ==========================================
// FILTER STATE TYPE
// ==========================================

export interface FilterState {
  filters: ProductFilters;

  sort: ProductSort | null;

  currentPage: number;
  pageSize: number;

  isFilterOpen: boolean;

  loading: boolean;
  error: string | null;
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: FilterState = {
  filters: {},

  sort: null,

  currentPage: 1,
  pageSize: 12,

  isFilterOpen: false,

  loading: false,
  error: null,
};

// ==========================================
// FILTER SLICE
// ==========================================

const filterSlice = createSlice({
  name: "filter",

  initialState,

  reducers: {
    // ======================================
    // SET ALL FILTERS
    // ======================================

    setFilters: (
      state,
      action: PayloadAction<ProductFilters>
    ) => {
      state.filters = action.payload;
      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // UPDATE MULTIPLE FILTERS
    // ======================================

    updateFilters: (
      state,
      action: PayloadAction<
        Partial<ProductFilters>
      >
    ) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // SET SINGLE FILTER
    // ======================================

    setFilter: (
      state,
      action: PayloadAction<{
        key: keyof ProductFilters;
        value: ProductFilters[keyof ProductFilters];
      }>
    ) => {
      const { key, value } = action.payload;

      state.filters = {
        ...state.filters,
        [key]: value,
      };

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // REMOVE SINGLE FILTER
    // ======================================

    removeFilter: (
      state,
      action: PayloadAction<
        keyof ProductFilters
      >
    ) => {
      delete state.filters[action.payload];

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // SET DYNAMIC ATTRIBUTE FILTER
    // ======================================

    setAttributeFilter: (
      state,
      action: PayloadAction<{
        key: string;
        value: AttributeFilterValue;
      }>
    ) => {
      const { key, value } = action.payload;

      if (!state.filters.attributes) {
        state.filters.attributes = {};
      }

      state.filters.attributes[key] = value;

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // TOGGLE ATTRIBUTE VALUE
    // ======================================

    toggleAttributeValue: (
      state,
      action: PayloadAction<{
        key: string;
        value: string;
      }>
    ) => {
      const { key, value } = action.payload;

      if (!state.filters.attributes) {
        state.filters.attributes = {};
      }

      const currentValue =
        state.filters.attributes[key];

      const values = Array.isArray(currentValue)
        ? [...currentValue]
        : [];

      const exists = values.includes(value);

      const updatedValues = exists
        ? values.filter((item) => item !== value)
        : [...values, value];

      if (updatedValues.length === 0) {
        delete state.filters.attributes[key];
      } else {
        state.filters.attributes[key] =
          updatedValues;
      }

      if (
        Object.keys(state.filters.attributes)
          .length === 0
      ) {
        delete state.filters.attributes;
      }

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // REMOVE ATTRIBUTE FILTER
    // ======================================

    removeAttributeFilter: (
      state,
      action: PayloadAction<string>
    ) => {
      if (!state.filters.attributes) return;

      delete state.filters.attributes[
        action.payload
      ];

      if (
        Object.keys(state.filters.attributes)
          .length === 0
      ) {
        delete state.filters.attributes;
      }

      state.currentPage = 1;
    },

    // ======================================
    // CLEAR ALL ATTRIBUTE FILTERS
    // ======================================

    clearAttributeFilters: (state) => {
      delete state.filters.attributes;

      state.currentPage = 1;
    },

    // ======================================
    // SET SORTING
    // ======================================

    setSort: (
      state,
      action: PayloadAction<ProductSort>
    ) => {
      state.sort = action.payload;

      state.currentPage = 1;
    },

    // ======================================
    // RESET SORTING
    // ======================================

    resetSort: (state) => {
      state.sort = null;

      state.currentPage = 1;
    },

    // ======================================
    // SET CURRENT PAGE
    // ======================================

    setCurrentPage: (
      state,
      action: PayloadAction<number>
    ) => {
      if (
        !Number.isInteger(action.payload) ||
        action.payload < 1
      ) {
        return;
      }

      state.currentPage = action.payload;
    },

    // ======================================
    // NEXT PAGE
    // ======================================

    nextPage: (state) => {
      state.currentPage += 1;
    },

    // ======================================
    // PREVIOUS PAGE
    // ======================================

    previousPage: (state) => {
      state.currentPage = Math.max(
        1,
        state.currentPage - 1
      );
    },

    // ======================================
    // SET PAGE SIZE
    // ======================================

    setPageSize: (
      state,
      action: PayloadAction<number>
    ) => {
      const size = action.payload;

      if (
        !Number.isInteger(size) ||
        size < 1 ||
        size > 100
      ) {
        return;
      }

      state.pageSize = size;
      state.currentPage = 1;
    },

    // ======================================
    // MOBILE FILTER DRAWER
    // ======================================

    openFilter: (state) => {
      state.isFilterOpen = true;
    },

    closeFilter: (state) => {
      state.isFilterOpen = false;
    },

    toggleFilter: (state) => {
      state.isFilterOpen =
        !state.isFilterOpen;
    },

    // ======================================
    // RESET FILTERS
    // ======================================

    resetFilters: (state) => {
      state.filters = {};

      state.currentPage = 1;
      state.error = null;
    },

    // ======================================
    // RESET FILTER STATE
    // ======================================

    resetFilterState: () => ({
      ...initialState,
      filters: {},
    }),

    // ======================================
    // LOADING MANAGEMENT
    // ======================================

    setFilterLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setFilterError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearFilterError: (state) => {
      state.error = null;
    },
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  setFilters,
  updateFilters,
  setFilter,
  removeFilter,

  setAttributeFilter,
  toggleAttributeValue,
  removeAttributeFilter,
  clearAttributeFilters,

  setSort,
  resetSort,

  setCurrentPage,
  nextPage,
  previousPage,
  setPageSize,

  openFilter,
  closeFilter,
  toggleFilter,

  resetFilters,
  resetFilterState,

  setFilterLoading,
  setFilterError,
  clearFilterError,
} = filterSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

export const selectFilterState = (
  state: { filter: FilterState }
) => state.filter;

export const selectFilters = (
  state: { filter: FilterState }
) => state.filter.filters;

export const selectSort = (
  state: { filter: FilterState }
) => state.filter.sort;

export const selectCurrentPage = (
  state: { filter: FilterState }
) => state.filter.currentPage;

export const selectPageSize = (
  state: { filter: FilterState }
) => state.filter.pageSize;

export const selectIsFilterOpen = (
  state: { filter: FilterState }
) => state.filter.isFilterOpen;

export const selectFilterLoading = (
  state: { filter: FilterState }
) => state.filter.loading;

export const selectFilterError = (
  state: { filter: FilterState }
) => state.filter.error;

export const selectAttributeFilters = (
  state: { filter: FilterState }
) => state.filter.filters.attributes;

// ==========================================
// ACTIVE FILTER COUNT
// ==========================================

function countFilterValue(
  value: unknown
): number {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return 0;
  }

  if (Array.isArray(value)) {
    return value.length;
  }

  if (typeof value === "object") {
    return Object.values(value).reduce<number>(
      (total, item) =>
        total + countFilterValue(item),
      0
    );
  }

  return 1;
}

export const selectActiveFilterCount = (
  state: { filter: FilterState }
): number => {
  return countFilterValue(
    state.filter.filters
  );
};

export const selectHasActiveFilters = (
  state: { filter: FilterState }
): boolean =>
  selectActiveFilterCount(state) > 0;

// ==========================================
// EXPORT REDUCER
// ==========================================

export default filterSlice.reducer;