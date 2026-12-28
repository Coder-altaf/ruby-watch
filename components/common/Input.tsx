"use client";

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { Eye, EyeOff, AlertCircle } from "lucide-react";

// ==========================================
// INPUT TYPES
// ==========================================

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  label?: string;
  error?: string;
  helperText?: string;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;

  inputSize?: InputSize;
  fullWidth?: boolean;

  containerClassName?: string;
  showPasswordToggle?: boolean;
}

// ==========================================
// INPUT SIZES
// ==========================================

const sizeStyles: Record<InputSize, string> = {
  sm: "h-9 text-xs",
  md: "h-11 text-sm",
  lg: "h-12 text-base",
};

// ==========================================
// INPUT COMPONENT
// ==========================================

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      error,
      helperText,

      leftIcon,
      rightIcon,

      inputSize = "md",
      fullWidth = true,

      containerClassName = "",
      className = "",

      type = "text",
      disabled = false,
      required = false,

      showPasswordToggle = true,

      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,

      ...props
    },
    ref,
  ) => {
    // ======================================
    // STATE & IDENTIFIERS
    // ======================================

    const generatedId = useId();

    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";

    const hasPasswordToggle = isPassword && showPasswordToggle;

    const hasRightIcon = Boolean(rightIcon) || hasPasswordToggle;

    const inputType = hasPasswordToggle && showPassword ? "text" : type;

    const describedBy = [
      ariaDescribedBy,
      error ? errorId : "",
      !error && helperText ? helperId : "",
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // INPUT STYLES
    // ======================================

    const inputClasses = [
      "block w-full min-w-0",
      "rounded-md border",
      "bg-white text-[#0D0D0D]",
      "placeholder:text-[#9B9690]",
      "outline-none",
      "transition-all duration-200",
      "focus:ring-2",
      "disabled:cursor-not-allowed",
      "disabled:bg-[#F0EDE9]",
      "disabled:text-gray-500",
      "read-only:bg-[#F8F6F3]",
      "motion-reduce:transition-none",

      sizeStyles[inputSize],

      leftIcon ? "pl-11" : "pl-4",

      hasRightIcon ? "pr-11" : "pr-4",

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
        {/* Label */}

        {label && (
          <label
            htmlFor={inputId}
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

        {/* Input wrapper */}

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

          {/* Input field */}

          <input
            {...props}
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            required={required}
            aria-invalid={error ? true : ariaInvalid}
            aria-describedby={describedBy || undefined}
            className={inputClasses}
          />

          {/* Password toggle */}

          {hasPasswordToggle ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((previous) => !previous)}
              className="
                absolute inset-y-0 right-3
                flex items-center justify-center
                rounded-sm px-1
                text-gray-500
                transition-colors
                hover:text-[#800020]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          ) : (
            rightIcon && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-500"
              >
                {rightIcon}
              </span>
            )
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

Input.displayName = "Input";

// ==========================================
// EXPORTS
// ==========================================

export { Input };

export default Input;
