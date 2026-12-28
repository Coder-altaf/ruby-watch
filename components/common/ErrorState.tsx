"use client";

import { useRef, useState, type ReactNode } from "react";

import Link from "next/link";

import { motion, useReducedMotion } from "framer-motion";

import {
  AlertCircle,
  AlertTriangle,
  WifiOff,
  CloudOff,
  ServerCrash,
  PackageX,
  FileQuestion,
  ShieldAlert,
  LockKeyhole,
  Clock,
  RefreshCw,
  Home,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";

import Button from "@/components/common/Button";

// ==========================================
// ERROR STATE TYPES
// ==========================================

export type ErrorStateVariant =
  | "general"
  | "network"
  | "api"
  | "server"
  | "offline"
  | "not-found"
  | "product-not-found"
  | "unauthorized"
  | "forbidden"
  | "timeout"
  | "custom";

export type ErrorStateSize = "sm" | "md" | "lg";

export interface ErrorStateProps {
  variant?: ErrorStateVariant;

  size?: ErrorStateSize;

  title?: ReactNode;

  description?: ReactNode;

  icon?: ReactNode;

  errorCode?: string | number;

  errorDetails?: string;

  showErrorDetails?: boolean;

  onRetry?: () => void | Promise<void>;

  onRetryError?: (error: unknown) => void;

  onBack?: () => void;

  retryText?: string;

  homeText?: string;

  backText?: string;

  homeHref?: string;

  showRetry?: boolean;

  showHome?: boolean;

  showBack?: boolean;

  loading?: boolean;

  bordered?: boolean;

  animated?: boolean;

  children?: ReactNode;

  className?: string;
}

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

interface ErrorStateConfig {
  icon: LucideIcon;

  title: string;

  description: string;

  code?: string;
}

const variantConfig: Record<ErrorStateVariant, ErrorStateConfig> = {
  general: {
    icon: AlertCircle,

    title: "Something Went Wrong",

    description: "An unexpected error occurred. Please try again.",
  },

  network: {
    icon: WifiOff,

    title: "Connection Lost",

    description: "Please check your internet connection and try again.",
  },

  api: {
    icon: AlertTriangle,

    title: "Unable to Load Data",

    description:
      "We couldn't load the requested information. Please try again shortly.",
  },

  server: {
    icon: ServerCrash,

    title: "Server Error",

    description:
      "We're experiencing a temporary issue. Please try again later.",
  },

  offline: {
    icon: CloudOff,

    title: "You're Offline",

    description: "Connect to the internet and try again.",
  },

  "not-found": {
    icon: FileQuestion,

    title: "Page Not Found",

    description:
      "The page you're looking for doesn't exist or may have been moved.",

    code: "404",
  },

  "product-not-found": {
    icon: PackageX,

    title: "Product Not Found",

    description:
      "The product you're looking for is unavailable or has been removed.",

    code: "404",
  },

  unauthorized: {
    icon: LockKeyhole,

    title: "Authentication Required",

    description: "Please sign in to your account to access this page.",

    code: "401",
  },

  forbidden: {
    icon: ShieldAlert,

    title: "Access Denied",

    description: "You don't have permission to access this page.",

    code: "403",
  },

  timeout: {
    icon: Clock,

    title: "Request Timed Out",

    description:
      "The request is taking longer than expected. Please try again.",
  },

  custom: {
    icon: AlertCircle,

    title: "Unable to Continue",

    description: "Something prevented this action from completing.",
  },
};

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig: Record<
  ErrorStateSize,
  {
    container: string;

    iconWrapper: string;

    innerCircle: string;

    iconSize: number;

    title: string;

    description: string;

    code: string;

    buttonSize: "sm" | "md" | "lg";
  }
> = {
  sm: {
    container: "min-h-[180px] px-4 py-6",

    iconWrapper: "h-16 w-16",

    innerCircle: "h-12 w-12",

    iconSize: 24,

    title: "text-base",

    description: "max-w-xs text-xs",

    code: "text-3xl",

    buttonSize: "sm",
  },

  md: {
    container: "min-h-[320px] px-5 py-10",

    iconWrapper: "h-24 w-24",

    innerCircle: "h-[72px] w-[72px]",

    iconSize: 34,

    title: "text-xl sm:text-2xl",

    description: "max-w-md text-sm",

    code: "text-5xl",

    buttonSize: "md",
  },

  lg: {
    container: "min-h-[440px] px-6 py-14",

    iconWrapper: "h-32 w-32",

    innerCircle: "h-24 w-24",

    iconSize: 44,

    title: "text-2xl sm:text-3xl",

    description: "max-w-lg text-sm sm:text-base",

    code: "text-6xl sm:text-7xl",

    buttonSize: "lg",
  },
};

// ==========================================
// MAIN ERROR STATE COMPONENT
// ==========================================

export function ErrorState({
  variant = "general",

  size = "md",

  title,

  description,

  icon,

  errorCode,

  errorDetails,

  showErrorDetails = false,

  onRetry,

  onRetryError,

  onBack,

  retryText = "Try Again",

  homeText = "Go Home",

  backText = "Go Back",

  homeHref = "/",

  showRetry = true,

  showHome = true,

  showBack = false,

  loading = false,

  bordered = false,

  animated = true,

  children,

  className = "",
}: ErrorStateProps) {
  // ========================================
  // STATE & CONFIGURATION
  // ========================================

  const reduceMotion = useReducedMotion();

  const [retrying, setRetrying] = useState(false);

  const [retryError, setRetryError] = useState<string | null>(null);

  const retryLockRef = useRef(false);

  const config = variantConfig[variant];

  const styles = sizeConfig[size];

  const DefaultIcon = config.icon;

  const resolvedTitle = title ?? config.title;

  const resolvedDescription = description ?? config.description;

  const resolvedCode = errorCode ?? config.code;

  const isLoading = loading || retrying;

  const shouldAnimate = animated && !reduceMotion;

  const isDevelopment = process.env.NODE_ENV === "development";

  // ========================================
  // RETRY HANDLER
  // ========================================

  const handleRetry = async () => {
    if (!onRetry || isLoading || retryLockRef.current) {
      return;
    }

    retryLockRef.current = true;

    setRetrying(true);

    setRetryError(null);

    try {
      await onRetry();
    } catch (error) {
      setRetryError("The request could not be completed. Please try again.");

      onRetryError?.(error);
    } finally {
      retryLockRef.current = false;

      setRetrying(false);
    }
  };

  // ========================================
  // BACK HANDLER
  // ========================================

  const handleBack = () => {
    if (isLoading) {
      return;
    }

    if (onBack) {
      onBack();

      return;
    }

    window.history.back();
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <motion.div
      initial={
        shouldAnimate
          ? {
              opacity: 0,
              y: 12,
            }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: shouldAnimate ? 0.3 : 0,

        ease: "easeOut",
      }}
      aria-busy={isLoading}
      className={[
        "flex w-full flex-col",

        "items-center justify-center",

        "text-center",

        styles.container,

        bordered ? "rounded-xl border border-[#DED9D3] bg-white" : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          ERROR ICON
      ================================ */}

      <div
        aria-hidden="true"
        className={[
          "relative mb-5 flex",

          "shrink-0 items-center",

          "justify-center rounded-full",

          "bg-red-50",

          styles.iconWrapper,
        ].join(" ")}
      >
        {/* Decorative dots */}

        <span
          className="
            absolute -right-1 top-2
            h-2 w-2 rounded-full
            bg-red-300
          "
        />

        <span
          className="
            absolute bottom-1 left-0
            h-1.5 w-1.5 rounded-full
            bg-[#D4A64E]
          "
        />

        {/* Main icon */}

        <div
          className={[
            "flex items-center",

            "justify-center rounded-full",

            "border border-red-200",

            "text-red-700",

            styles.innerCircle,
          ].join(" ")}
        >
          {icon ?? <DefaultIcon size={styles.iconSize} strokeWidth={1.5} />}
        </div>
      </div>

      {/* ================================
          ERROR MESSAGE
      ================================ */}

      <div role="alert" className="w-full">
        {/* Error code */}

        {resolvedCode !== undefined && (
          <div
            className={[
              "mb-3 font-serif",

              "font-semibold tracking-wider",

              "text-[#800020]",

              styles.code,
            ].join(" ")}
          >
            {resolvedCode}
          </div>
        )}

        {/* Error title */}

        <h2
          className={[
            "font-semibold leading-snug",

            "text-[#0D0D0D]",

            styles.title,
          ].join(" ")}
        >
          {resolvedTitle}
        </h2>

        {/* Error description */}

        {resolvedDescription && (
          <div
            className={[
              "mx-auto mt-3",

              "leading-relaxed",

              "text-gray-500",

              styles.description,
            ].join(" ")}
          >
            {resolvedDescription}
          </div>
        )}
      </div>

      {/* ================================
          RETRY FAILURE MESSAGE
      ================================ */}

      {retryError && (
        <div
          role="alert"
          className="
            mt-4 flex w-full max-w-md
            items-start gap-2
            rounded-lg border
            border-red-200 bg-red-50
            p-3 text-left text-xs
            leading-relaxed text-red-700
          "
        >
          <AlertCircle
            size={16}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          <span>{retryError}</span>
        </div>
      )}

      {/* ================================
          ADDITIONAL CONTENT
      ================================ */}

      {children && <div className="mt-5 w-full max-w-md">{children}</div>}

      {/* ================================
          ACTION BUTTONS
      ================================ */}

      <div
        className="
          mt-6 flex flex-wrap
          items-center justify-center
          gap-3
        "
      >
        {/* Retry button */}

        {showRetry && onRetry && (
          <Button
            type="button"
            variant="primary"
            size={styles.buttonSize}
            loading={isLoading}
            loadingText="Retrying..."
            disabled={isLoading}
            onClick={handleRetry}
            leftIcon={<RefreshCw size={16} aria-hidden="true" />}
          >
            {retryText}
          </Button>
        )}

        {/* Back button */}

        {showBack && (
          <Button
            type="button"
            variant="outline"
            size={styles.buttonSize}
            disabled={isLoading}
            onClick={handleBack}
            leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          >
            {backText}
          </Button>
        )}

        {/* Home button */}

        {showHome &&
          (isLoading ? (
            <Button
              variant="outline"
              size={styles.buttonSize}
              disabled
              leftIcon={<Home size={16} />}
            >
              {homeText}
            </Button>
          ) : (
            <Link
              href={homeHref}
              className={[
                "inline-flex items-center",

                "justify-center gap-2",

                "rounded-md border",

                "border-[#800020]",

                "font-medium text-[#800020]",

                "transition-colors",

                "hover:bg-[#800020]/5",

                "focus-visible:outline-none",

                "focus-visible:ring-2",

                "focus-visible:ring-[#D4A64E]",

                "focus-visible:ring-offset-2",

                size === "sm"
                  ? "min-h-9 px-4 text-xs"
                  : size === "lg"
                    ? "min-h-12 px-6 text-sm"
                    : "min-h-11 px-5 text-sm",
              ].join(" ")}
            >
              <Home size={16} aria-hidden="true" />

              {homeText}
            </Link>
          ))}
      </div>

      {/* ================================
          DEVELOPMENT ERROR DETAILS
      ================================ */}

      {isDevelopment && showErrorDetails && errorDetails && (
        <details
          className="
              mt-6 w-full max-w-lg
              rounded-lg border
              border-[#DED9D3]
              bg-[#F5F1EC]
              p-4 text-left
            "
        >
          <summary
            className="
                cursor-pointer
                text-xs font-medium
                text-[#800020]
              "
          >
            Technical Error Details
          </summary>

          <pre
            className="
                mt-3 max-h-48
                overflow-auto
                whitespace-pre-wrap
                break-all text-xs
                leading-relaxed
                text-gray-600
              "
          >
            {errorDetails}
          </pre>
        </details>
      )}
    </motion.div>
  );
}

// ==========================================
// NETWORK ERROR
// ==========================================

export function NetworkError(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState {...props} variant="network" />;
}

// ==========================================
// API ERROR
// ==========================================

export function ApiErrorState(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState {...props} variant="api" />;
}

// ==========================================
// SERVER ERROR
// ==========================================

export function ServerError(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState {...props} variant="server" />;
}

// ==========================================
// OFFLINE ERROR
// ==========================================

export function OfflineError(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState {...props} variant="offline" />;
}

// ==========================================
// PAGE NOT FOUND
// ==========================================

export function NotFoundState(props: Omit<ErrorStateProps, "variant">) {
  return (
    <ErrorState
      size="lg"
      showRetry={false}
      showBack
      {...props}
      variant="not-found"
    />
  );
}

// ==========================================
// PRODUCT NOT FOUND
// ==========================================

export function ProductNotFound(props: Omit<ErrorStateProps, "variant">) {
  return (
    <ErrorState
      size="lg"
      showRetry={false}
      showBack
      {...props}
      variant="product-not-found"
    />
  );
}

// ==========================================
// UNAUTHORIZED ERROR
// ==========================================

export function UnauthorizedState(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState showRetry={false} {...props} variant="unauthorized" />;
}

// ==========================================
// ACCESS DENIED
// ==========================================

export function AccessDenied(props: Omit<ErrorStateProps, "variant">) {
  return (
    <ErrorState showRetry={false} showBack {...props} variant="forbidden" />
  );
}

// ==========================================
// TIMEOUT ERROR
// ==========================================

export function TimeoutError(props: Omit<ErrorStateProps, "variant">) {
  return <ErrorState {...props} variant="timeout" />;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ErrorState;
