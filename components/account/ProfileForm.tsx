
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  UserRound,
  Mail,
  Phone,
  Save,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Loader2,
  LockKeyhole,
  Info,
} from "lucide-react";

import {
  useAppDispatch,
  useAppStore,
} from "@/store/hooks";

import {
  setUser,
} from "@/store/slices/authSlice";

import {
  updateProfile,
  getAuthErrorMessage,
} from "@/services/auth.service";

import {
  validateProfile,
  type ValidationErrors,
} from "@/lib/validations/auth.schema";

import {
  isLocalMode,
} from "@/config/dataSource";

import type {
  User,
  UpdateProfilePayload,
} from "@/types/auth";

// ==========================================
// COMPONENT TYPES
// ==========================================

interface ProfileFormProps {
  user: User;
}

interface ProfileFormValues {
  firstName: string;
  lastName: string;
  phone: string;
}

// ==========================================
// SHARED STYLES
// ==========================================

const inputStyle = `
  h-11
  w-full
  min-w-0
  rounded-lg
  border
  bg-[#FAF8F5]
  px-3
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

const labelStyle = `
  mb-1.5
  block
  text-xs
  font-semibold
  text-[#333333]
`;

function getInputClass(error?: string) {

  return `${inputStyle} ${
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-[#E4D9CA] focus:border-[#800020] focus:ring-[#800020]/10"
  }`;
}

// ==========================================
// INITIAL FORM VALUES
// ==========================================

function getInitialForm(
  user: User
): ProfileFormValues {

  return {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || "",
  };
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

  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1 text-[11px] leading-relaxed text-red-600"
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
// PROFILE FORM
// ==========================================

export default function ProfileForm({
  user,
}: ProfileFormProps) {

  const dispatch = useAppDispatch();

  const store = useAppStore();

  const submitting = useRef(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] = useState(
    () => getInitialForm(user)
  );

  const [errors, setErrors] =
    useState<
      ValidationErrors<UpdateProfilePayload>
    >({});

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);

  // ========================================
  // DETECT FORM CHANGES
  // ========================================

  const hasChanges =
    form.firstName !== user.firstName ||
    form.lastName !== user.lastName ||
    form.phone !== (user.phone || "");

  // ========================================
  // HANDLE FIELD CHANGE
  // ========================================

  function handleChange(
    field: keyof ProfileFormValues,
    value: string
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

    setSuccess("");
  }

  // ========================================
  // RESET FORM
  // ========================================

  function handleReset() {

    if (submitting.current) {
      return;
    }

    setForm(getInitialForm(user));

    setErrors({});

    setError("");

    setSuccess("");
  }

  // ========================================
  // CHECK CURRENT SESSION
  // ========================================

  function hasValidSession() {

    const auth = store.getState().auth;

    return Boolean(
      auth.isAuthenticated &&
      auth.user?.isActive &&
      auth.user.id === user.id
    );
  }

  // ========================================
  // SAVE PROFILE
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (
      submitting.current ||
      !hasChanges
    ) {
      return;
    }

    setError("");

    setSuccess("");

    setErrors({});

    // ======================================
    // VERIFY CUSTOMER SESSION
    // ======================================

    if (!hasValidSession()) {

      setError(
        "Your session has changed. Please sign in again."
      );

      return;
    }

    // ======================================
    // NORMALIZE PROFILE DATA
    // ======================================

    const payload: UpdateProfilePayload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
    };

    // ======================================
    // VALIDATE PROFILE DATA
    // ======================================

    const validation =
      validateProfile(payload);

    if (!payload.firstName) {

      validation.firstName =
        "First name is required.";
    }

    if (!payload.lastName) {

      validation.lastName =
        "Last name is required.";
    }

    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {

      // ====================================
      // SAVE PROFILE USING AUTH SERVICE
      // ====================================

      // Local Mode:
      // Updates the stored local user record.
      //
      // API Mode:
      // Updates the backend user profile.

      const updatedUser =
        await updateProfile(payload);

      // ====================================
      // VERIFY SESSION AFTER REQUEST
      // ====================================

      if (
        !hasValidSession() ||
        updatedUser.id !== user.id ||
        !updatedUser.isActive
      ) {

        setError(
          "Your account session has changed. Please sign in again."
        );

        return;
      }

      // ====================================
      // UPDATE REDUX USER
      // ====================================

      dispatch(setUser(updatedUser));

      // Redux persistence saves
      // updated authentication information.

      setForm(
        getInitialForm(updatedUser)
      );

      setSuccess(
        isLocalMode
          ? "Profile updated and saved on this device."
          : "Profile updated successfully."
      );

    } catch (err) {

      setError(getAuthErrorMessage(err));

    } finally {

      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // FORM UI
  // ========================================

  return (
    <section className="w-full min-w-0 rounded-xl border border-[#E4D9CA] bg-white shadow-sm">

      {/* ================================= */}
      {/* FORM HEADER                       */}
      {/* ================================= */}

      <div className="flex min-w-0 items-center gap-2.5 border-b border-[#E9E1D9] p-3 sm:p-4">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2]">

          <UserRound
            size={18}
            strokeWidth={1.8}
            className="text-[#800020]"
          />

        </div>

        <div className="min-w-0">

          <h2 className="text-sm font-bold text-[#333333] sm:text-base">
            Personal Information
          </h2>

          <p className="mt-0.5 text-[11px] leading-relaxed text-[#777777]">
            Manage your personal and contact details.
          </p>

        </div>

      </div>

      {/* ================================= */}
      {/* PROFILE FORM                      */}
      {/* ================================= */}

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading}
        className="min-w-0 space-y-3.5 p-3 sm:p-4"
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

        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-green-100 bg-green-50 p-2.5 text-xs leading-relaxed text-green-700"
          >

            <CheckCircle2
              size={16}
              className="mt-0.5 shrink-0"
            />

            <span className="min-w-0 break-words">

              {success}

            </span>

          </div>
        )}

        {/* =============================== */}
        {/* FIRST NAME AND LAST NAME        */}
        {/* =============================== */}

        <div className="grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2">

          {/* FIRST NAME */}

          <div className="min-w-0">

            <label
              htmlFor="profile-first-name"
              className={labelStyle}
            >

              First Name

              <span className="ml-0.5 text-[#800020]">
                *
              </span>

            </label>

            <input
              id="profile-first-name"
              name="firstName"
              type="text"
              autoComplete="given-name"
              value={form.firstName}
              disabled={loading}
              maxLength={50}
              required
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={
                errors.firstName
                  ? "profile-first-name-error"
                  : undefined
              }
              onChange={(event) =>
                handleChange(
                  "firstName",
                  event.target.value
                )
              }
              placeholder="First name"
              className={getInputClass(
                errors.firstName
              )}
            />

            <FieldError
              id="profile-first-name-error"
              message={errors.firstName}
            />

          </div>

          {/* LAST NAME */}

          <div className="min-w-0">

            <label
              htmlFor="profile-last-name"
              className={labelStyle}
            >

              Last Name

              <span className="ml-0.5 text-[#800020]">
                *
              </span>

            </label>

            <input
              id="profile-last-name"
              name="lastName"
              type="text"
              autoComplete="family-name"
              value={form.lastName}
              disabled={loading}
              maxLength={50}
              required
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={
                errors.lastName
                  ? "profile-last-name-error"
                  : undefined
              }
              onChange={(event) =>
                handleChange(
                  "lastName",
                  event.target.value
                )
              }
              placeholder="Last name"
              className={getInputClass(
                errors.lastName
              )}
            />

            <FieldError
              id="profile-last-name-error"
              message={errors.lastName}
            />

          </div>

        </div>

        {/* =============================== */}
        {/* EMAIL ADDRESS                   */}
        {/* =============================== */}

        <div className="min-w-0">

          <label
            htmlFor="profile-email"
            className={labelStyle}
          >
            Email Address
          </label>

          <div className="relative min-w-0">

            <div className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center">

              <Mail
                size={15}
                className="text-[#800020]"
              />

            </div>

            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              value={user.email}
              readOnly
              aria-describedby="profile-email-hint"
              className="h-11 w-full min-w-0 cursor-not-allowed rounded-lg border border-[#E4D9CA] bg-[#F5F1EC] pl-9 pr-9 text-base text-[#777777] outline-none sm:text-sm"
            />

            <div className="pointer-events-none absolute inset-y-0 right-0 flex w-9 items-center justify-center">

              <LockKeyhole
                size={14}
                className="text-[#999999]"
              />

            </div>

          </div>

          <p
            id="profile-email-hint"
            className="mt-1.5 flex items-start gap-1 text-[10px] leading-relaxed text-[#777777]"
          >

            <Info
              size={12}
              className="mt-0.5 shrink-0"
            />

            Email address cannot be changed here.

          </p>

        </div>

        {/* =============================== */}
        {/* MOBILE NUMBER                   */}
        {/* =============================== */}

        <div className="min-w-0">

          <label
            htmlFor="profile-phone"
            className={labelStyle}
          >

            Mobile Number

            <span className="ml-1 text-[10px] font-normal text-[#999999]">
              (Optional)
            </span>

          </label>

          <div
            className={`flex h-11 w-full min-w-0 items-center rounded-lg border bg-[#FAF8F5] transition-colors focus-within:bg-white focus-within:ring-2 ${
              errors.phone
                ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100"
                : "border-[#E4D9CA] focus-within:border-[#800020] focus-within:ring-[#800020]/10"
            }`}
          >

            {/* COUNTRY CODE */}

            <div className="flex h-full shrink-0 items-center gap-1.5 rounded-l-lg border-r border-[#E4D9CA] bg-[#F5F1EC] px-2.5">

              <Phone
                size={14}
                className="text-[#800020]"
              />

              <span className="text-xs font-medium text-[#555555]">
                +91
              </span>

            </div>

            {/* PHONE INPUT */}

            <input
              id="profile-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={form.phone}
              disabled={loading}
              maxLength={10}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone
                  ? "profile-phone-error"
                  : "profile-phone-hint"
              }
              onChange={(event) =>
                handleChange(
                  "phone",
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10)
                )
              }
              placeholder="Enter mobile number"
              className="h-full w-0 min-w-0 flex-1 rounded-r-lg bg-transparent px-2.5 text-base text-[#333333] outline-none placeholder:text-[#999999] disabled:opacity-60 sm:text-sm"
            />

          </div>

          <FieldError
            id="profile-phone-error"
            message={errors.phone}
          />

          {!errors.phone && (
            <p
              id="profile-phone-hint"
              className="mt-1.5 text-[10px] leading-relaxed text-[#777777]"
            >
              Used for order and delivery updates.
            </p>
          )}

        </div>

        {/* =============================== */}
        {/* FORM ACTIONS                    */}
        {/* =============================== */}

        <div className="border-t border-[#E9E1D9] pt-3">

          {/* UNSAVED CHANGES NOTICE */}

          {hasChanges && !loading && (
            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] text-amber-700">

              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
              />

              You have unsaved changes.

            </p>
          )}

          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-2 sm:flex sm:justify-end">

            {/* RESET BUTTON */}

            <button
              type="button"
              onClick={handleReset}
              disabled={!hasChanges || loading}
              className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border border-[#E4D9CA] bg-white px-2.5 text-xs font-semibold text-[#555555] transition-colors hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
            >

              <RotateCcw
                size={14}
                className="shrink-0"
              />

              Reset

            </button>

            {/* SAVE BUTTON */}

            <button
              type="submit"
              disabled={!hasChanges || loading}
              className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#590016] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
            >

              {loading ? (

                <Loader2
                  size={15}
                  className="shrink-0 animate-spin"
                />

              ) : (

                <Save
                  size={15}
                  className="shrink-0"
                />

              )}

              {loading
                ? "Saving..."
                : "Save Changes"}

            </button>

          </div>

        </div>

        {/* =============================== */}
        {/* LOCAL STORAGE NOTICE            */}
        {/* =============================== */}

        {isLocalMode && (
          <div className="flex min-w-0 items-start gap-2 rounded-lg border border-[#E9E1D9] bg-[#FAF8F5] p-2.5">

            <Info
              size={14}
              className="mt-0.5 shrink-0 text-[#9C762A]"
            />

            <p className="min-w-0 break-words text-[10px] leading-relaxed text-[#777777]">
              Demo Mode: Your profile changes are
              saved locally on this browser.
              Use test account information only.
            </p>

          </div>
        )}

      </form>

    </section>
  );
}
