
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  Loader2,
  AlertCircle,
  UserPlus,
  UserRound,
  Mail,
  Phone,
  Info,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import PasswordInput from "./PasswordInput";

import { useAppDispatch } from "@/store/hooks";

import {
  authStart,
  registerSuccess,
  authFailure,
} from "@/store/slices/authSlice";

import {
  register,
  getCurrentUser,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateRegister,
  type ValidationErrors,
} from "@/lib/validations/auth.schema";

import { isLocalMode } from "@/config/dataSource";

import type { RegisterPayload } from "@/types/auth";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm: RegisterPayload = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

// ==========================================
// SHARED INPUT STYLES
// ==========================================

const inputClass = `
  h-11
  w-full
  min-w-0
  rounded-lg
  border
  bg-[#FAF8F5]
  pl-9
  pr-3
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
`;

const labelClass =
  "block text-xs font-semibold text-[#333333]";

const primaryButtonClass = `
  flex
  min-h-11
  w-full
  items-center
  justify-center
  gap-2
  rounded-lg
  bg-[#800020]
  px-4
  py-2.5
  text-sm
  font-semibold
  text-white
  transition-colors
  hover:bg-[#590016]
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#800020]
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

function getInputBorder(error?: string) {
  return error
    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
    : "border-[#E4D9CA] focus:border-[#800020] focus:ring-[#800020]/10";
}

// ==========================================
// FIELD ERROR COMPONENT
// ==========================================

function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="flex min-w-0 items-start gap-1 text-[11px] leading-relaxed text-red-600"
    >
      <AlertCircle
        size={12}
        className="mt-0.5 shrink-0"
      />

      <span className="min-w-0 break-words">
        {message}
      </span>
    </p>
  );
}

// ==========================================
// REGISTER FORM
// ==========================================

export default function RegisterForm() {

  const router = useRouter();

  const dispatch = useAppDispatch();

  const submitting = useRef(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] =
    useState<RegisterPayload>(initialForm);

  const [errors, setErrors] =
    useState<ValidationErrors<RegisterPayload>>({});

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  function updateField<K extends keyof RegisterPayload>(
    key: K,
    value: RegisterPayload[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };

      delete next[key];

      if (key === "password") {
        delete next.confirmPassword;
      }

      return next;
    });

    setError("");
  }

  // ========================================
  // REGISTER SUBMISSION
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting.current || success) return;

    setError("");

    const payload: RegisterPayload = {
      ...form,

      firstName: form.firstName.trim(),

      lastName: form.lastName.trim(),

      email: form.email.trim().toLowerCase(),

      phone: form.phone?.trim() || undefined,
    };

    // Validate all fields.

    const validation = validateRegister(payload);

    setErrors(validation);

    if (Object.keys(validation).length) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    dispatch(authStart());

    try {

      // Register through Local Mode
      // or the configured backend API.

      await register(payload);

      // Remove passwords from form state
      // after successful registration.

      setForm({
        ...initialForm,
      });

      try {

        // Verify the actual authenticated session.

        const user = await getCurrentUser();

        if (!user?.isActive) {

          dispatch(registerSuccess(user));

          setSuccess(
            "Account created successfully. Account activation is pending."
          );

          return;
        }

        // Update Redux authentication.
        // Persistence is managed by the store.

        dispatch(registerSuccess(user));

        // Redirect authenticated customer.

        router.replace("/account");

      } catch {

        // Account was created but an authenticated
        // session could not be established.

        dispatch(
          authFailure("Please sign in to continue.")
        );

        setSuccess(
          "Account created successfully. Please sign in to continue."
        );
      }

    } catch (err) {

      const message = getAuthErrorMessage(err);

      setError(message);

      dispatch(authFailure(message));

    } finally {

      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // REGISTRATION SUCCESS SCREEN
  // ========================================

  if (success) {
    return (
      <div className="min-w-0 space-y-4">

        <div
          role="status"
          className="rounded-xl border border-green-100 bg-green-50 p-4 text-center"
        >

          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">

            <CheckCircle2 size={24} />

          </div>

          <h2 className="text-base font-bold text-green-800">
            Account Created
          </h2>

          <p className="mt-1.5 text-xs leading-relaxed text-green-700">
            {success}
          </p>

        </div>

        <Link
          href="/login"
          className={primaryButtonClass}
        >

          Continue to Login

          <ArrowRight size={16} />

        </Link>

      </div>
    );
  }

  // ========================================
  // REGISTER FORM UI
  // ========================================

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      className="min-w-0 space-y-3"
    >

      {/* GENERAL ERROR */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs leading-relaxed text-red-700"
        >

          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
          />

          <span className="min-w-0 break-words">
            {error}
          </span>

        </div>
      )}

      {/* FIRST NAME & LAST NAME */}

      <div className="grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2">

        {(["firstName", "lastName"] as const).map(
          (field) => {

            const isFirstName =
              field === "firstName";

            const fieldId = `register-${field}`;

            return (
              <div
                key={field}
                className="min-w-0 space-y-1.5"
              >

                <label
                  htmlFor={fieldId}
                  className={labelClass}
                >

                  {isFirstName
                    ? "First Name"
                    : "Last Name"}

                  <span className="ml-0.5 text-[#800020]">
                    *
                  </span>

                </label>

                <div className="relative min-w-0">

                  <div className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center">

                    <UserRound
                      size={15}
                      strokeWidth={1.8}
                      className={
                        errors[field]
                          ? "text-red-500"
                          : "text-[#800020]"
                      }
                    />

                  </div>

                  <input
                    id={fieldId}
                    name={field}
                    type="text"
                    value={form[field]}
                    disabled={loading}
                    required
                    maxLength={50}
                    autoComplete={
                      isFirstName
                        ? "given-name"
                        : "family-name"
                    }
                    placeholder={
                      isFirstName
                        ? "First name"
                        : "Last name"
                    }
                    aria-invalid={Boolean(errors[field])}
                    aria-describedby={
                      errors[field]
                        ? `${fieldId}-error`
                        : undefined
                    }
                    onChange={(event) =>
                      updateField(
                        field,
                        event.target.value
                      )
                    }
                    className={`
                      ${inputClass}
                      ${getInputBorder(errors[field])}
                    `}
                  />

                </div>

                <FieldError
                  id={`${fieldId}-error`}
                  message={errors[field]}
                />

              </div>
            );
          }
        )}

      </div>

      {/* EMAIL ADDRESS */}

      <div className="min-w-0 space-y-1.5">

        <label
          htmlFor="register-email"
          className={labelClass}
        >

          Email Address

          <span className="ml-0.5 text-[#800020]">
            *
          </span>

        </label>

        <div className="relative min-w-0">

          <div className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center">

            <Mail
              size={15}
              strokeWidth={1.8}
              className={
                errors.email
                  ? "text-red-500"
                  : "text-[#800020]"
              }
            />

          </div>

          <input
            id="register-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter your email"
            value={form.email}
            disabled={loading}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email
                ? "register-email-error"
                : undefined
            }
            onChange={(event) =>
              updateField(
                "email",
                event.target.value
              )
            }
            className={`
              ${inputClass}
              ${getInputBorder(errors.email)}
            `}
          />

        </div>

        <FieldError
          id="register-email-error"
          message={errors.email}
        />

      </div>

      {/* MOBILE NUMBER */}

      <div className="min-w-0 space-y-1.5">

        <label
          htmlFor="register-phone"
          className={labelClass}
        >

          Mobile Number

          <span className="ml-1 font-normal text-[#777777]">
            (Optional)
          </span>

        </label>

        <div
          className={`
            flex
            h-11
            min-w-0
            overflow-hidden
            rounded-lg
            border
            bg-[#FAF8F5]
            transition-colors
            focus-within:bg-white
            focus-within:ring-2
            ${
              errors.phone
                ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100"
                : "border-[#E4D9CA] focus-within:border-[#800020] focus-within:ring-[#800020]/10"
            }
          `}
        >

          {/* COUNTRY CODE */}

          <div className="flex shrink-0 items-center gap-1.5 border-r border-[#E4D9CA] bg-[#F5F1EC] px-2.5 text-xs font-medium text-[#333333]">

            <Phone
              size={13}
              className="text-[#800020]"
            />

            +91

          </div>

          {/* PHONE INPUT */}

          <input
            id="register-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={form.phone ?? ""}
            disabled={loading}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone
                ? "register-phone-error"
                : undefined
            }
            onChange={(event) =>
              updateField(
                "phone",
                event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 10)
              )
            }
            className="
              h-full
              w-0
              min-w-0
              flex-1
              bg-transparent
              px-2.5
              text-base
              text-[#333333]
              outline-none
              placeholder:text-[#999999]
              disabled:cursor-not-allowed
              disabled:opacity-60
              sm:text-sm
            "
          />

        </div>

        <FieldError
          id="register-phone-error"
          message={errors.phone}
        />

      </div>

      {/* PASSWORD */}

      <div className="min-w-0 space-y-1">

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create password"
          value={form.password}
          error={errors.password}
          disabled={loading}
          required
          minLength={8}
          maxLength={128}
          aria-describedby="register-password-hint"
          onChange={(event) =>
            updateField(
              "password",
              event.target.value
            )
          }
        />

        <p
          id="register-password-hint"
          className="text-[10px] leading-relaxed text-[#777777]"
        >
          Use at least 8 characters.
        </p>

      </div>

      {/* CONFIRM PASSWORD */}

      <PasswordInput
        id="confirm-password"
        name="confirmPassword"
        label="Confirm Password"
        autoComplete="new-password"
        placeholder="Confirm your password"
        value={form.confirmPassword}
        error={errors.confirmPassword}
        disabled={loading}
        required
        maxLength={128}
        onChange={(event) =>
          updateField(
            "confirmPassword",
            event.target.value
          )
        }
      />

      {/* TERMS AND CONDITIONS */}

      <div className="min-w-0 space-y-1.5">

        <div className="flex items-start gap-2 rounded-lg border border-[#E9E1D9] bg-[#FAF8F5] p-2.5">

          <input
            id="register-terms"
            name="acceptTerms"
            type="checkbox"
            checked={form.acceptTerms}
            disabled={loading}
            required
            aria-invalid={Boolean(errors.acceptTerms)}
            aria-describedby={
              errors.acceptTerms
                ? "register-terms-error"
                : undefined
            }
            onChange={(event) =>
              updateField(
                "acceptTerms",
                event.target.checked
              )
            }
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#800020]"
          />

          <div className="min-w-0 text-[11px] leading-relaxed text-[#6B625C]">

            <label
              htmlFor="register-terms"
              className="cursor-pointer"
            >
              I agree to the
            </label>

            {" "}

            <Link
              href="/terms-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#800020] hover:underline"
            >
              Terms & Conditions
            </Link>

            {" "}and{" "}

            <Link
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#800020] hover:underline"
            >
              Privacy Policy.
            </Link>

          </div>

        </div>

        <FieldError
          id="register-terms-error"
          message={errors.acceptTerms}
        />

      </div>

      {/* REGISTER BUTTON */}

      <button
        type="submit"
        disabled={loading}
        className={primaryButtonClass}
      >

        {loading ? (

          <>
            <Loader2
              size={16}
              className="animate-spin"
            />

            Creating Account...
          </>

        ) : (

          <>
            <UserPlus size={16} />

            Create Account

            <ArrowRight size={15} />
          </>

        )}

      </button>

      {/* LOGIN LINK */}

      <div className="border-t border-[#E9E1D9] pt-3">

        <p className="text-center text-xs leading-relaxed text-[#777777]">

          Already have an account?

          {" "}

          <Link
            href="/login"
            className="inline-flex min-h-8 items-center font-semibold text-[#800020] hover:underline"
          >
            Sign In
          </Link>

        </p>

      </div>

      {/* LOCAL MODE NOTICE */}

      {isLocalMode && (
        <div className="flex items-start gap-1.5 rounded-md bg-[#F5F1EC] p-2 text-[10px] leading-relaxed text-[#6B625C]">

          <Info
            size={13}
            className="mt-0.5 shrink-0 text-[#9C762A]"
          />

          <span>
            Demo mode. Your account is stored on this
            device. Please use test details and a
            test password only.
          </span>

        </div>
      )}

    </form>
  );
}
