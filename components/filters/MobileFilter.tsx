"use client";

import { useEffect, useId, useRef, useState } from "react";

import { SlidersHorizontal, X, RotateCcw, Check, Loader2 } from "lucide-react";

import FilterSidebar, { type FilterSidebarProps } from "./FilterSidebar";

import {
  buildActiveFilterItems,
  clearActiveFilters,
  type BuildActiveFiltersOptions,
} from "./ActiveFilters";

import type { ProductFilters } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.17 - MOBILE FILTER
// ==========================================

// ==========================================
// DRAWER POSITION
// ==========================================

export type MobileFilterPosition = "left" | "right";

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface MobileFilterProps extends Omit<
  FilterSidebarProps,
  | "onChange"
  | "sticky"
  | "showHeader"
  | "showFooter"
  | "resultCount"
  | "className"
> {
  onChange: (filters: ProductFilters) => void | Promise<void>;

  onOpenChange?: (isOpen: boolean) => void;

  onApply?: (filters: ProductFilters) => void;

  onReset?: (filters: ProductFilters) => void;

  open?: boolean;

  position?: MobileFilterPosition;

  buttonLabel?: string;

  applyLabel?: string;

  resetLabel?: string;

  showTrigger?: boolean;

  showActiveCount?: boolean;

  showResultCount?: boolean;

  resultCount?: number;

  getResultCount?: (filters: ProductFilters) => number;

  closeOnApply?: boolean;

  closeOnBackdrop?: boolean;

  mobileOnly?: boolean;

  fullWidth?: boolean;

  className?: string;

  drawerClassName?: string;
}

// ==========================================
// CLONE PRODUCT FILTERS
// ==========================================

export function cloneMobileFilters(filters: ProductFilters): ProductFilters {
  return structuredClone(filters);
}

// ==========================================
// GET LOCKED FILTER OPTIONS
// ==========================================

export function getMobileFilterOptions(
  options?: BuildActiveFiltersOptions,

  categoryId?: string,

  subcategoryId?: string,
): BuildActiveFiltersOptions {
  return {
    ...options,

    lockedKeys: Array.from(
      new Set([
        ...(options?.lockedKeys ?? []),

        ...(categoryId ? ["category", "categories"] : []),

        ...(subcategoryId ? ["subcategory", "subcategories"] : []),
      ]),
    ),
  };
}

// ==========================================
// GET REMOVABLE FILTER COUNT
// ==========================================

export function getMobileFilterCount(
  filters: ProductFilters,

  options?: BuildActiveFiltersOptions,
): number {
  return buildActiveFilterItems(filters, options).filter(
    (item) => item.removable !== false,
  ).length;
}

// ==========================================
// MAIN MOBILE FILTER COMPONENT
// ==========================================

export default function MobileFilter({
  products,

  filters,

  onChange,

  onOpenChange,

  onApply,

  onReset,

  open,

  position = "right",

  buttonLabel = "Filters",

  applyLabel = "Apply Filters",

  resetLabel = "Reset",

  showTrigger = true,

  showActiveCount = true,

  showResultCount = true,

  resultCount,

  getResultCount,

  closeOnApply = true,

  closeOnBackdrop = true,

  mobileOnly = true,

  fullWidth = false,

  title = "Filters",

  description = "Refine your shopping experience",

  categoryId,

  subcategoryId,

  filterOptions,

  disabled = false,

  loading = false,

  className = "",

  drawerClassName = "",

  ...sidebarProps
}: MobileFilterProps) {
  // ========================================
  // COMPONENT STATE
  // ========================================

  const [internalOpen, setInternalOpen] = useState(false);

  const [draftFilters, setDraftFilters] = useState<ProductFilters>(() =>
    cloneMobileFilters(filters),
  );

  const [isApplying, setIsApplying] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // ========================================
  // COMPONENT REFERENCES
  // ========================================

  const dialogRef = useRef<HTMLDialogElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const applyingRef = useRef(false);

  const wasOpenRef = useRef(false);

  const latestFiltersRef = useRef(filters);

  const titleId = useId();

  const descriptionId = useId();

  // ========================================
  // CONTROLLED / UNCONTROLLED STATE
  // ========================================

  const isControlled = open !== undefined;

  const isOpen = open ?? internalOpen;

  const isBusy = loading || isApplying;

  const isDisabled = disabled || isBusy;

  // ========================================
  // LOCKED FILTER OPTIONS
  // ========================================

  const resolvedFilterOptions = getMobileFilterOptions(
    filterOptions,
    categoryId,
    subcategoryId,
  );

  // ========================================
  // FILTER COUNTS
  // ========================================

  const appliedFilterCount = getMobileFilterCount(
    filters,
    resolvedFilterOptions,
  );

  const draftFilterCount = getMobileFilterCount(
    draftFilters,
    resolvedFilterOptions,
  );

  // ========================================
  // DRAFT RESULT COUNT
  // ========================================

  const draftResultCount = getResultCount
    ? getResultCount(draftFilters)
    : undefined;

  // ========================================
  // KEEP LATEST FILTER REFERENCE
  // ========================================

  useEffect(() => {
    latestFiltersRef.current = filters;
  }, [filters]);

  // ========================================
  // UPDATE DRAWER OPEN STATE
  // ========================================

  const updateOpenState = (nextOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  // ========================================
  // NATIVE DIALOG LIFECYCLE
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen) {
      // Create a fresh draft only
      // when opening the drawer.

      if (!wasOpenRef.current) {
        setDraftFilters(cloneMobileFilters(latestFiltersRef.current));

        setError(null);
      }

      if (!dialog.open) {
        dialog.showModal();
      }

      closeButtonRef.current?.focus();
    } else {
      if (dialog.open) {
        dialog.close();
      }

      if (wasOpenRef.current) {
        triggerRef.current?.focus();
      }
    }

    wasOpenRef.current = isOpen;
  }, [isOpen]);

  // ========================================
  // BODY SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // ========================================
  // OPEN DRAWER
  // ========================================

  const handleOpen = () => {
    if (isDisabled) {
      return;
    }

    setDraftFilters(cloneMobileFilters(filters));

    setError(null);

    updateOpenState(true);
  };

  // ========================================
  // CLOSE DRAWER
  // ========================================

  const handleClose = () => {
    if (isApplying) {
      return;
    }

    // Discard unapplied changes.

    setDraftFilters(cloneMobileFilters(filters));

    setError(null);

    updateOpenState(false);
  };

  // ========================================
  // HANDLE DRAFT FILTER CHANGE
  // ========================================

  const handleDraftChange = (nextFilters: ProductFilters) => {
    if (isDisabled) {
      return;
    }

    setError(null);

    setDraftFilters({
      ...nextFilters,
      page: 1,
    });
  };

  // ========================================
  // RESET DRAFT FILTERS
  // ========================================

  const handleReset = () => {
    if (isDisabled) {
      return;
    }

    const nextFilters = {
      ...clearActiveFilters(draftFilters, resolvedFilterOptions),

      page: 1,
    };

    setDraftFilters(nextFilters);

    setError(null);

    onReset?.(nextFilters);
  };

  // ========================================
  // APPLY FILTERS
  // ========================================

  const handleApply = async () => {
    if (isDisabled || applyingRef.current) {
      return;
    }

    applyingRef.current = true;

    setIsApplying(true);

    setError(null);

    const nextFilters = {
      ...cloneMobileFilters(draftFilters),

      page: 1,
    };

    try {
      // Update actual product filters.

      await onChange(nextFilters);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to apply filters. Please try again.",
      );

      return;
    } finally {
      applyingRef.current = false;

      setIsApplying(false);
    }

    // Close only after successful update.

    if (closeOnApply) {
      updateOpenState(false);
    }

    onApply?.(nextFilters);
  };

  // ========================================
  // APPLY BUTTON LABEL
  // ========================================

  const resolvedApplyLabel =
    showResultCount && draftResultCount !== undefined
      ? `Show ${draftResultCount} ${
          draftResultCount === 1 ? "Product" : "Products"
        }`
      : applyLabel;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <div
      className={`
        ${mobileOnly ? "lg:hidden" : ""}

        ${fullWidth ? "w-full" : ""}

        ${className}
      `}
    >
      {/* ===================================
          MOBILE FILTER TRIGGER
      =================================== */}

      {showTrigger && (
        <button
          ref={triggerRef}
          type="button"
          onClick={handleOpen}
          disabled={isDisabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`
            relative inline-flex
            min-h-11
            items-center
            justify-center gap-2
            rounded-xl
            border border-[#DED9D3]
            bg-white
            px-4 py-2.5
            text-sm font-semibold
            text-[#0D0D0D]
            shadow-sm
            transition-all
            duration-200

            hover:border-[#800020]
            hover:text-[#800020]

            focus-visible:outline
            focus-visible:outline-2
            focus-visible:outline-[#800020]

            disabled:cursor-not-allowed
            disabled:opacity-50

            ${fullWidth ? "w-full" : ""}
          `}
        >
          <SlidersHorizontal size={18} className="text-[#800020]" />

          <span>{buttonLabel}</span>

          {/* ACTIVE FILTER BADGE */}

          {showActiveCount && appliedFilterCount > 0 && (
            <span
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#800020] px-1.5 text-[10px] font-semibold text-white"
            >
              {appliedFilterCount}
            </span>
          )}
        </button>
      )}

      {/* ===================================
          MOBILE FILTER DRAWER
      =================================== */}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault();

          handleClose();
        }}
        onClick={(event) => {
          if (closeOnBackdrop && event.target === event.currentTarget) {
            handleClose();
          }
        }}
        className={`
          fixed inset-y-0
          m-0
          h-dvh max-h-none
          w-full max-w-[420px]
          overflow-hidden
          border-0 bg-white p-0
          shadow-2xl

          backdrop:bg-black/50
          backdrop:backdrop-blur-[2px]

          ${position === "right" ? "left-auto right-0" : "left-0 right-auto"}

          ${drawerClassName}
        `}
      >
        <div
          className="flex h-full min-h-0 w-full flex-col bg-white"
          style={{
            animation: `${
              position === "right"
                ? "rubyFilterSlideRight"
                : "rubyFilterSlideLeft"
            } 250ms ease-out`,
          }}
        >
          {/* =============================
              FIXED DRAWER HEADER
          ============================= */}

          <header
            className="shrink-0 bg-gradient-to-br from-[#800020] via-[#70001C] to-[#420010] px-4 py-5 text-white sm:px-5"
          >
            <div
              className="flex items-center justify-between gap-3"
            >
              <div
                className="flex min-w-0 items-center gap-3"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-[#F2D184]"
                >
                  <SlidersHorizontal size={22} />
                </div>

                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="text-xl font-semibold"
                  >
                    {title}
                  </h2>

                  <p
                    id={descriptionId}
                    className="mt-0.5 text-xs leading-relaxed text-white/75"
                  >
                    {description}
                  </p>
                </div>
              </div>

              {/* CLOSE BUTTON */}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                disabled={isApplying}
                aria-label="Close filters"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>
          </header>

          {/* =============================
              FILTER SUMMARY
          ============================= */}

          <div
            className="flex shrink-0 items-center justify-between gap-3 border-b border-[#DED9D3] bg-[#F5F1EC] px-4 py-3"
          >
            <span
              aria-live="polite"
              className="text-xs font-medium text-[#77716B]"
            >
              <span
                className="font-semibold text-[#800020]"
              >
                {draftFilterCount}
              </span>

              {" filters selected"}
            </span>

            <button
              type="button"
              onClick={handleReset}
              disabled={isDisabled || draftFilterCount === 0}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#800020] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={13} />
              Clear All
            </button>
          </div>

          {/* =============================
              SCROLLABLE FILTER CONTENT
          ============================= */}

          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 [scrollbar-width:thin] [scrollbar-color:#D4A64E_transparent]"
          >
            <FilterSidebar
              {...sidebarProps}
              products={products}
              filters={draftFilters}
              onChange={handleDraftChange}
              categoryId={categoryId}
              subcategoryId={subcategoryId}
              filterOptions={resolvedFilterOptions}
              sticky={false}
              showHeader={false}
              showFooter={false}
              showClearButton={false}
              showResultCount={false}
              loading={loading}
              disabled={isDisabled}
              className="!rounded-none !border-0 !shadow-none [&>div:first-child]:hidden"
            />
          </div>

          {/* =============================
              FIXED BOTTOM ACTIONS
          ============================= */}

          <footer
            className="shrink-0 space-y-3 border-t border-[#DED9D3] bg-white px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-5px_20px_rgba(0,0,0,0.05)]"
          >
            {/* RESULT COUNT */}

            {showResultCount &&
              (draftResultCount !== undefined || resultCount !== undefined) && (
                <p
                  aria-live="polite"
                  className="text-center text-xs text-[#77716B]"
                >
                  {draftResultCount !== undefined
                    ? `${draftResultCount} matching ${
                        draftResultCount === 1 ? "product" : "products"
                      }`
                    : `${resultCount} products in current results`}
                </p>
              )}

            {/* ERROR MESSAGE */}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-600"
              >
                {error}
              </p>
            )}

            {/* ACTION BUTTONS */}

            <div
              className="grid grid-cols-[1fr_1.6fr] gap-3"
            >
              {/* RESET BUTTON */}

              <button
                type="button"
                onClick={handleReset}
                disabled={isDisabled || draftFilterCount === 0}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#800020] bg-white px-3 py-3 text-sm font-semibold text-[#800020] transition-colors hover:bg-[#F5F1EC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={16} />

                {resetLabel}
              </button>

              {/* APPLY BUTTON */}

              <button
                type="button"
                onClick={() => void handleApply()}
                disabled={isDisabled}
                aria-busy={isApplying}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#800020] px-3 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#650019] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isApplying ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}

                <span>{isApplying ? "Applying..." : resolvedApplyLabel}</span>
              </button>
            </div>
          </footer>
        </div>

        {/* =================================
            DRAWER ANIMATIONS
        ================================= */}

        <style jsx global>{`
          @keyframes rubyFilterSlideRight {
            from {
              transform: translateX(100%);
            }

            to {
              transform: translateX(0);
            }
          }

          @keyframes rubyFilterSlideLeft {
            from {
              transform: translateX(-100%);
            }

            to {
              transform: translateX(0);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            dialog > div {
              animation: none !important;
            }
          }
        `}</style>
      </dialog>
    </div>
  );
}
