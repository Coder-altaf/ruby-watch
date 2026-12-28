
"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  Loader2,
  ShieldCheck,
  AlertCircle,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import {
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";

import {
  selectUser,
  selectIsAuthenticated,
  selectIsAuthInitialized,
  setUser,
} from "@/store/slices/authSlice";

import {
  restoreSession,
} from "@/services/auth.service";

import {
  isApiMode,
  isLocalMode,
} from "@/config/dataSource";

import type {
  UserRole,
} from "@/types/auth";

// ==========================================
// TYPES
// ==========================================

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

type GuardStatus =
  | "loading"
  | "authorized"
  | "unauthorized"
  | "forbidden"
  | "error";

// ==========================================
// LOADING SCREEN
// ==========================================

function GuardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] flex-col items-center justify-center gap-3 px-4 py-8"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F0F2]">
        <Loader2
          size={24}
          className="animate-spin text-[#800020]"
        />
      </div>

      <p className="text-xs font-medium text-gray-500">
        Verifying your account...
      </p>
    </div>
  );
}

// ==========================================
// ACCESS SCREEN
// ==========================================

interface AccessScreenProps {
  status: "unauthorized" | "forbidden" | "error";
  onRetry: () => void;
}

function AccessScreen({
  status,
  onRetry,
}: AccessScreenProps) {
  const isError = status === "error";

  const isForbidden = status === "forbidden";

  const Icon = isError
    ? AlertCircle
    : isForbidden
      ? LockKeyhole
      : ShieldCheck;

  const heading = isError
    ? "Unable to Verify Session"
    : isForbidden
      ? "Access Denied"
      : "Sign In Required";

  const description = isError
    ? "We couldn't verify your session. Please try again."
    : isForbidden
      ? "You do not have permission to access this page."
      : "Sign in to access your profile, orders and account settings.";

  return (
    <section className="flex min-h-[50vh] items-center justify-center bg-[#F5F1EC] px-3 py-8 sm:px-5 sm:py-12">
      <div className="w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#E4D9CA] bg-white shadow-sm">

        {/* TOP ACCENT */}

        <div className="h-1 bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]" />

        <div className="p-5 text-center sm:p-6">

          {/* ICON */}

          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isError
                ? "bg-red-50 text-red-600"
                : "bg-[#F8F0F2] text-[#800020]"
            }`}
          >
            <Icon
              size={27}
              strokeWidth={1.7}
            />
          </div>

          {/* BRAND */}

          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9C762A]">
            Ruby Watch
          </p>

          {/* TITLE */}

          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#800020]">
            {heading}
          </h2>

          {/* DESCRIPTION */}

          <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-[#6B625C]">
            {description}
          </p>

          {/* ACTIONS */}

          <div className="mt-5 space-y-2">

            {isError ? (
              <button
                type="button"
                onClick={onRetry}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020]"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            ) : (
              <Link
                href={isForbidden ? "/" : "/login"}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020]"
              >
                {isForbidden
                  ? "Back to Home"
                  : "Sign In"}

                <ArrowRight size={15} />
              </Link>
            )}

            {!isForbidden && (
              <Link
                href="/"
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#E4D9CA] bg-white px-4 py-2.5 text-xs font-medium text-[#800020] transition-colors hover:bg-[#F8F0F2]"
              >
                <ArrowLeft size={14} />

                Continue Shopping
              </Link>
            )}

          </div>

          {/* REGISTER LINK */}

          {status === "unauthorized" && (
            <p className="mt-4 text-xs text-gray-500">
              New to Ruby Watch?{" "}

              <Link
                href="/register"
                className="font-semibold text-[#800020] hover:underline"
              >
                Create Account
              </Link>
            </p>
          )}

        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN AUTH GUARD
// ==========================================

export default function AuthGuard({
  children,
  allowedRoles,
}: AuthGuardProps) {
  const dispatch = useAppDispatch();

  const user = useAppSelector(selectUser);

  const isAuthenticated = useAppSelector(
    selectIsAuthenticated
  );

  const isInitialized = useAppSelector(
    selectIsAuthInitialized
  );

  const [retry, setRetry] = useState(0);

  const [verifiedSession, setVerifiedSession] =
    useState<{
      userId: string;
      retry: number;
    } | null>(null);

  const [verificationError, setVerificationError] =
    useState<{
      userId: string;
      retry: number;
    } | null>(null);

  const userId = user?.id ?? null;

  const roleKey = allowedRoles?.join(",") ?? "";

  const hasAllowedRole =
    Boolean(user) &&
    (
      !roleKey ||
      roleKey.split(",").includes(user!.role)
    );

  // ========================================
  // VERIFY API SESSION
  // ========================================

  useEffect(() => {
    if (
      !isApiMode ||
      !isInitialized ||
      !isAuthenticated ||
      !userId
    ) {
      return;
    }

    let active = true;

    async function verifySession() {
      try {
        const verifiedUser =
          await restoreSession();

        if (!active) return;

        if (!verifiedUser) {
          dispatch(setUser(null));
          return;
        }

        // Reject a mismatched session.

        if (verifiedUser.id !== userId) {
          dispatch(setUser(null));
          return;
        }

        dispatch(setUser(verifiedUser));

        setVerificationError(null);

        setVerifiedSession({
          userId: verifiedUser.id,
          retry,
        });
      } catch {
        if (active && userId) {
          setVerificationError({
            userId,
            retry,
          });
        }
      }
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, [
    dispatch,
    isInitialized,
    isAuthenticated,
    userId,
    retry,
  ]);

  // ========================================
  // DERIVE ACCESS STATUS
  // ========================================

  let status: GuardStatus = "loading";

  if (!isInitialized) {
    status = "loading";
  } else if (
    !isAuthenticated ||
    !user ||
    !user.isActive
  ) {
    status = "unauthorized";
  } else if (
    isLocalMode &&
    user.role !== "customer"
  ) {
    status = "forbidden";
  } else if (!hasAllowedRole) {
    status = "forbidden";
  } else if (isLocalMode) {
    // StoreProvider already verified
    // the local customer session.

    status = "authorized";
  } else if (
    verificationError?.userId === userId &&
    verificationError.retry === retry
  ) {
    status = "error";
  } else if (
    verifiedSession?.userId === userId &&
    verifiedSession.retry === retry
  ) {
    status = "authorized";
  } else {
    status = "loading";
  }

  // ========================================
  // LOADING STATE
  // ========================================

  if (status === "loading") {
    return <GuardLoading />;
  }

  // ========================================
  // AUTHORIZED STATE
  // ========================================

  if (status === "authorized") {
    return <>{children}</>;
  }

  // ========================================
  // ACCESS RESTRICTED
  // ========================================

  return (
    <AccessScreen
      status={status}
      onRetry={() =>
        setRetry((value) => value + 1)
      }
    />
  );
}
