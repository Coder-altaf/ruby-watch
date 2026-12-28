
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  Mail,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Info,
  Send,
} from "lucide-react";

import {
  forgotPassword,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateForgotPassword,
} from "@/lib/validations/auth.schema";

import { isLocalMode } from "@/config/dataSource";

// ==========================================
// SHARED BUTTON STYLES
// ==========================================

const primaryButtonClass = `
  flex
  min-h-11
  w-full
  items-center
  justify-center
  gap-2
  rounded-lg
  bg-[#800020]
  px-3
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

// ==========================================
// FORGOT PASSWORD FORM
// ==========================================

export default function ForgotPasswordForm() {

  const submitting = useRef(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [email, setEmail] = useState("");

  const [fieldError, setFieldError] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [submittedEmail, setSubmittedEmail] =
    useState("");

  const [loading, setLoading] = useState(false);

  // ========================================
  // EMAIL CHANGE
  // ========================================

  function handleEmailChange(value: string) {

    setEmail(value);

    setFieldError("");

    setError("");
  }

  // ========================================
  // RESET REQUEST
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (submitting.current || success) {
      return;
    }

    setError("");

    setFieldError("");

    const normalizedEmail =
      email.trim().toLowerCase();

    // ======================================
    // VALIDATE EMAIL
    // ======================================

    const errors = validateForgotPassword({
      email: normalizedEmail,
    });

    if (errors.email) {

      setFieldError(errors.email);

      return;
    }

    // ======================================
    // LOCAL MODE PROTECTION
    // ======================================

    if (isLocalMode) {

      setError(
        "Password reset by email is unavailable in demo mode. A connected backend is required."
      );

      return;
    }

    // ======================================
    // SEND API REQUEST
    // ======================================

    submitting.current = true;

    setLoading(true);

    try {

      await forgotPassword({
        email: normalizedEmail,
      });

      setSubmittedEmail(normalizedEmail);

      setSuccess(
        "If an account exists for this email, you will receive password reset instructions."
      );

    } catch (err) {

      setError(getAuthErrorMessage(err));

    } finally {

      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // TRY ANOTHER REQUEST
  // ========================================

  function handleTryAgain() {

    setSuccess("");

    setSubmittedEmail("");

    setEmail("");

    setFieldError("");

    setError("");
  }

  // ========================================
  // SUCCESS SCREEN
  // ========================================

  if (success) {
    return (
      <div className="min-w-0 space-y-3.5 text-center">

        {/* SUCCESS MESSAGE */}

        <div
          role="status"
          className="rounded-xl border border-green-100 bg-green-50 p-4"
        >

          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-100">

            <CheckCircle2
              size={24}
              className="text-green-700"
            />

          </div>

          <h2 className="text-base font-bold text-green-800">
            Check Your Email
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-green-700">
            {success}
          </p>

          <p className="mt-2 break-all text-xs font-semibold text-[#800020]">
            {submittedEmail}
          </p>

        </div>

        {/* SPAM FOLDER NOTICE */}

        <div className="flex items-start gap-2 rounded-lg border border-[#E9E1D9] bg-[#FAF8F5] p-2.5 text-left">

          <Info
            size={15}
            className="mt-0.5 shrink-0 text-[#9C762A]"
          />

          <p className="text-[11px] leading-relaxed text-[#6B625C]">
            Remember to check your spam or junk folder
            if you do not receive the email.
          </p>

        </div>

        {/* TRY AGAIN */}

        <button
          type="button"
          onClick={handleTryAgain}
          className="min-h-10 w-full rounded-lg border border-[#E4D9CA] px-3 text-xs font-semibold text-[#800020] transition-colors hover:bg-[#F8F0F2]"
        >
          Try Another Request
        </button>

        {/* BACK TO LOGIN */}

        <Link
          href="/login"
          className={primaryButtonClass}
        >

          <ArrowLeft size={15} />

          Back to Login

        </Link>

      </div>
    );
  }

  // ========================================
  // FORGOT PASSWORD FORM UI
  // ========================================

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      className="min-w-0 space-y-3.5"
    >

      {/* LOCAL MODE NOTICE */}

      {isLocalMode && (
        <div
          id="forgot-local-notice"
          className="flex items-start gap-2 rounded-lg border border-[#E4D9CA] bg-[#FAF8F5] p-2.5"
        >

          <Info
            size={15}
            className="mt-0.5 shrink-0 text-[#9C762A]"
          />

          <div className="min-w-0">

            <p className="text-xs font-semibold text-[#800020]">
              Demo Mode
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-[#6B625C]">
              Email password recovery requires a
              connected backend. Reset emails cannot
              be sent in Local Mode.
            </p>

          </div>

        </div>
      )}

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

      {/* EMAIL FIELD */}

      <div className="min-w-0 space-y-1.5">

        <label
          htmlFor="forgot-email"
          className="block text-xs font-semibold text-[#333333]"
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
                fieldError
                  ? "text-red-500"
                  : "text-[#800020]"
              }
            />

          </div>

          <input
            id="forgot-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter registered email"
            value={email}
            disabled={loading || isLocalMode}
            required
            aria-invalid={Boolean(fieldError)}
            aria-describedby={
              fieldError
                ? "forgot-email-error"
                : isLocalMode
                  ? "forgot-local-notice"
                  : undefined
            }
            onChange={(event) =>
              handleEmailChange(event.target.value)
            }
            className={`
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
              ${
                fieldError
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-[#E4D9CA] focus:border-[#800020] focus:ring-[#800020]/10"
              }
            `}
          />

        </div>

        {/* EMAIL VALIDATION ERROR */}

        {fieldError && (
          <p
            id="forgot-email-error"
            role="alert"
            className="flex items-start gap-1 text-[11px] leading-relaxed text-red-600"
          >

            <AlertCircle
              size={12}
              className="mt-0.5 shrink-0"
            />

            <span className="min-w-0 break-words">
              {fieldError}
            </span>

          </p>
        )}

      </div>

      {/* SEND RESET LINK BUTTON */}

      <button
        type="submit"
        disabled={loading || isLocalMode}
        className={primaryButtonClass}
      >

        {loading ? (

          <>
            <Loader2
              size={16}
              className="animate-spin"
            />

            Sending Request...
          </>

        ) : (

          <>
            <Send size={15} />

            Send Reset Link

            <ArrowRight size={14} />
          </>

        )}

      </button>

      {/* BACK TO LOGIN */}

      <div className="border-t border-[#E9E1D9] pt-2">

        <Link
          href="/login"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#800020] transition-colors hover:bg-[#F8F0F2]"
        >

          <ArrowLeft size={14} />

          Back to Login

        </Link>

      </div>

    </form>
  );
}
