
"use client";

import {
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  LayoutDashboard,
  Package,
  UserRound,
  MapPin,
  Bell,
  Settings,
  ChevronRight,
  ChevronDown,
  Heart,
  LogOut,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import {
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";

import {
  selectUser,
  logout,
} from "@/store/slices/authSlice";

import {
  selectNotifications,
} from "@/store/slices/notificationSlice";

import {
  logout as logoutRequest,
  getAuthErrorMessage,
} from "@/services/auth.service";

// ==========================================
// ACCOUNT NAVIGATION
// ==========================================

const menus = [
  {
    title: "Overview",
    href: "/account",
    icon: LayoutDashboard,
  },
  {
    title: "My Orders",
    href: "/account/orders",
    icon: Package,
  },
  {
    title: "My Profile",
    href: "/account/profile",
    icon: UserRound,
  },
  {
    title: "My Addresses",
    href: "/account/addresses",
    icon: MapPin,
  },
  {
    title: "Wishlist",
    href: "/wishlist",
    icon: Heart,
  },
  {
    title: "Notifications",
    href: "/account/notifications",
    icon: Bell,
  },
  {
    title: "Settings",
    href: "/account/settings",
    icon: Settings,
  },
];

// ==========================================
// ACCOUNT SIDEBAR
// ==========================================

export default function AccountSidebar() {

  const pathname = usePathname();

  const router = useRouter();

  const dispatch = useAppDispatch();

  const user = useAppSelector(selectUser);

  const notifications = useAppSelector(
    selectNotifications
  );

  // ========================================
  // LOCAL STATE
  // ========================================

  const [expandedPath, setExpandedPath] =
    useState<string | null>(null);

  const [showLogout, setShowLogout] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] = useState("");

  const logoutPending = useRef(false);

  const mobileOpen = expandedPath === pathname;

  // ========================================
  // USER VALIDATION
  // ========================================

  if (!user) {
    return null;
  }

  const fullName =
    `${user.firstName} ${user.lastName}`.trim()
    || "Customer";

  const initials =
    `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
      .toUpperCase() || "U";

  const unreadCount = notifications.filter(
    (item) =>
      item.userId === user.id &&
      !item.isRead
  ).length;

  // ========================================
  // ACTIVE MENU
  // ========================================

  function isActive(href: string) {

    if (href === "/account") {
      return pathname === href;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  const activeMenu = menus.find(
    (menu) => isActive(menu.href)
  );

  // ========================================
  // MOBILE MENU TOGGLE
  // ========================================

  function toggleMobileMenu() {

    setExpandedPath(
      mobileOpen ? null : pathname
    );
  }

  // ========================================
  // CLOSE MOBILE MENU
  // ========================================

  function closeMobileMenu() {

    setExpandedPath(null);

    if (!logoutPending.current) {

      setShowLogout(false);

      setError("");
    }
  }

  // ========================================
  // OPEN LOGOUT CONFIRMATION
  // ========================================

  function openLogoutConfirmation() {

    setError("");

    setShowLogout(true);
  }

  // ========================================
  // CANCEL LOGOUT
  // ========================================

  function cancelLogout() {

    if (logoutPending.current) {
      return;
    }

    setShowLogout(false);

    setError("");
  }

  // ========================================
  // LOGOUT HANDLER
  // ========================================

  async function handleLogout() {

    if (logoutPending.current) {
      return;
    }

    logoutPending.current = true;

    setLoggingOut(true);

    setError("");

    try {

      // Clear local session or
      // terminate backend session.

      await logoutRequest();

      // Clear Redux authentication state.
      // Persistence subscriber clears
      // the saved authentication cache.

      dispatch(logout());

      setShowLogout(false);

      setExpandedPath(null);

      router.replace("/");

    } catch (err) {

      setError(getAuthErrorMessage(err));

    } finally {

      logoutPending.current = false;

      setLoggingOut(false);
    }
  }

  // ========================================
  // SIDEBAR UI
  // ========================================

  return (
    <div className="w-full min-w-0 rounded-xl border border-[#E4D9CA] bg-white shadow-sm">

      {/* ================================= */}
      {/* PREMIUM TOP ACCENT                */}
      {/* ================================= */}

      <div className="h-[3px] rounded-t-xl bg-linear-to-r from-[#800020] via-[#D4AF37] to-[#800020]" />

      {/* ================================= */}
      {/* DESKTOP USER PROFILE              */}
      {/* ================================= */}

      <div className="hidden border-b border-[#E9E1D9] bg-[#FAF8F5] p-3 lg:block">

        <div className="flex min-w-0 items-center gap-2.5">

          {/* USER AVATAR */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#D4AF37]/40 bg-[#800020] text-sm font-bold text-white">

            {initials}

          </div>

          {/* USER INFORMATION */}

          <div className="min-w-0 flex-1">

            <h2
              title={fullName}
              className="truncate text-xs font-bold text-[#333333]"
            >
              {fullName}
            </h2>

            <p
              title={user.email}
              className="mt-1 truncate text-[10px] text-[#777777]"
            >
              {user.email}
            </p>

          </div>

        </div>

        {/* CUSTOMER STATUS */}

        <div className="mt-3 flex items-center gap-1.5 rounded-md border border-[#E9E1D9] bg-white px-2 py-1.5">

          <ShieldCheck
            size={13}
            strokeWidth={1.8}
            className="shrink-0 text-[#800020]"
          />

          <span className="text-[10px] font-medium text-[#6B625C]">
            Customer Account
          </span>

          <span
            aria-hidden="true"
            className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-green-500"
          />

        </div>

      </div>

      {/* ================================= */}
      {/* MOBILE ACCOUNT MENU BUTTON        */}
      {/* ================================= */}

      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="account-sidebar-navigation"
        onClick={toggleMobileMenu}
        className="flex w-full min-w-0 items-center gap-2.5 rounded-b-xl px-3 py-2.5 text-left transition-colors hover:bg-[#FAF8F5] lg:hidden"
      >

        {/* MOBILE AVATAR */}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#D4AF37]/40 bg-[#800020] text-xs font-bold text-white">

          {initials}

        </div>

        {/* MOBILE USER INFORMATION */}

        <div className="min-w-0 flex-1">

          <p className="truncate text-xs font-bold text-[#333333]">
            {fullName}
          </p>

          <p className="mt-0.5 truncate text-[10px] text-[#777777]">

            Account Menu

            {activeMenu
              ? ` · ${activeMenu.title}`
              : ""}

          </p>

        </div>

        {/* MOBILE NOTIFICATION COUNT */}

        {unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} unread notifications`}
            className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#F8F0F2] px-1 text-[9px] font-bold text-[#800020]"
          >

            {unreadCount > 99
              ? "99+"
              : unreadCount}

          </span>
        )}

        {/* EXPAND ICON */}

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F0F2]">

          <ChevronDown
            size={16}
            strokeWidth={1.8}
            className={`text-[#800020] transition-transform duration-200 ${
              mobileOpen
                ? "rotate-180"
                : ""
            }`}
          />

        </div>

      </button>

      {/* ================================= */}
      {/* ACCOUNT NAVIGATION                */}
      {/* ================================= */}

      <div
        id="account-sidebar-navigation"
        className={`min-w-0 ${
          mobileOpen
            ? "block border-t border-[#E9E1D9]"
            : "hidden"
        } lg:block lg:border-t-0`}
      >

        <nav
          aria-label="Account menu"
          className="flex min-w-0 flex-col gap-1 p-2"
        >

          {menus.map((menu) => {

            const Icon = menu.icon;

            const active = isActive(menu.href);

            return (
              <Link
                key={menu.href}
                href={menu.href}
                aria-current={
                  active ? "page" : undefined
                }
                onClick={closeMobileMenu}
                className={`group flex min-h-10 w-full min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#800020] ${
                  active
                    ? "bg-[#800020] text-white shadow-sm"
                    : "text-[#555555] hover:bg-[#F8F0F2] hover:text-[#800020]"
                }`}
              >

                {/* MENU ICON */}

                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-[#F8F0F2] text-[#800020]"
                  }`}
                >

                  <Icon
                    size={15}
                    strokeWidth={1.8}
                  />

                </div>

                {/* MENU LABEL */}

                <span className="min-w-0 flex-1 break-words">

                  {menu.title}

                </span>

                {/* UNREAD NOTIFICATIONS */}

                {menu.href ===
                  "/account/notifications" &&
                  unreadCount > 0 && (

                    <span
                      aria-label={`${unreadCount} unread notifications`}
                      className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                        active
                          ? "bg-white text-[#800020]"
                          : "bg-[#800020] text-white"
                      }`}
                    >

                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}

                    </span>

                  )}

                {/* MENU ARROW */}

                <ChevronRight
                  size={13}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className={`shrink-0 ${
                    active
                      ? "text-white/80"
                      : "text-[#A69C92] group-hover:text-[#800020]"
                  }`}
                />

              </Link>
            );
          })}

        </nav>

        {/* =============================== */}
        {/* LOGOUT SECTION                  */}
        {/* =============================== */}

        <div className="border-t border-[#E9E1D9] p-2">

          {!showLogout ? (

            <button
              type="button"
              onClick={openLogoutConfirmation}
              className="group flex min-h-10 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-[#800020] transition-colors hover:bg-[#F8F0F2]"
            >

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F8F0F2]">

                <LogOut
                  size={15}
                  strokeWidth={1.8}
                />

              </div>

              <span className="min-w-0 flex-1">
                Sign Out
              </span>

              <ChevronRight
                size={13}
                className="shrink-0"
              />

            </button>

          ) : (

            /* ============================= */
            /* LOGOUT CONFIRMATION           */
            /* ============================= */

            <div
              aria-label="Sign out confirmation"
              className="min-w-0 rounded-lg border border-[#E4D9CA] bg-[#FAF8F5] p-2.5"
            >

              <div className="flex items-start gap-2">

                <LogOut
                  size={16}
                  className="mt-0.5 shrink-0 text-[#800020]"
                />

                <div className="min-w-0">

                  <p className="text-xs font-bold text-[#800020]">
                    Sign out?
                  </p>

                  <p className="mt-1 text-[11px] leading-relaxed text-[#777777]">
                    Are you sure you want to
                    sign out of your account?
                  </p>

                </div>

              </div>

              {/* LOGOUT ERROR */}

              {error && (
                <div
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 rounded-md border border-red-100 bg-red-50 p-2 text-[10px] leading-relaxed text-red-700"
                >

                  <AlertCircle
                    size={13}
                    className="mt-0.5 shrink-0"
                  />

                  <span className="min-w-0 break-words">
                    {error}
                  </span>

                </div>
              )}

              {/* CONFIRMATION BUTTONS */}

              <div className="mt-3 grid grid-cols-2 gap-1.5">

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={cancelLogout}
                  className="min-h-9 min-w-0 rounded-md border border-[#E4D9CA] bg-white px-1 text-[10px] font-semibold text-[#555555] transition-colors hover:bg-[#F5F1EC] disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-md bg-[#800020] px-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#590016] disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {loggingOut ? (

                    <Loader2
                      size={14}
                      aria-label="Signing out"
                      className="animate-spin"
                    />

                  ) : (

                    "Sign Out"

                  )}

                </button>

              </div>

            </div>

          )}

        </div>

        {/* =============================== */}
        {/* SIDEBAR FOOTER                  */}
        {/* =============================== */}

        <div className="rounded-b-xl border-t border-[#E9E1D9] bg-[#FAF8F5] px-3 py-2.5 text-center">

          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9C762A]">
            Ruby Watch
          </p>

          <p className="mt-0.5 text-[9px] text-[#999999]">
            Premium Lifestyle
          </p>

        </div>

      </div>

    </div>
  );
}
