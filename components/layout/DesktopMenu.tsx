
"use client";

import {
  useEffect,
  useRef,
  useState,
  Suspense,
  type ReactNode,
} from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ChevronDown,
  Crown,
  Sparkles,
  Flame,
  ArrowRight,
  LayoutGrid,
} from "lucide-react";

import { allProducts } from "@/data/products";
import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface DesktopMenuItem {
  id: string;
  label: string;
  href: string;

  categoryId?: string;
  categorySlug?: string;

  hasMegaMenu?: boolean;
  isActive?: boolean;
  highlight?: boolean;

  badge?: string;
  icon?: ReactNode;
}

export interface DesktopMenuProps {
  items?: DesktopMenuItem[];
  products?: Product[];

  showHome?: boolean;
  showOffers?: boolean;
  showNewArrivals?: boolean;

  enableMegaMenu?: boolean;

  theme?: "dark" | "light" | "burgundy";

  renderMegaMenu?: (
    item: DesktopMenuItem,
    onClose: () => void,
  ) => ReactNode;

  onNavigate?: (item: DesktopMenuItem) => void;

  categoryHref?: (slug: string) => string;

  className?: string;
}

// ==========================================
// CATEGORY ORDER
// ==========================================

const categoryOrder = [
  "watches",
  "clocks",
  "goggles",
  "caps",
  "belts",
  "wallets",
  "bags",
  "lights",
];

// ==========================================
// CREATE SLUG
// ==========================================

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ==========================================
// DEFAULT CATEGORY ROUTE
// ==========================================

function defaultCategoryHref(
  slug: string,
): string {
  return `/${slug}`;
}

// ==========================================
// DYNAMIC CATEGORY MENU
// ==========================================

export function getDesktopMenuItems(
  products: Product[],
  categoryHref = defaultCategoryHref,
): DesktopMenuItem[] {
  const categoryMap = new Map<
    string,
    DesktopMenuItem
  >();

  products.forEach((product) => {
    if (
      !product.isActive ||
      !product.category?.trim()
    ) {
      return;
    }

    const slug = createSlug(
      product.category,
    );

    const id = product.categoryId || slug;

    if (!categoryMap.has(id)) {
      categoryMap.set(id, {
        id,
        label: product.category,
        href: categoryHref(slug),
        categoryId: id,
        categorySlug: slug,
        hasMegaMenu: true,
        isActive: true,
      });
    }
  });

  return Array.from(
    categoryMap.values(),
  ).sort((a, b) => {
    const firstIndex = categoryOrder.indexOf(
      a.categorySlug ?? "",
    );

    const secondIndex = categoryOrder.indexOf(
      b.categorySlug ?? "",
    );

    const first =
      firstIndex === -1 ? 999 : firstIndex;

    const second =
      secondIndex === -1 ? 999 : secondIndex;

    return (
      first - second ||
      a.label.localeCompare(b.label)
    );
  });
}

// ==========================================
// ACTIVE ROUTE CHECK
// ==========================================

export function isDesktopMenuActive(
  pathname: string,
  href: string,
): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  const cleanHref = href.split(/[?#]/)[0];

  if (!cleanHref.startsWith("/")) {
    return false;
  }

  return (
    pathname === cleanHref ||
    pathname.startsWith(`${cleanHref}/`)
  );
}

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  dark: {
    background:
      "bg-[#0D0D0D] border-[#262626]",

    text:
      "text-white/85 hover:text-[#D4A64E]",

    active: "text-[#D4A64E]",

    hover: "hover:bg-white/5",

    underline: "bg-[#D4A64E]",

    highlight: "text-[#D4A64E]",
  },

  light: {
    background:
      "bg-white border-[#E4D9CA]",

    text:
      "text-[#333333] hover:text-[#800020]",

    active: "text-[#800020]",

    hover: "hover:bg-[#F8F0F2]",

    underline: "bg-[#800020]",

    highlight: "text-[#800020]",
  },

  burgundy: {
    background:
      "bg-[#800020] border-[#600018]",

    text:
      "text-white/90 hover:text-[#D4A64E]",

    active: "text-[#D4A64E]",

    hover: "hover:bg-white/10",

    underline: "bg-[#D4A64E]",

    highlight: "text-[#D4A64E]",
  },
};

// ==========================================
// MAIN DESKTOP MENU
// ==========================================

function DesktopMenuContent({
  items,
  products = allProducts,
  showHome = true,
  showOffers = true,
  showNewArrivals = true,
  enableMegaMenu = true,
  theme = "light",
  renderMegaMenu,
  onNavigate,
  categoryHref = defaultCategoryHref,
  className = "",
}: DesktopMenuProps) {
  const pathname = usePathname() ?? "/";

  const prefersReducedMotion =
    useReducedMotion();

  // ========================================
  // REFERENCES
  // ========================================

  const menuRef =
    useRef<HTMLElement>(null);

  const closeTimerRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [activeMenu, setActiveMenu] =
    useState<string | null>(null);

  const [
    isCategoryMenuOpen,
    setIsCategoryMenuOpen,
  ] = useState(false);

  const colors = themeConfig[theme];

  // ========================================
  // GENERATE NAVIGATION ITEMS
  // ========================================

  const categoryItems =
    items ??
    getDesktopMenuItems(
      products,
      categoryHref,
    );

  const activeCategoryItems =
    categoryItems.filter(
      (item) => item.isActive !== false,
    );

  const dropdownCategories =
    activeCategoryItems.filter(
      (item) =>
        item.categoryId ||
        item.categorySlug ||
        item.hasMegaMenu,
    );

  const navigationItems: DesktopMenuItem[] = [
    ...(showHome
      ? [
          {
            id: "home",
            label: "Home",
            href: "/",
          },
        ]
      : []),

    ...activeCategoryItems,

    ...(showNewArrivals
      ? [
          {
            id: "new-arrivals",
            label: "New Arrivals",
            href: "/new-arrivals",
            highlight: true,
            icon: <Sparkles size={12} />,
          },
        ]
      : []),

    ...(!categoryItems.some(
      (item) =>
        item.href === "/about" &&
        item.isActive !== false,
    )
      ? [
          {
            id: "about-us",
            label: "About Us",
            href: "/about",
            isActive: true,
          },
        ]
      : []),

    ...(showOffers
      ? [
          {
            id: "offers",
            label: "Special Offers",
            href: "/offers",
            highlight: true,
            icon: <Flame size={12} />,
          },
        ]
      : []),
  ];

  const selectedMenu =
    navigationItems.find(
      (item) => item.id === activeMenu,
    );

  // ========================================
  // CLEAR CLOSE TIMER
  // ========================================

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);

      closeTimerRef.current = null;
    }
  }

  // ========================================
  // ALL CATEGORIES MENU
  // ========================================

  function toggleCategoryMenu() {
    clearCloseTimer();

    setActiveMenu(null);

    setIsCategoryMenuOpen(
      (previous) => !previous,
    );
  }

  function closeCategoryMenu() {
    setIsCategoryMenuOpen(false);
  }

  // ========================================
  // OPEN MEGA MENU
  // ========================================

  function handleMenuOpen(
    item: DesktopMenuItem,
  ) {
    clearCloseTimer();

    closeCategoryMenu();

    if (
      enableMegaMenu &&
      renderMegaMenu &&
      item.hasMegaMenu
    ) {
      setActiveMenu(item.id);
    } else {
      setActiveMenu(null);
    }
  }

  // ========================================
  // CLOSE MENUS
  // ========================================

  function handleMenuClose() {
    clearCloseTimer();

    setActiveMenu(null);

    closeCategoryMenu();
  }

  function handleMegaMenuClose() {
    setActiveMenu(null);
  }

  // ========================================
  // DELAYED CLOSE
  // ========================================

  function scheduleMenuClose() {
    clearCloseTimer();

    closeTimerRef.current = setTimeout(
      () => {
        setActiveMenu(null);

        setIsCategoryMenuOpen(false);

        closeTimerRef.current = null;
      },
      180,
    );
  }

  // ========================================
  // NAVIGATION
  // ========================================

  function handleNavigate(
    item: DesktopMenuItem,
  ) {
    handleMenuClose();

    onNavigate?.(item);
  }

  // ========================================
  // CLEANUP ON UNMOUNT
  // ========================================

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        clearTimeout(closeTimerRef.current);

        closeTimerRef.current = null;
      }
    };
  }, []);

  // ========================================
  // CLEAR TIMER WHEN MENUS ARE CLOSED
  // ========================================

  useEffect(() => {
    if (
      activeMenu === null &&
      !isCategoryMenuOpen &&
      closeTimerRef.current !== null
    ) {
      clearTimeout(closeTimerRef.current);

      closeTimerRef.current = null;
    }
  }, [activeMenu, isCategoryMenuOpen]);

  // ========================================
  // OUTSIDE CLICK AND ESCAPE
  // ========================================

  useEffect(() => {
    if (
      !activeMenu &&
      !isCategoryMenuOpen
    ) {
      return;
    }

    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        menuRef.current &&
        !menuRef.current.contains(
          event.target as Node,
        )
      ) {
        setActiveMenu(null);

        setIsCategoryMenuOpen(false);
      }
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setActiveMenu(null);

        setIsCategoryMenuOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [activeMenu, isCategoryMenuOpen]);

  // ========================================
  // ANIMATION CONFIGURATION
  // ========================================

  const dropdownInitial =
    prefersReducedMotion
      ? false
      : {
          opacity: 0,
          y: -5,
        };

  const dropdownTransition = {
    duration: prefersReducedMotion
      ? 0
      : 0.18,
  };

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <nav
      ref={menuRef}
      aria-label="Main navigation"
      onMouseEnter={clearCloseTimer}
      onMouseLeave={scheduleMenuClose}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          handleMenuClose();
        }
      }}
      className={[
        "relative z-40 hidden w-full",
        "bg-[#F0EAE2] lg:block",
        className,
      ].join(" ")}
    >
      <div className="mx-auto max-w-[1440px] px-2.5 pb-2 sm:px-5 lg:px-8">

        {/* ==================================
            FLOATING NAVIGATION CONTAINER
        ================================== */}

        <div
          className={[
            "relative min-w-0",
            "rounded-b-2xl border",
            "border-t-0",
            "px-2.5 py-1",
            "shadow-[0_5px_10px_rgba(76,46,32,0.025)]",
            "xl:px-4",
            colors.background,
          ].join(" ")}
        >
          <div className="flex min-h-[36px] min-w-0 items-center gap-2 xl:gap-3">

            {/* ==================================
                ALL CATEGORIES BUTTON
            ================================== */}

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={toggleCategoryMenu}
                aria-label="All Categories"
                aria-expanded={
                  isCategoryMenuOpen
                }
                aria-controls={
                  isCategoryMenuOpen
                    ? "desktop-all-categories"
                    : undefined
                }
                className={[
                  "flex h-[32px] shrink-0",
                  "items-center justify-center",
                  "gap-1.5 rounded-lg px-2.5",
                  "text-[11px] font-medium",
                  "text-white transition-all",
                  "duration-200 xl:px-3",
                  "xl:text-xs",
                  "focus-visible:outline-2",
                  "focus-visible:outline-offset-2",
                  "focus-visible:outline-[#800020]",
                  isCategoryMenuOpen
                    ? "bg-[#590016]"
                    : "bg-[#800020] hover:bg-[#590016]",
                ].join(" ")}
              >
                <LayoutGrid
                  size={14}
                  strokeWidth={1.8}
                />

                <span>All Categories</span>

                <ChevronDown
                  size={12}
                  className={[
                    "transition-transform",
                    "duration-200",
                    isCategoryMenuOpen
                      ? "rotate-180"
                      : "",
                  ].join(" ")}
                />
              </button>

              {/* ==============================
                  ALL CATEGORIES DROPDOWN
              ============================== */}

              <AnimatePresence>
                {isCategoryMenuOpen && (
                  <motion.div
                    id="desktop-all-categories"
                    initial={dropdownInitial}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: prefersReducedMotion
                        ? 0
                        : -5,
                    }}
                    transition={
                      dropdownTransition
                    }
                    onMouseEnter={
                      clearCloseTimer
                    }
                    className="absolute left-0 top-[calc(100%+7px)] z-[60] w-[225px] overflow-hidden rounded-xl border border-[#E4D9CA] bg-white text-[#333333] shadow-[0_12px_35px_rgba(76,46,32,0.14)]"
                  >
                    {/* Dropdown Header */}

                    <div className="flex items-center gap-2 border-b border-[#E9E1D9] bg-[#F5F1EC] px-3 py-2.5">
                      <LayoutGrid
                        size={15}
                        className="text-[#800020]"
                      />

                      <span className="text-xs font-semibold text-[#800020]">
                        Shop by Category
                      </span>
                    </div>

                    {/* Dynamic Categories */}

                    <div className="max-h-[320px] space-y-0.5 overflow-y-auto p-1.5">
                      {dropdownCategories.length >
                      0 ? (
                        dropdownCategories.map(
                          (item) => {
                            const isCurrent =
                              isDesktopMenuActive(
                                pathname,
                                item.href,
                              );

                            return (
                              <Link
                                key={item.id}
                                href={item.href}
                                onClick={() =>
                                  handleNavigate(
                                    item,
                                  )
                                }
                                aria-current={
                                  isCurrent
                                    ? "page"
                                    : undefined
                                }
                                className={[
                                  "group flex min-h-9",
                                  "items-center justify-between",
                                  "gap-2 rounded-lg",
                                  "px-2.5 py-2",
                                  "text-xs font-medium",
                                  "transition-colors",
                                  isCurrent
                                    ? "bg-[#F8F0F2] text-[#800020]"
                                    : "text-[#333333] hover:bg-[#F8F0F2] hover:text-[#800020]",
                                ].join(" ")}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  {item.icon}

                                  <span className="truncate">
                                    {item.label}
                                  </span>
                                </span>

                                <ArrowRight
                                  size={13}
                                  className="shrink-0 text-[#800020]/60 transition-transform group-hover:translate-x-0.5"
                                />
                              </Link>
                            );
                          },
                        )
                      ) : (
                        <p className="px-3 py-4 text-center text-xs text-[#82746B]">
                          No categories available.
                        </p>
                      )}
                    </div>

                    {/* View All Categories */}

                    <div className="border-t border-[#E9E1D9] p-2">
                      <Link
                        href="/categories"
                        onClick={() =>
                          handleNavigate({
                            id: "all-categories",
                            label:
                              "All Categories",
                            href: "/categories",
                          })
                        }
                        className="flex min-h-8 items-center justify-center gap-2 rounded-lg bg-[#800020] px-3 text-xs font-medium text-white transition-colors hover:bg-[#590016]"
                      >
                        View All Categories

                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ==================================
                MAIN NAVIGATION ITEMS
            ================================== */}

            <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-x-0.5 gap-y-1 xl:gap-x-1">

              {navigationItems.map(
                (item) => {
                  const isCurrent =
                    isDesktopMenuActive(
                      pathname,
                      item.href,
                    );

                  const isExpanded =
                    activeMenu === item.id;

                  const isOffers =
                    item.href === "/offers";

                  const hasDropdown = Boolean(
                    enableMegaMenu &&
                      renderMegaMenu &&
                      item.hasMegaMenu,
                  );

                  return (
                    <li
                      key={item.id}
                      onMouseEnter={() =>
                        handleMenuOpen(item)
                      }
                      className={[
                        "relative flex shrink-0",
                        "items-center rounded-lg",
                        "transition-colors",
                        isOffers
                          ? "bg-[#F9EDD4] text-[#800020] hover:bg-[#F4E2BA]"
                          : colors.hover,
                        !isOffers &&
                          (isCurrent ||
                          isExpanded
                            ? colors.active
                            : item.highlight
                              ? colors.highlight
                              : colors.text),
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {/* Navigation Link */}

                      <Link
                        href={item.href}
                        onClick={() =>
                          handleNavigate(item)
                        }
                        aria-current={
                          isCurrent
                            ? "page"
                            : undefined
                        }
                        className={[
                          "flex min-h-[30px]",
                          "items-center gap-1",
                          "whitespace-nowrap",
                          "rounded-lg px-1.5",
                          "text-[11px]",
                          "font-medium",
                          "transition-colors",
                          "focus-visible:outline-2",
                          "focus-visible:outline-[#D4AF37]",
                          "xl:px-2",
                          "xl:text-xs",
                          isOffers
                            ? "px-2 font-semibold"
                            : "",
                        ].join(" ")}
                      >
                        {item.icon}

                        <span>
                          {item.label}
                        </span>

                        {item.badge && (
                          <span className="rounded bg-[#F9EDD4] px-1 py-0.5 text-[8px] font-semibold uppercase text-[#800020]">
                            {item.badge}
                          </span>
                        )}
                      </Link>

                      {/* Mega Menu Toggle */}

                      {hasDropdown && (
                        <button
                          type="button"
                          aria-label={`Toggle ${item.label} menu`}
                          aria-expanded={
                            isExpanded
                          }
                          aria-controls={
                            isExpanded
                              ? "desktop-mega-menu"
                              : undefined
                          }
                          onClick={() => {
                            if (isExpanded) {
                              handleMenuClose();
                            } else {
                              handleMenuOpen(
                                item,
                              );
                            }
                          }}
                          className="mr-0.5 flex h-7 w-5 shrink-0 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
                        >
                          <ChevronDown
                            size={11}
                            strokeWidth={1.8}
                            className={[
                              "transition-transform",
                              "duration-200",
                              "motion-reduce:transition-none",
                              isExpanded
                                ? "rotate-180"
                                : "",
                            ].join(" ")}
                          />
                        </button>
                      )}

                      {/* Active Underline */}

                      {(isCurrent ||
                        isExpanded) &&
                        !isOffers && (
                          <motion.span
                            initial={false}
                            layoutId={
                              isExpanded
                                ? "desktop-hover-indicator"
                                : undefined
                            }
                            transition={
                              dropdownTransition
                            }
                            className={[
                              "pointer-events-none",
                              "absolute bottom-0",
                              "left-2 right-2",
                              "h-[2px] rounded-full",
                              colors.underline,
                            ].join(" ")}
                          />
                        )}
                    </li>
                  );
                },
              )}
            </ul>
          </div>

          {/* ==================================
              DYNAMIC MEGA MENU
          ================================== */}

          <AnimatePresence>
            {selectedMenu &&
              selectedMenu.hasMegaMenu &&
              enableMegaMenu &&
              renderMegaMenu && (
                <motion.div
                  id="desktop-mega-menu"
                  key="desktop-mega-menu"
                  initial={dropdownInitial}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: prefersReducedMotion
                      ? 0
                      : -5,
                  }}
                  transition={
                    dropdownTransition
                  }
                  onMouseEnter={
                    clearCloseTimer
                  }
                  onMouseLeave={
                    scheduleMenuClose
                  }
                  className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[65vh] overflow-y-auto rounded-2xl border border-[#E4D9CA] bg-white text-[#333333] shadow-[0_16px_40px_rgba(76,46,32,0.13)]"
                >
                  <div className="mx-auto max-w-[1440px]">
                    {renderMegaMenu(
                      selectedMenu,
                      handleMegaMenuClose,
                    )}
                  </div>
                </motion.div>
              )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}

// ==========================================
// SUSPENSE FALLBACK
// ==========================================

function DesktopMenuFallback() {
  return (
    <div
      aria-hidden="true"
      className="hidden bg-[#F0EAE2] lg:block"
    >
      <div className="mx-auto max-w-[1440px] px-8 pb-2">
        <div className="flex min-h-[44px] items-center gap-3 rounded-b-2xl border border-t-0 border-[#E4D9CA] bg-white px-4 py-1">

          <div className="h-8 w-[120px] shrink-0 animate-pulse rounded-lg bg-[#800020]/15 motion-reduce:animate-none" />

          {Array.from(
            { length: 8 },
            (_, index) => (
              <div
                key={index}
                className="h-3 w-12 animate-pulse rounded-full bg-[#F0EAE2] motion-reduce:animate-none"
              />
            ),
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// SUSPENSE WRAPPER
// ==========================================

export function DesktopMenu(
  props: DesktopMenuProps,
) {
  return (
    <Suspense
      fallback={<DesktopMenuFallback />}
    >
      <DesktopMenuContent {...props} />
    </Suspense>
  );
}

// ==========================================
// PREMIUM COLLECTION LINK
// ==========================================

export function PremiumCollectionLink() {
  return (
    <Link
      href="/collections"
      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#800020] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#590016]"
    >
      <Crown
        size={16}
        className="text-[#D4AF37]"
      />

      Premium Collections

      <ArrowRight size={14} />
    </Link>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default DesktopMenu;
