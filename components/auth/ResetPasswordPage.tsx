
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import { useSearchParams } from "next/navigation";

import {
  Crown,
  LockKeyhole,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Info,
  ShieldCheck,
} from "lucide-react";

import PasswordInput from "./PasswordInput";

import {
  resetPassword,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateResetPassword,
  type ValidationErrors,
} from "@/lib/validations/auth.schema";

import { isLocalMode } from "@/config/dataSource";

import type { ResetPasswordPayload } from "@/types/auth";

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

const secondaryButtonClass = `
  flex
  min-h-10
  w-full
  items-center
  justify-center
  gap-1.5
  rounded-lg
  px-3
  py-2
  text-xs
  font-semibold
  text-[#800020]
  transition-colors
  hover:bg-[#F8F0F2]
`;

// ==========================================
// RESET PASSWORD PAGE
// ==========================================

export default function ResetPasswordPage() {

  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";

  const hasToken = Boolean(token.trim());

  const submitting = useRef(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [errors, setErrors] =
    useState<ValidationErrors<ResetPasswordPayload>>({});

  const [error, setError] = useState("");

  const [success, setSuccess] = useState(false);

  const [loading, setLoading] = useState(false);

  // ========================================
  // PASSWORD CHANGE
  // ========================================

  function handlePasswordChange(value: string) {

    setPassword(value);

    setError("");

    setErrors((previous) => {

      const next = { ...previous };

      delete next.password;

      delete next.confirmPassword;

      return next;
    });
  }

  // ========================================
  // CONFIRM PASSWORD CHANGE
  // ========================================

  function handleConfirmPasswordChange(
    value: string
  ) {

    setConfirmPassword(value);

    setError("");

    setErrors((previous) => {

      const next = { ...previous };

      delete next.confirmPassword;

      return next;
    });
  }

  // ========================================
  // RESET PASSWORD SUBMISSION
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (submitting.current || success) {
      return;
    }

    setError("");

    // Local Mode does not support
    // email-based password recovery.

    if (isLocalMode) {

      setError(
        "Password recovery requires a connected backend."
      );

      return;
    }

    const payload: ResetPasswordPayload = {
      token,
      password,
      confirmPassword,
    };

    // ======================================
    // VALIDATE RESET PAYLOAD
    // ======================================

    const validation =
      validateResetPassword(payload);

    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {

      // Reset password using backend API.

      await resetPassword(payload);

      // Clear sensitive form data.

      setPassword("");

      setConfirmPassword("");

      setErrors({});

      setSuccess(true);

      // Remove reset token from current URL.

      window.history.replaceState(
        window.history.state,
        "",
        "/reset-password"
      );

    } catch (err) {

      setError(getAuthErrorMessage(err));

    } finally {

      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="min-w-0 bg-[#F5F1EC] px-3 py-5 sm:px-5 sm:py-8">

      <div className="mx-auto w-full max-w-[340px]">

        {/* BACK TO HOME */}

        <Link
          href="/"
          className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#6B625C] transition-colors hover:text-[#800020]"
        >

          <ArrowLeft size={14} />

          Back to Home

        </Link>

        {/* RESET PASSWORD CARD */}

        <div className="min-w-0 rounded-2xl border border-[#E4D9CA] bg-white shadow-sm">

          {/* PREMIUM ACCENT */}

          <div className="h-[3px] rounded-t-2xl bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]" />

          <div className="min-w-0 p-4 sm:p-5">

            {/* BRAND LOGO */}

            <div className="flex items-center justify-center gap-2">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#800020]">

                <Crown
                  size={21}
                  strokeWidth={1.7}
                  className="text-[#D4AF37]"
                />

              </div>

              <div className="min-w-0">

                <p className="text-lg font-bold leading-tight tracking-tight text-[#800020]">
                  Ruby Watch
                </p>

                <p className="mt-0.5 text-[8px] font-semibold tracking-[0.16em] text-[#9C762A]">
                  PREMIUM LIFESTYLE
                </p>

              </div>

            </div>

            {/* PAGE HEADER */}

            <div className="mb-5 mt-5 text-center">

              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E1D9] bg-[#F8F0F2]">

                <LockKeyhole
                  size={21}
                  strokeWidth={1.8}
                  className="text-[#800020]"
                />

              </div>

              <h1 className="text-xl font-bold tracking-tight text-[#333333]">
                Reset Password
              </h1>

              <p className="mt-1.5 text-xs leading-relaxed text-[#777777]">
                Secure your account with a new password.
              </p>

            </div>

            {/* ============================= */}
            {/* PASSWORD RESET SUCCESS        */}
            {/* ============================= */}

            {success ? (

              <div className="min-w-0 space-y-3.5">

                <div
                  role="status"
                  className="rounded-xl border border-green-100 bg-green-50 p-4 text-center"
                >

                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-100">

                    <CheckCircle2
                      size={25}
                      className="text-green-700"
                    />

                  </div>

                  <h2 className="text-base font-bold text-green-800">
                    Password Updated
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-green-700">
                    Your password has been reset
                    successfully. You can now sign in
                    using your new password.
                  </p>

                </div>

                <Link
                  href="/login"
                  className={primaryButtonClass}
                >

                  Continue to Login

                  <ArrowRight size={15} />

                </Link>

              </div>

            ) : isLocalMode ? (

              /* =========================== */
              /* LOCAL MODE NOTICE           */
              /* =========================== */

              <div className="min-w-0 space-y-3.5">

                <div className="rounded-xl border border-[#E4D9CA] bg-[#FAF8F5] p-4 text-center">

                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F1EC]">

                    <Info
                      size={23}
                      className="text-[#9C762A]"
                    />

                  </div>

                  <h2 className="text-sm font-bold text-[#800020]">
                    Password Recovery Unavailable
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-[#6B625C]">
                    Email-based password recovery is
                    unavailable in demo mode. A connected
                    backend is required.
                  </p>

                </div>

                <Link
                  href="/login"
                  className={primaryButtonClass}
                >

                  <ArrowLeft size={15} />

                  Back to Login

                </Link>

                <Link
                  href="/contact"
                  className={secondaryButtonClass}
                >
                  Contact Support
                </Link>

              </div>

            ) : !hasToken ? (

              /* =========================== */
              /* MISSING RESET TOKEN         */
              /* =========================== */

              <div className="min-w-0 space-y-3.5">

                <div
                  role="alert"
                  className="rounded-xl border border-red-100 bg-red-50 p-4 text-center"
                >

                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-100">

                    <AlertCircle
                      size={24}
                      className="text-red-600"
                    />

                  </div>

                  <h2 className="text-base font-bold text-red-800">
                    Invalid Reset Link
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-red-700">
                    The password reset token is missing.
                    Please request a new reset link.
                  </p>

                </div>

                <Link
                  href="/forgot-password"
                  className={primaryButtonClass}
                >

                  Request New Link

                  <ArrowRight size={15} />

                </Link>

                <Link
                  href="/login"
                  className={secondaryButtonClass}
                >

                  <ArrowLeft size={14} />

                  Back to Login

                </Link>

              </div>

            ) : (

              /* =========================== */
              /* RESET PASSWORD FORM         */
              /* =========================== */

              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={loading}
                className="min-w-0 space-y-3.5"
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

                {/* TOKEN ERROR */}

                {errors.token && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs leading-relaxed text-red-700"
                  >

                    <AlertCircle
                      size={15}
                      className="mt-0.5 shrink-0"
                    />

                    <span className="min-w-0 break-words">
                      {errors.token}
                    </span>

                  </div>
                )}

                {/* NEW PASSWORD */}

                <PasswordInput
                  id="reset-password"
                  name="password"
                  label="New Password"
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  value={password}
                  error={errors.password}
                  disabled={loading}
                  required
                  minLength={8}
                  maxLength={128}
                  aria-describedby="reset-password-hint"
                  onChange={(event) =>
                    handlePasswordChange(
                      event.target.value
                    )
                  }
                />

                {/* CONFIRM PASSWORD */}

                <PasswordInput
                  id="reset-confirm-password"
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  error={errors.confirmPassword}
                  disabled={loading}
                  required
                  maxLength={128}
                  onChange={(event) =>
                    handleConfirmPasswordChange(
                      event.target.value
                    )
                  }
                />

                {/* PASSWORD REQUIREMENTS */}

                <div
                  id="reset-password-hint"
                  className="flex items-start gap-2 rounded-lg border border-[#E9E1D9] bg-[#FAF8F5] p-2.5"
                >

                  <ShieldCheck
                    size={16}
                    className="mt-0.5 shrink-0 text-[#800020]"
                  />

                  <div className="min-w-0">

                    <p className="text-[11px] font-semibold text-[#333333]">
                      Password Requirements
                    </p>

                    <p className="mt-1 text-[11px] leading-relaxed text-[#6B625C]">
                      Use at least 8 characters and choose
                      a password that you do not use on
                      other websites.
                    </p>

                  </div>

                </div>

                {/* RESET PASSWORD BUTTON */}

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

                      Resetting Password...
                    </>

                  ) : (

                    <>
                      <LockKeyhole size={15} />

                      Reset Password

                      <ArrowRight size={14} />
                    </>

                  )}

                </button>

                {/* ADDITIONAL ACTIONS */}

                <div className="space-y-1 border-t border-[#E9E1D9] pt-2">

                  <Link
                    href="/forgot-password"
                    className={secondaryButtonClass}
                  >
                    Request Another Reset Link
                  </Link>

                  <Link
                    href="/login"
                    className={secondaryButtonClass}
                  >

                    <ArrowLeft size={14} />

                    Back to Login

                  </Link>

                </div>

              </form>

            )}

          </div>

          {/* CARD FOOTER */}

          <div className="rounded-b-2xl border-t border-[#E9E1D9] bg-[#FAF8F5] px-3 py-3 text-center">

            <p className="text-[11px] leading-relaxed text-[#777777]">

              Need help with your account?

              {" "}

              <Link
                href="/contact"
                className="font-semibold text-[#800020] hover:underline"
              >
                Contact Us
              </Link>

            </p>

          </div>

        </div>

        {/* FOOTER LINKS */}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pb-2 text-[10px] text-[#777777]">

          <Link
            href="/privacy-policy"
            className="hover:text-[#800020]"
          >
            Privacy Policy
          </Link>

          <span
            aria-hidden="true"
            className="h-1 w-1 shrink-0 rounded-full bg-[#D4AF37]"
          />

          <Link
            href="/terms-conditions"
            className="hover:text-[#800020]"
          >
            Terms & Conditions
          </Link>

        </div>

      </div>

    </main>
  );
}
