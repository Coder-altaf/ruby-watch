"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import {
  Mail,
  ArrowRight,
  Crown,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: string;
  isActive: boolean;
}

export interface NewsletterProps {
  title?: string;
  subtitle?: string;
  description?: string;

  placeholder?: string;
  buttonText?: string;
  successMessage?: string;

  source?: string;
  storageKey?: string;

  variant?: "premium" | "minimal" | "card";

  background?: "dark" | "burgundy" | "cream" | "white";

  alignment?: "left" | "center";

  showIcon?: boolean;
  showBenefits?: boolean;
  showPrivacy?: boolean;
  showConsent?: boolean;

  privacyHref?: string;

  benefits?: string[];

  animated?: boolean;

  isActive?: boolean;

  spacing?: "small" | "medium" | "large";

  onSubscribe?: (email: string) => Promise<void> | void;

  className?: string;
}

// ==========================================
// DEFAULT CONFIGURATION
// ==========================================

export const NEWSLETTER_STORAGE_KEY = "ruby-watch:newsletter";

const defaultBenefits = [
  "New Collection Updates",
  "Special Offer Updates",
  "Latest Product News",
];

const spacingClasses = {
  small: "py-8 sm:py-10",
  medium: "py-12 sm:py-14",
  large: "py-14 sm:py-20",
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  dark: {
    background: "bg-[#0D0D0D]",
    title: "text-white",
    subtitle: "text-[#D4A64E]",
    description: "text-gray-300",
    muted: "text-gray-400",
    input: "border-white/20 bg-white/10 text-white placeholder:text-gray-400",
    button: "bg-[#D4A64E] text-[#0D0D0D] hover:bg-[#E5BB70]",
    border: "border-white/15",
    icon: "text-[#D4A64E]",
    link: "text-[#D4A64E]",
  },

  burgundy: {
    background: "bg-[#800020]",
    title: "text-white",
    subtitle: "text-[#E8C780]",
    description: "text-white/85",
    muted: "text-white/75",
    input: "border-white/25 bg-white/10 text-white placeholder:text-white/60",
    button: "bg-[#D4A64E] text-black hover:bg-[#E5BB70]",
    border: "border-white/20",
    icon: "text-[#E8C780]",
    link: "text-[#E8C780]",
  },

  cream: {
    background: "bg-[#F5F1EC]",
    title: "text-[#0D0D0D]",
    subtitle: "text-[#800020]",
    description: "text-gray-600",
    muted: "text-gray-500",
    input: "border-[#DED9D3] bg-white text-black placeholder:text-gray-400",
    button: "bg-[#800020] text-white hover:bg-[#600018]",
    border: "border-[#DED9D3]",
    icon: "text-[#800020]",
    link: "text-[#800020]",
  },

  white: {
    background: "bg-white",
    title: "text-[#0D0D0D]",
    subtitle: "text-[#800020]",
    description: "text-gray-600",
    muted: "text-gray-500",
    input: "border-[#DED9D3] bg-[#F5F1EC] text-black placeholder:text-gray-400",
    button: "bg-[#800020] text-white hover:bg-[#600018]",
    border: "border-[#DED9D3]",
    icon: "text-[#800020]",
    link: "text-[#800020]",
  },
};

// ==========================================
// NORMALIZE EMAIL
// ==========================================

export function normalizeNewsletterEmail(email: string): string {
  return email.trim().toLowerCase();
}

// ==========================================
// VALIDATE EMAIL
// ==========================================

export function isValidNewsletterEmail(email: string): boolean {
  const normalizedEmail = normalizeNewsletterEmail(email);

  if (!normalizedEmail || normalizedEmail.length > 254) {
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(normalizedEmail);
}

// ==========================================
// GET LOCAL SUBSCRIBERS
// ==========================================

export function getNewsletterSubscribers(
  storageKey = NEWSLETTER_STORAGE_KEY,
): NewsletterSubscriber[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedData = window.localStorage.getItem(storageKey);

  if (!storedData) {
    return [];
  }

  const parsedData: unknown = JSON.parse(storedData);

  if (!Array.isArray(parsedData)) {
    throw new Error("Invalid newsletter storage data.");
  }

  return parsedData.filter(
    (subscriber): subscriber is NewsletterSubscriber =>
      subscriber !== null &&
      typeof subscriber === "object" &&
      typeof subscriber.id === "string" &&
      typeof subscriber.email === "string" &&
      typeof subscriber.subscribedAt === "string" &&
      typeof subscriber.source === "string" &&
      typeof subscriber.isActive === "boolean",
  );
}

// ==========================================
// CHECK DUPLICATE SUBSCRIPTION
// ==========================================

export function isNewsletterSubscribed(
  email: string,

  storageKey = NEWSLETTER_STORAGE_KEY,
): boolean {
  const normalizedEmail = normalizeNewsletterEmail(email);

  const subscribers = getNewsletterSubscribers(storageKey);

  return subscribers.some(
    (subscriber) =>
      normalizeNewsletterEmail(subscriber.email) === normalizedEmail &&
      subscriber.isActive,
  );
}

// ==========================================
// SAVE LOCAL SUBSCRIBER
// ==========================================

export function saveNewsletterSubscriber(
  email: string,

  source = "homepage",

  storageKey = NEWSLETTER_STORAGE_KEY,
): NewsletterSubscriber {
  if (typeof window === "undefined") {
    throw new Error("Newsletter storage is unavailable.");
  }

  const normalizedEmail = normalizeNewsletterEmail(email);

  if (!isValidNewsletterEmail(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  const subscribers = getNewsletterSubscribers(storageKey);

  const existingSubscriber = subscribers.find(
    (subscriber) =>
      normalizeNewsletterEmail(subscriber.email) === normalizedEmail,
  );

  if (existingSubscriber?.isActive) {
    throw new Error("This email is already subscribed on this device.");
  }

  const subscriber: NewsletterSubscriber = {
    id:
      existingSubscriber?.id ??
      window.crypto?.randomUUID?.() ??
      `newsletter-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,

    email: normalizedEmail,

    subscribedAt: new Date().toISOString(),

    source,

    isActive: true,
  };

  const updatedSubscribers = [
    ...subscribers.filter(
      (item) => normalizeNewsletterEmail(item.email) !== normalizedEmail,
    ),

    subscriber,
  ];

  window.localStorage.setItem(storageKey, JSON.stringify(updatedSubscribers));

  return subscriber;
}

// ==========================================
// MAIN NEWSLETTER COMPONENT
// ==========================================

export function Newsletter({
  title = "Stay Ahead in Style",

  subtitle = "Join the Ruby Watch Community",

  description = "Sign up for updates about our latest collections, new arrivals and special offers.",

  placeholder = "Enter your email address",

  buttonText = "Subscribe",

  successMessage,

  source = "homepage",

  storageKey = NEWSLETTER_STORAGE_KEY,

  variant = "premium",

  background = "dark",

  alignment = "center",

  showIcon = true,

  showBenefits = true,

  showPrivacy = true,

  showConsent = true,

  privacyHref = "/privacy-policy",

  benefits = defaultBenefits,

  animated = true,

  isActive = true,

  spacing = "large",

  onSubscribe,

  className = "",
}: NewsletterProps) {
  const emailId = useId();

  const consentId = useId();

  const messageId = useId();

  const submitLock = useRef(false);

  const reducedMotion = useReducedMotion();

  const enableAnimation = animated && !reducedMotion;

  const theme = themeConfig[background];

  const isDark = background === "dark" || background === "burgundy";

  const [email, setEmail] = useState("");

  const [consent, setConsent] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // ========================================
  // HANDLE SUBSCRIPTION
  // ========================================

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitLock.current) {
      return;
    }

    setError("");
    setSuccess("");

    const normalizedEmail = normalizeNewsletterEmail(email);

    if (!normalizedEmail) {
      setError("Please enter your email address.");

      return;
    }

    if (!isValidNewsletterEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");

      return;
    }

    if (showConsent && !consent) {
      setError("Please agree to receive newsletter updates.");

      return;
    }

    submitLock.current = true;

    setLoading(true);

    try {
      // Future backend integration
      if (onSubscribe) {
        await onSubscribe(normalizedEmail);
      } else {
        // Frontend-only local storage
        saveNewsletterSubscriber(normalizedEmail, source, storageKey);
      }

      setSuccess(
        successMessage ??
          (onSubscribe
            ? "Thank you! Your subscription has been submitted."
            : "Your email has been saved on this device."),
      );

      setEmail("");

      setConsent(false);
    } catch (subscriptionError) {
      setError(
        subscriptionError instanceof Error
          ? subscriptionError.message
          : "Unable to subscribe. Please try again.",
      );
    } finally {
      setLoading(false);

      submitLock.current = false;
    }
  };

  // ========================================
  // SECTION VISIBILITY
  // ========================================

  if (!isActive) {
    return null;
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <section
      aria-label={title}
      className={`
        relative isolate
        w-full overflow-hidden

        ${theme.background}

        ${spacingClasses[spacing]}

        ${className}
      `}
    >
      {/* =================================
          DECORATIVE BACKGROUND
      ================================= */}

      {variant === "premium" && (
        <>
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -left-32 -top-32
              h-80 w-80 rounded-full
              bg-[#D4A64E]/10
              blur-[100px]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -bottom-32 -right-32
              h-80 w-80 rounded-full
              bg-[#800020]/20
              blur-[100px]
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -left-24 top-10
              h-72 w-72 rounded-full
              border border-[#D4A64E]/10
            "
          />

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute -right-24 bottom-10
              h-72 w-72 rounded-full
              border border-[#D4A64E]/10
            "
          />
        </>
      )}

      <div
        className="
          relative z-10 mx-auto
          max-w-[1440px]
          px-4 sm:px-6 lg:px-8
        "
      >
        <motion.div
          initial={
            enableAnimation
              ? {
                  opacity: 0,
                  y: 20,
                }
              : false
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true }}
          transition={{
            duration: enableAnimation ? 0.5 : 0,
          }}
          className={`
            mx-auto

            ${
              alignment === "left"
                ? "max-w-6xl lg:grid lg:grid-cols-2 lg:items-center lg:gap-16"
                : "max-w-3xl text-center"
            }

            ${
              variant === "card"
                ? `rounded-2xl border p-5 sm:p-10 ${theme.border}`
                : ""
            }
          `}
        >
          {/* =================================
              NEWSLETTER INFORMATION
          ================================= */}

          <div>
            {showIcon && (
              <div
                className={`
                  mb-5 flex h-16 w-16
                  items-center justify-center
                  rounded-full
                  border border-[#D4A64E]/30
                  bg-[#D4A64E]/10

                  ${theme.icon}

                  ${alignment === "center" ? "mx-auto" : ""}
                `}
              >
                <Mail size={30} strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}

            {/* Subtitle */}

            {subtitle && (
              <div
                className={`
                  mb-4 inline-flex
                  items-center gap-2
                  text-xs font-semibold
                  uppercase tracking-[0.18em]

                  ${theme.subtitle}
                `}
              >
                <Crown size={16} aria-hidden="true" />

                {subtitle}
              </div>
            )}

            {/* Title */}

            <h2
              className={`
                font-serif text-3xl
                font-semibold leading-tight
                sm:text-4xl lg:text-5xl

                ${theme.title}
              `}
            >
              {title}
            </h2>

            <div
              className={`
                mt-4 h-0.5 w-16
                bg-[#D4A64E]

                ${alignment === "center" ? "mx-auto" : ""}
              `}
            />

            {/* Description */}

            {description && (
              <p
                className={`
                  mt-5 max-w-xl
                  text-sm leading-7
                  sm:text-base

                  ${theme.description}

                  ${alignment === "center" ? "mx-auto" : ""}
                `}
              >
                {description}
              </p>
            )}
          </div>

          {/* =================================
              NEWSLETTER FORM
          ================================= */}

          <div
            className={`
              w-full

              ${
                alignment === "center"
                  ? "mx-auto mt-8 max-w-xl"
                  : "mt-8 lg:mt-0"
              }
            `}
          >
            <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
              <label htmlFor={emailId} className="sr-only">
                Email address
              </label>

              <div
                className="
                  flex flex-col gap-3
                  sm:flex-row
                "
              >
                {/* Email Input */}

                <div className="relative min-w-0 flex-1">
                  <Mail
                    size={19}
                    aria-hidden="true"
                    className={`
                      pointer-events-none
                      absolute left-4 top-1/2
                      -translate-y-1/2

                      ${theme.icon}
                    `}
                  />

                  <input
                    id={emailId}
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={254}
                    required
                    value={email}
                    disabled={loading}
                    placeholder={placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={messageId}
                    onChange={(event) => {
                      setEmail(event.target.value);

                      setError("");

                      setSuccess("");
                    }}
                    className={`
                      h-14 w-full rounded-lg
                      border py-3 pl-12 pr-4
                      text-sm outline-none
                      transition-all
                      focus:border-[#D4A64E]
                      focus:ring-2
                      focus:ring-[#D4A64E]/20
                      disabled:opacity-60

                      ${theme.input}

                      ${error ? "border-red-400" : ""}
                    `}
                  />
                </div>

                {/* Subscribe Button */}

                <button
                  type="submit"
                  disabled={loading}
                  className={`
                    group inline-flex
                    min-h-14 shrink-0
                    items-center justify-center
                    gap-2 rounded-lg
                    px-6 py-3
                    text-sm font-semibold
                    transition-colors
                    disabled:cursor-not-allowed
                    disabled:opacity-60

                    ${theme.button}
                  `}
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    <>
                      {buttonText}

                      <ArrowRight
                        size={18}
                        className="
                          transition-transform
                          group-hover:translate-x-1
                          motion-reduce:transform-none
                        "
                      />
                    </>
                  )}
                </button>
              </div>

              {/* =================================
                  CONSENT CHECKBOX
              ================================= */}

              {showConsent && (
                <div
                  className="
                    mt-4 flex items-start
                    gap-2 text-left
                  "
                >
                  <input
                    id={consentId}
                    type="checkbox"
                    checked={consent}
                    disabled={loading}
                    required
                    onChange={(event) => {
                      setConsent(event.target.checked);

                      setError("");
                    }}
                    className="
                      mt-0.5 h-4 w-4
                      shrink-0 cursor-pointer
                      accent-[#D4A64E]
                    "
                  />

                  <label
                    htmlFor={consentId}
                    className={`
                      cursor-pointer
                      text-xs leading-5

                      ${theme.muted}
                    `}
                  >
                    I agree to receive newsletter updates and promotional emails
                    from Ruby Watch.
                  </label>
                </div>
              )}

              {/* =================================
                  SUCCESS / ERROR MESSAGES
              ================================= */}

              <div id={messageId} aria-live="polite">
                {error && (
                  <div
                    role="alert"
                    className={`
                      mt-4 flex items-start
                      gap-2 rounded-lg
                      border border-red-400/30
                      p-3 text-left text-sm

                      ${
                        isDark
                          ? "bg-red-500/10 text-red-200"
                          : "bg-red-50 text-red-700"
                      }
                    `}
                  >
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />

                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className={`
                      mt-4 flex items-start
                      gap-2 rounded-lg
                      border border-emerald-500/30
                      p-3 text-left text-sm

                      ${
                        isDark
                          ? "bg-emerald-500/10 text-emerald-200"
                          : "bg-emerald-50 text-emerald-700"
                      }
                    `}
                  >
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

                    <span>{success}</span>
                  </div>
                )}
              </div>
            </form>

            {/* =================================
                NEWSLETTER BENEFITS
            ================================= */}

            {showBenefits && benefits.length > 0 && (
              <div
                className={`
                    mt-6 flex flex-wrap
                    gap-x-5 gap-y-3

                    ${alignment === "center" ? "justify-center" : ""}
                  `}
              >
                {benefits.map((benefit, index) => (
                  <div
                    key={`${benefit}-${index}`}
                    className={`
                          inline-flex
                          items-center gap-1.5
                          text-xs

                          ${theme.description}
                        `}
                  >
                    <Sparkles
                      size={14}
                      className={theme.icon}
                      aria-hidden="true"
                    />

                    {benefit}
                  </div>
                ))}
              </div>
            )}

            {/* =================================
                PRIVACY INFORMATION
            ================================= */}

            {showPrivacy && (
              <div
                className={`
                  mt-6 flex items-center
                  gap-2 text-xs leading-5

                  ${theme.muted}

                  ${alignment === "center" ? "justify-center" : ""}
                `}
              >
                <ShieldCheck
                  size={16}
                  className={`
                    shrink-0 ${theme.icon}
                  `}
                  aria-hidden="true"
                />

                <p>
                  Learn how we handle your information in our{" "}
                  <Link
                    href={privacyHref}
                    className={`
                      font-medium
                      hover:underline

                      ${theme.link}
                    `}
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Newsletter;
