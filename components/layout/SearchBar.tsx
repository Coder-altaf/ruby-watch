"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
  Search,
  X,
  Clock3,
  TrendingUp,
  ArrowUpLeft,
  ArrowRight,
  SearchX,
  LoaderCircle,
  LayoutGrid,
  Tag,
} from "lucide-react";

import { allProducts } from "@/data/products";

import type { Product } from "@/types/product";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectRecentSearches,
  selectPopularSearches,
  setSearchQuery,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} from "@/store/slices/searchSlice";

import { ProductImage } from "@/components/common/SafeImage";

// ==========================================
// SEARCH TYPES
// ==========================================

export interface SearchBarProps {
  placeholder?: string;

  debounceDelay?: number;

  maxResults?: number;

  minCharacters?: number;

  autoFocus?: boolean;

  showRecentSearches?: boolean;

  showPopularSearches?: boolean;

  showCategories?: boolean;

  showBrands?: boolean;

  showProductImages?: boolean;

  onSearch?: (query: string) => void;

  onProductSelect?: (product: Product) => void;

  onClose?: () => void;

  productHref?: (product: Product) => string;

  products?: Product[];

  className?: string;
}

interface SearchMatches {
  products: Product[];

  categories: string[];

  brands: string[];

  totalResults: number;
}

interface SearchOption {
  id: string;

  label: string;

  type: "product" | "keyword";

  product?: Product;
}

// ==========================================
// SEARCH UTILITIES
// ==========================================

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ==========================================
// PRODUCT SEARCH SCORE
// ==========================================

export function getProductSearchScore(product: Product, query: string): number {
  const keyword = normalizeSearchText(query);

  if (!keyword || !product.isActive) {
    return 0;
  }

  const name = normalizeSearchText(product.name);

  const brand = normalizeSearchText(product.brand ?? "");

  const category = normalizeSearchText(product.category ?? "");

  const description = normalizeSearchText(product.description ?? "");

  const sku = normalizeSearchText(product.sku ?? "");

  const tags = normalizeSearchText((product.tags ?? []).join(" "));

  const additionalText = normalizeSearchText(
    [
      product.gender,
      product.color,
      product.material,
      product.shortDescription,
      ...Object.values(product.attributes ?? {}).map(String),
    ]
      .filter(Boolean)
      .join(" "),
  );

  const searchableText = [
    name,
    brand,
    category,
    description,
    sku,
    tags,
    additionalText,
  ].join(" ");

  const words = keyword.split(" ");

  const matchesAllWords = words.every((word) => searchableText.includes(word));

  if (!matchesAllWords) {
    return 0;
  }

  let score = 1;

  // Exact product name
  if (name === keyword) {
    score += 100;
  }

  // Product name starts with keyword
  if (name.startsWith(keyword)) {
    score += 60;
  }

  // Product name contains keyword
  if (name.includes(keyword)) {
    score += 40;
  }

  // Exact SKU
  if (sku === keyword) {
    score += 100;
  }

  // Brand matching
  if (brand.includes(keyword)) {
    score += 25;
  }

  // Category matching
  if (category.includes(keyword)) {
    score += 25;
  }

  // Tag matching
  if (tags.includes(keyword)) {
    score += 15;
  }

  // Description matching
  if (description.includes(keyword)) {
    score += 5;
  }

  // Prefer available products
  if (product.inStock && product.stock > 0) {
    score += 3;
  }

  return score;
}

// ==========================================
// SEARCH PRODUCTS
// ==========================================

export function findSearchMatches(
  products: Product[],
  query: string,
  limit = 6,
): SearchMatches {
  const keyword = normalizeSearchText(query);

  if (!keyword) {
    return {
      products: [],
      categories: [],
      brands: [],
      totalResults: 0,
    };
  }

  const activeProducts = products.filter((product) => product.isActive);

  const matchedProducts = activeProducts
    .map((product) => ({
      product,

      score: getProductSearchScore(product, keyword),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);

  const categories = Array.from(
    new Set(activeProducts.map((product) => product.category).filter(Boolean)),
  )
    .filter((category) => normalizeSearchText(category).includes(keyword))
    .slice(0, 4);

  const brands = Array.from(
    new Set(activeProducts.map((product) => product.brand).filter(Boolean)),
  )
    .filter((brand) => normalizeSearchText(brand).includes(keyword))
    .slice(0, 4);

  return {
    products: matchedProducts.slice(0, limit).map((item) => item.product),

    categories,

    brands,

    totalResults: matchedProducts.length,
  };
}

// ==========================================
// PRICE FORMATTER
// ==========================================

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",

    currency: "INR",

    maximumFractionDigits: 2,
  }).format(price);
}

// ==========================================
// DEFAULT PRODUCT ROUTE
// ==========================================

function defaultProductHref(product: Product): string {
  return `/product/${encodeURIComponent(product.slug)}`;
}

// ==========================================
// MAIN SEARCH BAR
// ==========================================

export function SearchBar({
  placeholder = "Find your style...",

  debounceDelay = 300,

  maxResults = 6,

  minCharacters = 2,

  autoFocus = false,

  showRecentSearches = true,

  showPopularSearches = true,

  showCategories = true,

  showBrands = true,

  showProductImages = true,

  onSearch,

  onProductSelect,

  onClose,

  productHref = defaultProductHref,

  products = allProducts,

  className = "",
}: SearchBarProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const listId = useId();

  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // ========================================
  // REDUX DATA
  // ========================================

  const recentSearches = useAppSelector(selectRecentSearches);

  const popularSearches = useAppSelector(selectPopularSearches);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [query, setQuery] = useState("");

  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [isOpen, setIsOpen] = useState(false);

  const [activeIndex, setActiveIndex] = useState(-1);

  const safeDelay = Number.isFinite(debounceDelay)
    ? Math.max(0, debounceDelay)
    : 300;

  const safeLimit = Number.isFinite(maxResults)
    ? Math.max(1, Math.min(20, Math.floor(maxResults)))
    : 6;

  const safeMinCharacters = Number.isFinite(minCharacters)
    ? Math.max(1, Math.floor(minCharacters))
    : 2;

  const trimmedQuery = query.trim();

  const canSearch = trimmedQuery.length >= safeMinCharacters;

  const isSearching = canSearch && trimmedQuery !== debouncedQuery;

  // ========================================
  // DEBOUNCED SEARCH
  // ========================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, safeDelay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, safeDelay]);

  // ========================================
  // AUTO FOCUS
  // ========================================

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  // ========================================
  // SEARCH MATCHES
  // ========================================

  const matches = useMemo(() => {
    if (debouncedQuery.length < safeMinCharacters) {
      return {
        products: [],
        categories: [],
        brands: [],
        totalResults: 0,
      };
    }

    return findSearchMatches(products, debouncedQuery, safeLimit);
  }, [products, debouncedQuery, safeMinCharacters, safeLimit]);

  // ========================================
  // KEYBOARD NAVIGATION OPTIONS
  // ========================================

  const options = useMemo<SearchOption[]>(() => {
    if (!trimmedQuery) {
      const recent = showRecentSearches
        ? recentSearches.map((item) => ({
            id: `recent-${item.id}`,

            label: item.query,

            type: "keyword" as const,
          }))
        : [];

      const popular = showPopularSearches
        ? popularSearches.slice(0, 8).map((keyword, index) => ({
            id: `popular-${index}`,

            label: keyword,

            type: "keyword" as const,
          }))
        : [];

      return [...recent, ...popular];
    }

    if (!canSearch || isSearching) {
      return [];
    }

    const categoryOptions = showCategories
      ? matches.categories.map((category, index) => ({
          id: `category-${index}`,

          label: category,

          type: "keyword" as const,
        }))
      : [];

    const brandOptions = showBrands
      ? matches.brands.map((brand, index) => ({
          id: `brand-${index}`,

          label: brand,

          type: "keyword" as const,
        }))
      : [];

    const productOptions = matches.products.map((product) => ({
      id: `product-${product.id}`,

      label: product.name,

      type: "product" as const,

      product,
    }));

    return [...categoryOptions, ...brandOptions, ...productOptions];
  }, [
    trimmedQuery,
    canSearch,
    isSearching,
    matches,
    recentSearches,
    popularSearches,
    showRecentSearches,
    showPopularSearches,
    showCategories,
    showBrands,
  ]);

  // ========================================
  // CLOSE SEARCH DROPDOWN
  // ========================================

  function closeDropdown() {
    setIsOpen(false);

    setActiveIndex(-1);
  }

  // ========================================
  // OUTSIDE CLICK
  // ========================================

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleOutsideClick(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);

        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  // ========================================
  // UPDATE SEARCH QUERY
  // ========================================

  function handleQueryChange(value: string) {
    setQuery(value);

    setIsOpen(true);

    setActiveIndex(-1);
  }

  // ========================================
  // CLEAR SEARCH
  // ========================================

  function handleClearSearch() {
    setQuery("");

    setDebouncedQuery("");

    setActiveIndex(-1);

    setIsOpen(true);

    inputRef.current?.focus();
  }

  // ========================================
  // SUBMIT SEARCH
  // ========================================

  function submitSearch(value: string) {
    const keyword = value.trim();

    if (!keyword) {
      inputRef.current?.focus();

      return;
    }

    dispatch(setSearchQuery(keyword));

    dispatch(addRecentSearch(keyword));

    setQuery(keyword);

    closeDropdown();

    inputRef.current?.blur();

    onClose?.();

    if (onSearch) {
      onSearch(keyword);

      return;
    }

    router.push(`/search?q=${encodeURIComponent(keyword)}`);
  }

  // ========================================
  // SELECT PRODUCT
  // ========================================

  function handleProductSelect(product: Product) {
    const keyword = query.trim() || product.name;

    dispatch(setSearchQuery(keyword));

    dispatch(addRecentSearch(keyword));

    closeDropdown();

    inputRef.current?.blur();

    onClose?.();

    if (onProductSelect) {
      onProductSelect(product);

      return;
    }

    router.push(productHref(product));
  }

  // ========================================
  // SELECT SEARCH OPTION
  // ========================================

  function selectOption(option: SearchOption) {
    if (option.type === "product" && option.product) {
      handleProductSelect(option.product);

      return;
    }

    submitSearch(option.label);
  }

  // ========================================
  // FORM SUBMISSION
  // ========================================

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isOpen && activeIndex >= 0 && options[activeIndex]) {
      selectOption(options[activeIndex]);

      return;
    }

    submitSearch(query);
  }

  // ========================================
  // KEYBOARD NAVIGATION
  // ========================================

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();

      closeDropdown();

      return;
    }

    if (event.key === "Tab") {
      closeDropdown();

      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    event.preventDefault();

    setIsOpen(true);

    if (options.length === 0) {
      return;
    }

    const nextIndex =
      event.key === "ArrowDown"
        ? activeIndex < options.length - 1
          ? activeIndex + 1
          : 0
        : activeIndex > 0
          ? activeIndex - 1
          : options.length - 1;

    setActiveIndex(nextIndex);

    document
      .getElementById(`${listId}-${options[nextIndex].id}`)
      ?.scrollIntoView({
        block: "nearest",
      });
  }

  // ========================================
  // ACTIVE OPTION STYLING
  // ========================================

  function isActiveOption(id: string) {
    return options[activeIndex]?.id === id;
  }

  const activeOptionId =
    isOpen && options[activeIndex]
      ? `${listId}-${options[activeIndex].id}`
      : undefined;

  const hasMatches =
    matches.products.length > 0 ||
    (showCategories && matches.categories.length > 0) ||
    (showBrands && matches.brands.length > 0);

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 ${className}`}>
      {/* ==================================
          SEARCH INPUT
      ================================== */}

      <form
        role="search"
        onSubmit={handleSubmit}
        className="
          flex h-[34px] w-full sm:h-9
          items-center rounded-full
          border border-[#E4D9CA]
          bg-[#F5F1EC]
          transition-all duration-200
          focus-within:border-[#800020]
          focus-within:bg-white
          focus-within:ring-1
          focus-within:ring-[#800020]/10
        "
      >
        <Search
          size={15}
          aria-hidden="true"
          className="
            ml-3 shrink-0
            text-[#800020]
          "
        />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(event) => handleQueryChange(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="
            h-full min-w-0 flex-1
            bg-transparent px-2.5
            text-[13px] text-[#333333]
            outline-none
            placeholder:text-[#8B827B]
          "
        />

        {isSearching && (
          <LoaderCircle
            size={15}
            className="
              mr-2 shrink-0
              animate-spin
              text-[#800020]
              motion-reduce:animate-none
            "
          />
        )}

        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={handleClearSearch}
            className="
              flex h-7 w-7
              shrink-0 items-center
              justify-center rounded-full
              text-gray-500
              hover:bg-[#800020]/5
              hover:text-[#800020]
            "
          >
            <X size={15} />
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className="
            mx-1 flex h-7 w-7
            shrink-0 items-center
            justify-center
            rounded-full
            bg-[#800020] text-white
            transition-colors
            hover:bg-[#600018]
          "
        >
          <Search size={14} />
        </button>
      </form>

      {/* ==================================
          SEARCH DROPDOWN
      ================================== */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : {
                    opacity: 0,
                    y: 8,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: prefersReducedMotion ? 0 : 8,
            }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
            }}
            className="
              absolute left-0 right-0
              top-[calc(100%+5px)]
              z-[80] overflow-hidden
              rounded-xl border
              border-[#E4D9CA]
              bg-white shadow-[0_12px_35px_rgba(76,46,32,0.14)]
            "
          >
            <div
              id={listId}
              role="listbox"
              aria-label="Search suggestions"
              className="
                max-h-[55dvh]
                overflow-y-auto
                overscroll-contain
              "
            >
              {/* ==========================
                  EMPTY QUERY
              ========================== */}

              {!trimmedQuery && (
                <>
                  {/* Recent Searches */}

                  {showRecentSearches && recentSearches.length > 0 && (
                    <div className="p-3">
                      <div
                        className="
                            mb-2 flex
                            items-center
                            justify-between
                          "
                      >
                        <h3
                          className="
                              text-xs
                              font-semibold
                              text-[#0D0D0D]
                            "
                        >
                          Recent Searches
                        </h3>

                        <button
                          type="button"
                          onClick={() => dispatch(clearRecentSearches())}
                          className="
                              text-xs
                              font-medium
                              text-[#800020]
                              hover:underline
                            "
                        >
                          Clear All
                        </button>
                      </div>

                      <div className="space-y-0.5">
                        {recentSearches.map((item) => {
                          const id = `recent-${item.id}`;

                          return (
                            <div
                              key={item.id}
                              className="
                                    flex
                                    items-center
                                    gap-1
                                  "
                            >
                              <button
                                id={`${listId}-${id}`}
                                type="button"
                                role="option"
                                aria-selected={isActiveOption(id)}
                                onClick={() => submitSearch(item.query)}
                                className={[
                                  "flex min-w-0",

                                  "flex-1 items-center",

                                  "gap-2 rounded-lg",

                                  "px-2.5 py-1.5",

                                  "text-left text-xs",

                                  "hover:bg-[#F8F0F2]",

                                  isActiveOption(id) ? "bg-[#F5F1EC]" : "",
                                ].join(" ")}
                              >
                                <Clock3
                                  size={14}
                                  className="
                                        shrink-0
                                        text-gray-400
                                      "
                                />

                                <span
                                  className="
                                        flex-1
                                        truncate
                                      "
                                >
                                  {item.query}
                                </span>

                                <ArrowUpLeft
                                  size={15}
                                  className="
                                        text-gray-400
                                      "
                                />
                              </button>

                              <button
                                type="button"
                                aria-label={`Remove ${item.query} from recent searches`}
                                onClick={() => {
                                  dispatch(removeRecentSearch(item.id));

                                  setActiveIndex(-1);
                                }}
                                className="
                                      rounded-md
                                      p-2
                                      text-gray-400
                                      hover:bg-red-50
                                      hover:text-red-600
                                    "
                              >
                                <X size={15} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Popular Searches */}

                  {showPopularSearches && popularSearches.length > 0 && (
                    <div
                      className="
                          border-t
                          border-[#E4D9CA]
                          p-3
                        "
                    >
                      <h3
                        className="
                            mb-2 flex
                            items-center gap-2
                            text-xs font-semibold
                            text-[#0D0D0D]
                          "
                      >
                        <TrendingUp
                          size={15}
                          className="
                              text-[#800020]
                            "
                        />
                        Popular Searches
                      </h3>

                      <div
                        className="
                            flex flex-wrap
                            gap-2
                          "
                      >
                        {popularSearches.slice(0, 8).map((keyword, index) => {
                          const id = `popular-${index}`;

                          return (
                            <button
                              key={id}
                              id={`${listId}-${id}`}
                              type="button"
                              role="option"
                              aria-selected={isActiveOption(id)}
                              onClick={() => submitSearch(keyword)}
                              className={[
                                "rounded-full",

                                "border px-2.5 py-1.5",

                                "text-xs font-medium",

                                "transition-colors",

                                "hover:border-[#800020]",

                                "hover:text-[#800020]",

                                isActiveOption(id)
                                  ? "border-[#800020] bg-[#800020]/5 text-[#800020]"
                                  : "border-[#E4D9CA] bg-[#F5F1EC] text-gray-600",
                              ].join(" ")}
                            >
                              {keyword}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {options.length === 0 && (
                    <div
                      className="
                        p-3 text-center
                        text-sm text-gray-500
                      "
                    >
                      Start typing to discover your favourite products.
                    </div>
                  )}
                </>
              )}

              {/* ==========================
                  MINIMUM CHARACTERS
              ========================== */}

              {trimmedQuery && !canSearch && (
                <div
                  className="
                      p-3 text-center
                      text-sm text-gray-500
                    "
                >
                  Enter at least {safeMinCharacters} characters to see
                  suggestions.
                </div>
              )}

              {/* ==========================
                  SEARCH LOADING
              ========================== */}

              {isSearching && (
                <div
                  className="
                    flex items-center
                    justify-center gap-3
                    p-3 text-xs
                    text-gray-500
                  "
                >
                  <LoaderCircle
                    size={15}
                    className="
                      animate-spin
                      text-[#800020]
                      motion-reduce:animate-none
                    "
                  />
                  Searching products...
                </div>
              )}

              {/* ==========================
                  SEARCH RESULTS
              ========================== */}

              {canSearch && !isSearching && (
                <>
                  {/* Categories */}

                  {showCategories && matches.categories.length > 0 && (
                    <div className="p-3">
                      <h3
                        className="
                              mb-1.5 text-[11px]
                              font-semibold
                              uppercase
                              tracking-wider
                              text-gray-500
                            "
                      >
                        Categories
                      </h3>

                      {matches.categories.map((category, index) => {
                        const id = `category-${index}`;

                        return (
                          <button
                            key={id}
                            id={`${listId}-${id}`}
                            type="button"
                            role="option"
                            aria-selected={isActiveOption(id)}
                            onClick={() => submitSearch(category)}
                            className={[
                              "flex w-full",

                              "items-center gap-2",

                              "rounded-lg px-2.5 py-1.5",

                              "text-left text-xs",

                              "hover:bg-[#F8F0F2]",

                              isActiveOption(id) ? "bg-[#F5F1EC]" : "",
                            ].join(" ")}
                          >
                            <LayoutGrid
                              size={14}
                              className="
                                      text-[#800020]
                                    "
                            />

                            <span
                              className="
                                      flex-1
                                    "
                            >
                              {category}
                            </span>

                            <ArrowUpLeft
                              size={15}
                              className="
                                      text-gray-400
                                    "
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Brands */}

                  {showBrands && matches.brands.length > 0 && (
                    <div
                      className="
                            border-t
                            border-[#E4D9CA]
                            p-3
                          "
                    >
                      <h3
                        className="
                              mb-1.5 text-[11px]
                              font-semibold
                              uppercase
                              tracking-wider
                              text-gray-500
                            "
                      >
                        Brands
                      </h3>

                      {matches.brands.map((brand, index) => {
                        const id = `brand-${index}`;

                        return (
                          <button
                            key={id}
                            id={`${listId}-${id}`}
                            type="button"
                            role="option"
                            aria-selected={isActiveOption(id)}
                            onClick={() => submitSearch(brand)}
                            className={[
                              "flex w-full",

                              "items-center gap-2",

                              "rounded-lg px-2.5 py-1.5",

                              "text-left text-xs",

                              "hover:bg-[#F8F0F2]",

                              isActiveOption(id) ? "bg-[#F5F1EC]" : "",
                            ].join(" ")}
                          >
                            <Tag
                              size={14}
                              className="
                                      text-[#800020]
                                    "
                            />

                            <span
                              className="
                                      flex-1
                                    "
                            >
                              {brand}
                            </span>

                            <ArrowUpLeft
                              size={15}
                              className="
                                      text-gray-400
                                    "
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Products */}

                  {matches.products.length > 0 && (
                    <div
                      className="
                          border-t
                          border-[#E4D9CA]
                        "
                    >
                      <div
                        className="
                            flex items-center
                            justify-between
                            px-3 py-2
                          "
                      >
                        <h3
                          className="
                              text-xs
                              font-semibold
                              text-[#0D0D0D]
                            "
                        >
                          Products
                        </h3>

                        <span
                          className="
                              text-xs
                              text-gray-500
                            "
                        >
                          {matches.totalResults} results
                        </span>
                      </div>

                      {matches.products.map((product) => {
                        const id = `product-${product.id}`;

                        return (
                          <button
                            key={product.id}
                            id={`${listId}-${id}`}
                            type="button"
                            role="option"
                            aria-selected={isActiveOption(id)}
                            onClick={() => handleProductSelect(product)}
                            className={[
                              "flex w-full",

                              "items-center gap-2",

                              "border-b",

                              "border-[#E4D9CA]/60",

                              "px-3 py-2",

                              "text-left",

                              "transition-colors",

                              "hover:bg-[#F8F0F2]",

                              isActiveOption(id) ? "bg-[#F5F1EC]" : "",
                            ].join(" ")}
                          >
                            {showProductImages && (
                              <div
                                className="
                                      h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-md bg-[#F5F1EC] [&_img]:!h-full [&_img]:!w-full [&_img]:!object-contain
                                    "
                              >
                                <ProductImage
                                  src={product.image || product.images?.[0]}
                                  alt={product.name}
                                  hoverEffect="none"
                                />
                              </div>
                            )}

                            <div
                              className="
                                    min-w-0
                                    flex-1
                                  "
                            >
                              <p
                                className="
                                      truncate
                                      text-xs
                                      font-medium
                                      text-[#0D0D0D]
                                    "
                              >
                                {product.name}
                              </p>

                              <p
                                className="
                                      mt-0.5 truncate
                                      text-xs
                                      text-gray-500
                                    "
                              >
                                {product.brand} Â· {product.category}
                              </p>

                              <div
                                className="
                                      mt-0.5 flex
                                      flex-wrap
                                      items-center
                                      gap-2
                                    "
                              >
                                <span
                                  className="
                                        text-xs
                                        font-semibold
                                        text-[#800020]
                                      "
                                >
                                  {formatPrice(product.price)}
                                </span>

                                {product.originalPrice > product.price && (
                                  <span
                                    className="
                                          text-xs
                                          text-gray-400
                                          line-through
                                        "
                                  >
                                    {formatPrice(product.originalPrice)}
                                  </span>
                                )}
                              </div>

                              {(!product.inStock || product.stock <= 0) && (
                                <span
                                  className="
                                        text-[10px]
                                        font-medium
                                        text-red-600
                                      "
                                >
                                  Out of Stock
                                </span>
                              )}
                            </div>

                            <ArrowRight
                              size={15}
                              className="
                                    shrink-0
                                    text-gray-400
                                  "
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* No Results */}

                  {!hasMatches && (
                    <div
                      className="
                          flex flex-col
                          items-center
                          px-3 py-5
                          text-center
                        "
                    >
                      <SearchX
                        size={28}
                        strokeWidth={1.4}
                        className="
                            mb-3
                            text-gray-300
                          "
                      />

                      <h3
                        className="
                            text-xs
                            font-semibold
                            text-[#0D0D0D]
                          "
                      >
                        No products found
                      </h3>

                      <p
                        className="
                            mt-2 text-xs
                            leading-relaxed
                            text-gray-500
                          "
                      >
                        No matching results for &quot;{trimmedQuery}&quot;. Try
                        a different keyword.
                      </p>

                      <Link
                        href="/"
                        onClick={closeDropdown}
                        className="
                            mt-2 text-xs
                            font-medium
                            text-[#800020]
                            hover:underline
                          "
                      >
                        Explore Collections
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* ==============================
                VIEW ALL SEARCH RESULTS
            ============================== */}

            {canSearch && !isSearching && matches.totalResults > 0 && (
              <button
                type="button"
                onClick={() => submitSearch(query)}
                className="
                    flex w-full
                    items-center
                    justify-center gap-2
                    border-t
                    border-[#E4D9CA]
                    bg-[#800020] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#600018]
                  "
              >
                View All {matches.totalResults} Results
                <ArrowRight size={15} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SearchBar;

