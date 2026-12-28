"use client";

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { AlertCircle } from "lucide-react";

// ==========================================
// RADIO BUTTON TYPES
// ==========================================

export type RadioButtonSize = "sm" | "md" | "lg";

export type RadioButtonVariant = "default" | "card";

export interface RadioButtonProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> {
  label?: ReactNode;

  description?: string;

  error?: string;

  radioSize?: RadioButtonSize;

  variant?: RadioButtonVariant;

  icon?: ReactNode;

  fullWidth?: boolean;

  containerClassName?: string;
}

// ==========================================
// RADIO BUTTON SIZES
// ==========================================

const sizeStyles: Record<RadioButtonSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

const dotStyles: Record<RadioButtonSize, string> = {
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3",
};

// ==========================================
// RADIO BUTTON COMPONENT
// ==========================================

const RadioButton = forwardRef<
  HTMLInputElement,
  RadioButtonProps
>(
  (
    {
      id,

      label,

      description,

      error,

      radioSize = "md",

      variant = "default",

      icon,

      fullWidth = false,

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
    // IDENTIFIERS
    // ======================================

    const generatedId = useId();

    const radioId = id ?? generatedId;

    const descriptionId = `${radioId}-description`;

    const errorId = `${radioId}-error`;

    const isCard = variant === "card";

    // ======================================
    // VALIDATION STATE
    // ======================================

    const isInvalid =
      Boolean(error) ||
      ariaInvalid === true ||
      ariaInvalid === "true" ||
      ariaInvalid === "grammar" ||
      ariaInvalid === "spelling";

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
    // RADIO BUTTON STYLES
    // ======================================

    const radioStyles = [
      "peer",

      "block shrink-0",

      "appearance-none",

      "rounded-full border",

      "bg-white",

      "cursor-pointer",

      "transition-all duration-200",

      "checked:border-[#800020]",

      "focus-visible:outline-none",

      "focus-visible:ring-2",

      "focus-visible:ring-[#D4A64E]",

      "focus-visible:ring-offset-2",

      "disabled:cursor-not-allowed",

      "disabled:opacity-50",

      "motion-reduce:transition-none",

      sizeStyles[radioSize],

      isInvalid
        ? "border-red-500"
        : `
          border-[#B9B1A8]
          enabled:hover:border-[#800020]
        `,

      className,
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // WRAPPER STYLES
    // ======================================

    const wrapperStyles = [
      "flex items-start gap-3",

      "transition-all duration-200",

      "motion-reduce:transition-none",

      disabled
        ? "cursor-not-allowed opacity-60"
        : "cursor-pointer",

      isCard
        ? `
          rounded-lg border
          bg-white p-4
          has-[:checked]:border-[#800020]
          has-[:checked]:bg-[#800020]/5
        `
        : "",

      isCard
        ? isInvalid
          ? "border-red-500"
          : "border-[#DED9D3]"
        : "",

      isCard && !disabled
        ? "hover:border-[#800020]"
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    // ======================================
    // COMPONENT RENDER
    // ======================================

    return (
      <div
        data-invalid={isInvalid || undefined}
        className={[
          "flex flex-col gap-1.5",

          fullWidth ? "w-full" : "w-fit",

          containerClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <label
          htmlFor={radioId}
          className={wrapperStyles}
        >
          {/* ==================================
              RADIO BUTTON WRAPPER
          ================================== */}

          <span className="relative mt-0.5 shrink-0">
            {/* Native radio input */}

            <input
              {...props}
              ref={ref}
              id={radioId}
              type="radio"
              disabled={disabled}
              required={required}
              aria-describedby={
                describedBy || undefined
              }
              className={radioStyles}
            />

            {/* Selected indicator */}

            <span
              aria-hidden="true"
              className={[
                "pointer-events-none",

                "absolute left-1/2 top-1/2",

                "-translate-x-1/2",

                "-translate-y-1/2",

                "rounded-full bg-[#800020]",

                "scale-0",

                "transition-transform duration-200",

                "peer-checked:scale-100",

                "peer-disabled:opacity-50",

                "motion-reduce:transition-none",

                dotStyles[radioSize],
              ].join(" ")}
            />
          </span>

          {/* ==================================
              LABEL AND DESCRIPTION
          ================================== */}

          {(label || description) && (
            <span className="min-w-0 flex-1">
              {/* Radio label */}

              {label && (
                <span
                  className={[
                    "block text-sm font-medium",

                    "leading-relaxed",

                    disabled
                      ? "text-gray-500"
                      : "text-[#0D0D0D]",
                  ].join(" ")}
                >
                  {label}

                  {/* Required indicator */}

                  {required && (
                    <span
                      aria-hidden="true"
                      className="ml-1 text-[#800020]"
                    >
                      *
                    </span>
                  )}
                </span>
              )}

              {/* Radio description */}

              {description && (
                <span
                  id={descriptionId}
                  className="mt-1 block text-xs leading-relaxed text-gray-500"
                >
                  {description}
                </span>
              )}
            </span>
          )}

          {/* ==================================
              OPTIONAL ICON
          ================================== */}

          {icon && (
            <span
              aria-hidden="true"
              className="ml-auto flex shrink-0 items-center text-[#800020]"
            >
              {icon}
            </span>
          )}
        </label>

        {/* ==================================
            VALIDATION ERROR
        ================================== */}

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

// ==========================================
// DISPLAY NAME
// ==========================================

RadioButton.displayName = "RadioButton";

// ==========================================
// EXPORTS
// ==========================================

export { RadioButton };

export default RadioButton;