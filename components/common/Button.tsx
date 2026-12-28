"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { Loader2 } from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "gold"
  | "outline"
  | "ghost"
  | "danger"
  | "link";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;

  loading?: boolean;
  loadingText?: string;

  fullWidth?: boolean;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

// ==========================================
// BASE STYLES
// ==========================================

const baseStyles = `
  relative
  inline-flex
  items-center
  justify-center
  gap-2
  whitespace-nowrap
  rounded-md
  font-medium
  tracking-wide
  select-none
  cursor-pointer
  transition-all
  duration-200
  ease-in-out
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[#D4A64E]
  focus-visible:ring-offset-2
  enabled:active:scale-[0.98]
  disabled:cursor-not-allowed
  disabled:opacity-50
  motion-reduce:transition-none
  motion-reduce:transform-none
`;

// ==========================================
// BUTTON VARIANTS
// ==========================================

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    border border-[#800020]
    bg-[#800020]
    text-white
    enabled:hover:bg-[#590016]
    enabled:hover:border-[#590016]
  `,

  secondary: `
    border border-[#0D0D0D]
    bg-[#0D0D0D]
    text-white
    enabled:hover:bg-[#292929]
    enabled:hover:border-[#292929]
  `,

  gold: `
    border border-[#D4A64E]
    bg-[#D4A64E]
    text-[#0D0D0D]
    enabled:hover:bg-[#BF913B]
    enabled:hover:border-[#BF913B]
  `,

  outline: `
    border border-[#800020]
    bg-transparent
    text-[#800020]
    enabled:hover:bg-[#800020]
    enabled:hover:text-white
  `,

  ghost: `
    border border-transparent
    bg-transparent
    text-[#800020]
    enabled:hover:bg-[#800020]/5
  `,

  danger: `
    border border-red-600
    bg-red-600
    text-white
    enabled:hover:bg-red-700
    enabled:hover:border-red-700
  `,

  link: `
    border border-transparent
    bg-transparent
    text-[#800020]
    underline-offset-4
    enabled:hover:underline
  `,
};

// ==========================================
// BUTTON SIZES
// ==========================================

const sizeStyles: Record<ButtonSize, string> = {
  xs: "h-8 px-3 text-xs",

  sm: "h-9 px-4 text-xs",

  md: "h-11 px-5 text-sm",

  lg: "h-12 px-7 text-sm",

  xl: "h-14 px-9 text-base",

  icon: "h-11 w-11 shrink-0 p-0",
};

// ==========================================
// BUTTON COMPONENT
// ==========================================

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,

      variant = "primary",

      size = "md",

      loading = false,

      loadingText,

      fullWidth = false,

      leftIcon,

      rightIcon,

      disabled = false,

      className = "",

      type = "button",

      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    const buttonClasses = [
      baseStyles,

      variantStyles[variant],

      sizeStyles[size],

      fullWidth ? "w-full" : "",

      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={buttonClasses}
      >
        {/* Loading spinner */}

        {loading && (
          <Loader2
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 animate-spin motion-reduce:animate-none"
          />
        )}

        {/* Left icon */}

        {!loading && leftIcon && (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center"
          >
            {leftIcon}
          </span>
        )}

        {/* Button content */}

        {loading && loadingText ? loadingText : children}

        {/* Right icon */}

        {!loading && rightIcon && (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center"
          >
            {rightIcon}
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

// ==========================================
// EXPORTS
// ==========================================

export { Button };

export default Button;
