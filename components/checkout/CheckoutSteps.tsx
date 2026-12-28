"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  MapPin,
  PackageCheck,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  selectCheckoutStep,
  selectCompletedSteps,
  selectCheckoutError,
  selectCheckoutLoading,
  selectIsProcessing,
  selectIsOrderPlaced,
  selectPaymentStatus,
  setCheckoutStep,
} from "@/store/slices/checkoutSlice";

import type {
  CheckoutStep,
} from "@/types/checkout";

// ==========================================
// CHECKOUT STEPS TYPES
// ==========================================

export type CheckoutStepsVariant =
  | "default"
  | "compact";

export type CheckoutStepStatus =
  | "completed"
  | "current"
  | "pending"
  | "incomplete";

export type CheckoutStepRoutes = Record<
  CheckoutStep,
  string
>;

export interface CheckoutStepConfig {
  id: CheckoutStep;

  label: string;

  description: string;

  icon: LucideIcon;
}

// ==========================================
// CHECKOUT STEPS PROPS
// ==========================================

export interface CheckoutStepsProps {
  variant?: CheckoutStepsVariant;

  routes?: Partial<CheckoutStepRoutes>;

  showHeader?: boolean;

  showProgress?: boolean;

  showLabels?: boolean;

  showDescriptions?: boolean;

  showCompletedStatus?: boolean;

  showError?: boolean;

  allowNavigation?: boolean;

  disabled?: boolean;

  loading?: boolean;

  animated?: boolean;

  onStepChange?: (
    step: CheckoutStep,
  ) => void;

  onNavigate?: (
    step: CheckoutStep,

    href: string,
  ) => void;

  className?: string;
}

// ==========================================
// CHECKOUT STEPS CONFIGURATION
// ==========================================

export const CHECKOUT_STEPS:
  readonly CheckoutStepConfig[] = [
    {
      id: "address",

      label: "Address",

      description:
        "Shipping & billing",

      icon: MapPin,
    },

    {
      id: "payment",

      label: "Payment",

      description:
        "Payment method",

      icon: CreditCard,
    },

    {
      id: "review",

      label: "Review",

      description:
        "Confirm your order",

      icon: ReceiptText,
    },

    {
      id: "success",

      label: "Success",

      description:
        "Order confirmation",

      icon: PackageCheck,
    },
  ];

// ==========================================
// CHECKOUT ROUTES
// ==========================================

export const DEFAULT_CHECKOUT_ROUTES:
  CheckoutStepRoutes = {
    address: "/checkout/address",

    payment: "/checkout/payment",

    review: "/checkout",

    success: "/checkout/success",
  };

// ==========================================
// GET CHECKOUT STEP INDEX
// ==========================================

export function getCheckoutStepIndex(
  step: CheckoutStep,
): number {
  return CHECKOUT_STEPS.findIndex(
    (item) => item.id === step,
  );
}

// ==========================================
// GET CHECKOUT STEP CONFIGURATION
// ==========================================

export function getCheckoutStepConfig(
  step: CheckoutStep,
): CheckoutStepConfig | undefined {
  return CHECKOUT_STEPS.find(
    (item) => item.id === step,
  );
}

// ==========================================
// GET CHECKOUT STEP ROUTE
// ==========================================

export function getCheckoutStepHref(
  step: CheckoutStep,

  routes: Partial<CheckoutStepRoutes> = {},
): string {
  return (
    routes[step] ??
    DEFAULT_CHECKOUT_ROUTES[step]
  );
}

// ==========================================
// GET CHECKOUT STEP STATUS
// ==========================================

export function getCheckoutStepStatus(
  step: CheckoutStep,

  currentStep: CheckoutStep,

  completedSteps:
    readonly CheckoutStep[],

  orderPlaced = false,
): CheckoutStepStatus {
  if (orderPlaced) {
    return "completed";
  }

  if (step === currentStep) {
    return "current";
  }

  const stepIndex =
    getCheckoutStepIndex(step);

  const currentIndex =
    getCheckoutStepIndex(
      currentStep,
    );

  if (stepIndex < currentIndex) {
    return completedSteps.includes(
      step,
    )
      ? "completed"
      : "incomplete";
  }

  return "pending";
}

// ==========================================
// GET CHECKOUT PROGRESS
// ==========================================

export function getCheckoutProgress(
  currentStep: CheckoutStep,

  completedSteps:
    readonly CheckoutStep[],

  orderPlaced = false,
): number {
  if (orderPlaced) {
    return 100;
  }

  const currentIndex =
    getCheckoutStepIndex(
      currentStep,
    );

  const completedCount =
    CHECKOUT_STEPS.filter(
      (step, index) =>
        index < currentIndex &&
        completedSteps.includes(
          step.id,
        ),
    ).length;

  return Math.round(
    (
      completedCount /
      CHECKOUT_STEPS.length
    ) * 100,
  );
}

// ==========================================
// CHECKOUT NAVIGATION VALIDATION
// ==========================================

export interface CheckoutNavigationContext {
  currentStep: CheckoutStep;

  orderPlaced: boolean;

  processing: boolean;

  disabled?: boolean;

  allowNavigation?: boolean;
}

export function canNavigateToCheckoutStep(
  targetStep: CheckoutStep,

  context: CheckoutNavigationContext,
): boolean {
  if (
    context.disabled ||
    context.processing ||
    context.orderPlaced ||
    context.allowNavigation === false
  ) {
    return false;
  }

  const targetIndex =
    getCheckoutStepIndex(
      targetStep,
    );

  const currentIndex =
    getCheckoutStepIndex(
      context.currentStep,
    );

  if (
    targetIndex < 0 ||
    currentIndex < 0
  ) {
    return false;
  }

  // Never navigate directly to success.

  if (targetStep === "success") {
    return false;
  }

  // Only previous steps can be opened.
  // Forward steps must be completed
  // through their actual checkout forms.

  return targetIndex < currentIndex;
}

// ==========================================
// CHECKOUT STEP ITEM PROPS
// ==========================================

interface CheckoutStepItemProps {
  step: CheckoutStepConfig;

  index: number;

  status: CheckoutStepStatus;

  current: boolean;

  clickable: boolean;

  compact?: boolean;

  showLabels?: boolean;

  showDescriptions?: boolean;

  showCompletedStatus?: boolean;

  onClick: (
    step: CheckoutStep,
  ) => void;
}

// ==========================================
// CHECKOUT STEP ITEM
// ==========================================

function CheckoutStepItem({
  step,

  index,

  status,

  current,

  clickable,

  compact = false,

  showLabels = true,

  showDescriptions = true,

  showCompletedStatus = true,

  onClick,
}: CheckoutStepItemProps) {
  const Icon = step.icon;

  const isCompleted =
    status === "completed";

  const isCurrent =
    status === "current";

  const isIncomplete =
    status === "incomplete";

  const statusLabel =
    isCompleted
      ? "Completed"
      : isCurrent
        ? "In progress"
        : isIncomplete
          ? "Needs review"
          : "Pending";

  const circleStyles = [
    "relative flex shrink-0 items-center justify-center",
    "rounded-full border",
    "transition-colors duration-300",
    "motion-reduce:transition-none",

    compact
      ? "h-9 w-9 sm:h-10 sm:w-10"
      : "h-10 w-10 sm:h-12 sm:w-12",

    isCompleted
      ? "border-[#800020] bg-[#800020] text-white"
      : isCurrent
        ? "border-[#800020] bg-[#800020]/10 text-[#800020] ring-4 ring-[#800020]/5"
        : isIncomplete
          ? "border-amber-300 bg-amber-50 text-amber-700"
          : "border-[#DED9D3] bg-[#F5F1EC] text-gray-400",
  ].join(" ");

  const content = (
    <>
      {/* Step icon */}

      <div
        aria-hidden="true"
        className={circleStyles}
      >
        {isCompleted ? (
          <Check
            size={compact ? 18 : 22}
            strokeWidth={2.5}
          />
        ) : (
          <Icon
            size={compact ? 17 : 21}
            strokeWidth={1.7}
          />
        )}
      </div>

      {/* Step information */}

      {showLabels && (
        <span className="mt-2 flex flex-col items-center">
          <span
            className={[
              "text-[11px] font-semibold sm:text-sm",

              isCompleted ||
              isCurrent
                ? "text-[#800020]"
                : isIncomplete
                  ? "text-amber-700"
                  : "text-gray-500",
            ].join(" ")}
          >
            {step.label}
          </span>

          {showDescriptions &&
            !compact && (
              <span className="mt-1 hidden text-center text-[11px] leading-relaxed text-gray-500 md:block">
                {step.description}
              </span>
            )}

          {showCompletedStatus &&
            isCompleted && (
              <span className="mt-1 hidden text-[10px] font-medium text-green-700 sm:block">
                Completed
              </span>
            )}
        </span>
      )}

      <span className="sr-only">
        Step {index + 1}:{" "}
        {step.label}. {statusLabel}.
      </span>
    </>
  );

  const wrapperStyles = [
    "relative z-10 flex w-full min-w-0",
    "flex-col items-center justify-start",
    "rounded-lg px-1 py-1",
    "transition-colors duration-200",
    "motion-reduce:transition-none",

    clickable
      ? "cursor-pointer hover:bg-[#800020]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E]"
      : "cursor-default",
  ].join(" ");

  if (clickable) {
    return (
      <button
        type="button"
        onClick={() =>
          onClick(step.id)
        }
        aria-label={`Go back to ${step.label}`}
        className={wrapperStyles}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      aria-current={
        current ? "step" : undefined
      }
      className={wrapperStyles}
    >
      {content}
    </div>
  );
}

// ==========================================
// CHECKOUT STEPS SKELETON
// ==========================================

export function CheckoutStepsSkeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading checkout steps"
      className={[
        "rounded-xl border border-[#DED9D3] bg-white p-5",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="animate-pulse space-y-5 motion-reduce:animate-none">
        <div className="grid grid-cols-4 gap-3">
          {CHECKOUT_STEPS.map(
            (step) => (
              <div
                key={step.id}
                className="flex flex-col items-center gap-3"
              >
                <div className="h-10 w-10 rounded-full bg-gray-200 sm:h-12 sm:w-12" />

                <div className="h-3 w-12 rounded bg-gray-100 sm:w-16" />
              </div>
            ),
          )}
        </div>

        <div className="h-1.5 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN CHECKOUT STEPS COMPONENT
// ==========================================

export default function CheckoutSteps({
  variant = "default",

  routes = {},

  showHeader = false,

  showProgress = true,

  showLabels = true,

  showDescriptions = true,

  showCompletedStatus = true,

  showError = true,

  allowNavigation = true,

  disabled = false,

  loading = false,

  animated = true,

  onStepChange,

  onNavigate,

  className = "",
}: CheckoutStepsProps) {
  // ========================================
  // ROUTER & REDUX
  // ========================================

  const router = useRouter();

  const dispatch = useAppDispatch();

  const store = useAppStore();

  // ========================================
  // REDUX CHECKOUT STATE
  // ========================================

  const currentStep =
    useAppSelector(
      selectCheckoutStep,
    );

  const completedSteps =
    useAppSelector(
      selectCompletedSteps,
    );

  const checkoutLoading =
    useAppSelector(
      selectCheckoutLoading,
    );

  const processing =
    useAppSelector(
      selectIsProcessing,
    );

  const orderPlaced =
    useAppSelector(
      selectIsOrderPlaced,
    );

  const paymentStatus =
    useAppSelector(
      selectPaymentStatus,
    );

  // ========================================
  // LOCAL NAVIGATION ERROR
  // ========================================

  const [
    navigationError,
    setNavigationError,
  ] = useState<string | null>(null);

  // ========================================
  // DISPLAY & ANIMATION
  // ========================================

  const reduceMotion =
    useReducedMotion();

  const enableAnimation =
    animated && !reduceMotion;

  const isCompact =
    variant === "compact";

  const isLoading =
    loading || checkoutLoading;

  // ========================================
  // ACTIVE STEP VALIDATION
  // ========================================

  const activeStep: CheckoutStep =
    orderPlaced
      ? "success"
      : currentStep === "success"
        ? "review"
        : currentStep;

  const activeIndex =
    getCheckoutStepIndex(
      activeStep,
    );

  const activeStepConfig =
    getCheckoutStepConfig(
      activeStep,
    );

  // ========================================
  // GLOBAL CHECKOUT LOCK
  // ========================================

  const checkoutLocked =
    processing ||
    orderPlaced ||
    paymentStatus === "processing" ||
    paymentStatus === "paid";

  const isDisabled =
    disabled ||
    isLoading ||
    checkoutLocked;

  // ========================================
  // CHECKOUT PROGRESS
  // ========================================

  const progress =
    getCheckoutProgress(
      activeStep,

      completedSteps,

      orderPlaced,
    );

  // ========================================
  // NAVIGATION CONTEXT
  // ========================================

  const navigationContext:
    CheckoutNavigationContext = {
      currentStep: activeStep,

      orderPlaced,

      processing:
        checkoutLocked,

      disabled:
        isDisabled,

      allowNavigation,
    };

  // ========================================
  // HANDLE CHECKOUT STEP CLICK
  // ========================================

  const handleStepClick = (
    targetStep: CheckoutStep,
  ) => {
    setNavigationError(null);

    // Read latest store state before
    // performing any navigation.

    const latestState =
      store.getState();

    const latestStep =
      selectCheckoutStep(
        latestState,
      );

    const latestOrderPlaced =
      selectIsOrderPlaced(
        latestState,
      );

    const latestProcessing =
      selectIsProcessing(
        latestState,
      );

    const latestLoading =
      selectCheckoutLoading(
        latestState,
      );

    const latestPaymentStatus =
      selectPaymentStatus(
        latestState,
      );

    const canNavigate =
      canNavigateToCheckoutStep(
        targetStep,

        {
          currentStep: latestStep,

          orderPlaced:
            latestOrderPlaced,

          processing:
            latestProcessing ||
            latestPaymentStatus ===
              "processing" ||
            latestPaymentStatus ===
              "paid",

          disabled:
            disabled ||
            loading ||
            latestLoading,

          allowNavigation,
        },
      );

    if (!canNavigate) {
      setNavigationError(
        "This checkout step is currently unavailable.",
      );

      return;
    }

    // Dispatch guarded Redux step change.

    dispatch(
      setCheckoutStep(
        targetStep,
      ),
    );

    // Redux can reject the requested
    // transition if validation fails.

    const updatedState =
      store.getState();

    const updatedStep =
      selectCheckoutStep(
        updatedState,
      );

    if (
      updatedStep !== targetStep
    ) {
      setNavigationError(
        selectCheckoutError(
          updatedState,
        ) ??
          "Unable to open this checkout step.",
      );

      return;
    }

    const href =
      getCheckoutStepHref(
        targetStep,
        routes,
      );

    // Optional parent notification.

    onStepChange?.(
      targetStep,
    );

    // Parent can handle navigation
    // when using an inline checkout.

    if (onNavigate) {
      onNavigate(
        targetStep,
        href,
      );

      return;
    }

    // Default route navigation.

    router.push(href);
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (isLoading) {
    return (
      <CheckoutStepsSkeleton
        className={className}
      />
    );
  }

  // ========================================
  // RENDER CHECKOUT STEPS
  // ========================================

  return (
    <motion.nav
      aria-label="Checkout progress"
      initial={
        enableAnimation
          ? { opacity: 0, y: 5 }
          : false
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration:
          enableAnimation ? 0.3 : 0,
      }}
      className={[
        "rounded-xl border border-[#DED9D3] bg-white",

        isCompact
          ? "p-3 sm:p-4"
          : "p-4 sm:p-6",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          HEADER
      ================================== */}

      {showHeader && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#171717]">
              Checkout Progress
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {orderPlaced
                ? "Order placed successfully"
                : (
                    activeStepConfig
                      ?.description ??
                    "Complete your checkout"
                  )}
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-[#F5F1EC] px-3 py-1.5 text-xs font-medium text-[#800020]">
            {progress}%
          </span>
        </div>
      )}

      {/* ==================================
          CHECKOUT STEPPER
      ================================== */}

      <ol className="grid grid-cols-4">
        {CHECKOUT_STEPS.map(
          (step, index) => {
            const status =
              getCheckoutStepStatus(
                step.id,

                activeStep,

                completedSteps,

                orderPlaced,
              );

            const clickable =
              canNavigateToCheckoutStep(
                step.id,

                navigationContext,
              );

            const isLast =
              index ===
              CHECKOUT_STEPS.length -
                1;

            const connectorCompleted =
              orderPlaced ||
              (
                status ===
                  "completed" &&
                index <
                  activeIndex
              );

            return (
              <li
                key={step.id}
                className="relative min-w-0"
              >
                {/* Step connector */}

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={[
                      "pointer-events-none absolute left-1/2 z-0 h-0.5 w-full",

                      isCompact
                        ? "top-[22px] sm:top-6"
                        : "top-6 sm:top-7",

                      connectorCompleted
                        ? "bg-[#800020]"
                        : "bg-[#DED9D3]",
                    ].join(" ")}
                  />
                )}

                {/* Step item */}

                <CheckoutStepItem
                  step={step}
                  index={index}
                  status={status}
                  current={
                    activeStep ===
                    step.id
                  }
                  clickable={
                    clickable
                  }
                  compact={
                    isCompact
                  }
                  showLabels={
                    showLabels
                  }
                  showDescriptions={
                    showDescriptions
                  }
                  showCompletedStatus={
                    showCompletedStatus
                  }
                  onClick={
                    handleStepClick
                  }
                />
              </li>
            );
          },
        )}
      </ol>

      {/* ==================================
          ACTIVE STEP & PROGRESS BAR
      ================================== */}

      {showProgress && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-gray-600">
              {orderPlaced
                ? "Checkout completed"
                : `Step ${activeIndex + 1} of ${CHECKOUT_STEPS.length}`}
            </span>

            <span className="text-xs font-semibold tabular-nums text-[#800020]">
              {progress}% complete
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Completed checkout steps"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              progress
            }
            className="h-1.5 overflow-hidden rounded-full bg-[#F5F1EC]"
          >
            <motion.div
              initial={false}
              animate={{
                width:
                  `${progress}%`,
              }}
              transition={{
                duration:
                  enableAnimation
                    ? 0.3
                    : 0,
              }}
              className="h-full rounded-full bg-[#800020]"
            />
          </div>
        </div>
      )}

      {/* ==================================
          NAVIGATION ERROR
      ================================== */}

      {showError &&
        navigationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
          >
            <AlertCircle
              size={16}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-red-600"
            />

            <p className="text-xs leading-relaxed text-red-700">
              {navigationError}
            </p>
          </div>
        )}

      {/* ==================================
          PROCESSING LOCK INFORMATION
      ================================== */}

      {!orderPlaced &&
        (
          processing ||
          paymentStatus ===
            "processing" ||
          paymentStatus === "paid"
        ) && (
          <div
            role="status"
            className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#F5F1EC] p-3"
          >
            <LockKeyhole
              size={15}
              aria-hidden="true"
              className="shrink-0 text-[#800020]"
            />

            <p className="text-center text-xs text-gray-600">
              Checkout navigation is locked while your order is being processed.
            </p>
          </div>
        )}

      {/* ==================================
          ORDER COMPLETED INFORMATION
      ================================== */}

      {orderPlaced && (
        <div
          role="status"
          className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3"
        >
          <CheckCircle2
            size={18}
            aria-hidden="true"
            className="shrink-0 text-green-700"
          />

          <p className="text-xs font-medium text-green-800">
            Your order has been placed successfully.
          </p>
        </div>
      )}
    </motion.nav>
  );
}

// ==========================================
// NAMED EXPORT
// ==========================================

export { CheckoutSteps };