"use client";

import {
  forwardRef,
  useId,
  type SelectHTMLAttributes,
  type ReactNode,
} from "react";

import { ChevronDown, AlertCircle, Loader2 } from "lucide-react";

// ==========================================
// SELECT TYPES
// ==========================================

export type SelectSize = "sm" | "md" | "lg";

export interface SelectOption {
  label: string;

  value: string | number;

  disabled?: boolean;
}

export interface SelectOptionGroup {
  label: string;

  options: SelectOption[];

  disabled?: boolean;
}

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size" | "multiple"
> {
  label?: string;

  options?: SelectOption[];

  optionGroups?: SelectOptionGroup[];

  placeholder?: string;

  error?: string;

  helperText?: string;

  leftIcon?: ReactNode;

  selectSize?: SelectSize;

  fullWidth?: boolean;

  loading?: boolean;

  containerClassName?: string;
}

// ==========================================
// SELECT SIZES
// ==========================================

const sizeStyles: Record<SelectSize, string> = {
  sm: "h-9 text-xs",

  md: "h-11 text-sm",

  lg: "h-12 text-base",
};

// ==========================================
// SELECT COMPONENT
// ==========================================

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id,

      label,

      options = [],

      optionGroups = [],

      placeholder,

      error,

      helperText,

      leftIcon,

      selectSize = "md",

      fullWidth = true,

      loading = false,

      disabled = false,

      required = false,

      className = "",

      containerClassName = "",

      children,

      value,

      defaultValue,

      "aria-describedby": ariaDescribedBy,

      "aria-invalid": ariaInvalid,

      ...props
    },
    ref,
  ) => {
    // ======================================
    // IDENTIFIERS
    // ======================================

    const generatedId = useId();

    const selectId = id ?? generatedId;

    const errorId = `${selectId}-error`;

    const helperId = `${selectId}-helper`;

    const isDisabled = disabled || loading;

    // ======================================
    // ACCESSIBILITY
    // ======================================

    const describedBy = [
      ariaDescribedBy,

      error ? errorId : "",

      !error && helperText ? helperId : "",
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // SELECT STYLES
    // ======================================

    const selectClasses = [
      "block w-full min-w-0",

      "appearance-none",

      "rounded-md border",

      "bg-white text-[#0D0D0D]",

      "cursor-pointer",

      "outline-none",

      "transition-all duration-200",

      "focus:ring-2",

      "disabled:cursor-not-allowed",

      "disabled:bg-[#F0EDE9]",

      "disabled:text-gray-500",

      "motion-reduce:transition-none",

      sizeStyles[selectSize],

      leftIcon ? "pl-11" : "pl-4",

      "pr-11",

      error
        ? `
          border-red-500
          focus:border-red-500
          focus:ring-red-500/10
        `
        : `
          border-[#DED9D3]
          enabled:hover:border-[#B9B1A8]
          focus:border-[#800020]
          focus:ring-[#800020]/10
        `,

      className,
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // RENDER
    // ======================================

    return (
      <div
        className={[
          "flex min-w-0 flex-col gap-1.5",

          fullWidth ? "w-full" : "w-fit",

          containerClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Select label */}

        {label && (
          <label
            htmlFor={selectId}
            className="text-sm font-medium text-[#0D0D0D]"
          >
            {label}

            {required && (
              <span aria-hidden="true" className="ml-1 text-[#800020]">
                *
              </span>
            )}
          </label>
        )}

        {/* Select wrapper */}

        <div className="relative">
          {/* Left icon */}

          {leftIcon && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#800020]"
            >
              {leftIcon}
            </span>
          )}

          {/* Native select field */}

          <select
            {...props}
            ref={ref}
            id={selectId}
            disabled={isDisabled}
            required={required}
            value={value}
            defaultValue={
              value === undefined
                ? (defaultValue ?? (placeholder ? "" : undefined))
                : undefined
            }
            aria-busy={loading || undefined}
            aria-invalid={error ? true : ariaInvalid}
            aria-describedby={describedBy || undefined}
            className={selectClasses}
          >
            {/* Placeholder */}

            {placeholder && (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            )}

            {/* Loading option */}

            {loading &&
              options.length === 0 &&
              optionGroups.length === 0 &&
              !children && (
                <option value="" disabled>
                  Loading options...
                </option>
              )}

            {/* Normal options */}

            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}

            {/* Grouped options */}

            {optionGroups.map((group) => (
              <optgroup
                key={group.label}
                label={group.label}
                disabled={group.disabled}
              >
                {group.options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}

            {/* Custom options */}

            {children}
          </select>

          {/* Dropdown icon */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-500"
          >
            {loading ? (
              <Loader2
                size={18}
                className="animate-spin text-[#800020] motion-reduce:animate-none"
              />
            ) : (
              <ChevronDown size={18} strokeWidth={1.8} />
            )}
          </span>
        </div>

        {/* Validation error */}

        {error && (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-xs leading-relaxed text-red-600"
          >
            <AlertCircle
              size={14}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <span>{error}</span>
          </p>
        )}

        {/* Helper text */}

        {!error && helperText && (
          <p id={helperId} className="text-xs leading-relaxed text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";

// ==========================================
// EXPORTS
// ==========================================

export { Select };

export default Select;
