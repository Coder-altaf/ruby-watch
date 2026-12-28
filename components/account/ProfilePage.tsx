
"use client";

import Link from "next/link";

import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Crown,
} from "lucide-react";

import ProfileForm from "./ProfileForm";

import { useAppSelector } from "@/store/hooks";

import {
  selectUser,
  selectIsAuthInitialized,
} from "@/store/slices/authSlice";

// ==========================================
// PROFILE PAGE
// ==========================================

export default function ProfilePage() {

  const user = useAppSelector(selectUser);

  const isInitialized = useAppSelector(
    selectIsAuthInitialized
  );

  // ========================================
  // LOADING STATE
  // ========================================

  if (!isInitialized) {
    return (
      <div
        role="status"
        className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-[#E4D9CA] bg-white"
      >

        <Loader2
          size={25}
          className="animate-spin text-[#800020]"
        />

        <p className="text-xs text-[#777777]">
          Loading your profile...
        </p>

      </div>
    );
  }

  // ========================================
  // AUTHENTICATION CHECK
  // ========================================

  if (!user || !user.isActive) {
    return (
      <div className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-5 text-center">

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F0F2]">

          <UserRound
            size={25}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-base font-bold text-[#333333]">
          Sign In Required
        </h2>

        <p className="mt-1.5 text-xs text-[#777777]">
          Please sign in to view your profile.
        </p>

        <Link
          href="/login"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#800020] px-5 text-xs font-semibold text-white"
        >
          Sign In
        </Link>

      </div>
    );
  }

  // ========================================
  // PROFILE INFORMATION
  // ========================================

  const fullName =
    `${user.firstName} ${user.lastName}`.trim()
    || "Customer";

  const initials =
    `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
      .toUpperCase() || "U";

  const joinedDate = user.createdAt
    ? new Date(user.createdAt)
    : null;

  const memberSince =
    joinedDate &&
    !Number.isNaN(joinedDate.getTime())
      ? joinedDate.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        })
      : "Not available";

  // ========================================
  // PROFILE COMPLETION
  // ========================================

  const profileFields = [
    user.firstName,
    user.lastName,
    user.email,
    user.phone,
  ];

  const completion = Math.round(
    (
      profileFields.filter(
        (value) => value?.trim()
      ).length / profileFields.length
    ) * 100
  );

  // ========================================
  // PROFILE DETAILS
  // ========================================

  const details = [
    {
      title: "Email Address",
      value: user.email,
      icon: Mail,
    },
    {
      title: "Mobile Number",
      value: user.phone || "Not added",
      icon: Phone,
    },
    {
      title: "Member Since",
      value: memberSince,
      icon: CalendarDays,
    },
    {
      title: "Account Type",
      value: user.role,
      icon: ShieldCheck,
    },
  ];

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="w-full min-w-0 space-y-3 sm:space-y-4">

      {/* ================================= */}
      {/* COMPACT PROFILE HEADER            */}
      {/* ================================= */}

      <section className="relative isolate min-w-0 overflow-hidden rounded-xl bg-linear-to-r from-[#590016] via-[#800020] to-[#A52A48] px-3.5 py-3.5 text-white sm:px-5 sm:py-4">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border-[22px] border-white/5"
        />

        <div className="relative flex min-w-0 items-center justify-between gap-3">

          <div className="min-w-0 flex-1">

            <Link
              href="/account"
              className="mb-2 inline-flex items-center gap-1 text-[11px] text-white/80 transition-colors hover:text-white"
            >

              <ArrowLeft size={13} />

              My Account

            </Link>

            <h2 className="text-lg font-bold tracking-tight sm:text-xl">
              My Profile
            </h2>

            <p className="mt-1 text-[11px] leading-relaxed text-white/80 sm:text-xs">
              Manage your personal information
              and account details.
            </p>

          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-white/10">

            <Crown
              size={24}
              strokeWidth={1.6}
              className="text-[#D4AF37]"
            />

          </div>

        </div>

      </section>

      {/* ================================= */}
      {/* PROFILE GRID                      */}
      {/* ================================= */}

      <div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 sm:gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">

        {/* =============================== */}
        {/* PROFILE SUMMARY                 */}
        {/* =============================== */}

        <aside className="min-w-0 space-y-3">

          <div className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white p-3 shadow-sm sm:p-4">

            {/* CUSTOMER AVATAR */}

            <div className="flex min-w-0 items-center gap-3 xl:flex-col xl:text-center">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#D4AF37]/50 bg-[#800020] text-lg font-bold text-white xl:h-16 xl:w-16 xl:text-xl">

                {initials}

              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-sm font-bold text-[#333333]">

                  {fullName}

                </h3>

                <p className="mt-1 break-all text-[11px] text-[#777777]">

                  {user.email}

                </p>

                <span className="mt-2 inline-flex max-w-full items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">

                  <CheckCircle2
                    size={12}
                    className="shrink-0"
                  />

                  Active Account

                </span>

              </div>

            </div>

            {/* CUSTOMER DETAILS */}

            <div className="mt-3 grid min-w-0 grid-cols-2 gap-3 border-t border-[#E9E1D9] pt-3 xl:grid-cols-1">

              {details.map((item) => {

                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex min-w-0 items-start gap-1.5"
                  >

                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F0F2]">

                      <Icon
                        size={14}
                        strokeWidth={1.8}
                        className="text-[#800020]"
                      />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-[10px] leading-relaxed text-[#777777]">

                        {item.title}

                      </p>

                      <p className={`mt-0.5 break-all text-[11px] font-medium leading-relaxed text-[#333333] ${
                        item.title === "Account Type"
                          ? "capitalize"
                          : ""
                      }`}>

                        {item.value}

                      </p>

                    </div>

                  </div>
                );
              })}

            </div>

            {/* PROFILE COMPLETION */}

            <div className="mt-3 border-t border-[#E9E1D9] pt-3">

              <div className="flex min-w-0 items-center justify-between gap-2">

                <h3 className="text-xs font-semibold text-[#333333]">
                  Profile Completion
                </h3>

                <span className="shrink-0 text-xs font-bold tabular-nums text-[#800020]">

                  {completion}%

                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Profile completion"
                aria-valuenow={completion}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F5F1EC]"
              >

                <div
                  className="h-full rounded-full bg-[#800020] transition-all duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${completion}%`,
                  }}
                />

              </div>

              <p className="mt-2 text-[10px] leading-relaxed text-[#777777]">

                {completion === 100
                  ? "Your profile information is complete."
                  : "Complete your profile for a better shopping experience."}

              </p>

            </div>

          </div>

        </aside>

        {/* =============================== */}
        {/* PROFILE FORM CONTENT            */}
        {/* =============================== */}

        <div className="w-full min-w-0 space-y-3 sm:space-y-4">

          {/* PERSONAL INFORMATION FORM */}

          <ProfileForm
            key={user.id}
            user={user}
          />

          {/* ============================= */}
          {/* ACCOUNT VERIFICATION          */}
          {/* ============================= */}

          <section className="min-w-0 rounded-xl border border-[#E4D9CA] bg-white shadow-sm">

            <div className="flex min-w-0 items-center gap-2 border-b border-[#E9E1D9] p-3">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2]">

                <ShieldCheck
                  size={17}
                  className="text-[#800020]"
                />

              </div>

              <div className="min-w-0">

                <h2 className="text-sm font-bold text-[#333333]">
                  Account Verification
                </h2>

                <p className="mt-0.5 text-[10px] text-[#777777]">
                  Your email verification status
                </p>

              </div>

            </div>

            <div className="p-3">

              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E9E1D9] bg-[#FAF8F5] p-2.5">

                <div className="min-w-0 flex-1">

                  <p className="text-xs font-semibold text-[#333333]">
                    Email Verification
                  </p>

                  <p className="mt-1 break-all text-[11px] text-[#777777]">

                    {user.email}

                  </p>

                </div>

                {user.isEmailVerified ? (

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">

                    <CheckCircle2 size={12} />

                    Verified

                  </span>

                ) : (

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">

                    <AlertCircle size={12} />

                    Not Verified

                  </span>

                )}

              </div>

            </div>

          </section>

        </div>

      </div>

    </div>
  );
}
