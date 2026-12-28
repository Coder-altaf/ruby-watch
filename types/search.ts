import type { Product } from "@/types/product";

// ==========================================
// SEARCH SUGGESTION
// ==========================================

export type SearchSuggestionType =
  | "product"
  | "category"
  | "brand"
  | "keyword";

export interface SearchSuggestion {
  id: string;
  title: string;
  type: SearchSuggestionType;

  slug?: string;
  image?: string;
  href?: string;
}

// ==========================================
// SEARCH HISTORY
// ==========================================

export interface SearchHistoryItem {
  id: string;
  query: string;
  searchedAt: string;
}

// ==========================================
// SEARCH STATE
// ==========================================

export interface SearchState {
  query: string;

  results: Product[];

  suggestions: SearchSuggestion[];

  recentSearches: SearchHistoryItem[];

  popularSearches: string[];

  totalResults: number;

  isSearchOpen: boolean;

  loading: boolean;

  error: string | null;

  activeRequestId: string | null;
}