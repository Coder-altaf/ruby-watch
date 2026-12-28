"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  LockKeyhole,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Save,
  RotateCcw,
  X,
} from "lucide-react";

import PasswordInput from "@/components/auth/PasswordInput";

import {
  changePassword,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateChangePassword,
  type ValidationErrors,
} from "@/lib/validations/auth.schema";

import type { ChangePasswordPayload } from "@/types/auth";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm: ChangePasswordPayload = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

// ==========================================
// CHANGE PASSWORD FORM
// ==========================================

export default function ChangePasswordForm() {
  const submitting = useRef(false);

  const [form, setForm] = useState(initialForm);

  const [errors, setErrors] =
    useState<ValidationErrors<ChangePasswordPayload>>({});

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // ========================================
  // UPDATE FIELD
  // ========================================

  function updateField(
    field: keyof ChangePasswordPayload,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setError("");
    setSuccess("");
  }

  // ========================================
  // SUBMIT FORM
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (submitting.current) return;

    setError("");
    setSuccess("");

    const validation =
      validateChangePassword(form);

    setErrors(validation);

    if (Object.keys(validation).length) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {
      const response = await changePassword(form);

      setSuccess(
        response.message ||
          "Password changed successfully.",
      );

      setForm(initialForm);
      setErrors({});
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // RESET FORM
  // ========================================

  function handleReset() {
    setForm(initialForm);
    setErrors({});
    setError("");
    setSuccess("");
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="w-full min-w-0 rounded-xl border border-[#DED9D3] bg-white shadow-sm">

      {/* HEADER */}

      <div className="flex items-center gap-2.5 border-b border-[#DED9D3] p-3 sm:p-4">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">

          <LockKeyhole size={19} />

        </div>

        <div className="min-w-0">

          <h2 className="text-sm font-semibold sm:text-base">
            Change Password
          </h2>

          <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
            Update your password to protect your account.
          </p>

        </div>

      </div>

      <div className="min-w-0 p-3 sm:p-4">

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 sm:text-sm"
          >

            <AlertCircle
              size={16}
              className="shrink-0"
            />

            <p className="min-w-0 flex-1 break-words">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>

          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="mb-3 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-2.5 text-xs text-green-700 sm:text-sm"
          >

            <CheckCircle2
              size={16}
              className="shrink-0"
            />

            <p className="min-w-0 flex-1 break-words">
              {success}
            </p>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X size={15} />
            </button>

          </div>
        )}

        {/* PASSWORD FORM */}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full min-w-0 space-y-3"
        >

          {/* CURRENT PASSWORD */}

          <div className="min-w-0">

            <PasswordInput
              id="current-password"
              label="Current Password"
              placeholder="Enter current password"
              autoComplete="current-password"
              value={form.currentPassword}
              error={errors.currentPassword}
              disabled={loading}
              onChange={(event) =>
                updateField(
                  "currentPassword",
                  event.target.value,
                )
              }
            />

          </div>

          {/* NEW PASSWORDS */}

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="min-w-0">

              <PasswordInput
                id="new-password"
                label="New Password"
                placeholder="Enter new password"
                autoComplete="new-password"
                value={form.newPassword}
                error={errors.newPassword}
                disabled={loading}
                onChange={(event) =>
                  updateField(
                    "newPassword",
                    event.target.value,
                  )
                }
              />

            </div>

            <div className="min-w-0">

              <PasswordInput
                id="change-confirm-password"
                label="Confirm New Password"
                placeholder="Confirm new password"
                autoComplete="new-password"
                value={form.confirmPassword}
                error={errors.confirmPassword}
                disabled={loading}
                onChange={(event) =>
                  updateField(
                    "confirmPassword",
                    event.target.value,
                  )
                }
              />

            </div>

          </div>

          {/* PASSWORD REQUIREMENTS */}

          <div className="rounded-lg border border-[#DED9D3] bg-[#FAF8F5] p-3">

            <div className="mb-2 flex items-center gap-1.5">

              <ShieldCheck
                size={16}
                className="text-[#800020]"
              />

              <h3 className="text-xs font-semibold sm:text-sm">
                Password Requirements
              </h3>

            </div>

            <ul className="space-y-1.5 text-xs leading-relaxed text-gray-600">

              {[
                "Minimum 8 characters.",
                "Different from your current password.",
                "Both new passwords must match.",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2"
                >

                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />

                  {item}

                </li>
              ))}

            </ul>

          </div>

          {/* FORM ACTIONS */}

          <div className="grid grid-cols-1 gap-2 border-t border-[#DED9D3] pt-3 sm:flex sm:justify-end">

            <button
              type="button"
              disabled={loading}
              onClick={handleReset}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#DED9D3] px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-[#F5F1EC] disabled:opacity-50 sm:text-sm"
            >

              <RotateCcw size={14} />

              Reset

            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#590016] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >

              {loading ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />

                  Updating...
                </>
              ) : (
                <>
                  <Save size={15} />

                  Update Password
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </section>
  );
}