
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
  ArrowRight,
  Mail,
  Info,
  UserPlus,
} from "lucide-react";

import PasswordInput from "./PasswordInput";

import { useAppDispatch } from "@/store/hooks";

import {
  authStart,
  loginSuccess,
  authFailure,
} from "@/store/slices/authSlice";

import {
  login,
  getCurrentUser,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateLogin,
  type ValidationErrors,
} from "@/lib/validations/auth.schema";

import { isLocalMode } from "@/config/dataSource";

import type { LoginPayload } from "@/types/auth";

// ==========================================
// LOGIN FORM
// ==========================================

export default function LoginForm() {

  const router = useRouter();

  const dispatch = useAppDispatch();

  const submitting = useRef(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] = useState<LoginPayload>({
    email: "",
    password: "",
    rememberMe: isLocalMode,
  });

  const [errors, setErrors] =
    useState<ValidationErrors<LoginPayload>>({});

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  function updateField<K extends keyof LoginPayload>(
    field: K,
    value: LoginPayload[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };

      delete next[field];

      return next;
    });

    setError("");
  }

  // ========================================
  // LOGIN SUBMISSION
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting.current) return;

    setError("");

    const payload: LoginPayload = {
      ...form,
      email: form.email.trim().toLowerCase(),
      rememberMe: isLocalMode
        ? true
        : form.rememberMe,
    };

    const validation = validateLogin(payload);

    setErrors(validation);

    if (Object.keys(validation).length) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    dispatch(authStart());

    try {

      // Authenticate using Local Mode
      // or the configured backend API.

      await login(payload);

      // Verify the actual customer session.

      const user = await getCurrentUser();

      if (!user?.isActive) {
        const message =
          "Your account is inactive. Please contact support.";

        setError(message);

        dispatch(authFailure(message));

        return;
      }

      // Update Redux authentication.
      // Store persistence saves the profile.

      dispatch(
        loginSuccess({
          user,
          rememberMe: payload.rememberMe,
        })
      );

      // Clear password from form state.

      setForm((previous) => ({
        ...previous,
        password: "",
      }));

      // Redirect to customer account.

      router.replace("/account");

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
  // COMPONENT RENDER
  // ========================================

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      className="min-w-0 space-y-3.5"
    >

      {/* LOGIN ERROR */}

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

      {/* EMAIL ADDRESS */}

      <div className="min-w-0 space-y-1.5">

        <label
          htmlFor="login-email"
          className="block text-xs font-semibold text-[#333333]"
        >
          Email Address

          <span className="ml-0.5 text-[#800020]">
            *
          </span>
        </label>

        <div className="relative">

          {/* EMAIL ICON */}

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

          {/* EMAIL INPUT */}

          <input
            id="login-email"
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
                ? "login-email-error"
                : undefined
            }
            onChange={(event) =>
              updateField(
                "email",
                event.target.value
              )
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
                errors.email
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-[#E4D9CA] focus:border-[#800020] focus:ring-[#800020]/10"
              }
            `}
          />

        </div>

        {/* EMAIL VALIDATION */}

        {errors.email && (
          <p
            id="login-email-error"
            role="alert"
            className="flex items-start gap-1 text-[11px] leading-relaxed text-red-600"
          >

            <AlertCircle
              size={12}
              className="mt-0.5 shrink-0"
            />

            {errors.email}

          </p>
        )}

      </div>

      {/* PASSWORD */}

      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        value={form.password}
        error={errors.password}
        disabled={loading}
        required
        onChange={(event) =>
          updateField(
            "password",
            event.target.value
          )
        }
      />

      {/* REMEMBER ME & FORGOT PASSWORD */}

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">

        {isLocalMode ? (

          <div className="flex min-h-8 items-center gap-1.5 text-[11px] text-[#6B625C]">

            <input
              type="checkbox"
              checked
              disabled
              aria-label="Stay signed in on this device"
              className="h-3.5 w-3.5 shrink-0 accent-[#800020]"
            />

            Stay signed in

          </div>

        ) : (

          <label className="flex min-h-8 cursor-pointer items-center gap-1.5 text-xs text-[#6B625C]">

            <input
              type="checkbox"
              name="rememberMe"
              checked={Boolean(form.rememberMe)}
              disabled={loading}
              onChange={(event) =>
                updateField(
                  "rememberMe",
                  event.target.checked
                )
              }
              className="h-3.5 w-3.5 shrink-0 accent-[#800020]"
            />

            Remember me

          </label>

        )}

        <Link
          href="/forgot-password"
          className="inline-flex min-h-8 items-center text-[11px] font-semibold text-[#800020] transition-colors hover:text-[#590016] hover:underline"
        >
          Forgot Password?
        </Link>

      </div>

      {/* SIGN IN BUTTON */}

      <button
        type="submit"
        disabled={loading}
        className="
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
        "
      >

        {loading ? (

          <>
            <Loader2
              size={16}
              className="animate-spin"
            />

            Signing In...
          </>

        ) : (

          <>
            Sign In

            <ArrowRight size={16} />
          </>

        )}

      </button>

      {/* CREATE ACCOUNT */}

      <div className="border-t border-[#E9E1D9] pt-3">

        <p className="mb-2 text-center text-xs text-[#777777]">
          Don&apos;t have an account?
        </p>

        <Link
          href="/register"
          className="
            flex
            min-h-10
            w-full
            items-center
            justify-center
            gap-1.5
            rounded-lg
            border
            border-[#800020]/30
            bg-white
            px-3
            py-2
            text-xs
            font-semibold
            text-[#800020]
            transition-colors
            hover:border-[#800020]
            hover:bg-[#F8F0F2]
          "
        >

          <UserPlus size={15} />

          Create Account

        </Link>

      </div>

      {/* LOCAL MODE NOTICE */}

      {isLocalMode && (
        <div className="flex items-start gap-1.5 rounded-md bg-[#F5F1EC] p-2 text-[10px] leading-relaxed text-[#6B625C]">

          <Info
            size={13}
            className="mt-0.5 shrink-0 text-[#9C762A]"
          />

          <span>
            Demo mode. Your session is saved on this device.
            Please use test credentials only.
          </span>

        </div>
      )}

    </form>
  );
}
