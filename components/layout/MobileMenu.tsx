"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
  Crown,
  Home,
  Watch,
  Clock3,
  Glasses,
  Shirt,
  Wallet,
  ShoppingBag,
  Lightbulb,
  ChevronDown,
  ChevronRight,
  UserRound,
  Heart,
  Package,
  MapPin,
  Bell,
  LogIn,
  LogOut,
  UserPlus,
  Headphones,
  Phone,
  Search,
  Sparkles,
  Tag,
  Settings,
  Info,
  type LucideIcon,
} from "lucide-react";

import Drawer from "@/components/common/Drawer";

import { allProducts } from "@/data/products";

import type { Product } from "@/types/product";

import {
  getDesktopMenuItems,
  type DesktopMenuItem,
} from "@/components/layout/DesktopMenu";

import {
  getMegaMenuData,
  type MegaMenuSubcategory,
} from "@/components/layout/MegaMenu";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectUser,
  selectIsAuthenticated,
  logout,
} from "@/store/slices/authSlice";

import { selectCartCount } from "@/store/slices/cartSlice";

import { selectWishlistCount } from "@/store/slices/wishlistSlice";

import { selectUnreadCount } from "@/store/slices/notificationSlice";

// ==========================================
// TYPES
// ==========================================

export interface MobileMenuProps {
  isOpen: boolean;

  onClose: () => void;

  onSearchOpen?: () => void;

  items?: DesktopMenuItem[];

  products?: Product[];

  subcategories?: MegaMenuSubcategory[];

  categoryHref?: (slug: string) => string;

  showSearch?: boolean;

  showAccount?: boolean;

  showSupport?: boolean;

  showOffers?: boolean;

  showNewArrivals?: boolean;

  showBrands?: boolean;

  allowMultiple?: boolean;

  footerContent?: ReactNode;

  className?: string;
}

interface MobileMenuLinkProps {
  label: string;

  href: string;

  icon?: LucideIcon;

  count?: number;

  highlight?: boolean;

  onClick?: () => void;
}

// ==========================================
// CATEGORY ICONS
// ==========================================

const categoryIcons: Record<string, LucideIcon> = {
  watches: Watch,
  clocks: Clock3,
  goggles: Glasses,
  caps: Shirt,
  belts: Tag,
  wallets: Wallet,
  bags: ShoppingBag,
  lights: Lightbulb,
};

// ==========================================
// REUSABLE MOBILE MENU LINK
// ==========================================

function MobileMenuLink({
  label,
  href,
  icon: Icon,
  count = 0,
  highlight = false,
  onClick,
}: MobileMenuLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={[
        "group flex min-h-11 items-center",
        "gap-2 rounded-lg px-2.5 py-2",
        "text-sm font-medium",
        "transition-colors duration-200",
        "hover:bg-[#F8F0F2]",
        "focus-visible:outline-2",
        "focus-visible:outline-[#800020]",

        highlight ? "text-[#800020]" : "text-[#333333] hover:text-[#800020]",
      ].join(" ")}
    >
      {Icon && (
        <Icon size={16} strokeWidth={1.7} className="shrink-0 text-[#800020]" />
      )}

      <span className="min-w-0 flex-1">{label}</span>

      {count > 0 && (
        <span
          className="
            flex h-5 min-w-5
            items-center justify-center
            rounded-full bg-[#800020]
            px-1 text-[10px]
            font-semibold text-white
          "
        >
          {count > 99 ? "99+" : count}
        </span>
      )}

      <ChevronRight
        size={15}
        className="
          shrink-0 text-gray-400
          transition-transform
          group-hover:translate-x-1
          motion-reduce:transform-none
        "
      />
    </Link>
  );
}

// ==========================================
// SECTION HEADING
// ==========================================

function MenuSectionHeading({ children }: { children: ReactNode }) {
  return (
    <h3
      className="
        mb-1 px-2.5 text-[10px]
        font-bold uppercase
        tracking-[0.10em]
        text-[#A67C32]
      "
    >
      {children}
    </h3>
  );
}

// ==========================================
// EXPANDABLE CATEGORY
// ==========================================

interface MobileCategoryProps {
  item: DesktopMenuItem;

  products: Product[];

  subcategories: MegaMenuSubcategory[];

  expanded: boolean;

  showBrands: boolean;

  onToggle: () => void;

  onClose: () => void;
}

function MobileCategory({
  item,
  products,
  subcategories,
  expanded,
  showBrands,
  onToggle,
  onClose,
}: MobileCategoryProps) {
  const prefersReducedMotion = useReducedMotion();

  const Icon = categoryIcons[item.categorySlug ?? ""] ?? ShoppingBag;

  const menuData = getMegaMenuData(item, products, subcategories, 0, 6, 12);

  const hasChildren =
    menuData.subcategories.length > 0 ||
    menuData.genders.length > 0 ||
    menuData.collections.length > 0 ||
    (showBrands && menuData.brands.length > 0);

  const panelId = `mobile-category-${item.id}`;

  return (
    <div
      className="
        border-b border-[#E4D9CA]/60
        last:border-b-0
      "
    >
      {/* Category Header */}

      <div
        className={[
          "flex items-center rounded-lg",
          "transition-colors",

          expanded ? "bg-[#F5F1EC] text-[#800020]" : "text-[#333333]",
        ].join(" ")}
      >
        <Link
          href={item.href}
          onClick={onClose}
          className="
            flex min-h-[44px]
            min-w-0 flex-1
            items-center gap-3
            rounded-lg px-2.5 py-2
            text-sm font-medium
            hover:text-[#800020]
          "
        >
          <Icon
            size={18}
            strokeWidth={1.7}
            className="shrink-0 text-[#800020]"
          />

          <span className="flex-1">{item.label}</span>

          {item.badge && (
            <span
              className="
                rounded bg-[#D4AF37]
                px-1.5 py-0.5
                text-[9px] font-bold
                text-[#0D0D0D]
              "
            >
              {item.badge}
            </span>
          )}
        </Link>

        {hasChildren ? (
          <button
            type="button"
            aria-label={`Toggle ${item.label} categories`}
            aria-expanded={expanded}
            aria-controls={expanded ? panelId : undefined}
            onClick={onToggle}
            className="
              mr-1 flex h-10 w-10
              shrink-0 items-center
              justify-center rounded-lg
              hover:bg-[#800020]/5
              focus-visible:outline-2
              focus-visible:outline-[#800020]
            "
          >
            <ChevronDown
              size={16}
              className={[
                "transition-transform",
                "duration-200",
                "motion-reduce:transition-none",

                expanded ? "rotate-180 text-[#800020]" : "text-gray-400",
              ].join(" ")}
            />
          </button>
        ) : (
          <ChevronRight size={16} className="mr-3 text-gray-400" />
        )}
      </div>

      {/* Expandable Category Content */}

      <AnimatePresence initial={false}>
        {expanded && hasChildren && (
          <motion.div
            id={panelId}
            initial={
              prefersReducedMotion
                ? false
                : {
                    height: 0,
                    opacity: 0,
                  }
            }
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.25,
            }}
            className="overflow-hidden"
          >
            <div
              className="
                ml-4 mt-1 space-y-2
                border-l-2
                border-[#D4AF37]/40
                pb-2 pl-3
              "
            >
              {/* Subcategories */}

              {menuData.subcategories.length > 0 && (
                <div>
                  <p
                    className="
                      mb-1 text-[10px]
                      font-bold uppercase
                      tracking-wider
                      text-[#A67C32]
                    "
                  >
                    Shop by Category
                  </p>

                  {menuData.subcategories.map((subcategory) => (
                    <Link
                      key={subcategory.id}
                      href={subcategory.href}
                      onClick={onClose}
                      className="
                          block rounded-md
                          px-2 py-1.5
                          text-[13px] text-[#665B58]
                          hover:bg-[#F8F0F2]
                          hover:text-[#800020]
                        "
                    >
                      {subcategory.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* Gender */}

              {menuData.genders.length > 0 && (
                <div>
                  <p
                    className="
                      mb-1 text-[10px]
                      font-bold uppercase
                      tracking-wider
                      text-[#A67C32]
                    "
                  >
                    Shop by Gender
                  </p>

                  {menuData.genders.map((gender) => (
                    <Link
                      key={gender.id}
                      href={gender.href}
                      onClick={onClose}
                      className="
                          block rounded-md
                          px-2 py-1.5
                          text-[13px] text-[#665B58]
                          hover:bg-[#F8F0F2]
                          hover:text-[#800020]
                        "
                    >
                      {gender.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* Collections */}

              {menuData.collections.length > 0 && (
                <div>
                  <p
                    className="
                      mb-1 text-[10px]
                      font-bold uppercase
                      tracking-wider
                      text-[#A67C32]
                    "
                  >
                    Discover More
                  </p>

                  {menuData.collections.map((collection) => (
                    <Link
                      key={collection.id}
                      href={collection.href}
                      onClick={onClose}
                      className="
                          block rounded-md
                          px-2 py-1.5
                          text-[13px] text-[#665B58]
                          hover:bg-[#F8F0F2]
                          hover:text-[#800020]
                        "
                    >
                      {collection.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* Brands */}

              {showBrands && menuData.brands.length > 0 && (
                <div>
                  <p
                    className="
                        mb-1 text-[10px]
                        font-bold uppercase
                        tracking-wider
                        text-[#A67C32]
                      "
                  >
                    Popular Brands
                  </p>

                  {menuData.brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={brand.href}
                      onClick={onClose}
                      className="
                            block rounded-md
                            px-2 py-1.5
                            text-[13px] text-[#665B58]
                            hover:bg-[#F8F0F2]
                            hover:text-[#800020]
                          "
                    >
                      {brand.label}
                    </Link>
                  ))}
                </div>
              )}

              {/* View All */}

              <Link
                href={item.href}
                onClick={onClose}
                className="
                  inline-flex items-center
                  gap-2 px-2 py-1.5
                  text-xs font-semibold
                  text-[#800020]
                  hover:underline
                "
              >
                View All {item.label}
                <ChevronRight size={14} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// MAIN MOBILE MENU
// ==========================================

export function MobileMenu({
  isOpen,

  onClose,

  onSearchOpen,

  items,

  products = allProducts,

  subcategories = [],

  categoryHref,

  showSearch = true,

  showAccount = true,

  showSupport = true,

  showOffers = true,

  showNewArrivals = true,

  showBrands = true,

  allowMultiple = false,

  footerContent,

  className = "",
}: MobileMenuProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  // ========================================
  // REDUX DATA
  // ========================================

  const user = useAppSelector(selectUser);

  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const cartCount = useAppSelector(selectCartCount);

  const wishlistCount = useAppSelector(selectWishlistCount);

  const unreadCount = useAppSelector(selectUnreadCount);

  // ========================================
  // LOCAL STATE
  // ========================================

  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  // ========================================
  // DYNAMIC NAVIGATION
  // ========================================

  const categoryItems = (
    items ?? getDesktopMenuItems(products, categoryHref)
  ).filter((item) => item.isActive !== false);

  // ========================================
  // TOGGLE CATEGORY
  // ========================================

  function toggleCategory(id: string) {
    setExpandedCategories((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      return allowMultiple ? [...previous, id] : [id];
    });
  }

  // ========================================
  // CLOSE MENU
  // ========================================

  function handleClose() {
    setExpandedCategories([]);

    onClose();
  }

  // ========================================
  // OPEN SEARCH
  // ========================================

  function handleSearch() {
    handleClose();

    if (onSearchOpen) {
      onSearchOpen();

      return;
    }

    router.push("/search");
  }

  // ========================================
  // LOGOUT
  // ========================================

  function handleLogout() {
    dispatch(logout());

    handleClose();

    router.push("/");
  }

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      position="left"
      size="sm"
      title="Ruby Watch"
      showCloseButton
      closeOnEscape
      closeOnOutsideClick
      className={`max-w-full bg-white ${className}`}
      headerClassName="
        bg-[#F5F1EC]
        border-b border-[#E4D9CA]
      "
      bodyClassName="
        !p-0
        !overflow-y-auto
        !overflow-x-hidden
      "
    >
      <div className="flex min-h-full flex-col">
        {/* ==================================
            PREMIUM BRAND HEADER
        ================================== */}

        <Link
          href="/"
          onClick={handleClose}
          className="
            flex items-center gap-4
            bg-[#800020]
            px-3 py-3 text-white
          "
        >
          <Crown size={22} strokeWidth={1.4} className="text-[#D4AF37]" />

          <div>
            <p
              className="
                font-serif text-base
                font-semibold
                tracking-wide
              "
            >
              RUBY WATCH
            </p>

            <p
              className="
                mt-1 text-[10px]
                tracking-wider
                text-[#D4AF37]
              "
            >
              PREMIUM LIFESTYLE
            </p>
          </div>
        </Link>

        {/* ==================================
            CUSTOMER PROFILE
        ================================== */}

        {showAccount && (
          <section
            className="
              border-b border-[#E4D9CA]
              bg-[#F5F1EC] p-3
            "
          >
            {isAuthenticated && user ? (
              <>
                <Link
                  href="/account"
                  onClick={handleClose}
                  className="
                    flex items-center gap-3
                  "
                >
                  <div
                    className="
                      flex h-9 w-9
                      shrink-0 items-center
                      justify-center rounded-full
                      bg-[#800020]
                      text-lg font-semibold
                      text-white
                    "
                  >
                    {user.firstName.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="
                        truncate text-sm
                        font-semibold
                        text-[#0D0D0D]
                      "
                    >
                      Hello, {user.firstName}
                    </p>

                    <p
                      className="
                        mt-1 truncate
                        text-xs text-gray-500
                      "
                    >
                      {user.email}
                    </p>
                  </div>

                  <ChevronRight size={18} className="text-[#800020]" />
                </Link>
              </>
            ) : (
              <>
                <div
                  className="
                    flex items-center gap-3
                  "
                >
                  <div
                    className="
                      flex h-9 w-9
                      shrink-0 items-center
                      justify-center rounded-full
                      bg-white text-[#800020]
                    "
                  >
                    <UserRound size={22} />
                  </div>

                  <div>
                    <p
                      className="
                        text-sm font-semibold
                        text-[#0D0D0D]
                      "
                    >
                      Welcome to Ruby Watch
                    </p>

                    <p
                      className="
                        mt-1 text-xs
                        text-gray-500
                      "
                    >
                      Sign in to your account
                    </p>
                  </div>
                </div>

                <div
                  className="
                    mt-2 grid grid-cols-2
                    gap-2
                  "
                >
                  <Link
                    href="/login"
                    onClick={handleClose}
                    className="
                      flex items-center
                      justify-center gap-2
                      rounded-lg bg-[#800020]
                      px-2.5 py-2
                      text-xs font-medium
                      text-white
                      hover:bg-[#600018]
                    "
                  >
                    <LogIn size={15} />
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={handleClose}
                    className="
                      flex items-center
                      justify-center gap-2
                      rounded-lg border
                      border-[#800020]
                      px-2.5 py-2
                      text-xs font-medium
                      text-[#800020]
                      hover:bg-white
                    "
                  >
                    <UserPlus size={15} />
                    Register
                  </Link>
                </div>
              </>
            )}
          </section>
        )}

        {/* ==================================
            SEARCH SHORTCUT
        ================================== */}

        {showSearch && (
          <div className="px-3 pt-2">
            <button
              type="button"
              onClick={handleSearch}
              className="
                flex h-10 w-full
                items-center gap-3
                rounded-lg border
                border-[#E4D9CA]
                bg-[#F5F1EC] px-3
                text-left text-xs
                text-gray-500
                hover:border-[#800020]
              "
            >
              <Search size={18} className="text-[#800020]" />
              Find your style...
            </button>
          </div>
        )}

        {/* ==================================
            MAIN NAVIGATION
        ================================== */}

        <nav aria-label="Mobile navigation" className="min-w-0 p-2">
          <MobileMenuLink
            label="Home"
            href="/"
            icon={Home}
            onClick={handleClose}
          />

          {showNewArrivals && (
            <MobileMenuLink
              label="New Arrivals"
              href="/new-arrivals"
              icon={Sparkles}
              highlight
              onClick={handleClose}
            />
          )}

          {showOffers && (
            <MobileMenuLink
              label="Special Offers"
              href="/offers"
              icon={Tag}
              highlight
              onClick={handleClose}
            />
          )}

          {/* ABOUT US */}

          <MobileMenuLink
            label="About Us"
            href="/about"
            icon={Info}
            onClick={handleClose}
          />

          {/* Dynamic Categories */}

          <div
            className="
              mt-2 border-t
              border-[#E4D9CA] pt-2
            "
          >
            <MenuSectionHeading>Shop by Category</MenuSectionHeading>

            {categoryItems.map((item) => (
              <MobileCategory
                key={item.id}
                item={item}
                products={products}
                subcategories={subcategories}
                showBrands={showBrands}
                expanded={expandedCategories.includes(item.id)}
                onToggle={() => toggleCategory(item.id)}
                onClose={handleClose}
              />
            ))}
          </div>

          {/* ==================================
              SHOPPING SHORTCUTS
          ================================== */}

          <div
            className="
              mt-2 border-t
              border-[#E4D9CA] pt-2
            "
          >
            <MenuSectionHeading>My Shopping</MenuSectionHeading>

            <MobileMenuLink
              label="My Cart"
              href="/cart"
              icon={ShoppingBag}
              count={cartCount}
              onClick={handleClose}
            />

            <MobileMenuLink
              label="My Wishlist"
              href="/wishlist"
              icon={Heart}
              count={wishlistCount}
              onClick={handleClose}
            />

            <MobileMenuLink
              label="My Orders"
              href="/account/orders"
              icon={Package}
              onClick={handleClose}
            />

            <MobileMenuLink
              label="Notifications"
              href="/account/notifications"
              icon={Bell}
              count={unreadCount}
              onClick={handleClose}
            />
          </div>

          {/* ==================================
              ACCOUNT NAVIGATION
          ================================== */}

          {showAccount && isAuthenticated && (
            <div
              className="
                mt-2 border-t
                border-[#E4D9CA] pt-2
              "
            >
              <MenuSectionHeading>My Account</MenuSectionHeading>

              <MobileMenuLink
                label="My Profile"
                href="/account"
                icon={UserRound}
                onClick={handleClose}
              />

              <MobileMenuLink
                label="Saved Addresses"
                href="/account/addresses"
                icon={MapPin}
                onClick={handleClose}
              />

              <MobileMenuLink
                label="Account Settings"
                href="/account/settings"
                icon={Settings}
                onClick={handleClose}
              />

              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex min-h-11 w-full
                  items-center gap-3
                  rounded-lg px-2.5 py-2
                  text-left text-sm
                  font-medium text-red-600
                  hover:bg-red-50
                "
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}

          {/* ==================================
              CUSTOMER SUPPORT
          ================================== */}

          {showSupport && (
            <div
              className="
                mt-2 border-t
                border-[#E4D9CA] pt-2
              "
            >
              <MenuSectionHeading>Help & Support</MenuSectionHeading>

              <MobileMenuLink
                label="Help Center"
                href="/faq"
                icon={Headphones}
                onClick={handleClose}
              />

              <MobileMenuLink
                label="Contact Us"
                href="/contact"
                icon={Phone}
                onClick={handleClose}
              />

              <MobileMenuLink
                label="Track Order"
                href="/account/orders"
                icon={Package}
                onClick={handleClose}
              />
            </div>
          )}
        </nav>

        {/* ==================================
            MOBILE MENU FOOTER
        ================================== */}

        <footer
          className="
            mt-auto border-t
            border-[#E4D9CA]
            bg-[#F5F1EC]
            px-3 py-3 text-center
          "
        >
          {footerContent ?? (
            <>
              <Crown
                size={18}
                strokeWidth={1.5}
                className="
                  mx-auto mb-2
                  text-[#A67C32]
                "
              />

              <p
                className="
                  font-serif text-base
                  font-semibold
                  tracking-wide
                  text-[#800020]
                "
              >
                RUBY WATCH
              </p>

              <p
                className="
                  mt-2 text-xs
                  leading-relaxed
                  text-gray-500
                "
              >
                Timeless Style. Everyday Elegance.
              </p>

              <div
                className="
                  mt-2 flex flex-wrap
                  justify-center gap-3
                  text-[10px]
                  text-gray-500
                "
              >
                <Link
                  href="/privacy-policy"
                  onClick={handleClose}
                  className="hover:text-[#800020]"
                >
                  Privacy Policy
                </Link>

                <span>Â·</span>

                <Link
                  href="/terms-conditions"
                  onClick={handleClose}
                  className="hover:text-[#800020]"
                >
                  Terms & Conditions
                </Link>
              </div>
            </>
          )}
        </footer>
      </div>
    </Drawer>
  );
}

export default MobileMenu;


