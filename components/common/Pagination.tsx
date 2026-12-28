"use client";

import type { ReactNode } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
} from "lucide-react";

// ==========================================
// PAGINATION TYPES
// ==========================================

export type PaginationVariant = "default" | "rounded" | "minimal" | "outline";

export type PaginationSize = "sm" | "md" | "lg";

export type PaginationAlignment = "left" | "center" | "right";

export type PaginationTheme = "light" | "dark";

export interface PaginationProps {
  currentPage: number;

  totalItems: number;

  pageSize?: number;

  onPageChange: (page: number) => void;

  onPageSizeChange?: (size: number) => void;

  pageSizeOptions?: number[];

  siblingCount?: number;

  boundaryCount?: number;

  variant?: PaginationVariant;

  size?: PaginationSize;

  align?: PaginationAlignment;

  theme?: PaginationTheme;

  showFirstLast?: boolean;

  showPreviousNext?: boolean;

  showPageNumbers?: boolean;

  showPageSize?: boolean;

  showSummary?: boolean;

  showPageInfo?: boolean;

  hideOnSinglePage?: boolean;

  disabled?: boolean;

  loading?: boolean;

  scrollToTop?: boolean;

  scrollOffset?: number;

  scrollTargetId?: string;

  itemLabel?: string;

  singularItemLabel?: string;

  className?: string;
}

export type PaginationItem = number | "start-ellipsis" | "end-ellipsis";

// ==========================================
// NUMBER NORMALIZATION
// ==========================================

function normalizeInteger(
  value: number,

  fallback: number,

  minimum = 0,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(
    Number.MAX_SAFE_INTEGER,

    Math.max(minimum, Math.floor(value)),
  );
}

// ==========================================
// GENERATE NUMBER RANGE
// ==========================================

function range(
  start: number,

  end: number,
): number[] {
  if (end < start) {
    return [];
  }

  return Array.from(
    {
      length: end - start + 1,
    },

    (_, index) => start + index,
  );
}

// ==========================================
// CALCULATE TOTAL PAGES
// ==========================================

export function getTotalPages(
  totalItems: number,

  pageSize: number,
): number {
  const safeTotal = normalizeInteger(totalItems, 0);

  const safePageSize = normalizeInteger(pageSize, 12, 1);

  return Math.ceil(safeTotal / safePageSize);
}

// ==========================================
// GENERATE PAGINATION ITEMS
// ==========================================

export function getPaginationItems(
  currentPage: number,

  totalPages: number,

  siblingCount = 1,

  boundaryCount = 1,
): PaginationItem[] {
  const safeTotalPages = normalizeInteger(totalPages, 0);

  if (safeTotalPages === 0) {
    return [];
  }

  const safePage = Math.min(
    safeTotalPages,

    normalizeInteger(currentPage, 1, 1),
  );

  const siblings = Math.min(
    5,

    normalizeInteger(siblingCount, 1),
  );

  const boundaries = Math.min(
    5,

    normalizeInteger(boundaryCount, 1, 1),
  );

  const maxVisibleItems = boundaries * 2 + siblings * 2 + 3;

  // Show all page numbers when possible.

  if (safeTotalPages <= maxVisibleItems) {
    return range(1, safeTotalPages);
  }

  // Calculate the middle page range.

  const middleCount = siblings * 2 + 1;

  let middleStart = Math.max(
    boundaries + 1,

    safePage - siblings,
  );

  let middleEnd = Math.min(
    safeTotalPages - boundaries,

    safePage + siblings,
  );

  // Expand range near the beginning.

  if (middleEnd - middleStart + 1 < middleCount) {
    if (middleStart === boundaries + 1) {
      middleEnd = Math.min(
        safeTotalPages - boundaries,

        middleStart + middleCount - 1,
      );
    } else {
      middleStart = Math.max(
        boundaries + 1,

        middleEnd - middleCount + 1,
      );
    }
  }

  // First and last boundary pages.

  const firstPages = range(
    1,

    boundaries,
  );

  const lastPages = range(
    safeTotalPages - boundaries + 1,

    safeTotalPages,
  );

  const middlePages = range(
    middleStart,

    middleEnd,
  );

  const items: PaginationItem[] = [...firstPages];

  // Start ellipsis.

  const startGap = middleStart - boundaries - 1;

  if (startGap === 1) {
    items.push(boundaries + 1);
  } else if (startGap > 1) {
    items.push("start-ellipsis");
  }

  items.push(...middlePages);

  // End ellipsis.

  const endGap = safeTotalPages - boundaries - middleEnd;

  if (endGap === 1) {
    items.push(middleEnd + 1);
  } else if (endGap > 1) {
    items.push("end-ellipsis");
  }

  items.push(...lastPages);

  return items;
}

// ==========================================
// PAGINATE LOCAL DATA
// ==========================================

export function paginateItems<T>(
  items: T[],

  currentPage: number,

  pageSize = 12,
): T[] {
  const safePageSize = normalizeInteger(pageSize, 12, 1);

  const totalPages = getTotalPages(
    items.length,

    safePageSize,
  );

  if (totalPages === 0) {
    return [];
  }

  const safePage = Math.min(
    totalPages,

    normalizeInteger(currentPage, 1, 1),
  );

  const startIndex = (safePage - 1) * safePageSize;

  return items.slice(
    startIndex,

    startIndex + safePageSize,
  );
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  PaginationSize,
  {
    button: string;

    text: string;

    icon: number;

    gap: string;

    select: string;
  }
> = {
  sm: {
    button: "h-8 min-w-8 px-2",

    text: "text-xs",

    icon: 14,

    gap: "gap-1",

    select: "h-8 text-xs",
  },

  md: {
    button: "h-10 min-w-10 px-3",

    text: "text-sm",

    icon: 16,

    gap: "gap-1.5",

    select: "h-10 text-sm",
  },

  lg: {
    button: "h-12 min-w-12 px-3",

    text: "text-base",

    icon: 20,

    gap: "gap-2",

    select: "h-12 text-sm",
  },
};

// ==========================================
// ALIGNMENT CONFIGURATION
// ==========================================

const alignmentStyles: Record<PaginationAlignment, string> = {
  left: "justify-start",

  center: "justify-center",

  right: "justify-end",
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    text: "text-gray-600",

    button: `
      border-[#DED9D3]
      bg-white text-[#0D0D0D]
      hover:border-[#800020]
      hover:text-[#800020]
    `,

    active: `
      border-[#800020]
      bg-[#800020] text-white
    `,

    outlineActive: `
      border-[#800020]
      bg-[#800020]/5
      text-[#800020]
    `,

    minimal: `
      border-transparent
      bg-transparent
      text-gray-600
      hover:bg-[#F5F1EC]
      hover:text-[#800020]
    `,

    select: `
      border-[#DED9D3]
      bg-white text-[#0D0D0D]
    `,

    ellipsis: "text-gray-400",
  },

  dark: {
    text: "text-gray-300",

    button: `
      border-white/15
      bg-[#171717] text-white
      hover:border-[#D4A64E]
      hover:text-[#D4A64E]
    `,

    active: `
      border-[#D4A64E]
      bg-[#D4A64E]
      text-[#0D0D0D]
    `,

    outlineActive: `
      border-[#D4A64E]
      bg-[#D4A64E]/10
      text-[#D4A64E]
    `,

    minimal: `
      border-transparent
      bg-transparent text-gray-300
      hover:bg-white/10
      hover:text-[#D4A64E]
    `,

    select: `
      border-white/15
      bg-[#171717] text-white
    `,

    ellipsis: "text-gray-500",
  },
};

// ==========================================
// PAGINATION BUTTON
// ==========================================

interface PaginationButtonProps {
  children: ReactNode;

  label: string;

  active?: boolean;

  disabled?: boolean;

  variant: PaginationVariant;

  size: PaginationSize;

  theme: PaginationTheme;

  onClick: () => void;
}

function PaginationButton({
  children,

  label,

  active = false,

  disabled = false,

  variant,

  size,

  theme,

  onClick,
}: PaginationButtonProps) {
  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const buttonStyle = active
    ? variant === "outline"
      ? colors.outlineActive
      : colors.active
    : variant === "minimal"
      ? colors.minimal
      : colors.button;

  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={[
        "inline-flex shrink-0",

        "items-center justify-center",

        "border font-medium",

        "tabular-nums",

        "transition-colors",

        "focus-visible:outline-none",

        "focus-visible:ring-2",

        "focus-visible:ring-[#D4A64E]",

        "focus-visible:ring-offset-2",

        "disabled:cursor-not-allowed",

        "disabled:opacity-40",

        variant === "rounded" ? "rounded-full" : "rounded-md",

        styles.button,

        styles.text,

        buttonStyle,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </button>
  );
}

// ==========================================
// MAIN PAGINATION COMPONENT
// ==========================================

export function Pagination({
  currentPage,

  totalItems,

  pageSize = 12,

  onPageChange,

  onPageSizeChange,

  pageSizeOptions = [12, 24, 36, 48],

  siblingCount = 1,

  boundaryCount = 1,

  variant = "default",

  size = "md",

  align = "center",

  theme = "light",

  showFirstLast = true,

  showPreviousNext = true,

  showPageNumbers = true,

  showPageSize = true,

  showSummary = true,

  showPageInfo = true,

  hideOnSinglePage = false,

  disabled = false,

  loading = false,

  scrollToTop = false,

  scrollOffset = 100,

  scrollTargetId,

  itemLabel = "products",

  singularItemLabel = "product",

  className = "",
}: PaginationProps) {
  // ========================================
  // SAFE VALUES
  // ========================================

  const safeTotalItems = normalizeInteger(totalItems, 0);

  const safePageSize = normalizeInteger(pageSize, 12, 1);

  const totalPages = getTotalPages(
    safeTotalItems,

    safePageSize,
  );

  const safeCurrentPage = Math.min(
    Math.max(1, totalPages),

    normalizeInteger(currentPage, 1, 1),
  );

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const isDisabled = disabled || loading;

  // ========================================
  // PRODUCT RANGE
  // ========================================

  const startItem =
    safeTotalItems === 0 ? 0 : (safeCurrentPage - 1) * safePageSize + 1;

  const endItem = Math.min(
    safeCurrentPage * safePageSize,

    safeTotalItems,
  );

  const paginationItems = getPaginationItems(
    safeCurrentPage,

    totalPages,

    siblingCount,

    boundaryCount,
  );

  const normalizedPageSizes = [
    ...new Set([
      ...pageSizeOptions.filter(
        (value) => Number.isSafeInteger(value) && value > 0,
      ),

      safePageSize,
    ]),
  ].sort((a, b) => a - b);

  // ========================================
  // SCROLL HANDLER
  // ========================================

  const handleScroll = () => {
    if (!scrollToTop) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

    const target = scrollTargetId
      ? document.getElementById(scrollTargetId)
      : null;

    if (target) {
      const offset = Number.isFinite(scrollOffset)
        ? Math.max(0, scrollOffset)
        : 100;

      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: Math.max(0, top),

        behavior,
      });

      return;
    }

    window.scrollTo({
      top: 0,

      behavior,
    });
  };

  // ========================================
  // PAGE CHANGE HANDLER
  // ========================================

  const handlePageChange = (page: number) => {
    if (
      isDisabled ||
      totalPages === 0 ||
      !Number.isInteger(page) ||
      page < 1 ||
      page > totalPages ||
      page === safeCurrentPage
    ) {
      return;
    }

    onPageChange(page);

    handleScroll();
  };

  // ========================================
  // PAGE SIZE CHANGE HANDLER
  // ========================================

  const handlePageSizeChange = (value: number) => {
    if (
      isDisabled ||
      !onPageSizeChange ||
      !normalizedPageSizes.includes(value) ||
      value === safePageSize
    ) {
      return;
    }

    onPageSizeChange(value);

    handleScroll();
  };

  // ========================================
  // HIDE SINGLE PAGE
  // ========================================

  if (hideOnSinglePage && totalPages <= 1) {
    return null;
  }

  const isFirstPage = safeCurrentPage <= 1;

  const isLastPage = safeCurrentPage >= totalPages;

  const hasControls =
    totalPages > 0 && (showPageNumbers || showPreviousNext || showFirstLast);

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      aria-busy={loading}
      className={["flex w-full min-w-0", "flex-col gap-5", className]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          SUMMARY & PAGE SIZE
      ================================ */}

      {(showSummary || (showPageSize && onPageSizeChange)) && (
        <div
          className="
            flex flex-col gap-3
            sm:flex-row sm:items-center
            sm:justify-between
          "
        >
          {/* Total product summary */}

          {showSummary && (
            <p
              aria-live="polite"
              className={["leading-relaxed", styles.text, colors.text].join(
                " ",
              )}
            >
              {safeTotalItems === 0 ? (
                <>No {itemLabel} found</>
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold">
                    {startItem.toLocaleString("en-IN")}
                    {"–"}
                    {endItem.toLocaleString("en-IN")}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold">
                    {safeTotalItems.toLocaleString("en-IN")}
                  </span>{" "}
                  {safeTotalItems === 1 ? singularItemLabel : itemLabel}
                </>
              )}
            </p>
          )}

          {/* Page size selector */}

          {showPageSize && onPageSizeChange && (
            <div
              className="
                  flex items-center gap-2
                  sm:ml-auto
                "
            >
              <span
                className={["whitespace-nowrap", styles.text, colors.text].join(
                  " ",
                )}
              >
                Show:
              </span>

              <div className="relative">
                <select
                  aria-label="Items per page"
                  value={safePageSize}
                  disabled={isDisabled}
                  onChange={(event) =>
                    handlePageSizeChange(Number(event.target.value))
                  }
                  className={[
                    "appearance-none",

                    "rounded-md border",

                    "pl-3 pr-9",

                    "outline-none",

                    "focus:border-[#800020]",

                    "focus:ring-2",

                    "focus:ring-[#D4A64E]/30",

                    "disabled:cursor-not-allowed",

                    "disabled:opacity-50",

                    styles.select,

                    colors.select,
                  ].join(" ")}
                >
                  {normalizedPageSizes.map((option) => (
                    <option key={option} value={option}>
                      {option} per page
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={styles.icon}
                  aria-hidden="true"
                  className={[
                    "pointer-events-none",

                    "absolute right-3 top-1/2",

                    "-translate-y-1/2",

                    colors.text,
                  ].join(" ")}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================
          PAGINATION NAVIGATION
      ================================ */}

      {hasControls && (
        <nav
          aria-label="Pagination"
          className={[
            "flex w-full min-w-0",

            "flex-wrap items-center",

            alignmentStyles[align],

            styles.gap,
          ].join(" ")}
        >
          {/* First page */}

          {showFirstLast && (
            <PaginationButton
              label="Go to first page"
              disabled={isDisabled || isFirstPage}
              variant={variant}
              size={size}
              theme={theme}
              onClick={() => handlePageChange(1)}
            >
              <ChevronsLeft size={styles.icon} aria-hidden="true" />
            </PaginationButton>
          )}

          {/* Previous page */}

          {showPreviousNext && (
            <PaginationButton
              label="Go to previous page"
              disabled={isDisabled || isFirstPage}
              variant={variant}
              size={size}
              theme={theme}
              onClick={() => handlePageChange(safeCurrentPage - 1)}
            >
              <ChevronLeft size={styles.icon} aria-hidden="true" />
            </PaginationButton>
          )}

          {/* Page numbers */}

          {showPageNumbers &&
            paginationItems.map((item) => {
              if (typeof item === "string") {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className={[
                      "inline-flex",

                      "items-center",

                      "justify-center",

                      "select-none",

                      styles.button,

                      colors.ellipsis,
                    ].join(" ")}
                  >
                    ...
                  </span>
                );
              }

              return (
                <PaginationButton
                  key={item}
                  label={`Page ${item}`}
                  active={item === safeCurrentPage}
                  disabled={isDisabled}
                  variant={variant}
                  size={size}
                  theme={theme}
                  onClick={() => handlePageChange(item)}
                >
                  {item}
                </PaginationButton>
              );
            })}

          {/* Next page */}

          {showPreviousNext && (
            <PaginationButton
              label="Go to next page"
              disabled={isDisabled || isLastPage}
              variant={variant}
              size={size}
              theme={theme}
              onClick={() => handlePageChange(safeCurrentPage + 1)}
            >
              <ChevronRight size={styles.icon} aria-hidden="true" />
            </PaginationButton>
          )}

          {/* Last page */}

          {showFirstLast && (
            <PaginationButton
              label="Go to last page"
              disabled={isDisabled || isLastPage}
              variant={variant}
              size={size}
              theme={theme}
              onClick={() => handlePageChange(totalPages)}
            >
              <ChevronsRight size={styles.icon} aria-hidden="true" />
            </PaginationButton>
          )}
        </nav>
      )}

      {/* ================================
          CURRENT PAGE INFORMATION
      ================================ */}

      {showPageInfo && totalPages > 0 && (
        <p
          aria-live="polite"
          className={["text-center", styles.text, colors.text].join(" ")}
        >
          Page <span className="font-semibold">{safeCurrentPage}</span> of{" "}
          <span className="font-semibold">{totalPages}</span>
        </p>
      )}
    </div>
  );
}

// ==========================================
// SIMPLE PAGINATION
// ==========================================

export function SimplePagination(props: PaginationProps) {
  return (
    <Pagination
      showFirstLast={false}
      showPageSize={false}
      showSummary={false}
      showPageInfo={false}
      variant="minimal"
      {...props}
    />
  );
}

// ==========================================
// PRODUCT PAGINATION
// ==========================================

export function ProductPagination(props: PaginationProps) {
  return (
    <Pagination
      itemLabel="products"
      singularItemLabel="product"
      pageSizeOptions={[12, 24, 36, 48]}
      scrollToTop
      {...props}
    />
  );
}

// ==========================================
// COMPACT PAGINATION
// ==========================================

export function CompactPagination(props: PaginationProps) {
  return (
    <Pagination
      size="sm"
      showFirstLast={false}
      showPageNumbers={false}
      showPageSize={false}
      showSummary={false}
      showPageInfo
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Pagination;
