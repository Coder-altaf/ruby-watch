import {
  createSlice,
  nanoid,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { Product } from "@/types/product";

import type {
  SearchState,
  SearchSuggestion,
  SearchHistoryItem,
} from "@/types/search";

// ==========================================
// CONFIGURATION
// ==========================================

const MAX_RECENT_SEARCHES = 10;
const MAX_SUGGESTIONS = 8;

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: SearchState = {
  query: "",

  results: [],

  suggestions: [],

  recentSearches: [],

  popularSearches: [
    "Men's Watches",
    "Women's Watches",
    "Smart Watches",
    "Wall Clocks",
    "Sunglasses",
    "Leather Belts",
    "Wallets",
    "Travel Bags",
    "LED Lights",
    "Sports Caps",
  ],

  totalResults: 0,

  isSearchOpen: false,

  loading: false,

  error: null,

  activeRequestId: null,
};

// ==========================================
// SEARCH SLICE
// ==========================================

const searchSlice = createSlice({
  name: "search",

  initialState,

  reducers: {
    // ======================================
    // SET SEARCH QUERY
    // ======================================

    setSearchQuery: (
      state,
      action: PayloadAction<string>
    ) => {
      if (state.query === action.payload) return;

      state.query = action.payload;

      state.error = null;

      state.activeRequestId = null;
      state.loading = false;

      state.results = [];
      state.suggestions = [];
      state.totalResults = 0;
    },

    // ======================================
    // SEARCH REQUEST START
    // ======================================

    searchStart: (
      state,
      action: PayloadAction<{
        query: string;
        requestId: string;
      }>
    ) => {
      state.query = action.payload.query;

      state.activeRequestId =
        action.payload.requestId;

      state.loading = true;
      state.error = null;

      state.results = [];
      state.suggestions = [];
      state.totalResults = 0;
    },

    // ======================================
    // SEARCH SUCCESS
    // ======================================

    searchSuccess: (
      state,
      action: PayloadAction<{
        results: Product[];
        totalResults?: number;
        requestId: string;
      }>
    ) => {
      if (
        state.activeRequestId !==
        action.payload.requestId
      ) {
        return;
      }

      state.results = action.payload.results;

      state.totalResults =
        action.payload.totalResults ??
        action.payload.results.length;

      state.loading = false;
      state.error = null;
      state.activeRequestId = null;
    },

    // ======================================
    // SEARCH FAILURE
    // ======================================

    searchFailure: (
      state,
      action: PayloadAction<{
        message: string;
        requestId: string;
      }>
    ) => {
      if (
        state.activeRequestId !==
        action.payload.requestId
      ) {
        return;
      }

      state.loading = false;

      state.error = action.payload.message;

      state.results = [];
      state.suggestions = [];
      state.totalResults = 0;

      state.activeRequestId = null;
    },

    // ======================================
    // SET SEARCH RESULTS
    // ======================================

    setSearchResults: (
      state,
      action: PayloadAction<Product[]>
    ) => {
      state.results = action.payload;

      state.totalResults =
        action.payload.length;

      state.loading = false;
      state.error = null;
      state.activeRequestId = null;
    },

    // ======================================
    // SET SEARCH SUGGESTIONS
    // ======================================

    setSearchSuggestions: (
      state,
      action: PayloadAction<{
        query: string;
        suggestions: SearchSuggestion[];
      }>
    ) => {
      if (
        state.query.trim() !==
        action.payload.query.trim()
      ) {
        return;
      }

      state.suggestions =
        action.payload.suggestions.slice(
          0,
          MAX_SUGGESTIONS
        );
    },

    // ======================================
    // CLEAR SEARCH SUGGESTIONS
    // ======================================

    clearSearchSuggestions: (state) => {
      state.suggestions = [];
    },

    // ======================================
    // ADD RECENT SEARCH
    // ======================================

    addRecentSearch: {
      reducer: (
        state,
        action: PayloadAction<SearchHistoryItem>
      ) => {
        const item = action.payload;

        if (!item.query) return;

        const normalizedQuery =
          item.query.toLowerCase();

        state.recentSearches =
          state.recentSearches.filter(
            (search) =>
              search.query.toLowerCase() !==
              normalizedQuery
          );

        state.recentSearches.unshift(item);

        state.recentSearches =
          state.recentSearches.slice(
            0,
            MAX_RECENT_SEARCHES
          );
      },

      prepare: (query: string) => ({
        payload: {
          id: nanoid(),

          query: query.trim(),

          searchedAt:
            new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // REMOVE RECENT SEARCH
    // ======================================

    removeRecentSearch: (
      state,
      action: PayloadAction<string>
    ) => {
      state.recentSearches =
        state.recentSearches.filter(
          (search) =>
            search.id !== action.payload
        );
    },

    // ======================================
    // CLEAR SEARCH HISTORY
    // ======================================

    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },

    // ======================================
    // RESTORE SEARCH HISTORY
    // ======================================

    hydrateRecentSearches: (
      state,
      action: PayloadAction<SearchHistoryItem[]>
    ) => {
      const uniqueSearches =
        new Map<string, SearchHistoryItem>();

      const sortedSearches = [
        ...action.payload,
      ].sort(
        (a, b) =>
          b.searchedAt.localeCompare(
            a.searchedAt
          )
      );

      for (const item of sortedSearches) {
        const query = item.query.trim();

        if (!query) continue;

        const key = query.toLowerCase();

        if (!uniqueSearches.has(key)) {
          uniqueSearches.set(key, {
            ...item,
            query,
          });
        }
      }

      state.recentSearches = Array.from(
        uniqueSearches.values()
      ).slice(0, MAX_RECENT_SEARCHES);
    },

    // ======================================
    // SET POPULAR SEARCHES
    // ======================================

    setPopularSearches: (
      state,
      action: PayloadAction<string[]>
    ) => {
      state.popularSearches = Array.from(
        new Set(
          action.payload
            .map((item) => item.trim())
            .filter(Boolean)
        )
      );
    },

    // ======================================
    // OPEN SEARCH
    // ======================================

    openSearch: (state) => {
      state.isSearchOpen = true;
    },

    // ======================================
    // CLOSE SEARCH
    // ======================================

    closeSearch: (state) => {
      state.isSearchOpen = false;
      state.suggestions = [];
    },

    // ======================================
    // TOGGLE SEARCH
    // ======================================

    toggleSearch: (state) => {
      state.isSearchOpen =
        !state.isSearchOpen;

      if (!state.isSearchOpen) {
        state.suggestions = [];
      }
    },

    // ======================================
    // CLEAR SEARCH RESULTS
    // ======================================

    clearSearchResults: (state) => {
      state.results = [];
      state.totalResults = 0;
      state.error = null;
      state.loading = false;
      state.activeRequestId = null;
    },

    // ======================================
    // CLEAR SEARCH
    // ======================================

    clearSearch: (state) => {
      state.query = "";
      state.results = [];
      state.suggestions = [];
      state.totalResults = 0;
      state.loading = false;
      state.error = null;
      state.activeRequestId = null;
    },

    // ======================================
    // LOADING MANAGEMENT
    // ======================================

    setSearchLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setSearchError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
    },

    clearSearchError: (state) => {
      state.error = null;
    },

    // ======================================
    // RESET SEARCH STATE
    // ======================================

    resetSearchState: () => ({
      ...initialState,

      results: [],
      suggestions: [],
      recentSearches: [],
    }),
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  setSearchQuery,

  searchStart,
  searchSuccess,
  searchFailure,

  setSearchResults,

  setSearchSuggestions,
  clearSearchSuggestions,

  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
  hydrateRecentSearches,

  setPopularSearches,

  openSearch,
  closeSearch,
  toggleSearch,

  clearSearchResults,
  clearSearch,

  setSearchLoading,
  setSearchError,
  clearSearchError,

  resetSearchState,
} = searchSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

export const selectSearchState = (
  state: { search: SearchState }
) => state.search;

export const selectSearchQuery = (
  state: { search: SearchState }
) => state.search.query;

export const selectSearchResults = (
  state: { search: SearchState }
) => state.search.results;

export const selectSearchSuggestions = (
  state: { search: SearchState }
) => state.search.suggestions;

export const selectRecentSearches = (
  state: { search: SearchState }
) => state.search.recentSearches;

export const selectPopularSearches = (
  state: { search: SearchState }
) => state.search.popularSearches;

export const selectTotalSearchResults = (
  state: { search: SearchState }
) => state.search.totalResults;

export const selectIsSearchOpen = (
  state: { search: SearchState }
) => state.search.isSearchOpen;

export const selectSearchLoading = (
  state: { search: SearchState }
) => state.search.loading;

export const selectSearchError = (
  state: { search: SearchState }
) => state.search.error;

export const selectHasSearchResults = (
  state: { search: SearchState }
): boolean =>
  state.search.results.length > 0;

// ==========================================
// EXPORT REDUCER
// ==========================================

export default searchSlice.reducer;