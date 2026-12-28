"use client";

import { useEffect, type ReactNode } from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  Watch,
  Clock3,
  Glasses,
  Shirt,
  Wallet,
  ShoppingBag,
  Lightbulb,
  ArrowRight,
  Sparkles,
  Crown,
  type LucideIcon,
} from "lucide-react";

import Drawer from "@/components/common/Drawer";

import SearchBar from "@/components/layout/SearchBar";

import { allProducts } from "@/data/products";

import type { Product } from "@/types/product";

import { useAppDispatch } from "@/store/hooks";

import {
  openSearch,
  closeSearch,
  setSearchQuery,
  addRecentSearch,
} from "@/store/slices/searchSlice";

// ==========================================
// TYPES
// ==========================================

export interface SearchDrawerCategory {
  id: string;

  name: string;

  slug: string;

  icon?: LucideIcon;

  image?: string;
}

export interface SearchDrawerProps {
  isOpen: boolean;

  onClose: () => void;

  title?: string;

  description?: string;

  placeholder?: string;

  position?: "left" | "right" | "top" | "bottom";

  showCategories?: boolean;

  showPopularSearches?: boolean;

  showRecentSearches?: boolean;

  showBrands?: boolean;

  showProductImages?: boolean;

  showFooter?: boolean;

  maxResults?: number;

  debounceDelay?: number;

  products?: Product[];

  categories?: SearchDrawerCategory[];

  productHref?: (product: Product) => string;

  onSearch?: (query: string) => void;

  onProductSelect?: (product: Product) => void;

  onCategorySelect?: (category: SearchDrawerCategory) => void;

  footerContent?: ReactNode;

  className?: string;
}

// ==========================================
// CATEGORY ICONS
// ==========================================

const categoryIcons: Record<string, LucideIcon> = {
  watches: Watch,

  clocks: Clock3,

  goggles: Glasses,

  caps: Shirt,

  belts: Shirt,

  wallets: Wallet,

  bags: ShoppingBag,

  lights: Lightbulb,
};

// ==========================================
// GENERATE CATEGORY SLUG
// ==========================================

function createCategorySlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ==========================================
// DYNAMIC SEARCH CATEGORIES
// ==========================================

export function getSearchDrawerCategories(
  products: Product[],
): SearchDrawerCategory[] {
  const categoryMap = new Map<string, SearchDrawerCategory>();

  products.forEach((product) => {
    if (!product.isActive || !product.category?.trim()) {
      return;
    }

    const slug = createCategorySlug(product.category);

    const id = product.categoryId || slug;

    if (!categoryMap.has(id)) {
      categoryMap.set(id, {
        id,

        name: product.category,

        slug,

        icon: categoryIcons[slug] ?? ShoppingBag,
      });
    }
  });

  return Array.from(categoryMap.values());
}

// ==========================================
// CATEGORY SHORTCUT
// ==========================================

interface CategoryShortcutProps {
  category: SearchDrawerCategory;

  onClick: () => void;
}

function CategoryShortcut({
  category,

  onClick,
}: CategoryShortcutProps) {
  const Icon = category.icon ?? categoryIcons[category.slug] ?? ShoppingBag;

  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group flex min-h-[64px] min-w-0
        flex-col items-center
        gap-1.5 rounded-lg p-1
        text-center
        transition-colors
        hover:bg-[#F8F0F2]
        focus-visible:outline-2
        focus-visible:outline-[#800020]
      "
    >
      <div
        className="
          flex h-10 w-10
          items-center justify-center
          rounded-xl
          border border-[#E4D9CA]
          bg-[#F5F1EC]
          text-[#800020]
          transition-all duration-200
          group-hover:border-[#800020]
          group-hover:bg-[#800020]
          group-hover:text-white
          sm:h-12 sm:w-12
        "
      >
        <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
      </div>

      <span
        className="
          max-w-full break-words
          text-xs font-medium
          text-[#333333]
          group-hover:text-[#800020]
        "
      >
        {category.name}
      </span>
    </button>
  );
}

// ==========================================
// MAIN SEARCH DRAWER
// ==========================================

export function SearchDrawer({
  isOpen,

  onClose,

  title = "Search Products",

  description = "Discover your favourite styles.",

  placeholder = "Find your style...",

  position = "right",

  showCategories = true,

  showPopularSearches = true,

  showRecentSearches = true,

  showBrands = true,

  showProductImages = true,

  showFooter = true,

  maxResults = 6,

  debounceDelay = 300,

  products = allProducts,

  categories,

  productHref,

  onSearch,

  onProductSelect,

  onCategorySelect,

  footerContent,

  className = "",
}: SearchDrawerProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  // ========================================
  // DYNAMIC CATEGORIES
  // ========================================

  const availableCategories = categories ?? getSearchDrawerCategories(products);

  // ========================================
  // SYNCHRONIZE REDUX SEARCH STATE
  // ========================================

  useEffect(() => {
    if (isOpen) {
      dispatch(openSearch());
    } else {
      dispatch(closeSearch());
    }

    return () => {
      if (isOpen) {
        dispatch(closeSearch());
      }
    };
  }, [isOpen, dispatch]);

  // ========================================
  // CLOSE DRAWER
  // ========================================

  function handleClose() {
    dispatch(closeSearch());

    onClose();
  }

  // ========================================
  // SEARCH SUBMISSION
  // ========================================

  function handleSearch(query: string) {
    const keyword = query.trim();

    if (!keyword) {
      return;
    }

    handleClose();

    // SearchBar already saves search
    // query and recent search history.

    if (onSearch) {
      onSearch(keyword);

      return;
    }

    router.push(`/search?q=${encodeURIComponent(keyword)}`);
  }

  // ========================================
  // PRODUCT SELECTION
  // ========================================

  function handleProductSelect(product: Product) {
    handleClose();

    if (onProductSelect) {
      onProductSelect(product);

      return;
    }

    const href = productHref
      ? productHref(product)
      : `/product/${encodeURIComponent(product.slug)}`;

    router.push(href);
  }

  // ========================================
  // CATEGORY SELECTION
  // ========================================

  function handleCategorySelect(category: SearchDrawerCategory) {
    dispatch(setSearchQuery(category.name));

    dispatch(addRecentSearch(category.name));

    handleClose();

    if (onCategorySelect) {
      onCategorySelect(category);

      return;
    }

    if (onSearch) {
      onSearch(category.name);

      return;
    }

    router.push(`/search?q=${encodeURIComponent(category.name)}`);
  }

  // ========================================
  // EXPLORE ALL PRODUCTS
  // ========================================

  function handleExploreProducts() {
    handleClose();

    router.push("/categories");
  }

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      position={position}
      size="full"
      title={title}
      description={description}
      showCloseButton
      closeOnEscape
      closeOnOutsideClick
      className={`
        bg-white
        ${className}
      `}
      headerClassName="
        !px-3 !py-2 border-b border-[#E4D9CA]
        bg-[#F5F1EC]
      "
      bodyClassName="
        !overflow-y-auto
        !overflow-x-hidden
        !p-0
      "
    >
      {isOpen && (
        <div
          className="
            mx-auto flex min-h-full
            w-full min-w-0 max-w-xl
            flex-col
          "
        >
          {/* ==============================
              BRAND INTRODUCTION
          ============================== */}

          <div
            className="
              flex items-center gap-2
              px-3 pb-2 pt-3
              sm:px-4
            "
          >
            <div
              className="
                flex h-9 w-9
                shrink-0 items-center
                justify-center
                rounded-xl
                bg-[#800020]
                text-[#D4AF37]
              "
            >
              <Crown size={20} strokeWidth={1.5} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  font-serif text-base
                  font-semibold
                  text-[#800020]
                "
              >
                Discover Ruby Watch
              </p>

              <p
                className="
                  mt-0.5 text-xs
                  text-gray-500
                "
              >
                Find something you love.
              </p>
            </div>
          </div>

          {/* ==============================
              ADVANCED SEARCH BAR
          ============================== */}

          <div
            className="
              relative z-20
              px-3 py-2
              sm:px-4
            "
          >
            <SearchBar
              placeholder={placeholder}
              autoFocus
              debounceDelay={debounceDelay}
              maxResults={maxResults}
              minCharacters={2}
              products={products}
              productHref={productHref}
              showRecentSearches={showRecentSearches}
              showPopularSearches={showPopularSearches}
              showCategories={showCategories}
              showBrands={showBrands}
              showProductImages={showProductImages}
              onSearch={handleSearch}
              onProductSelect={handleProductSelect}
            />
          </div>

          {/* ==============================
              SEARCH INFORMATION
          ============================== */}

          <div
            className="
              flex items-start gap-2
              px-3 pb-3
              text-[11px] leading-relaxed
              text-gray-500
              sm:px-4
            "
          >
            <Search
              size={14}
              className="
                mt-0.5 shrink-0
                text-[#800020]
              "
            />

            <p>
              Search by product name, category, brand, colour, material or SKU.
            </p>
          </div>

          {/* ==============================
              EXPLORE CATEGORIES
          ============================== */}

          {showCategories && availableCategories.length > 0 && (
            <section
              className="
                  border-t
                  border-[#E4D9CA]
                  px-3 py-3
                  sm:px-4
                "
            >
              <div
                className="
                    mb-3 flex
                    items-center
                    justify-between
                    gap-3
                  "
              >
                <div>
                  <h2
                    className="
                        font-serif text-base font-semibold
                        text-[#0D0D0D]
                      "
                  >
                    Explore Categories
                  </h2>

                  <p
                    className="
                        mt-1 text-xs
                        text-gray-500
                      "
                  >
                    Shop by your interests
                  </p>
                </div>

                <Sparkles
                  size={18}
                  className="
                      shrink-0
                      text-[#A67C32]
                    "
                />
              </div>

              <div
                className="
                    grid grid-cols-4
                    gap-2
                    sm:gap-3
                  "
              >
                {availableCategories.map((category) => (
                  <CategoryShortcut
                    key={category.id}
                    category={category}
                    onClick={() => handleCategorySelect(category)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* ==============================
              COLLECTION BANNER
          ============================== */}

          <div className="px-3 py-2 sm:px-4">
            <div
              className="
                relative overflow-hidden
                rounded-xl
                bg-[#800020]
                p-3 sm:p-4 text-white
              "
            >
              {/* Decorative elements */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute -right-10
                  -top-8 h-28 w-28
                  rounded-full
                  border
                  border-[#D4AF37]/20
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute -bottom-16
                  -right-8 h-36 w-36
                  rounded-full
                  border
                  border-[#D4AF37]/10
                "
              />

              <div className="relative z-10">
                <p
                  className="
                    mb-2 text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.10em]
                    text-[#D4AF37]
                  "
                >
                  Ruby Watch Collection
                </p>

                <h3
                  className="
                    font-serif text-lg sm:text-xl
                    font-semibold
                  "
                >
                  Timeless Style.
                  <br />
                  Everyday Elegance.
                </h3>

                <p
                  className="
                    mt-2 max-w-xs
                    text-xs
                    leading-relaxed
                    text-[#F5E4E8]
                  "
                >
                  Explore watches and lifestyle accessories for every occasion.
                </p>

                <button
                  type="button"
                  onClick={handleExploreProducts}
                  className="
                    mt-3 inline-flex
                    items-center gap-2
                    rounded-lg
                    bg-[#D4AF37]
                    px-3 py-2
                    text-xs font-semibold
                    text-[#0D0D0D]
                    transition-colors
                    hover:bg-[#E4BA6B]
                  "
                >
                  Explore Collection
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* ==============================
              FOOTER
          ============================== */}

          {showFooter && (
            <div
              className="
                mt-auto border-t
                border-[#E4D9CA]
                bg-[#F5F1EC]
                px-3 py-3
                text-center
              "
            >
              {footerContent ?? (
                <>
                  <Crown
                    size={20}
                    className="
                      mx-auto mb-1
                      text-[#A67C32]
                    "
                  />

                  <p
                    className="
                      font-serif text-xs
                      font-semibold
                      tracking-wide
                      text-[#800020]
                    "
                  >
                    RUBY WATCH
                  </p>

                  <p
                    className="
                      mt-1 text-[11px]
                      text-gray-500
                    "
                  >
                    Discover your signature style.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

export default SearchDrawer;

