"use client";

import { useId, useState } from "react";

import { Minus, Plus, AlertCircle, PackageCheck, PackageX } from "lucide-react";

// ==========================================
// QUANTITY SELECTOR TYPES
// ==========================================

export type QuantitySelectorSize = "sm" | "md" | "lg";

export type QuantitySelectorVariant =
  | "default"
  | "rounded"
  | "minimal"
  | "filled";

export type QuantitySelectorTheme = "light" | "dark";

export interface QuantitySelectorProps {
  value: number;

  onChange: (quantity: number) => void;

  min?: number;

  max?: number;

  stock?: number;

  step?: number;

  size?: QuantitySelectorSize;

  variant?: QuantitySelectorVariant;

  theme?: QuantitySelectorTheme;

  label?: string;

  showLabel?: boolean;

  showStock?: boolean;

  showLimitMessage?: boolean;

  lowStockThreshold?: number;

  allowManualInput?: boolean;

  disabled?: boolean;

  loading?: boolean;

  error?: string;

  fullWidth?: boolean;

  className?: string;

  selectorClassName?: string;
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  QuantitySelectorSize,
  {
    button: string;
    input: string;
    height: string;
    text: string;
    icon: number;
  }
> = {
  sm: {
    button: "w-8",
    input: "w-9",
    height: "h-8",
    text: "text-xs",
    icon: 14,
  },

  md: {
    button: "w-11",
    input: "w-12",
    height: "h-11",
    text: "text-sm",
    icon: 18,
  },

  lg: {
    button: "w-13",
    input: "w-16",
    height: "h-13",
    text: "text-base",
    icon: 20,
  },
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    border: "border-[#DED9D3]",

    background: "bg-white",

    filled: "bg-[#F5F1EC]",

    text: "text-[#0D0D0D]",

    muted: "text-gray-500",

    hover: `
      hover:bg-[#F5F1EC]
      hover:text-[#800020]
    `,

    divider: "border-[#DED9D3]",
  },

  dark: {
    border: "border-white/15",

    background: "bg-[#171717]",

    filled: "bg-white/10",

    text: "text-white",

    muted: "text-gray-400",

    hover: `
      hover:bg-white/10
      hover:text-[#D4A64E]
    `,

    divider: "border-white/15",
  },
};

// ==========================================
// NORMALIZE INTEGER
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
// GET QUANTITY LIMITS
// ==========================================

export function getQuantityLimits(min = 1, max = 99, stock?: number) {
  const minimum = normalizeInteger(min, 1, 1);

  const maximum = normalizeInteger(max, 99);

  const availableStock =
    stock === undefined ? undefined : normalizeInteger(stock, 0);

  const effectiveMax =
    availableStock === undefined ? maximum : Math.min(maximum, availableStock);

  const isUnavailable = effectiveMax < minimum;

  return {
    min: minimum,

    max: effectiveMax,

    stock: availableStock,

    isUnavailable,

    isOutOfStock: availableStock === 0,
  };
}

// ==========================================
// NORMALIZE QUANTITY
// ==========================================

export function normalizeQuantity(
  quantity: number,
  min = 1,
  max = 99,
  stock?: number,
): number {
  const limits = getQuantityLimits(min, max, stock);

  if (limits.isUnavailable) {
    return 0;
  }

  return Math.min(
    limits.max,

    Math.max(
      limits.min,

      normalizeInteger(quantity, limits.min),
    ),
  );
}

// ==========================================
// MAIN QUANTITY SELECTOR
// ==========================================

export function QuantitySelector({
  value,

  onChange,

  min = 1,

  max = 99,

  stock,

  step = 1,

  size = "md",

  variant = "default",

  theme = "light",

  label = "Quantity",

  showLabel = true,

  showStock = true,

  showLimitMessage = true,

  lowStockThreshold = 5,

  allowManualInput = true,

  disabled = false,

  loading = false,

  error,

  fullWidth = false,

  className = "",

  selectorClassName = "",
}: QuantitySelectorProps) {
  // ========================================
  // STATE
  // ========================================

  const inputId = useId();

  const messageId = `${inputId}-message`;

  const [draft, setDraft] = useState<string | null>(null);

  // ========================================
  // SAFE QUANTITY VALUES
  // ========================================

  const limits = getQuantityLimits(min, max, stock);

  const safeStep = normalizeInteger(step, 1, 1);

  const safeQuantity = normalizeQuantity(value, min, max, stock);

  const safeThreshold = normalizeInteger(lowStockThreshold, 5);

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const isDisabled = disabled || loading || limits.isUnavailable;

  const canDecrease = !isDisabled && safeQuantity > limits.min;

  const canIncrease = !isDisabled && safeQuantity < limits.max;

  const isLowStock =
    limits.stock !== undefined &&
    limits.stock > 0 &&
    limits.stock <= safeThreshold;

  const isMaximumReached = !limits.isUnavailable && safeQuantity >= limits.max;

  const hasMessage = Boolean(
    error || limits.isUnavailable || (showLimitMessage && isMaximumReached),
  );

  // ========================================
  // CHANGE QUANTITY
  // ========================================

  const handleChange = (quantity: number) => {
    if (isDisabled) {
      return;
    }

    const nextQuantity = normalizeQuantity(quantity, min, max, stock);

    setDraft(null);

    if (nextQuantity !== value) {
      onChange(nextQuantity);
    }
  };

  // ========================================
  // INCREASE QUANTITY
  // ========================================

  const handleIncrease = () => {
    if (!canIncrease) {
      return;
    }

    handleChange(safeQuantity + safeStep);
  };

  // ========================================
  // DECREASE QUANTITY
  // ========================================

  const handleDecrease = () => {
    if (!canDecrease) {
      return;
    }

    handleChange(safeQuantity - safeStep);
  };

  // ========================================
  // MANUAL INPUT COMMIT
  // ========================================

  const commitInput = () => {
    if (draft === null) {
      return;
    }

    if (isDisabled) {
      setDraft(null);
      return;
    }

    if (draft.trim() === "") {
      setDraft(null);
      return;
    }

    const parsedValue = Number(draft);

    if (!Number.isFinite(parsedValue)) {
      setDraft(null);
      return;
    }

    handleChange(parsedValue);
  };

  // ========================================
  // SHARED BUTTON STYLES
  // ========================================

  const buttonClassName = [
    "inline-flex shrink-0",

    "items-center justify-center",

    "self-stretch",

    "transition-colors",

    "focus-visible:z-10",

    "focus-visible:outline-none",

    "focus-visible:ring-2",

    "focus-visible:ring-inset",

    "focus-visible:ring-[#D4A64E]",

    "disabled:cursor-not-allowed",

    "disabled:opacity-35",

    styles.button,

    colors.text,

    colors.hover,
  ].join(" ");

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      className={[
        "flex min-w-0 flex-col gap-2",

        fullWidth ? "w-full" : "w-fit max-w-full",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          QUANTITY LABEL
      ================================ */}

      {showLabel && (
        <label
          htmlFor={allowManualInput ? inputId : undefined}
          className={["font-medium", styles.text, colors.text].join(" ")}
        >
          {label}
        </label>
      )}

      {/* ================================
          QUANTITY CONTROLS
      ================================ */}

      <div
        className="
          flex flex-wrap
          items-center gap-3
        "
      >
        <div
          role="group"
          aria-label={label}
          aria-busy={loading}
          className={[
            "inline-flex items-center",

            "overflow-hidden border",

            styles.height,

            variant === "rounded" ? "rounded-full" : "rounded-md",

            variant === "minimal" ? "border-transparent" : colors.border,

            variant === "filled" ? colors.filled : colors.background,

            error ? "!border-red-500" : "",

            isDisabled ? "opacity-60" : "",

            fullWidth ? "w-full" : "",

            selectorClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {/* Decrease button */}

          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!canDecrease}
            onClick={handleDecrease}
            className={buttonClassName}
          >
            <Minus size={styles.icon} strokeWidth={1.8} aria-hidden="true" />
          </button>

          {/* Quantity input / display */}

          {allowManualInput ? (
            <input
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={label}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={hasMessage ? messageId : undefined}
              disabled={isDisabled}
              value={
                limits.isUnavailable ? "0" : (draft ?? String(safeQuantity))
              }
              onFocus={() => {
                setDraft(String(safeQuantity));
              }}
              onChange={(event) => {
                const nextValue = event.target.value;

                if (/^\d*$/.test(nextValue) && nextValue.length <= 15) {
                  setDraft(nextValue);
                }
              }}
              onBlur={commitInput}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();

                  event.currentTarget.blur();
                }

                if (event.key === "Escape") {
                  event.preventDefault();

                  setDraft(null);
                }

                if (event.key === "ArrowUp") {
                  event.preventDefault();

                  handleIncrease();
                }

                if (event.key === "ArrowDown") {
                  event.preventDefault();

                  handleDecrease();
                }
              }}
              className={[
                "min-w-0 self-stretch",

                "border-x bg-transparent",

                "text-center font-semibold",

                "tabular-nums outline-none",

                "focus:ring-2",

                "focus:ring-inset",

                "focus:ring-[#D4A64E]",

                "disabled:cursor-not-allowed",

                styles.input,

                styles.text,

                colors.text,

                colors.divider,

                fullWidth ? "flex-1" : "",
              ].join(" ")}
            />
          ) : (
            <span
              aria-live="polite"
              className={[
                "flex self-stretch",

                "items-center justify-center",

                "border-x font-semibold",

                "tabular-nums",

                styles.input,

                styles.text,

                colors.text,

                colors.divider,

                fullWidth ? "flex-1" : "",
              ].join(" ")}
            >
              {safeQuantity}
            </span>
          )}

          {/* Increase button */}

          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!canIncrease}
            onClick={handleIncrease}
            className={buttonClassName}
          >
            <Plus size={styles.icon} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        {/* ==============================
            AVAILABLE STOCK
        ============================== */}

        {showStock && limits.stock !== undefined && (
          <div
            role="status"
            className={[
              "inline-flex items-center",

              "gap-1.5 text-xs",

              limits.isOutOfStock
                ? "text-red-600"
                : isLowStock
                  ? "text-amber-600"
                  : "text-green-600",
            ].join(" ")}
          >
            {limits.isOutOfStock ? (
              <>
                <PackageX size={15} aria-hidden="true" />

                <span>Out of stock</span>
              </>
            ) : isLowStock ? (
              <>
                <AlertCircle size={15} aria-hidden="true" />

                <span>Only {limits.stock} left</span>
              </>
            ) : (
              <>
                <PackageCheck size={15} aria-hidden="true" />

                <span>
                  {limits.stock.toLocaleString("en-IN")} available in stock
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* ================================
          VALIDATION MESSAGE
      ================================ */}

      {error ? (
        <p
          id={messageId}
          role="alert"
          className="
            flex items-center
            gap-1.5 text-xs
            text-red-600
          "
        >
          <AlertCircle size={14} aria-hidden="true" />

          {error}
        </p>
      ) : limits.isUnavailable ? (
        <p id={messageId} role="status" className="text-xs text-red-600">
          {limits.isOutOfStock
            ? "This product is currently unavailable."
            : "Minimum purchase quantity is unavailable."}
        </p>
      ) : showLimitMessage && isMaximumReached ? (
        <p id={messageId} role="status" className="text-xs text-amber-600">
          Maximum available quantity reached.
        </p>
      ) : null}
    </div>
  );
}

// ==========================================
// PRODUCT QUANTITY SELECTOR
// ==========================================

export function ProductQuantitySelector(props: QuantitySelectorProps) {
  return (
    <QuantitySelector
      size="lg"
      showLabel
      showStock
      showLimitMessage
      {...props}
    />
  );
}

// ==========================================
// CART QUANTITY SELECTOR
// ==========================================

export function CartQuantitySelector(props: QuantitySelectorProps) {
  return (
    <QuantitySelector
      size="sm"
      showLabel={false}
      showStock={false}
      showLimitMessage={false}
      {...props}
    />
  );
}

// ==========================================
// COMPACT QUANTITY SELECTOR
// ==========================================

export function CompactQuantitySelector(props: QuantitySelectorProps) {
  return (
    <QuantitySelector
      size="sm"
      variant="minimal"
      showLabel={false}
      showStock={false}
      showLimitMessage={false}
      allowManualInput={false}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default QuantitySelector;
