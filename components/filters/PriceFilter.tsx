"use client";

import { useId, useMemo, useState } from "react";

import { ChevronDown, IndianRupee, RotateCcw } from "lucide-react";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// ==========================================
// PRICE RANGE TYPE
// ==========================================

export interface PriceRange {
  min: number;
  max: number;
}

// ==========================================
// PRICE PRESET TYPE
// ==========================================

export interface PricePreset {
  id: string;
  label: string;
  min: number;
  max: number;
}

// ==========================================
// PRICE FILTER PROPS
// ==========================================

export interface PriceFilterProps {
  minPrice: number;

  maxPrice: number;

  value?: PriceRange;

  onChange: (range: PriceRange) => void;

  onReset?: () => void;

  title?: string;

  currency?: string;

  locale?: string;

  step?: number;

  presets?: PricePreset[];

  defaultOpen?: boolean;

  showSlider?: boolean;

  showInputs?: boolean;

  showPresets?: boolean;

  showReset?: boolean;

  showPriceLabels?: boolean;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// DEFAULT PRICE PRESETS
// ==========================================

const defaultPricePresets: PricePreset[] = [
  {
    id: "under-500",
    label: "Under ₹500",
    min: 0,
    max: 500,
  },
  {
    id: "500-1000",
    label: "₹500 - ₹1,000",
    min: 500,
    max: 1000,
  },
  {
    id: "1000-2500",
    label: "₹1,000 - ₹2,500",
    min: 1000,
    max: 2500,
  },
  {
    id: "2500-5000",
    label: "₹2,500 - ₹5,000",
    min: 2500,
    max: 5000,
  },
  {
    id: "5000-10000",
    label: "₹5,000 - ₹10,000",
    min: 5000,
    max: 10000,
  },
  {
    id: "above-10000",
    label: "Above ₹10,000",
    min: 10000,
    max: Number.MAX_SAFE_INTEGER,
  },
];

// ==========================================
// SAFE NUMBER
// ==========================================

function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

// ==========================================
// CLAMP NUMBER
// ==========================================

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ==========================================
// FORMAT PRICE
// ==========================================

export function formatFilterPrice(
  price: number,
  currency = "INR",
  locale = "en-IN",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(safeNumber(price));
}

// ==========================================
// NORMALIZE PRICE RANGE
// ==========================================

export function normalizePriceRange(
  range: PriceRange,
  minPrice: number,
  maxPrice: number,
): PriceRange {
  const lower = Math.max(0, safeNumber(minPrice));

  const upper = Math.max(lower, safeNumber(maxPrice, lower));

  const min = clamp(safeNumber(range.min, lower), lower, upper);

  const max = clamp(safeNumber(range.max, upper), lower, upper);

  return {
    min: Math.min(min, max),
    max: Math.max(min, max),
  };
}

// ==========================================
// GET PRICE BOUNDS FROM PRODUCTS
// ==========================================

export function getProductPriceBounds(
  products: { price: number }[],
): PriceRange {
  const prices = products
    .map((product) => product.price)
    .filter((price) => Number.isFinite(price) && price >= 0);

  if (prices.length === 0) {
    return {
      min: 0,
      max: 0,
    };
  }

  return prices.reduce<PriceRange>(
    (range, price) => ({
      min: Math.min(range.min, price),
      max: Math.max(range.max, price),
    }),
    {
      min: prices[0],
      max: prices[0],
    },
  );
}

// ==========================================
// MAIN PRICE FILTER
// ==========================================

export default function PriceFilter({
  minPrice,

  maxPrice,

  value,

  onChange,

  onReset,

  title = "Price Range",

  currency = "INR",

  locale = "en-IN",

  step = 1,

  presets = defaultPricePresets,

  defaultOpen = true,

  showSlider = true,

  showInputs = true,

  showPresets = true,

  showReset = true,

  showPriceLabels = true,

  disabled = false,

  className = "",
}: PriceFilterProps) {
  const componentId = useId();

  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(defaultOpen);

  // ========================================
  // NORMALIZE PRICE LIMITS
  // ========================================

  const lowerBound = Math.max(0, safeNumber(minPrice));

  const upperBound = Math.max(lowerBound, safeNumber(maxPrice, lowerBound));

  const safeStep = Math.max(0.01, safeNumber(step, 1));

  const priceRange = normalizePriceRange(
    value ?? {
      min: lowerBound,
      max: upperBound,
    },
    lowerBound,
    upperBound,
  );

  const selectedMin = priceRange.min;

  const selectedMax = priceRange.max;

  const rangeDifference = upperBound - lowerBound;

  const isDisabled = disabled || rangeDifference === 0;

  const isFiltered = selectedMin !== lowerBound || selectedMax !== upperBound;

  // ========================================
  // SLIDER PERCENTAGES
  // ========================================

  const minPercentage =
    rangeDifference > 0
      ? ((selectedMin - lowerBound) / rangeDifference) * 100
      : 0;

  const maxPercentage =
    rangeDifference > 0
      ? ((selectedMax - lowerBound) / rangeDifference) * 100
      : 100;

  // ========================================
  // AVAILABLE PRICE PRESETS
  // ========================================

  const availablePresets = useMemo(() => {
    const uniqueRanges = new Set<string>();

    return presets
      .filter(
        (preset) =>
          preset.min <= preset.max &&
          preset.max >= lowerBound &&
          preset.min <= upperBound,
      )
      .map((preset) => {
        const min = Math.max(lowerBound, preset.min);

        const max = Math.min(upperBound, preset.max);

        return {
          ...preset,
          min,
          max,
          label: `${formatFilterPrice(
            min,
            currency,
            locale,
          )} - ${formatFilterPrice(max, currency, locale)}`,
        };
      })
      .filter((preset) => {
        const key = `${preset.min}-${preset.max}`;

        if (uniqueRanges.has(key)) {
          return false;
        }

        uniqueRanges.add(key);

        return true;
      });
  }, [presets, lowerBound, upperBound, currency, locale]);

  // ========================================
  // UPDATE MINIMUM PRICE
  // ========================================

  const handleMinChange = (nextValue: number) => {
    if (isDisabled) return;

    const nextMin = clamp(
      safeNumber(nextValue, selectedMin),
      lowerBound,
      selectedMax,
    );

    onChange({
      min: nextMin,
      max: selectedMax,
    });
  };

  // ========================================
  // UPDATE MAXIMUM PRICE
  // ========================================

  const handleMaxChange = (nextValue: number) => {
    if (isDisabled) return;

    const nextMax = clamp(
      safeNumber(nextValue, selectedMax),
      selectedMin,
      upperBound,
    );

    onChange({
      min: selectedMin,
      max: nextMax,
    });
  };

  // ========================================
  // SELECT PRICE PRESET
  // ========================================

  const handlePresetSelect = (preset: PricePreset) => {
    if (isDisabled) return;

    onChange(
      normalizePriceRange(
        {
          min: preset.min,
          max: preset.max,
        },
        lowerBound,
        upperBound,
      ),
    );
  };

  // ========================================
  // RESET PRICE FILTER
  // ========================================

  const handleReset = () => {
    if (disabled) return;

    onChange({
      min: lowerBound,
      max: upperBound,
    });

    onReset?.();
  };

  // ========================================
  // SLIDER COMMON STYLES
  // ========================================

  const sliderClassName = `
    pointer-events-none
    absolute left-0 top-1/2
    m-0 h-2 w-full
    -translate-y-1/2
    appearance-none
    bg-transparent
    outline-none

    [&::-webkit-slider-thumb]:pointer-events-auto
    [&::-webkit-slider-thumb]:h-5
    [&::-webkit-slider-thumb]:w-5
    [&::-webkit-slider-thumb]:appearance-none
    [&::-webkit-slider-thumb]:cursor-grab
    [&::-webkit-slider-thumb]:rounded-full
    [&::-webkit-slider-thumb]:border-2
    [&::-webkit-slider-thumb]:border-[#800020]
    [&::-webkit-slider-thumb]:bg-white
    [&::-webkit-slider-thumb]:shadow-md
    [&::-webkit-slider-thumb]:active:cursor-grabbing

    [&::-moz-range-thumb]:pointer-events-auto
    [&::-moz-range-thumb]:h-4
    [&::-moz-range-thumb]:w-4
    [&::-moz-range-thumb]:cursor-grab
    [&::-moz-range-thumb]:rounded-full
    [&::-moz-range-thumb]:border-2
    [&::-moz-range-thumb]:border-[#800020]
    [&::-moz-range-thumb]:bg-white

    focus-visible:[&::-webkit-slider-thumb]:ring-4
    focus-visible:[&::-webkit-slider-thumb]:ring-[#800020]/20
    focus-visible:[&::-moz-range-thumb]:ring-4
    focus-visible:[&::-moz-range-thumb]:ring-[#800020]/20

    disabled:opacity-40
  `;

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
          justify-between gap-3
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
            items-center justify-between
            gap-2 text-left
          "
        >
          <span
            className="
              flex items-center gap-2
              text-sm font-semibold
              text-[#0D0D0D]
            "
          >
            <IndianRupee size={16} className="text-[#A67C32]" />

            {title}

            {isFiltered && (
              <span
                className="
                  h-2 w-2 rounded-full
                  bg-[#800020]
                "
              />
            )}
          </span>

          <motion.span
            animate={{
              rotate: isOpen ? 180 : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="text-gray-500"
          >
            <ChevronDown size={17} />
          </motion.span>
        </button>

        {/* RESET BUTTON */}

        {showReset && isFiltered && (
          <button
            type="button"
            disabled={disabled}
            onClick={handleReset}
            className="
              inline-flex items-center
              gap-1 text-xs
              font-medium
              text-[#800020]
              hover:underline
              disabled:opacity-40
            "
          >
            <RotateCcw size={12} />
            Reset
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
            <div className="space-y-5 pt-5">
              {/* ============================
                  SELECTED PRICE LABELS
              ============================ */}

              {showPriceLabels && (
                <div
                  className="
                    flex items-center
                    justify-between gap-2
                  "
                >
                  <span
                    className="
                      rounded-md
                      bg-[#800020]/5
                      px-3 py-2
                      text-sm font-semibold
                      text-[#800020]
                    "
                  >
                    {formatFilterPrice(selectedMin, currency, locale)}
                  </span>

                  <span
                    className="
                      text-xs text-gray-400
                    "
                  >
                    to
                  </span>

                  <span
                    className="
                      rounded-md
                      bg-[#800020]/5
                      px-3 py-2
                      text-sm font-semibold
                      text-[#800020]
                    "
                  >
                    {formatFilterPrice(selectedMax, currency, locale)}
                  </span>
                </div>
              )}

              {/* ============================
                  DUAL RANGE SLIDER
              ============================ */}

              {showSlider && (
                <div className="px-2">
                  <div
                    className="
                      relative flex h-8
                      items-center
                    "
                  >
                    {/* BACKGROUND TRACK */}

                    <div
                      className="
                        absolute h-1.5
                        w-full rounded-full
                        bg-[#DED9D3]
                      "
                    />

                    {/* ACTIVE TRACK */}

                    <div
                      className="
                        absolute h-1.5
                        rounded-full
                        bg-[#800020]
                      "
                      style={{
                        left: `${minPercentage}%`,

                        width: `${maxPercentage - minPercentage}%`,
                      }}
                    />

                    {/* MINIMUM SLIDER */}

                    <input
                      type="range"
                      min={lowerBound}
                      max={upperBound}
                      step={safeStep}
                      value={selectedMin}
                      disabled={isDisabled}
                      aria-label="Minimum price"
                      onChange={(event) =>
                        handleMinChange(Number(event.target.value))
                      }
                      className={sliderClassName}
                      style={{
                        zIndex: minPercentage > 90 ? 5 : 3,
                      }}
                    />

                    {/* MAXIMUM SLIDER */}

                    <input
                      type="range"
                      min={lowerBound}
                      max={upperBound}
                      step={safeStep}
                      value={selectedMax}
                      disabled={isDisabled}
                      aria-label="Maximum price"
                      onChange={(event) =>
                        handleMaxChange(Number(event.target.value))
                      }
                      className={sliderClassName}
                      style={{
                        zIndex: 4,
                      }}
                    />
                  </div>

                  {/* SLIDER LIMIT LABELS */}

                  <div
                    className="
                      mt-1 flex
                      justify-between
                      text-[11px]
                      text-gray-400
                    "
                  >
                    <span>
                      {formatFilterPrice(lowerBound, currency, locale)}
                    </span>

                    <span>
                      {formatFilterPrice(upperBound, currency, locale)}
                    </span>
                  </div>
                </div>
              )}

              {/* ============================
                  MANUAL PRICE INPUTS
              ============================ */}

              {showInputs && (
                <div
                  className="
                    grid grid-cols-2 gap-3
                  "
                >
                  {/* MIN PRICE INPUT */}

                  <div className="min-w-0">
                    <label
                      htmlFor={`${componentId}-min`}
                      className="
                        mb-2 block text-xs
                        font-medium
                        text-gray-500
                      "
                    >
                      Min Price
                    </label>

                    <div className="relative">
                      <span
                        className="
                          pointer-events-none
                          absolute left-3
                          top-1/2
                          -translate-y-1/2
                          text-xs text-gray-400
                        "
                      >
                        {currency === "INR" ? "₹" : currency}
                      </span>

                      <input
                        id={`${componentId}-min`}
                        key={`min-${selectedMin}`}
                        type="number"
                        min={lowerBound}
                        max={selectedMax}
                        step="any"
                        defaultValue={selectedMin}
                        disabled={isDisabled}
                        onBlur={(event) => {
                          const next = event.currentTarget.valueAsNumber;

                          handleMinChange(next);

                          event.currentTarget.value = String(
                            clamp(
                              safeNumber(next, selectedMin),
                              lowerBound,
                              selectedMax,
                            ),
                          );
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.currentTarget.blur();
                          }
                        }}
                        className="
                          h-11 w-full min-w-0
                          rounded-lg border
                          border-[#DED9D3]
                          bg-[#F9F7F4]
                          pl-10 pr-2
                          text-sm outline-none
                          focus:border-[#800020]
                          focus:ring-2
                          focus:ring-[#800020]/10
                          disabled:opacity-50
                        "
                      />
                    </div>
                  </div>

                  {/* MAX PRICE INPUT */}

                  <div className="min-w-0">
                    <label
                      htmlFor={`${componentId}-max`}
                      className="
                        mb-2 block text-xs
                        font-medium
                        text-gray-500
                      "
                    >
                      Max Price
                    </label>

                    <div className="relative">
                      <span
                        className="
                          pointer-events-none
                          absolute left-3
                          top-1/2
                          -translate-y-1/2
                          text-xs text-gray-400
                        "
                      >
                        {currency === "INR" ? "₹" : currency}
                      </span>

                      <input
                        id={`${componentId}-max`}
                        key={`max-${selectedMax}`}
                        type="number"
                        min={selectedMin}
                        max={upperBound}
                        step="any"
                        defaultValue={selectedMax}
                        disabled={isDisabled}
                        onBlur={(event) => {
                          const next = event.currentTarget.valueAsNumber;

                          handleMaxChange(next);

                          event.currentTarget.value = String(
                            clamp(
                              safeNumber(next, selectedMax),
                              selectedMin,
                              upperBound,
                            ),
                          );
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.currentTarget.blur();
                          }
                        }}
                        className="
                          h-11 w-full min-w-0
                          rounded-lg border
                          border-[#DED9D3]
                          bg-[#F9F7F4]
                          pl-10 pr-2
                          text-sm outline-none
                          focus:border-[#800020]
                          focus:ring-2
                          focus:ring-[#800020]/10
                          disabled:opacity-50
                        "
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ============================
                  QUICK PRICE PRESETS
              ============================ */}

              {showPresets &&
                availablePresets.length > 0 &&
                rangeDifference > 0 && (
                  <div
                    className="
                      border-t
                      border-[#DED9D3]
                      pt-4
                    "
                  >
                    <h4
                      className="
                        mb-3 text-xs
                        font-semibold
                        uppercase
                        tracking-wider
                        text-gray-500
                      "
                    >
                      Quick Price Range
                    </h4>

                    <div className="space-y-1">
                      {availablePresets.map((preset) => {
                        const isSelected =
                          selectedMin === preset.min &&
                          selectedMax === preset.max;

                        return (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={isDisabled}
                            aria-pressed={isSelected}
                            onClick={() => handlePresetSelect(preset)}
                            className={`
                                flex w-full
                                items-center gap-3
                                rounded-lg
                                px-2 py-2.5
                                text-left
                                text-sm
                                transition-colors
                                disabled:opacity-40

                                ${
                                  isSelected
                                    ? "bg-[#800020]/5 font-medium text-[#800020]"
                                    : "text-gray-600 hover:bg-[#F5F1EC]"
                                }
                              `}
                          >
                            <span
                              className={`
                                  flex h-4 w-4
                                  shrink-0
                                  items-center
                                  justify-center
                                  rounded-full
                                  border

                                  ${
                                    isSelected
                                      ? "border-[#800020]"
                                      : "border-gray-300"
                                  }
                                `}
                            >
                              {isSelected && (
                                <span
                                  className="
                                      h-2 w-2
                                      rounded-full
                                      bg-[#800020]
                                    "
                                />
                              )}
                            </span>

                            <span>{preset.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* SAME PRICE STATE */}

              {rangeDifference === 0 && (
                <p
                  className="
                    text-center text-xs
                    text-gray-400
                  "
                >
                  No price range available.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
