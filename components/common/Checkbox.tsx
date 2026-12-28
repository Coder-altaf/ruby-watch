"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useImperativeHandle,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { Check, Minus, AlertCircle } from "lucide-react";

// ==========================================
// CHECKBOX TYPES
// ==========================================

export type CheckboxSize = "sm" | "md" | "lg";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> {
  label?: ReactNode;

  description?: string;

  error?: string;

  checkboxSize?: CheckboxSize;

  indeterminate?: boolean;

  containerClassName?: string;
}

// ==========================================
// CHECKBOX SIZES
// ==========================================

const sizeStyles: Record<CheckboxSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

const iconSizes: Record<CheckboxSize, number> = {
  sm: 12,
  md: 15,
  lg: 18,
};

// ==========================================
// CHECKBOX COMPONENT
// ==========================================

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      id,

      label,

      description,

      error,

      checkboxSize = "md",

      indeterminate = false,

      disabled = false,

      required = false,

      className = "",

      containerClassName = "",

      "aria-describedby": ariaDescribedBy,

      "aria-invalid": ariaInvalid,

      ...props
    },
    ref,
  ) => {
    // ======================================
    // IDENTIFIERS & REFERENCES
    // ======================================

    const generatedId = useId();

    const checkboxId = id ?? generatedId;

    const descriptionId = `${checkboxId}-description`;

    const errorId = `${checkboxId}-error`;

    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => inputRef.current!, []);

    // ======================================
    // INDETERMINATE STATE
    // ======================================

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate, props.checked]);

    // ======================================
    // ACCESSIBILITY
    // ======================================

    const describedBy = [
      ariaDescribedBy,

      description ? descriptionId : "",

      error ? errorId : "",
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // CHECKBOX STYLES
    // ======================================

    const checkboxStyles = [
      "peer",
      "block shrink-0",
      "appearance-none",
      "rounded-[4px] border",
      "bg-white",
      "cursor-pointer",
      "transition-all duration-200",

      "checked:border-[#800020]",
      "checked:bg-[#800020]",

      "indeterminate:border-[#800020]",
      "indeterminate:bg-[#800020]",

      "focus-visible:outline-none",
      "focus-visible:ring-2",
      "focus-visible:ring-[#D4A64E]",
      "focus-visible:ring-offset-2",

      "disabled:cursor-not-allowed",
      "disabled:opacity-50",

      "motion-reduce:transition-none",

      sizeStyles[checkboxSize],

      error
        ? "border-red-500"
        : "border-[#B9B1A8] enabled:hover:border-[#800020]",

      className,
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // RENDER
    // ======================================

    return (
      <div
        className={["flex flex-col gap-1.5", containerClassName]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox wrapper */}

          <div className="relative mt-0.5 shrink-0">
            {/* Native checkbox */}

            <input
              {...props}
              ref={inputRef}
              id={checkboxId}
              type="checkbox"
              disabled={disabled}
              required={required}
              aria-invalid={error ? true : ariaInvalid}
              aria-describedby={describedBy || undefined}
              className={checkboxStyles}
            />

            {/* Checked icon */}

            <Check
              size={iconSizes[checkboxSize]}
              strokeWidth={3}
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-1/2 top-1/2
                hidden
                -translate-x-1/2
                -translate-y-1/2
                text-white
                peer-checked:block
                peer-indeterminate:hidden
                peer-disabled:opacity-60
              "
            />

            {/* Indeterminate icon */}

            <Minus
              size={iconSizes[checkboxSize]}
              strokeWidth={3}
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-1/2 top-1/2
                hidden
                -translate-x-1/2
                -translate-y-1/2
                text-white
                peer-indeterminate:block
                peer-disabled:opacity-60
              "
            />
          </div>

          {/* Label & description */}

          {(label || description) && (
            <div className="min-w-0 flex-1">
              {label && (
                <label
                  htmlFor={checkboxId}
                  className={[
                    "block text-sm font-medium",
                    "leading-relaxed",

                    disabled
                      ? "cursor-not-allowed text-gray-400"
                      : "cursor-pointer text-[#0D0D0D]",
                  ].join(" ")}
                >
                  {label}

                  {required && (
                    <span aria-hidden="true" className="ml-1 text-[#800020]">
                      *
                    </span>
                  )}
                </label>
              )}

              {description && (
                <p
                  id={descriptionId}
                  className="mt-1 text-xs leading-relaxed text-gray-500"
                >
                  {description}
                </p>
              )}
            </div>
          )}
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
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

// ==========================================
// EXPORTS
// ==========================================

export { Checkbox };

export default Checkbox;
