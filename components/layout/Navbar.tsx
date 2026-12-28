
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  Crown,
  Menu,
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Bell,
  ChevronDown,
  MapPin,
  Truck,
  Headphones,
  LogOut,
  LogIn,
  Package,
  Settings,
  UserPlus,
  CheckCheck,
  Phone,
  X,
} from "lucide-react";

import CartDrawer from "@/components/cart/CartDrawer";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectCartCount,
} from "@/store/slices/cartSlice";

import {
  selectWishlistCount,
} from "@/store/slices/wishlistSlice";

import {
  selectUser,
  selectIsAuthenticated,
  logout,
} from "@/store/slices/authSlice";

import {
  selectDeliveryPincode,
} from "@/store/slices/addressSlice";

import {
  selectNotifications,
  markAsRead,
} from "@/store/slices/notificationSlice";

import {
  getCustomerNotifications,
  getUnreadCount,
  getSafeNotificationHref,
  formatNotificationDate,
} from "@/services/notification.service";

import {
  setSearchQuery,
  addRecentSearch,
} from "@/store/slices/searchSlice";

// ==========================================
// TYPES
// ==========================================

type NavbarDropdown =
  | "account"
  | "notifications"
  | null;

export interface NavbarProps {
  onMenuOpen?: () => void;
  onSearchOpen?: () => void;
  onLocationClick?: () => void;
  searchContent?: ReactNode;
  showTopHeader?: boolean;
  showNotifications?: boolean;
  showLabels?: boolean;
  className?: string;
}

interface NavbarActionProps {
  icon: ReactNode;
  label: string;
  count?: number;
  href?: string;
  onClick?: () => void;
  showLabel?: boolean;
  active?: boolean;
  expanded?: boolean;
}

// ==========================================
// NAVBAR ACTION BUTTON
// ==========================================

function NavbarAction({
  icon,
  label,
  count = 0,
  href,
  onClick,
  showLabel = true,
  active = false,
  expanded,
}: NavbarActionProps) {
  const classes = [
    "group relative flex min-w-0 shrink-0",
    "flex-col items-center justify-center",
    "gap-1 rounded-xl",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-4",
    "focus-visible:outline-[#800020]",
  ].join(" ");

  const content = (
    <>
      <span
        className={[
          "relative inline-flex h-8 w-8",
          "items-center justify-center",
          "rounded-full border",
          "transition-all duration-300",
          "sm:h-9 sm:w-9",
          "lg:h-9 lg:w-9",
          "motion-safe:group-hover:-translate-y-0.5",
          active
            ? "border-[#800020] bg-[#800020] text-white shadow-md"
            : "border-transparent bg-[#F8F0F2] text-[#800020] group-hover:border-[#800020]/20 group-hover:bg-[#800020] group-hover:text-white",
        ].join(" ")}
      >
        {icon}

        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-[#800020] px-0.5 text-[9px] font-bold leading-none text-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>

      {showLabel && (
        <span className="hidden max-w-[72px] truncate text-[10px] font-medium text-[#665B58] transition-colors group-hover:text-[#800020] xl:block">
          {label}
        </span>
      )}
    </>
  );

  const accessibleLabel =
    count > 0
      ? `${label}, ${count} items`
      : label;

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={accessibleLabel}
        title={label}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={accessibleLabel}
      aria-expanded={expanded}
      title={label}
      className={classes}
    >
      {content}
    </button>
  );
}

// ==========================================
// RUBY WATCH PREMIUM LOGO
// ==========================================

export function NavbarLogo() {
  return (
    <Link
      href="/"
      aria-label="Ruby Watch Home"
      className="group inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] sm:gap-3"
    >
      {/* Logo Icon */}

      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-gradient-to-br from-[#98002C] via-[#800020] to-[#590016] shadow-[0_4px_12px_rgba(128,0,32,0.16)] transition-all duration-300 motion-safe:group-hover:-translate-y-0.5 sm:h-9 sm:w-9 sm:rounded-[13px] lg:h-9 lg:w-9 lg:rounded-2xl">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15"
        />

        <Crown
          size={21}
          strokeWidth={1.8}
          aria-hidden="true"
          className="relative text-[#D4AF37] transition-transform duration-300 motion-safe:group-hover:scale-110"
        />
      </span>

      {/* Brand Name */}

      <span className="flex min-w-0 flex-col justify-center">
        <span className="truncate text-[13px] font-semibold leading-tight tracking-tight text-[#800020] sm:text-[18px] lg:text-[20px]">
          Ruby Watch
        </span>

        <span className="mt-0.5 truncate text-[7px] font-medium tracking-[0.06em] text-[#9C762A] sm:text-[9px] sm:tracking-[0.10em] lg:text-[10px]">
          PREMIUM LIFESTYLE
        </span>
      </span>
    </Link>
  );
}

// ==========================================
// MAIN NAVBAR
// ==========================================

export function Navbar({
  onMenuOpen,
  onSearchOpen,
  onLocationClick,
  searchContent,
  showTopHeader = true,
  showNotifications = true,
  showLabels = true,
  className = "",
}: NavbarProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const store = useAppStore();

  const prefersReducedMotion =
    useReducedMotion();

  // ========================================
  // REDUX DATA
  // ========================================

  const cartCount = useAppSelector(
    selectCartCount,
  );

  const wishlistCount = useAppSelector(
    selectWishlistCount,
  );

  const user = useAppSelector(
    selectUser,
  );

  const isAuthenticated = useAppSelector(
    selectIsAuthenticated,
  );

  const deliveryPincode = useAppSelector(
    selectDeliveryPincode,
  );

  const allNotifications = useAppSelector(
    selectNotifications,
  );

  const notifications =
    isAuthenticated && user?.isActive
      ? getCustomerNotifications(
          allNotifications,
          user.id,
        )
      : [];

  const unreadCount =
    getUnreadCount(notifications);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [searchQuery, setLocalSearchQuery] =
    useState("");

  const [activeDropdown, setActiveDropdown] =
    useState<NavbarDropdown>(null);

  const [isCartOpen, setIsCartOpen] =
    useState(false);

  // ========================================
  // REFERENCES
  // ========================================

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  // ========================================
  // DROPDOWN MANAGEMENT
  // ========================================

  function toggleDropdown(
    dropdown: Exclude<NavbarDropdown, null>,
  ) {
    setActiveDropdown((previous) =>
      previous === dropdown
        ? null
        : dropdown,
    );
  }

  function closeDropdown() {
    setActiveDropdown(null);
  }

  // ========================================
  // OPEN NOTIFICATIONS
  // ========================================

  function handleNotificationOpen() {
    const currentUser =
      store.getState().auth.user;

    if (!currentUser?.isActive) {
      closeDropdown();

      router.push("/login");

      return;
    }

    toggleDropdown("notifications");
  }

  // ========================================
  // MARK CUSTOMER NOTIFICATIONS AS READ
  // ========================================

  function handleMarkAllNotificationsRead() {
    const state = store.getState();

    const currentUser = state.auth.user;

    if (
      !currentUser?.isActive ||
      currentUser.id !== user?.id
    ) {
      return;
    }

    const customerNotifications =
      getCustomerNotifications(
        state.notification.notifications,
        currentUser.id,
      );

    customerNotifications
      .filter((notification) => !notification.isRead)
      .forEach((notification) => {
        dispatch(
          markAsRead(notification.id),
        );
      });
  }

  // ========================================
  // OPEN INDIVIDUAL NOTIFICATION
  // ========================================

  function handleNotificationClick(id: string) {
    const state = store.getState();

    const currentUser = state.auth.user;

    if (
      !currentUser?.isActive ||
      currentUser.id !== user?.id
    ) {
      closeDropdown();
      return;
    }

    const notification =
      state.notification.notifications.find(
        (item) =>
          item.id === id &&
          item.userId === currentUser.id,
      );

    if (!notification) return;

    dispatch(markAsRead(notification.id));

    const href =
      getSafeNotificationHref(notification.href);

    if (href) {
      closeDropdown();

      router.push(href);
    }
  }

  // ========================================
  // CART DRAWER MANAGEMENT
  // ========================================

  function handleCartOpen() {
    closeDropdown();
    setIsCartOpen(true);
  }

  function handleCartClose() {
    setIsCartOpen(false);
  }

  // ========================================
  // OUTSIDE CLICK AND ESCAPE
  // ========================================

  useEffect(() => {
    if (!activeDropdown) {
      return;
    }

    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node,
        )
      ) {
        setActiveDropdown(null);
      }
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setActiveDropdown(null);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [activeDropdown]);

  // ========================================
  // SEARCH SUBMISSION
  // ========================================

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      return;
    }

    dispatch(setSearchQuery(query));

    dispatch(addRecentSearch(query));

    closeDropdown();

    router.push(
      `/search?q=${encodeURIComponent(query)}`,
    );
  }

  // ========================================
  // SEARCH DRAWER
  // ========================================

  function handleMobileSearch() {
    closeDropdown();

    if (onSearchOpen) {
      onSearchOpen();
    } else {
      router.push("/search");
    }
  }

  // ========================================
  // MOBILE MENU
  // ========================================

  function handleMobileMenu() {
    closeDropdown();

    if (onMenuOpen) {
      onMenuOpen();
    } else {
      router.push("/categories");
    }
  }

  // ========================================
  // DELIVERY LOCATION
  // ========================================

  function handleLocationClick() {
    closeDropdown();

    if (onLocationClick) {
      onLocationClick();
    } else {
      router.push("/account/addresses");
    }
  }

  // ========================================
  // LOGOUT
  // ========================================

  function handleLogout() {
    dispatch(logout());

    closeDropdown();

    handleCartClose();

    router.push("/");
  }

  // ========================================
  // DROPDOWN ANIMATION
  // ========================================

  const dropdownInitial =
    prefersReducedMotion
      ? false
      : {
          opacity: 0,
          y: 8,
        };

  const dropdownTransition = {
    duration: prefersReducedMotion
      ? 0
      : 0.2,
  };

  // ========================================
  // ACCOUNT LINKS
  // ========================================

  const accountLinks = [
    {
      label: "My Account",
      href: "/account",
      icon: UserRound,
    },
    {
      label: "My Orders",
      href: "/account/orders",
      icon: Package,
    },
    {
      label: "My Addresses",
      href: "/account/addresses",
      icon: MapPin,
    },
    {
      label: "My Wishlist",
      href: "/wishlist",
      icon: Heart,
    },
    {
      label: "Account Settings",
      href: "/account/settings",
      icon: Settings,
    },
  ];

  // ========================================
  // SHARED UI CLASSES
  // ========================================

  const topLinkClass =
    "inline-flex items-center gap-1.5 whitespace-nowrap text-[#800020] transition-colors duration-200 hover:text-[#590016] hover:underline underline-offset-4";

  const dropdownLinkClass =
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#443B38] transition-colors duration-200 hover:bg-[#F8F0F2] hover:text-[#800020]";

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <div
      className={[
        "relative w-full min-w-0",
        "bg-[#F0EAE2]",
        className,
      ].join(" ")}
    >
      <div className="mx-auto max-w-[1440px] px-2.5 sm:px-5 lg:px-8">

        {/* ==================================
            PREMIUM TOP HEADER
        ================================== */}

        {showTopHeader && (
          <div className="flex min-h-[22px] items-center justify-between gap-2 px-1 text-[10px] sm:min-h-[26px] sm:px-2 sm:text-xs">

            {/* Welcome Message */}

            <div className="flex min-w-0 items-center gap-4">
              <span className="truncate font-medium text-[#800020]">
                Welcome to Ruby Watch
              </span>

              <span className="hidden h-3 w-px bg-[#D8CBBE] xl:block" />

              {/* Delivery Location */}

              <button
                type="button"
                onClick={handleLocationClick}
                className="hidden items-center gap-1.5 whitespace-nowrap text-[#75645A] transition-colors hover:text-[#800020] xl:flex"
              >
                <MapPin
                  size={13}
                  className="text-[#800020]"
                />

                <span>
                  {deliveryPincode
                    ? `Deliver to ${deliveryPincode}`
                    : "Deliver to your location"}
                </span>

                <ChevronDown size={11} />
              </button>
            </div>

            {/* Desktop Top Links */}

            <div className="hidden shrink-0 items-center gap-4 lg:flex">
              <Link
                href="/account/orders"
                className={topLinkClass}
              >
                <Truck size={13} />

                Track Order
              </Link>

              <span className="h-3 w-px bg-[#D8CBBE]" />

              <Link
                href="/faq"
                className={topLinkClass}
              >
                <Headphones size={13} />

                Help & Support
              </Link>

              <span className="h-3 w-px bg-[#D8CBBE]" />

              <Link
                href="/contact"
                className={topLinkClass}
              >
                <Phone size={12} />

                Contact Us
              </Link>
            </div>

            {/* Mobile Top Links */}

            <div className="flex shrink-0 items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={handleLocationClick}
                aria-label="Select delivery location"
                className="text-[#800020]"
              >
                <MapPin size={15} />
              </button>

              <Link
                href="/faq"
                aria-label="Help and support"
                className="inline-flex items-center gap-1 text-[#800020]"
              >
                <Headphones size={14} />

                <span className="hidden sm:inline">
                  Help & Support
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* ==================================
            FLOATING WHITE NAVBAR
        ================================== */}

        <div className="relative rounded-xl border border-[#E4D9CA] bg-white shadow-[0_4px_20px_rgba(76,46,32,0.045)] sm:rounded-2xl lg:rounded-t-2xl lg:rounded-b-none lg:border-b-0">

          {/* ==================================
              MAIN NAVBAR ROW
          ================================== */}

          <div className="flex min-h-[52px] min-w-0 items-center justify-between gap-2 px-2.5 py-2 sm:min-h-[56px] sm:gap-4 sm:px-4 lg:min-h-[60px] lg:gap-3 lg:px-4">

            {/* Mobile Menu */}

            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={handleMobileMenu}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#800020] transition-colors hover:bg-[#F8F0F2] focus-visible:outline-2 focus-visible:outline-[#800020] sm:h-9 sm:w-9 lg:hidden"
            >
              <Menu
                size={20}
                strokeWidth={1.8}
              />
            </button>

            {/* Brand Logo */}

            <div className="min-w-0 flex-1 lg:flex-none">
              <NavbarLogo />
            </div>

            {/* ==================================
                DESKTOP SEARCH
            ================================== */}

            <div className="hidden min-w-0 flex-1 lg:block">
              {searchContent ?? (
                <form
                  onSubmit={handleSearch}
                  className="group flex h-11 w-full items-center gap-2 overflow-hidden rounded-full border border-transparent bg-[#F5F1EC] pl-4 pr-1.5 transition-all duration-300 hover:border-[#E4D9CA] focus-within:border-[#800020]/30 focus-within:bg-white focus-within:ring-4 focus-within:ring-[#800020]/5 lg:h-9"
                >
                  <Search
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0 text-[#800020]"
                  />

                  <input
                    type="search"
                    aria-label="Search products"
                    value={searchQuery}
                    onChange={(event) =>
                      setLocalSearchQuery(
                        event.target.value,
                      )
                    }
                    placeholder="Find your style..."
                    className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#333333] outline-none placeholder:text-[#8B827B] [&::-webkit-search-cancel-button]:appearance-none"
                  />

                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() =>
                        setLocalSearchQuery("")
                      }
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8B827B] transition-colors hover:bg-[#F8F0F2] hover:text-[#800020]"
                    >
                      <X size={15} />
                    </button>
                  )}

                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#800020] text-white transition-all duration-200 hover:bg-[#590016] sm:h-9 sm:w-9"
                  >
                    <Search
                      size={16}
                      strokeWidth={2}
                    />
                  </button>
                </form>
              )}
            </div>

            {/* ==================================
                NAVBAR ACTIONS
            ================================== */}

            <div
              ref={dropdownRef}
              className="relative flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3"
            >

              {/* Mobile Search Icon */}

              <div className="hidden sm:block lg:hidden">
                <NavbarAction
                  icon={
                    <Search
                      size={18}
                      strokeWidth={1.8}
                    />
                  }
                  label="Search"
                  showLabel={false}
                  onClick={handleMobileSearch}
                />
              </div>

              {/* Account */}

              <div className="hidden sm:block">
                <NavbarAction
                  icon={
                    <UserRound
                      size={18}
                      strokeWidth={1.8}
                    />
                  }
                  label={
                    isAuthenticated && user
                      ? user.firstName
                      : "Account"
                  }
                  showLabel={showLabels}
                  active={
                    activeDropdown === "account"
                  }
                  expanded={
                    activeDropdown === "account"
                  }
                  onClick={() =>
                    toggleDropdown("account")
                  }
                />
              </div>

              {/* Notifications */}

              {showNotifications && (
                <div className="block shrink-0">
                  <NavbarAction
                    icon={
                      <Bell
                        size={18}
                        strokeWidth={1.8}
                      />
                    }
                    label="Alerts"
                    count={unreadCount}
                    showLabel={showLabels}
                    active={
                      activeDropdown ===
                      "notifications"
                    }
                    expanded={
                      activeDropdown ===
                      "notifications"
                    }
                    onClick={handleNotificationOpen}
                  />
                </div>
              )}

              {/* Wishlist */}

              <NavbarAction
                icon={
                  <Heart
                    size={18}
                    strokeWidth={1.8}
                  />
                }
                label="Wishlist"
                count={wishlistCount}
                href="/wishlist"
                showLabel={showLabels}
                onClick={closeDropdown}
              />

              {/* Cart */}

              <NavbarAction
                icon={
                  <ShoppingBag
                    size={18}
                    strokeWidth={1.8}
                  />
                }
                label="Cart"
                count={cartCount}
                showLabel={showLabels}
                active={isCartOpen}
                expanded={isCartOpen}
                onClick={handleCartOpen}
              />

              {/* ==================================
                  ACCOUNT DROPDOWN
              ================================== */}

              <AnimatePresence>
                {activeDropdown === "account" && (
                  <motion.div
                    initial={dropdownInitial}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: prefersReducedMotion
                        ? 0
                        : 8,
                    }}
                    transition={dropdownTransition}
                    className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[290px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-[#E4D9CA] bg-white shadow-[0_16px_50px_rgba(76,46,32,0.15)]"
                  >
                    {isAuthenticated && user ? (
                      <>
                        {/* User Profile */}

                        <div className="flex items-center gap-3 border-b border-[#E9E1D9] bg-gradient-to-br from-[#F8F0F2] to-[#F9F4EB] p-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#800020] text-base font-semibold text-white shadow-sm">
                            {user.firstName
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#800020]">
                              {user.firstName}{" "}
                              {user.lastName}
                            </p>

                            <p className="mt-1 truncate text-xs text-[#82746B]">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        {/* Account Links */}

                        <div className="space-y-0.5 p-2">
                          {accountLinks.map(
                            (item) => {
                              const Icon =
                                item.icon;

                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={
                                    closeDropdown
                                  }
                                  className={
                                    dropdownLinkClass
                                  }
                                >
                                  <Icon
                                    size={17}
                                    strokeWidth={1.8}
                                    className="text-[#800020]"
                                  />

                                  {item.label}
                                </Link>
                              );
                            },
                          )}
                        </div>

                        {/* Logout */}

                        <div className="border-t border-[#E9E1D9] p-2">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50"
                          >
                            <LogOut size={17} />

                            Logout
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Guest Header */}

                        <div className="border-b border-[#E9E1D9] bg-gradient-to-br from-[#F8F0F2] to-[#F9F4EB] p-5">
                          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#800020] text-[#D4AF37]">
                            <Crown size={22} />
                          </div>

                          <p className="text-lg font-semibold text-[#800020]">
                            Welcome to Ruby Watch
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-[#82746B]">
                            Sign in to manage your
                            orders and wishlist.
                          </p>
                        </div>

                        {/* Authentication Buttons */}

                        <div className="space-y-2.5 p-4">
                          <Link
                            href="/login"
                            onClick={closeDropdown}
                            className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#800020] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#590016]"
                          >
                            <LogIn size={17} />

                            Login
                          </Link>

                          <Link
                            href="/register"
                            onClick={closeDropdown}
                            className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#800020]/30 px-4 py-2.5 text-sm font-medium text-[#800020] transition-colors hover:bg-[#F8F0F2]"
                          >
                            <UserPlus size={17} />

                            Create Account
                          </Link>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ==================================
                  NOTIFICATION DROPDOWN
              ================================== */}

              <AnimatePresence>
                {showNotifications &&
                  isAuthenticated &&
                  user?.isActive &&
                  activeDropdown === "notifications" && (
                  <motion.div
                    initial={dropdownInitial}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: prefersReducedMotion
                        ? 0
                        : 8,
                    }}
                    transition={dropdownTransition}
                    className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[310px] max-w-[calc(100vw-40px)] overflow-hidden rounded-xl border border-[#E4D9CA] bg-white shadow-[0_16px_50px_rgba(76,46,32,0.15)]"
                  >

                    {/* Notification Header */}

                    <div className="flex items-center justify-between gap-3 border-b border-[#E9E1D9] bg-gradient-to-br from-[#F8F0F2] to-[#F9F4EB] p-4">
                      <div>
                        <h3 className="text-sm font-semibold text-[#800020]">
                          Notifications
                        </h3>

                        <p className="mt-1 text-xs text-[#82746B]">
                          {unreadCount} unread
                        </p>
                      </div>

                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllNotificationsRead}
                          className="flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-2 text-[11px] font-medium text-[#800020] transition-colors hover:bg-[#800020] hover:text-white"
                        >
                          <CheckCheck size={15} />

                          Mark all read
                        </button>
                      )}
                    </div>

                    {/* Notification List */}

                    <div className="max-h-[min(260px,45dvh)] overflow-y-auto overscroll-contain">
                      {notifications.length > 0 ? (
                        notifications
                          .slice(0, 5)
                          .map((notification) => (
                            <button
                              key={notification.id}
                              type="button"
                              onClick={() =>
                                handleNotificationClick(
                                  notification.id,
                                )
                              }
                              className={[
                                "flex w-full items-start gap-3",
                                "border-b border-[#E9E1D9]/70",
                                "p-2.5 text-left",
                                "transition-colors",
                                "hover:bg-[#F8F0F2]",
                                notification.isRead
                                  ? "bg-white"
                                  : "bg-[#800020]/[0.035]",
                              ].join(" ")}
                            >
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F0F2] text-[#800020]">
                                <Bell
                                  size={17}
                                  strokeWidth={1.8}
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="break-words text-xs font-semibold text-[#333333]">
                                  {
                                    notification.title
                                  }
                                </p>

                                <p className="mt-0.5 line-clamp-2 break-words text-xs leading-relaxed text-[#82746B]">
                                  {
                                    notification.message
                                  }
                                </p>

                                <p className="mt-1 break-words text-[10px] text-[#82746B]">
                                  {formatNotificationDate(
                                    notification.createdAt,
                                  )}
                                </p>
                              </div>

                              {!notification.isRead && (
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800020]" />
                              )}
                            </button>
                          ))
                      ) : (
                        <div className="flex flex-col items-center px-5 py-8 text-center">
                          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F0F2]">
                            <Bell
                              size={26}
                              strokeWidth={1.5}
                              className="text-[#800020]/50"
                            />
                          </div>

                          <p className="text-sm font-medium text-[#333333]">
                            No notifications
                          </p>

                          <p className="mt-1 text-xs text-[#82746B]">
                            You are all caught up.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* View All Notifications */}

                    <Link
                      href="/account/notifications"
                      onClick={closeDropdown}
                      className="block border-t border-[#E9E1D9] p-3 text-center text-[13px] font-medium text-[#800020] transition-colors hover:bg-[#F8F0F2]"
                    >
                      View All Notifications
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ==================================
              MOBILE SEARCH BAR
          ================================== */}

          <div className="px-2.5 pb-2 sm:px-3 lg:hidden">
            <button
              type="button"
              onClick={handleMobileSearch}
              aria-label="Open product search"
              className="group flex h-[34px] w-full items-center gap-2.5 rounded-full border border-transparent bg-[#F5F1EC] px-3.5 text-left text-xs text-[#8B827B] transition-all duration-200 hover:border-[#800020]/20 hover:bg-[#F8F0F2] focus-visible:outline-2 focus-visible:outline-[#800020] sm:h-9 sm:text-sm"
            >
              <Search
                size={18}
                strokeWidth={1.8}
                className="shrink-0 text-[#800020]"
              />

              <span className="min-w-0 flex-1 truncate">
                Find your style...
              </span>

              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#800020] transition-colors group-hover:bg-[#800020] group-hover:text-white">
                <Search size={13} />
              </span>
            </button>
          </div>

          {/* ==================================
              DESKTOP MENU DIVIDER
          ================================== */}

          <div className="mx-5 hidden h-px bg-[#E9E1D9] lg:block" />
        </div>

        {/* Mobile Bottom Spacing */}

        <div className="h-2.5 lg:hidden" />
      </div>

      {/* ==================================
          DYNAMIC SHOPPING CART DRAWER
      ================================== */}

      <CartDrawer
        open={isCartOpen}
        onClose={handleCartClose}
        title="My Shopping Bag"
        description="Your premium selection"
        size="medium"
        cartHref="/cart"
        shoppingHref="/categories"
        checkoutHref="/checkout"
        showHeader={true}
        showCount={true}
        showCoupon={false}
        showSummary={true}
        showWishlist={true}
        showClearCart={false}
        showStock={true}
        showDiscount={true}
        showViewCart={true}
        showCheckout={true}
        showContinueShopping={true}
        showSecurity={true}
        showFreeDeliveryProgress={true}
        closeOnOverlayClick={true}
        closeOnEscape={true}
        closeOnRouteChange={true}
        animated={true}
      />
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Navbar;

