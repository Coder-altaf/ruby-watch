"use client";

import { useId, useMemo, useState } from "react";

import { ChevronDown, Search, X, Check } from "lucide-react";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// ==========================================
// FILTER OPTION TYPE
// ==========================================

export interface AttributeFilterOption {
  label: string;

  value: string;

  count?: number;

  color?: string;

  disabled?: boolean;
}

// ==========================================
// FILTER VARIANTS
// ==========================================

export type AttributeFilterVariant = "checkbox" | "radio" | "color" | "chip";

// ==========================================
// COMPONENT PROPS
// ==========================================

export interface AttributeFilterProps {
  title: string;

  options: AttributeFilterOption[];

  selectedValues?: string[];

  onChange: (values: string[]) => void;

  variant?: AttributeFilterVariant;

  defaultOpen?: boolean;

  searchable?: boolean;

  searchPlaceholder?: string;

  showCount?: boolean;

  showSelectedCount?: boolean;

  showClear?: boolean;

  showMore?: boolean;

  initialLimit?: number;

  hideEmpty?: boolean;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

// ==========================================
// TOGGLE FILTER VALUE
// ==========================================

export function toggleAttributeFilterValue(
  selectedValues: string[],
  value: string,
  multiple = true,
): string[] {
  const exists = selectedValues.includes(value);

  if (!multiple) {
    return exists ? [] : [value];
  }

  if (exists) {
    return selectedValues.filter((item) => item !== value);
  }

  return [...selectedValues, value];
}

// ==========================================
// COLOR VALIDATION
// ==========================================

function getSafeColor(color?: string): string {
  if (!color) {
    return "#E5E7EB";
  }

  const validColor =
    /^(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8}|[a-zA-Z]+)$/;

  return validColor.test(color) ? color : "#E5E7EB";
}

// ==========================================
// MAIN ATTRIBUTE FILTER
// ==========================================

export default function AttributeFilter({
  title,

  options,

  selectedValues = [],

  onChange,

  variant = "checkbox",

  defaultOpen = true,

  searchable = false,

  searchPlaceholder = "Search options...",

  showCount = true,

  showSelectedCount = true,

  showClear = true,

  showMore = true,

  initialLimit = 6,

  hideEmpty = true,

  disabled = false,

  className = "",
}: AttributeFilterProps) {
  const componentId = useId();

  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(defaultOpen);

  const [search, setSearch] = useState("");

  const [isExpanded, setIsExpanded] = useState(false);

  // ========================================
  // PREPARE OPTIONS
  // ========================================

  const preparedOptions = useMemo(() => {
    const optionMap = new Map<string, AttributeFilterOption>();

    for (const option of options) {
      if (!option.value || !option.label) {
        continue;
      }

      if (
        hideEmpty &&
        option.count === 0 &&
        !selectedValues.includes(option.value)
      ) {
        continue;
      }

      if (!optionMap.has(option.value)) {
        optionMap.set(option.value, option);
      }
    }

    return Array.from(optionMap.values());
  }, [options, hideEmpty, selectedValues]);

  // ========================================
  // SEARCH OPTIONS
  // ========================================

  const filteredOptions = useMemo(() => {
    const query = normalizeText(search);

    if (!query) {
      return preparedOptions;
    }

    return preparedOptions.filter(
      (option) =>
        normalizeText(option.label).includes(query) ||
        normalizeText(option.value).includes(query),
    );
  }, [preparedOptions, search]);

  // ========================================
  // VISIBLE OPTIONS
  // ========================================

  const visibleLimit = Math.max(1, Math.floor(initialLimit) || 6);

  const visibleOptions =
    !showMore || isExpanded || search.trim()
      ? filteredOptions
      : filteredOptions.slice(0, visibleLimit);

  const remainingOptions = Math.max(0, filteredOptions.length - visibleLimit);

  const selectedCount = preparedOptions.filter((option) =>
    selectedValues.includes(option.value),
  ).length;

  // ========================================
  // HANDLE OPTION SELECTION
  // ========================================

  const handleSelect = (option: AttributeFilterOption) => {
    if (disabled || option.disabled) {
      return;
    }

    const nextValues = toggleAttributeFilterValue(
      selectedValues,

      option.value,

      variant !== "radio",
    );

    onChange(nextValues);
  };

  // ========================================
  // CLEAR CURRENT FILTER
  // ========================================

  const handleClear = () => {
    if (disabled) {
      return;
    }

    const optionValues = new Set(options.map((option) => option.value));

    onChange(selectedValues.filter((value) => !optionValues.has(value)));

    setSearch("");
  };

  // ========================================
  // HIDE EMPTY FILTER
  // ========================================

  if (preparedOptions.length === 0 && hideEmpty) {
    return null;
  }

  // ========================================
  // RENDER FILTER OPTION
  // ========================================

  const renderOption = (option: AttributeFilterOption) => {
    const isSelected = selectedValues.includes(option.value);

    const isDisabled = disabled || Boolean(option.disabled);

    // ======================================
    // COLOR FILTER
    // ======================================

    if (variant === "color") {
      return (
        <button
          key={option.value}
          type="button"
          disabled={isDisabled}
          aria-pressed={isSelected}
          aria-label={option.label}
          title={option.label}
          onClick={() => handleSelect(option)}
          className={`
            flex min-w-0 flex-col
            items-center gap-2
            rounded-lg p-2
            transition-all
            disabled:cursor-not-allowed
            disabled:opacity-40

            ${isSelected ? "bg-[#800020]/5" : "hover:bg-[#F5F1EC]"}
          `}
        >
          <span
            className={`
              relative flex
              h-9 w-9
              items-center
              justify-center
              rounded-full border
              transition-all

              ${
                isSelected
                  ? "border-[#800020] ring-2 ring-[#800020] ring-offset-2"
                  : "border-gray-300"
              }
            `}
            style={{
              backgroundColor: getSafeColor(option.color),
            }}
          >
            {isSelected && (
              <span
                className="
                  flex h-5 w-5
                  items-center
                  justify-center
                  rounded-full
                  bg-white/90
                  text-[#800020]
                "
              >
                <Check size={13} strokeWidth={3} />
              </span>
            )}
          </span>

          <span
            className="
              w-full truncate
              text-center
              text-[11px]
              text-gray-600
            "
          >
            {option.label}
          </span>

          {showCount && option.count !== undefined && (
            <span
              className="
                  text-[10px]
                  text-gray-400
                "
            >
              ({option.count})
            </span>
          )}
        </button>
      );
    }

    // ======================================
    // CHIP FILTER
    // ======================================

    if (variant === "chip") {
      return (
        <button
          key={option.value}
          type="button"
          disabled={isDisabled}
          aria-pressed={isSelected}
          onClick={() => handleSelect(option)}
          className={`
            inline-flex items-center
            justify-center gap-1.5
            rounded-lg border
            px-3 py-2 text-xs
            font-medium
            transition-all
            disabled:cursor-not-allowed
            disabled:opacity-40

            ${
              isSelected
                ? "border-[#800020] bg-[#800020] text-white"
                : "border-[#DED9D3] bg-white text-gray-600 hover:border-[#800020] hover:text-[#800020]"
            }
          `}
        >
          {isSelected && <Check size={13} />}

          {option.label}

          {showCount && option.count !== undefined && (
            <span className="opacity-70">({option.count})</span>
          )}
        </button>
      );
    }

    // ======================================
    // CHECKBOX / SINGLE SELECTION
    // ======================================

    return (
      <label
        key={option.value}
        className={`
          group flex min-w-0
          items-center gap-3
          rounded-md px-1 py-2
          transition-colors

          ${
            isDisabled
              ? "cursor-not-allowed opacity-40"
              : "cursor-pointer hover:bg-[#F5F1EC]"
          }
        `}
      >
        <span className="relative shrink-0">
          <input
            type="checkbox"
            checked={isSelected}
            disabled={isDisabled}
            onChange={() => handleSelect(option)}
            className="
              peer absolute inset-0
              h-full w-full
              cursor-pointer opacity-0
            "
          />

          <span
            aria-hidden="true"
            className={`
              pointer-events-none
              flex h-[18px] w-[18px]
              items-center
              justify-center
              border transition-all
              peer-focus-visible:ring-2
              peer-focus-visible:ring-[#800020]
              peer-focus-visible:ring-offset-2

              ${variant === "radio" ? "rounded-full" : "rounded-[4px]"}

              ${
                isSelected
                  ? "border-[#800020] bg-[#800020]"
                  : "border-gray-300 bg-white group-hover:border-[#800020]"
              }
            `}
          >
            {isSelected &&
              (variant === "radio" ? (
                <span
                  className="
                        h-2 w-2
                        rounded-full
                        bg-white
                      "
                />
              ) : (
                <Check size={13} strokeWidth={3} className="text-white" />
              ))}
          </span>
        </span>

        {/* Option Label */}

        <span
          className={`
            min-w-0 flex-1
            break-words text-sm

            ${isSelected ? "font-medium text-[#800020]" : "text-gray-600"}
          `}
        >
          {option.label}
        </span>

        {/* Product Count */}

        {showCount && option.count !== undefined && (
          <span
            className="
                shrink-0
                text-xs tabular-nums
                text-gray-400
              "
          >
            ({option.count})
          </span>
        )}
      </label>
    );
  };

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      className={`
        min-w-0 border-b
        border-[#DED9D3]
        py-4 last:border-b-0
        ${className}
      `}
    >
      {/* ==================================
          FILTER HEADER
      ================================== */}

      <div
        className="
          flex items-center
          justify-between gap-2
        "
      >
        <button
          type="button"
          id={`${componentId}-trigger`}
          aria-expanded={isOpen}
          aria-controls={`${componentId}-content`}
          onClick={() => setIsOpen((previous) => !previous)}
          className="
            flex min-w-0 flex-1
            items-center
            justify-between gap-2
            text-left
          "
        >
          <span
            className="
              flex min-w-0
              items-center gap-2
            "
          >
            <span
              className="
                text-sm font-semibold
                text-[#0D0D0D]
              "
            >
              {title}
            </span>

            {showSelectedCount && selectedCount > 0 && (
              <span
                className="
                    flex h-5 min-w-5
                    items-center
                    justify-center
                    rounded-full
                    bg-[#800020]/10
                    px-1.5
                    text-[10px]
                    font-semibold
                    text-[#800020]
                  "
              >
                {selectedCount}
              </span>
            )}
          </span>

          <motion.span
            animate={{
              rotate: isOpen ? 180 : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="
              shrink-0
              text-gray-500
            "
          >
            <ChevronDown size={17} />
          </motion.span>
        </button>

        {/* Clear Filter */}

        {showClear && selectedCount > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            className="
                shrink-0
                text-[11px]
                font-medium
                text-[#800020]
                hover:underline
                disabled:opacity-40
              "
          >
            Clear
          </button>
        )}
      </div>

      {/* ==================================
          FILTER CONTENT
      ================================== */}

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`${componentId}-content`}
            role="group"
            aria-labelledby={`${componentId}-trigger`}
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="overflow-hidden"
          >
            <div className="pt-4">
              {/* Search Input */}

              {searchable && preparedOptions.length > 0 && (
                <div
                  className="
                      relative mb-3
                    "
                >
                  <Search
                    size={15}
                    className="
                        absolute left-3
                        top-1/2
                        -translate-y-1/2
                        text-gray-400
                      "
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={`Search ${title}`}
                    className="
                        h-9 w-full
                        rounded-lg
                        border
                        border-[#DED9D3]
                        bg-[#F9F7F4]
                        pl-9 pr-8
                        text-xs outline-none
                        placeholder:text-gray-400
                        focus:border-[#800020]
                        focus:ring-1
                        focus:ring-[#800020]/10
                        [&::-webkit-search-cancel-button]:hidden
                      "
                  />

                  {search && (
                    <button
                      type="button"
                      aria-label="Clear option search"
                      onClick={() => setSearch("")}
                      className="
                          absolute right-2
                          top-1/2
                          -translate-y-1/2
                          text-gray-400
                          hover:text-[#800020]
                        "
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              )}

              {/* Filter Options */}

              {visibleOptions.length > 0 ? (
                <div
                  className={
                    variant === "color"
                      ? "grid grid-cols-4 gap-1"
                      : variant === "chip"
                        ? "flex flex-wrap gap-2"
                        : "flex flex-col gap-0.5"
                  }
                >
                  {visibleOptions.map(renderOption)}
                </div>
              ) : (
                <p
                  className="
                    py-3 text-center
                    text-xs text-gray-400
                  "
                >
                  No options found.
                </p>
              )}

              {/* Show More / Less */}

              {showMore && remainingOptions > 0 && !search.trim() && (
                <button
                  type="button"
                  onClick={() => setIsExpanded((previous) => !previous)}
                  className="
                      mt-3 inline-flex
                      items-center gap-1
                      text-xs font-semibold
                      text-[#800020]
                      hover:underline
                    "
                >
                  {isExpanded ? "Show Less" : `Show ${remainingOptions} More`}

                  <ChevronDown
                    size={14}
                    className={`
                        transition-transform

                        ${isExpanded ? "rotate-180" : ""}
                      `}
                  />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
