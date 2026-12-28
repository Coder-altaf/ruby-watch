"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import { RotateCcw, X, Loader2, SlidersHorizontal } from "lucide-react";

import {
  buildActiveFilterItems,
  clearActiveFilters,
  type BuildActiveFiltersOptions,
} from "./ActiveFilters";

import type { ProductFilters } from "@/types/filter";

// ==========================================
// RUBY WATCH
// STEP 09.04.15 - CLEAR FILTERS
// ==========================================

// ==========================================
// BUTTON VARIANT
// ==========================================

export type ClearFiltersVariant = "primary" | "outline" | "ghost" | "link";

// ==========================================
// BUTTON SIZE
// ==========================================

export type ClearFiltersSize = "sm" | "md" | "lg";

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface ClearFiltersProps {
  filters: ProductFilters;

  onChange: (filters: ProductFilters) => void | Promise<void>;

  onCleared?: () => void;

  onError?: (message: string) => void;

  filterOptions?: BuildActiveFiltersOptions;

  label?: string;

  variant?: ClearFiltersVariant;

  size?: ClearFiltersSize;

  showIcon?: boolean;

  showCount?: boolean;

  fullWidth?: boolean;

  hideWhenEmpty?: boolean;

  confirmBeforeClear?: boolean;

  confirmationTitle?: string;

  confirmationMessage?: string;

  disabled?: boolean;

  loading?: boolean;

  className?: string;
}

// ==========================================
// BUTTON VARIANT STYLES
// ==========================================

const variantStyles: Record<ClearFiltersVariant, string> = {
  primary: `
    border border-[#800020]
    bg-[#800020]
    text-white
    hover:bg-[#650019]
    hover:border-[#650019]
    shadow-sm
  `,

  outline: `
    border border-[#800020]
    bg-transparent
    text-[#800020]
    hover:bg-[#800020]
    hover:text-white
  `,

  ghost: `
    border border-transparent
    bg-[#F5F1EC]
    text-[#800020]
    hover:bg-[#EDE5DC]
  `,

  link: `
    border border-transparent
    bg-transparent
    text-[#800020]
    hover:underline
    underline-offset-4
  `,
};

// ==========================================
// BUTTON SIZE STYLES
// ==========================================

const sizeStyles: Record<ClearFiltersSize, string> = {
  sm: `
    min-h-8
    px-3 py-1.5
    text-xs
  `,

  md: `
    min-h-10
    px-4 py-2.5
    text-sm
  `,

  lg: `
    min-h-12
    px-5 py-3
    text-sm
  `,
};

// ==========================================
// GET REMOVABLE FILTER COUNT
// ==========================================

export function getRemovableFilterCount(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): number {
  return buildActiveFilterItems(filters, options).filter(
    (item) => item.removable !== false,
  ).length;
}

// ==========================================
// CHECK REMOVABLE FILTERS
// ==========================================

export function hasRemovableFilters(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): boolean {
  return getRemovableFilterCount(filters, options) > 0;
}

// ==========================================
// RESET FILTERS
// ==========================================

export function resetProductFilters(
  filters: ProductFilters,

  options: BuildActiveFiltersOptions = {},
): ProductFilters {
  return clearActiveFilters(filters, options);
}

// ==========================================
// MAIN CLEAR FILTERS COMPONENT
// ==========================================

export default function ClearFilters({
  filters,

  onChange,

  onCleared,

  onError,

  filterOptions,

  label = "Clear All Filters",

  variant = "outline",

  size = "md",

  showIcon = true,

  showCount = true,

  fullWidth = false,

  hideWhenEmpty = false,

  confirmBeforeClear = false,

  confirmationTitle = "Clear all filters?",

  confirmationMessage,

  disabled = false,

  loading = false,

  className = "",
}: ClearFiltersProps) {
  // ========================================
  // COMPONENT STATE
  // ========================================

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const [isClearing, setIsClearing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const clearingRef = useRef(false);

  const titleId = useId();

  const descriptionId = useId();

  // ========================================
  // GET ACTIVE FILTER COUNT
  // ========================================

  const removableCount = useMemo(
    () => getRemovableFilterCount(filters, filterOptions),

    [filters, filterOptions],
  );

  const isBusy = loading || isClearing;

  const isDisabled = disabled || isBusy || removableCount === 0;

  // ========================================
  // CONFIRMATION DIALOG
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isConfirmOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isConfirmOpen && dialog.open) {
      dialog.close();
    }
  }, [isConfirmOpen]);

  // ========================================
  // CLOSE CONFIRMATION
  // ========================================

  const closeConfirmation = () => {
    if (isBusy) {
      return;
    }

    setIsConfirmOpen(false);

    buttonRef.current?.focus();
  };

  // ========================================
  // EXECUTE FILTER RESET
  // ========================================

  const executeClear = async () => {
    if (isDisabled || clearingRef.current) {
      return;
    }

    clearingRef.current = true;

    setIsClearing(true);

    setError(null);

    try {
      // Preserve locked and excluded filters

      const nextFilters = resetProductFilters(filters, filterOptions);

      // Update parent filter state

      await onChange(nextFilters);

      // Close confirmation dialog

      setIsConfirmOpen(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to clear filters. Please try again.";

      setError(message);

      onError?.(message);

      return;
    } finally {
      clearingRef.current = false;

      setIsClearing(false);
    }

    // Notify parent after successful reset

    onCleared?.();
  };

  // ========================================
  // HANDLE CLEAR BUTTON
  // ========================================

  const handleClearClick = () => {
    if (isDisabled) {
      return;
    }

    setError(null);

    if (confirmBeforeClear) {
      setIsConfirmOpen(true);

      return;
    }

    void executeClear();
  };

  // ========================================
  // HIDE EMPTY STATE
  // ========================================

  if (hideWhenEmpty && removableCount === 0 && !isConfirmOpen && !isBusy) {
    return null;
  }

  // ========================================
  // CONFIRMATION MESSAGE
  // ========================================

  const message =
    confirmationMessage ??
    `Your ${removableCount} selected ${
      removableCount === 1 ? "filter" : "filters"
    } will be removed. Locked filters will remain unchanged.`;

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <>
      <div
        className={`
          ${fullWidth ? "w-full" : "inline-flex"}
          flex-col
          ${className}
        `}
      >
        {/* CLEAR FILTER BUTTON */}

        <button
          ref={buttonRef}
          type="button"
          onClick={handleClearClick}
          disabled={isDisabled}
          aria-busy={isBusy}
          className={`
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-lg
            font-semibold
            transition-all
            duration-200

            focus-visible:outline
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[#800020]

            disabled:cursor-not-allowed
            disabled:opacity-50

            ${variantStyles[variant]}
            ${sizeStyles[size]}

            ${fullWidth ? "w-full" : ""}
          `}
        >
          {/* LOADING ICON */}

          {isBusy ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            showIcon && <RotateCcw size={16} aria-hidden="true" />
          )}

          {/* BUTTON LABEL */}

          <span>{isBusy ? "Clearing..." : label}</span>

          {/* ACTIVE FILTER COUNT */}

          {showCount && !isBusy && removableCount > 0 && (
            <span
              className="
                  font-medium
                  opacity-80
                "
            >
              ({removableCount})
            </span>
          )}
        </button>

        {/* INLINE ERROR */}

        {error && !isConfirmOpen && (
          <p
            role="alert"
            className="
              mt-2 text-xs
              text-red-600
            "
          >
            {error}
          </p>
        )}
      </div>

      {/* CONFIRMATION DIALOG */}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault();

          closeConfirmation();
        }}
        onClose={() => setIsConfirmOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeConfirmation();
          }
        }}
        className="
          fixed inset-0
          m-auto
          w-[calc(100%-32px)]
          max-w-[420px]
          max-h-[90dvh]
          overflow-y-auto
          rounded-2xl
          border border-[#DED9D3]
          bg-white
          p-0
          shadow-2xl
          backdrop:bg-black/50
          backdrop:backdrop-blur-sm
        "
      >
        <div
          className="
            relative
            px-5 py-6
            sm:px-7 sm:py-8
          "
        >
          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={closeConfirmation}
            disabled={isBusy}
            aria-label="Close confirmation"
            className="
              absolute right-3 top-3
              flex h-8 w-8
              items-center
              justify-center
              rounded-full
              text-[#77716B]
              transition-colors
              hover:bg-[#F5F1EC]
              hover:text-[#800020]
              disabled:opacity-50
            "
          >
            <X size={18} />
          </button>

          {/* CONFIRMATION ICON */}

          <div
            className="
              mx-auto mb-4
              flex h-16 w-16
              items-center
              justify-center
              rounded-full
              bg-[#F5F1EC]
              text-[#800020]
            "
          >
            <RotateCcw size={28} />
          </div>

          {/* CONFIRMATION TITLE */}

          <h2
            id={titleId}
            className="
              text-center
              text-xl
              font-semibold
              text-[#0D0D0D]
            "
          >
            {confirmationTitle}
          </h2>

          {/* CONFIRMATION DESCRIPTION */}

          <p
            id={descriptionId}
            className="
              mt-2
              text-center
              text-sm
              leading-relaxed
              text-[#77716B]
            "
          >
            {message}
          </p>

          {/* SELECTED FILTER COUNT */}

          <div
            className="
              mt-5
              flex items-center
              justify-between
              gap-3
              rounded-xl
              border border-[#DED9D3]
              bg-[#F5F1EC]
              px-4 py-3
            "
          >
            <div
              className="
                flex items-center
                gap-2
                text-sm
                text-[#0D0D0D]
              "
            >
              <SlidersHorizontal size={17} className="text-[#A67C32]" />
              Selected Filters
            </div>

            <span
              className="
                text-sm
                font-semibold
                text-[#800020]
              "
            >
              {removableCount}
            </span>
          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <p
              role="alert"
              className="
                mt-3
                rounded-lg
                bg-red-50
                p-3
                text-xs
                text-red-600
              "
            >
              {error}
            </p>
          )}

          {/* CONFIRMATION ACTIONS */}

          <div
            className="
              mt-6
              grid grid-cols-2
              gap-3
            "
          >
            {/* CANCEL BUTTON */}

            <button
              type="button"
              onClick={closeConfirmation}
              disabled={isBusy}
              autoFocus
              className="
                min-h-11
                rounded-lg
                border border-[#DED9D3]
                px-3 py-2
                text-sm
                font-semibold
                text-[#0D0D0D]
                transition-colors
                hover:bg-[#F5F1EC]
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            {/* CONFIRM CLEAR BUTTON */}

            <button
              type="button"
              onClick={() => void executeClear()}
              disabled={isDisabled}
              className="
                inline-flex
                min-h-11
                items-center
                justify-center
                gap-2
                rounded-lg
                bg-[#800020]
                px-3 py-2
                text-sm
                font-semibold
                text-white
                transition-colors
                hover:bg-[#650019]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {isBusy && <Loader2 size={15} className="animate-spin" />}

              {isBusy ? "Clearing..." : "Clear All"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
