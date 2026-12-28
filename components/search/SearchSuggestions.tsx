"use client";

import { useEffect, useMemo, useRef, useState, useId } from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  Tag,
  LayoutGrid,
  X,
  LoaderCircle,
} from "lucide-react";

import SafeImage from "@/components/common/SafeImage";

import { getProducts, subscribeProducts } from "@/services/product.service";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectRecentSearches,
  selectPopularSearches,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} from "@/store/slices/searchSlice";

import { searchCatalogProducts } from "./SearchResults";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.12.03 - DYNAMIC SEARCH SUGGESTIONS
// ==========================================

// ==========================================
// TYPES
// ==========================================

interface SearchSuggestionsProps {
  placeholder?: string;
  initialQuery?: string;
  maxProducts?: number;
  debounceDelay?: number;
  showRecentSearches?: boolean;
  showPopularSearches?: boolean;
  showCategories?: boolean;
  showBrands?: boolean;
  onNavigate?: () => void;
  className?: string;
}

interface SuggestionItem {
  id: string;

  type: "product" | "category" | "brand" | "recent" | "popular";

  title: string;

  href: string;

  product?: Product;

  historyId?: string;
}

// ==========================================
// HELPERS
// ==========================================

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function createSearchHref(query: string): string {
  return `/search?q=${encodeURIComponent(query.trim())}`;
}

function createSlug(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

// ==========================================
// GENERATE CATEGORY SUGGESTIONS
// ==========================================

function getCategorySuggestions(
  products: Product[],
  query: string,
): SuggestionItem[] {
  const categories = new Map<string, string>();

  for (const product of products) {
    if (!product.isActive) continue;

    const category = product.category.trim();

    if (category && normalize(category).includes(normalize(query))) {
      categories.set(normalize(category), category);
    }
  }

  return Array.from(categories.values())
    .slice(0, 3)
    .map((category) => ({
      id: `category-${createSlug(category)}`,
      type: "category",
      title: category,
      href: `/${encodeURIComponent(createSlug(category))}`,
    }));
}

// ==========================================
// GENERATE BRAND SUGGESTIONS
// ==========================================

function getBrandSuggestions(
  products: Product[],
  query: string,
): SuggestionItem[] {
  const brands = new Map<string, string>();

  for (const product of products) {
    if (!product.isActive) continue;

    const brand = product.brand.trim();

    if (brand && normalize(brand).includes(normalize(query))) {
      brands.set(normalize(brand), brand);
    }
  }

  return Array.from(brands.values())
    .slice(0, 3)
    .map((brand) => ({
      id: `brand-${createSlug(brand)}`,
      type: "brand",
      title: brand,
      href: createSearchHref(brand),
    }));
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SearchSuggestions({
  placeholder = "Search products...",
  initialQuery = "",
  maxProducts = 5,
  debounceDelay = 300,
  showRecentSearches = true,
  showPopularSearches = true,
  showCategories = true,
  showBrands = true,
  onNavigate,
  className = "",
}: SearchSuggestionsProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const listId = useId();

  const containerRef = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // ========================================
  // REDUX STATE
  // ========================================

  const recentSearches = useAppSelector(selectRecentSearches);

  const popularSearches = useAppSelector(selectPopularSearches);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [query, setQuery] = useState(initialQuery);

  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());

  const [open, setOpen] = useState(false);

  const [activeIndex, setActiveIndex] = useState(-1);

  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  // ========================================
  // LOAD PRODUCT CATALOG
  // ========================================

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const loadProducts = async () => {
      const currentRequest = ++requestId;

      try {
        const data = await getProducts();

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setProducts(data.filter((product) => product.isActive));

        setError(null);
      } catch (err) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Unable to load suggestions.",
        );
      } finally {
        if (!cancelled && currentRequest === requestId) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    const unsubscribe = subscribeProducts(() => {
      void loadProducts();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // ========================================
  // DEBOUNCE SEARCH
  // ========================================

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setDebouncedQuery(query.trim());
      },
      Math.max(0, debounceDelay),
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, debounceDelay]);

  // ========================================
  // OUTSIDE CLICK
  // ========================================

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // ========================================
  // GENERATE SUGGESTIONS
  // ========================================

  const suggestions = useMemo<SuggestionItem[]>(() => {
    const cleanQuery = debouncedQuery.trim();

    // EMPTY SEARCH INPUT

    if (!cleanQuery) {
      const items: SuggestionItem[] = [];

      if (showRecentSearches) {
        items.push(
          ...recentSearches.slice(0, 5).map(
            (item): SuggestionItem => ({
              id: `recent-${item.id}`,
              type: "recent",
              title: item.query,
              historyId: item.id,
              href: createSearchHref(item.query),
            }),
          ),
        );
      }

      if (showPopularSearches) {
        items.push(
          ...popularSearches.slice(0, 5).map(
            (item): SuggestionItem => ({
              id: `popular-${item}`,
              type: "popular",
              title: item,
              href: createSearchHref(item),
            }),
          ),
        );
      }

      return items;
    }

    // PRODUCT SUGGESTIONS

    const safeLimit = Number.isFinite(maxProducts)
      ? Math.max(1, Math.min(10, Math.floor(maxProducts)))
      : 5;

    const matchingProducts = searchCatalogProducts(products, cleanQuery)
      .slice(0, safeLimit)
      .map(
        (product): SuggestionItem => ({
          id: `product-${product.id}`,
          type: "product",
          title: product.name,
          product,
          href: `/product/${encodeURIComponent(product.slug)}`,
        }),
      );

    const categories = showCategories
      ? getCategorySuggestions(products, cleanQuery)
      : [];

    const brands = showBrands ? getBrandSuggestions(products, cleanQuery) : [];

    return [...matchingProducts, ...categories, ...brands];
  }, [
    products,
    debouncedQuery,
    recentSearches,
    popularSearches,
    maxProducts,
    showRecentSearches,
    showPopularSearches,
    showCategories,
    showBrands,
  ]);

  const isSearching = query.trim() !== debouncedQuery;

  const visibleSuggestions = isSearching ? [] : suggestions;

  const selectedIndex =
    activeIndex >= 0 && activeIndex < visibleSuggestions.length
      ? activeIndex
      : -1;

  // ========================================
  // NAVIGATION
  // ========================================

  const handleNavigate = (href: string, searchValue?: string) => {
    if (searchValue?.trim()) {
      dispatch(addRecentSearch(searchValue.trim()));
    }

    setOpen(false);
    setActiveIndex(-1);

    router.push(href);

    onNavigate?.();
  };

  const handleSelect = (item: SuggestionItem) => {
    setQuery(item.title);

    handleNavigate(item.href, query.trim() || item.title);
  };

  // ========================================
  // SUBMIT SEARCH
  // ========================================

  const handleSubmit = () => {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      inputRef.current?.focus();
      return;
    }

    handleNavigate(createSearchHref(cleanQuery), cleanQuery);
  };

  // ========================================
  // KEYBOARD NAVIGATION
  // ========================================

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);

      if (visibleSuggestions.length > 0) {
        setActiveIndex(
          (previous) => (previous + 1) % visibleSuggestions.length,
        );
      }

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);

      if (visibleSuggestions.length > 0) {
        setActiveIndex((previous) =>
          previous <= 0 ? visibleSuggestions.length - 1 : previous - 1,
        );
      }

      return;
    }

    if (event.key === "Enter" && open && selectedIndex >= 0) {
      event.preventDefault();

      handleSelect(visibleSuggestions[selectedIndex]);
    }
  };

  // ========================================
  // SCROLL ACTIVE SUGGESTION INTO VIEW
  // ========================================

  useEffect(() => {
    if (!open || selectedIndex < 0) return;

    document.getElementById(`${listId}-${selectedIndex}`)?.scrollIntoView({
      block: "nearest",
    });
  }, [open, selectedIndex, listId]);

  // ========================================
  // CLEAR SEARCH INPUT
  // ========================================

  const handleClear = () => {
    setQuery("");
    setDebouncedQuery("");
    setActiveIndex(-1);
    setOpen(true);

    inputRef.current?.focus();
  };

  // ========================================
  // SUGGESTION ICON
  // ========================================

  const renderIcon = (type: SuggestionItem["type"]) => {
    switch (type) {
      case "recent":
        return <Clock size={18} />;

      case "popular":
        return <TrendingUp size={18} />;

      case "category":
        return <LayoutGrid size={18} />;

      case "brand":
        return <Tag size={18} />;

      default:
        return <Search size={18} />;
    }
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      ref={containerRef}
      className={`
        relative w-full min-w-0
        ${className}
      `}
    >
      {/* SEARCH INPUT */}

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
        className="
          flex w-full items-center gap-2
          rounded-xl border border-[#DED9D3]
          bg-white px-3 py-1
          transition-colors
          focus-within:border-[#800020]
        "
      >
        <Search size={20} className="shrink-0 text-[#A67C32]" />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && selectedIndex >= 0
              ? `${listId}-${selectedIndex}`
              : undefined
          }
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          className="
            min-w-0 flex-1 bg-transparent
            py-3 text-sm text-[#0D0D0D]
            outline-none
            placeholder:text-[#99938D]
          "
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="
              shrink-0 rounded-full p-2
              text-[#77716B]
              hover:bg-[#F5F1EC]
            "
          >
            <X size={16} />
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-lg bg-[#800020]
            text-white
            hover:bg-[#650019]
          "
        >
          <ArrowRight size={18} />
        </button>
      </form>

      {/* SUGGESTIONS DROPDOWN */}

      {open && (
        <div
          className="
            absolute left-0 right-0 top-full
            z-50 mt-2 overflow-hidden
            rounded-2xl border
            border-[#DED9D3]
            bg-white
            shadow-[0_15px_45px_rgba(0,0,0,0.12)]
          "
        >
          {/* DROPDOWN HEADER */}

          <div
            className="
              flex items-center
              justify-between gap-2
              border-b border-[#DED9D3]
              bg-[#F5F1EC] px-4 py-3
            "
          >
            <p
              className="
                text-[11px] font-semibold
                uppercase tracking-widest
                text-[#A67C32]
              "
            >
              {query.trim() ? "Search Suggestions" : "Discover Products"}
            </p>

            {!query.trim() &&
              showRecentSearches &&
              recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={() => dispatch(clearRecentSearches())}
                  className="
                    text-xs font-medium
                    text-[#800020]
                    hover:underline
                  "
                >
                  Clear History
                </button>
              )}
          </div>

          {/* SCROLLABLE RESULTS */}

          <div
            className="
              max-h-[min(420px,55vh)]
              overflow-y-auto overscroll-contain
            "
          >
            {/* LOADING */}

            {(isSearching || (loading && query.trim())) && (
              <div
                role="status"
                className="
                  flex items-center justify-center
                  gap-3 p-8 text-sm
                  text-[#77716B]
                "
              >
                <LoaderCircle
                  size={20}
                  className="
                    animate-spin
                    text-[#800020]
                  "
                />
                Searching products...
              </div>
            )}

            {/* ERROR */}

            {!loading && !isSearching && error && query.trim() && (
              <p
                role="alert"
                className="
                    p-6 text-center
                    text-sm text-[#77716B]
                  "
              >
                Unable to load suggestions.
              </p>
            )}

            {/* SUGGESTION LIST */}

            <div id={listId} role="listbox" aria-label="Search suggestions">
              {visibleSuggestions.map((item, index) => (
                <div
                  key={item.id}
                  className={`
                      flex items-center gap-2
                      border-b border-[#F5F1EC]
                      transition-colors
                      ${
                        selectedIndex === index
                          ? "bg-[#F5F1EC]"
                          : "hover:bg-[#F5F1EC]"
                      }
                    `}
                >
                  <div
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={selectedIndex === index}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className="
                        flex min-w-0 flex-1
                        cursor-pointer items-center
                        gap-3 px-4 py-3
                        text-left
                      "
                  >
                    {/* PRODUCT IMAGE */}

                    {item.product ? (
                      <div
                        className="
                            relative h-14 w-14
                            shrink-0 overflow-hidden
                            rounded-lg bg-[#F5F1EC]
                          "
                      >
                        <SafeImage
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                    ) : (
                      <div
                        className="
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-lg bg-[#F5F1EC]
                            text-[#A67C32]
                          "
                      >
                        {renderIcon(item.type)}
                      </div>
                    )}

                    {/* SUGGESTION INFORMATION */}

                    <div className="min-w-0 flex-1">
                      <p
                        className="
                            truncate text-sm
                            font-medium
                            text-[#0D0D0D]
                          "
                      >
                        {item.title}
                      </p>

                      {item.product ? (
                        <>
                          <p
                            className="
                                mt-1 truncate
                                text-[11px]
                                text-[#77716B]
                              "
                          >
                            {item.product.brand}
                            {" · "}
                            {item.product.category}
                          </p>

                          <p
                            className="
                                mt-1 text-xs
                                font-semibold
                                text-[#800020]
                              "
                          >
                            {formatPrice(item.product.price)}
                          </p>
                        </>
                      ) : (
                        <p
                          className="
                              mt-1 text-[10px]
                              capitalize
                              text-[#77716B]
                            "
                        >
                          {item.type === "recent"
                            ? "Recent Search"
                            : item.type === "popular"
                              ? "Popular Search"
                              : item.type}
                        </p>
                      )}
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="
                          shrink-0
                          text-[#A67C32]
                        "
                    />
                  </div>

                  {/* REMOVE RECENT SEARCH */}

                  {item.type === "recent" && item.historyId && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.title} from history`}
                      onClick={() => {
                        if (item.historyId) {
                          dispatch(removeRecentSearch(item.historyId));
                        }

                        setActiveIndex(-1);
                      }}
                      className="
                            mr-3 shrink-0
                            rounded-full p-2
                            text-[#77716B]
                            hover:bg-white
                            hover:text-[#800020]
                          "
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* NO SUGGESTIONS */}

            {!loading &&
              !isSearching &&
              !error &&
              visibleSuggestions.length === 0 && (
                <div
                  className="
                    flex flex-col items-center
                    justify-center gap-3
                    px-5 py-8 text-center
                  "
                >
                  <Search size={30} className="text-[#A67C32]" />

                  <p
                    className="
                      text-sm font-medium
                      text-[#0D0D0D]
                    "
                  >
                    {query.trim()
                      ? "No matching suggestions"
                      : "Start searching"}
                  </p>

                  <p
                    className="
                      text-xs text-[#77716B]
                    "
                  >
                    Try a product name, category or brand.
                  </p>
                </div>
              )}
          </div>

          {/* VIEW ALL RESULTS */}

          {query.trim() && (
            <button
              type="button"
              onClick={handleSubmit}
              className="
                flex w-full items-center
                justify-center gap-2
                border-t border-[#DED9D3]
                bg-[#800020] px-4 py-4
                text-sm font-semibold
                text-white transition-colors
                hover:bg-[#650019]
              "
            >
              <span className="truncate">
                View all results for &quot;{query.trim()}&quot;
              </span>

              <ArrowRight size={16} className="shrink-0" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
