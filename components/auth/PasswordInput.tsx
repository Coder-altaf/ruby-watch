
"use client";

import {
  useId,
  useState,
  type ComponentProps,
} from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

interface PasswordInputProps
  extends Omit<ComponentProps<"input">, "type"> {
  label?: string;
  error?: string;
}

// ==========================================
// PASSWORD INPUT
// ==========================================

export default function PasswordInput({
  label = "Password",
  error,
  id,
  className = "",
  disabled,
  "aria-describedby": describedBy,
  ...props
}: PasswordInputProps) {

  const [visible, setVisible] = useState(false);

  const generatedId = useId();

  const inputId = id || generatedId;

  const errorId = `${inputId}-error`;

  const descriptionIds = [
    describedBy,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="min-w-0 space-y-1.5">

      {/* LABEL */}

      <label
        htmlFor={inputId}
        className="block text-xs font-semibold text-[#333333]"
      >
        {label}

        {props.required && (
          <span className="ml-0.5 text-[#800020]">
            *
          </span>
        )}
      </label>

      {/* INPUT WRAPPER */}

      <div className="relative min-w-0">

        {/* LOCK ICON */}

        <div className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center">

          <LockKeyhole
            size={15}
            strokeWidth={1.8}
            className={
              error
                ? "text-red-500"
                : "text-[#800020]"
            }
          />

        </div>

        {/* PASSWORD FIELD */}

        <input
          {...props}
          id={inputId}
          disabled={disabled}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionIds}
          className={`
            h-11
            w-full
            min-w-0
            rounded-lg
            border
            bg-[#FAF8F5]
            pl-9
            pr-11
            text-base
            text-[#333333]
            outline-none
            transition-colors
            placeholder:text-[#999999]
            focus:bg-white
            focus:ring-2
            disabled:cursor-not-allowed
            disabled:opacity-60
            sm:text-sm
            ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-[#E4D9CA] focus:border-[#800020] focus:ring-[#800020]/10"
            }
            ${className}
          `}
        />

        {/* SHOW / HIDE PASSWORD */}

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            setVisible((previous) => !previous)
          }
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
          aria-controls={inputId}
          className="
            absolute
            inset-y-0
            right-0
            flex
            w-11
            items-center
            justify-center
            rounded-r-lg
            text-[#777777]
            transition-colors
            hover:text-[#800020]
            focus-visible:outline-2
            focus-visible:outline-[#800020]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >

          {visible ? (
            <EyeOff size={17} strokeWidth={1.8} />
          ) : (
            <Eye size={17} strokeWidth={1.8} />
          )}

        </button>

      </div>

      {/* VALIDATION ERROR */}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1 text-[11px] leading-relaxed text-red-600"
        >

          <AlertCircle
            size={12}
            className="mt-0.5 shrink-0"
          />

          <span className="min-w-0 break-words">
            {error}
          </span>

        </p>
      )}

    </div>
  );
}
