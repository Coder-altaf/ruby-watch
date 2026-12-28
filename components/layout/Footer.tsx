"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Crown,
  Truck,
  ShieldCheck,
  PackageCheck,
  Headphones,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  FaInstagram as Instagram,
  FaFacebookF as Facebook,
  FaYoutube as Youtube,
} from "react-icons/fa";

import type { IconType } from "react-icons";

import { allProducts } from "@/data/products";
import type { Product } from "@/types/product";

// ==========================================
// TYPES
// ==========================================

export interface FooterLink {
  id: string;
  label: string;
  href: string;
}

export interface FooterSection {
  id: string;
  title: string;
  links: FooterLink[];
}

export interface FooterSocialLink {
  platform: "instagram" | "facebook" | "youtube";
  href: string;
}

export interface FooterContact {
  email?: string;
  phone?: string;
  address?: string;
}

export interface FooterProps {
  products?: Product[];
  sections?: FooterSection[];
  socialLinks?: FooterSocialLink[];
  contact?: FooterContact;
  categoryHref?: (slug: string) => string;
  onSubscribe?: (email: string) => void | Promise<void>;
  showBenefits?: boolean;
  showNewsletter?: boolean;
  showSocialLinks?: boolean;
  showContact?: boolean;
  showLegalLinks?: boolean;
  copyrightYear?: number;
  className?: string;
}

// ==========================================
// CONSTANTS
// ==========================================

const NEWSLETTER_STORAGE_KEY = "ruby-watch:newsletter:local";

const categoryOrder = [
  "watches",
  "clocks",
  "goggles",
  "caps",
  "belts",
  "wallets",
  "bags",
  "lights",
];

// FIXED: Using IconType instead of LucideIcon

const socialIcons: Record<FooterSocialLink["platform"], IconType> = {
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
};

const benefits = [
  {
    id: "delivery",
    icon: Truck,
    title: "Delivery Service",
    description: "Shop from your home",
  },
  {
    id: "security",
    icon: ShieldCheck,
    title: "Secure Shopping",
    description: "Shop with confidence",
  },
  {
    id: "quality",
    icon: PackageCheck,
    title: "Quality Products",
    description: "Curated collections",
  },
  {
    id: "support",
    icon: Headphones,
    title: "Customer Support",
    description: "We're here to help",
  },
];

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function createSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatLabel(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function defaultCategoryHref(slug: string): string {
  return `/${encodeURIComponent(slug)}`;
}

function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ==========================================
// DYNAMIC CATEGORY LINKS
// ==========================================

export function getFooterCategoryLinks(
  products: Product[],
  categoryHref = defaultCategoryHref,
): FooterLink[] {
  const categoryMap = new Map<string, FooterLink>();

  products.forEach((product) => {
    if (!product.isActive || !product.category?.trim()) {
      return;
    }

    const slug = createSlug(product.category);

    if (!slug || categoryMap.has(slug)) {
      return;
    }

    categoryMap.set(slug, {
      id: slug,
      label: formatLabel(product.category),
      href: categoryHref(slug),
    });
  });

  return Array.from(categoryMap.values()).sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a.id);
    const bIndex = categoryOrder.indexOf(b.id);

    const aOrder = aIndex === -1 ? 999 : aIndex;
    const bOrder = bIndex === -1 ? 999 : bIndex;

    return aOrder - bOrder || a.label.localeCompare(b.label);
  });
}

// ==========================================
// DEFAULT FOOTER SECTIONS
// ==========================================

export function getFooterSections(
  products: Product[],
  categoryHref = defaultCategoryHref,
): FooterSection[] {
  return [
    {
      id: "categories",
      title: "Shop Categories",
      links: getFooterCategoryLinks(products, categoryHref),
    },

    {
      id: "quick-links",
      title: "Quick Links",
      links: [
        {
          id: "about",
          label: "About Us",
          href: "/about",
        },
        {
          id: "new-arrivals",
          label: "New Arrivals",
          href: "/new-arrivals",
        },
        {
          id: "best-sellers",
          label: "Best Sellers",
          href: "/best-sellers",
        },
        {
          id: "trending",
          label: "Trending Products",
          href: "/trending",
        },
        {
          id: "offers",
          label: "Special Offers",
          href: "/offers",
        },
      ],
    },

    {
      id: "support",
      title: "Customer Support",
      links: [
        {
          id: "contact",
          label: "Contact Us",
          href: "/contact",
        },
        {
          id: "faq",
          label: "Frequently Asked Questions",
          href: "/faq",
        },
        {
          id: "track-order",
          label: "Track Order",
          href: "/account/orders",
        },
        {
          id: "return-refund",
          label: "Return & Refund",
          href: "/return-refund",
        },
        {
          id: "shipping",
          label: "Shipping Policy",
          href: "/shipping-policy",
        },
      ],
    },

    {
      id: "account",
      title: "My Account",
      links: [
        {
          id: "profile",
          label: "My Profile",
          href: "/account",
        },
        {
          id: "orders",
          label: "My Orders",
          href: "/account/orders",
        },
        {
          id: "wishlist",
          label: "My Wishlist",
          href: "/wishlist",
        },
        {
          id: "cart",
          label: "Shopping Cart",
          href: "/cart",
        },
        {
          id: "addresses",
          label: "Saved Addresses",
          href: "/account/addresses",
        },
      ],
    },
  ];
}

// ==========================================
// LOCAL NEWSLETTER STORAGE
// ==========================================

interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export function saveLocalNewsletterSubscriber(
  email: string,
): "saved" | "duplicate" {
  if (typeof window === "undefined") {
    throw new Error("Newsletter storage is unavailable.");
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  const storedValue = window.localStorage.getItem(NEWSLETTER_STORAGE_KEY);

  let subscribers: NewsletterSubscriber[] = [];

  if (storedValue) {
    const parsed: unknown = JSON.parse(storedValue);

    if (!Array.isArray(parsed)) {
      throw new Error("Newsletter storage is invalid.");
    }

    subscribers = parsed.filter(
      (item): item is NewsletterSubscriber =>
        item !== null &&
        typeof item === "object" &&
        typeof item.email === "string" &&
        typeof item.subscribedAt === "string",
    );
  }

  const alreadySubscribed = subscribers.some(
    (subscriber) => subscriber.email.toLowerCase() === normalizedEmail,
  );

  if (alreadySubscribed) {
    return "duplicate";
  }

  subscribers.push({
    email: normalizedEmail,
    subscribedAt: new Date().toISOString(),
  });

  window.localStorage.setItem(
    NEWSLETTER_STORAGE_KEY,
    JSON.stringify(subscribers),
  );

  return "saved";
}

// ==========================================
// BENEFITS SECTION
// ==========================================

function FooterBenefits() {
  return (
    <div
      className="
        border-b border-white/10
        bg-[#151515]
      "
    >
      <div
        className="
          mx-auto grid max-w-[1440px]
          grid-cols-2 gap-6
          px-4 py-8
          sm:px-6
          lg:grid-cols-4 lg:px-8
        "
      >
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div
              key={benefit.id}
              className="
                flex flex-col items-center
                gap-3 text-center
                sm:flex-row sm:text-left
              "
            >
              <div
                className="
                  flex h-12 w-12
                  shrink-0 items-center
                  justify-center
                  rounded-full
                  border border-[#D4A64E]/30
                  bg-[#D4A64E]/5
                  text-[#D4A64E]
                "
              >
                <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div>
                <h3
                  className="
                    text-sm font-semibold
                    text-white
                  "
                >
                  {benefit.title}
                </h3>

                <p
                  className="
                    mt-1 text-xs
                    leading-relaxed
                    text-gray-400
                  "
                >
                  {benefit.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// FOOTER LINK SECTION
// ==========================================

function FooterLinkSection({ section }: { section: FooterSection }) {
  if (section.links.length === 0) {
    return null;
  }

  return (
    <section>
      <h3
        className="
          mb-5 text-sm font-semibold
          tracking-wide text-[#D4A64E]
        "
      >
        {section.title}
      </h3>

      <ul className="space-y-3">
        {section.links.map((link) => (
          <li key={link.id}>
            <Link
              href={link.href}
              className="
                group inline-flex
                items-start gap-1.5
                text-sm leading-relaxed
                text-gray-400
                transition-colors
                hover:text-[#D4A64E]
                focus-visible:outline-2
                focus-visible:outline-[#D4A64E]
              "
            >
              <ChevronRight
                size={13}
                aria-hidden="true"
                className="
                  mt-1 shrink-0
                  text-[#D4A64E]/70
                  transition-transform
                  group-hover:translate-x-0.5
                  motion-reduce:transform-none
                "
              />

              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ==========================================
// SOCIAL MEDIA LINKS
// ==========================================

function FooterSocialLinks({ links }: { links: FooterSocialLink[] }) {
  const validLinks = links.filter((link) => link.href.startsWith("https://"));

  if (validLinks.length === 0) {
    return null;
  }

  return (
    <div className="mt-6">
      <h3
        className="
          mb-3 text-xs font-semibold
          uppercase tracking-widest
          text-[#D4A64E]
        "
      >
        Follow Us
      </h3>

      <div className="flex flex-wrap gap-3">
        {validLinks.map((link) => {
          const Icon = socialIcons[link.platform];

          return (
            <a
              key={link.platform}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ruby Watch on ${link.platform}`}
              className="
                flex h-10 w-10
                items-center justify-center
                rounded-full
                border border-white/15
                text-[#D4A64E]
                transition-colors
                hover:border-[#D4A64E]
                hover:bg-[#D4A64E]
                hover:text-[#0D0D0D]
              "
            >
              <Icon size={18} />
            </a>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// CONTACT INFORMATION
// ==========================================

function FooterContactInfo({ contact }: { contact: FooterContact }) {
  if (!contact.email && !contact.phone && !contact.address) {
    return null;
  }

  return (
    <div className="mt-6 space-y-3">
      {contact.email && (
        <a
          href={`mailto:${contact.email}`}
          className="
            flex items-start gap-3
            break-all text-sm
            text-gray-400
            hover:text-[#D4A64E]
          "
        >
          <Mail
            size={17}
            className="
              mt-0.5 shrink-0
              text-[#D4A64E]
            "
          />

          {contact.email}
        </a>
      )}

      {contact.phone && (
        <a
          href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
          className="
            flex items-center gap-3
            text-sm text-gray-400
            hover:text-[#D4A64E]
          "
        >
          <Phone
            size={17}
            className="
              shrink-0 text-[#D4A64E]
            "
          />

          {contact.phone}
        </a>
      )}

      {contact.address && (
        <div
          className="
            flex items-start gap-3
            text-sm leading-relaxed
            text-gray-400
          "
        >
          <MapPin
            size={18}
            className="
              mt-0.5 shrink-0
              text-[#D4A64E]
            "
          />

          {contact.address}
        </div>
      )}
    </div>
  );
}

// ==========================================
// NEWSLETTER COMPONENT
// ==========================================

function FooterNewsletter({
  onSubscribe,
}: {
  onSubscribe?: FooterProps["onSubscribe"];
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      if (onSubscribe) {
        await onSubscribe(normalizedEmail);

        setMessage("Thank you for subscribing!");
      } else {
        const result = saveLocalNewsletterSubscriber(normalizedEmail);

        setMessage(
          result === "duplicate"
            ? "This email is already saved on this device."
            : "Email saved locally. Newsletter delivery is not connected yet.",
        );
      }

      setEmail("");
    } catch {
      setError("Unable to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className="
        border-y border-white/10
        bg-[#151515]
      "
    >
      <div
        className="
          mx-auto flex max-w-[1440px]
          flex-col gap-6
          px-4 py-8
          sm:px-6
          lg:flex-row lg:items-center
          lg:justify-between lg:px-8
        "
      >
        {/* Newsletter Heading */}

        <div
          className="
            flex items-center gap-4
          "
        >
          <div
            className="
              hidden h-14 w-14
              shrink-0 items-center
              justify-center
              rounded-full
              border border-[#D4A64E]/30
              bg-[#D4A64E]/10
              text-[#D4A64E]
              sm:flex
            "
          >
            <Mail size={26} strokeWidth={1.5} />
          </div>

          <div>
            <p
              className="
                text-[10px] font-semibold
                uppercase tracking-[0.2em]
                text-[#D4A64E]
              "
            >
              Ruby Watch Newsletter
            </p>

            <h2
              className="
                mt-1 font-serif
                text-2xl font-semibold
                text-white sm:text-3xl
              "
            >
              Stay in Style
            </h2>

            <p
              className="
                mt-2 text-sm
                text-gray-400
              "
            >
              Discover new arrivals, collections and exclusive offers.
            </p>
          </div>
        </div>

        {/* Newsletter Form */}

        <div className="w-full lg:max-w-lg">
          <form
            onSubmit={handleSubmit}
            className="
              flex flex-col gap-3
              sm:flex-row
            "
          >
            <div
              className="
                flex min-w-0 flex-1
                items-center gap-3
                rounded-lg
                border border-white/15
                bg-[#222222] px-4
                focus-within:border-[#D4A64E]
              "
            >
              <Mail
                size={18}
                className="
                  shrink-0 text-gray-500
                "
              />

              <input
                type="email"
                name="newsletter-email"
                aria-label="Newsletter email address"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                maxLength={254}
                disabled={loading}
                required
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setMessage("");
                }}
                className="
                  h-12 w-full min-w-0
                  bg-transparent
                  text-sm text-white
                  outline-none
                  placeholder:text-gray-500
                  disabled:opacity-60
                "
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="
                flex h-12 shrink-0
                items-center justify-center
                gap-2 rounded-lg
                bg-[#D4A64E]
                px-6 text-sm font-bold
                text-[#0D0D0D]
                transition-colors
                hover:bg-[#E5BB70]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Subscribing...
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className="
                mt-3 flex items-start
                gap-2 text-xs
                text-green-400
              "
            >
              <CheckCircle2 size={15} className="shrink-0" />

              {message}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="
                mt-3 flex items-start
                gap-2 text-xs text-red-400
              "
            >
              <AlertCircle size={15} className="shrink-0" />

              {error}
            </p>
          )}

          <p
            className="
              mt-3 text-[11px]
              leading-relaxed
              text-gray-500
            "
          >
            By subscribing, you agree to our{" "}
            <Link
              href="/privacy-policy"
              className="
                text-[#D4A64E]
                hover:underline
              "
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN FOOTER COMPONENT
// ==========================================

export function Footer({
  products = allProducts,
  sections,
  socialLinks = [],
  contact = {},
  categoryHref = defaultCategoryHref,
  onSubscribe,
  showBenefits = true,
  showNewsletter = true,
  showSocialLinks = true,
  showContact = true,
  showLegalLinks = true,
  copyrightYear = 2026,
  className = "",
}: FooterProps) {
  const footerSections = sections ?? getFooterSections(products, categoryHref);

  return (
    <footer
      className={`
        w-full bg-[#0D0D0D]
        text-white
        ${className}
      `}
    >
      {/* ==================================
          CUSTOMER BENEFITS
      ================================== */}

      {showBenefits && <FooterBenefits />}

      {/* ==================================
          NEWSLETTER SUBSCRIPTION
      ================================== */}

      {showNewsletter && <FooterNewsletter onSubscribe={onSubscribe} />}

      {/* ==================================
          MAIN FOOTER CONTENT
      ================================== */}

      <div
        className="
          mx-auto max-w-[1440px]
          px-4 py-12
          sm:px-6
          lg:px-8 lg:py-16
        "
      >
        <div
          className="
            grid grid-cols-1
            gap-10
            xl:grid-cols-12
          "
        >
          {/* Brand Information */}

          <section className="xl:col-span-3">
            <Link
              href="/"
              className="
                inline-flex items-center
                gap-3
              "
            >
              <Crown size={42} strokeWidth={1.4} className="text-[#D4A64E]" />

              <div>
                <p
                  className="
                    font-serif text-2xl
                    font-semibold
                    tracking-widest
                    text-[#D4A64E]
                  "
                >
                  RUBY WATCH
                </p>

                <p
                  className="
                    mt-1 text-[9px]
                    uppercase
                    tracking-[0.2em]
                    text-gray-400
                  "
                >
                  Timeless Style
                </p>
              </div>
            </Link>

            <p
              className="
                mt-5 max-w-sm
                text-sm leading-7
                text-gray-400
              "
            >
              Discover premium watches and lifestyle accessories designed to
              complement your everyday style.
            </p>

            <p
              className="
                mt-3 text-xs
                font-medium
                tracking-wider
                text-[#D4A64E]
              "
            >
              Timeless Style. Everyday Elegance.
            </p>

            {showContact && <FooterContactInfo contact={contact} />}

            {showSocialLinks && <FooterSocialLinks links={socialLinks} />}
          </section>

          {/* Footer Navigation */}

          <nav
            aria-label="Footer navigation"
            className="
              grid grid-cols-2
              gap-x-5 gap-y-10
              sm:grid-cols-4
              xl:col-span-9
              xl:gap-8
            "
          >
            {footerSections.map((section) => (
              <FooterLinkSection key={section.id} section={section} />
            ))}
          </nav>
        </div>
      </div>

      {/* ==================================
          FOOTER BOTTOM
      ================================== */}

      <div className="border-t border-white/10">
        <div
          className="
            mx-auto flex max-w-[1440px]
            flex-col items-center
            justify-between gap-4
            px-4 py-6
            text-center
            sm:px-6
            lg:flex-row lg:px-8
            lg:text-left
          "
        >
          <p
            className="
              text-xs leading-relaxed
              text-gray-500
            "
          >
            © {copyrightYear} Ruby Watch. All rights reserved.
          </p>

          {showLegalLinks && (
            <div
              className="
                flex flex-wrap
                items-center
                justify-center
                gap-x-5 gap-y-3
              "
            >
              <Link
                href="/privacy-policy"
                className="
                  text-xs text-gray-400
                  hover:text-[#D4A64E]
                "
              >
                Privacy Policy
              </Link>

              <Link
                href="/terms-conditions"
                className="
                  text-xs text-gray-400
                  hover:text-[#D4A64E]
                "
              >
                Terms & Conditions
              </Link>

              <Link
                href="/return-refund"
                className="
                  text-xs text-gray-400
                  hover:text-[#D4A64E]
                "
              >
                Return & Refund
              </Link>
            </div>
          )}

          <div
            className="
              flex items-center gap-2
              text-xs text-gray-400
            "
          >
            <Crown size={17} className="text-[#D4A64E]" />
            Crafted for Your Lifestyle
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
