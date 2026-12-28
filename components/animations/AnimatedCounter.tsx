"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { animate, useInView, useReducedMotion } from "framer-motion";

// ==========================================
// ANIMATED COUNTER TYPES
// ==========================================

export type CounterFormat = "number" | "currency" | "percentage" | "compact";

export type CounterEasing = "linear" | "easeIn" | "easeOut" | "easeInOut";

export interface AnimatedCounterProps {
  value: number;

  from?: number;

  duration?: number;

  delay?: number;

  decimals?: number;

  prefix?: string;

  suffix?: string;

  format?: CounterFormat;

  locale?: string;

  currency?: string;

  useGrouping?: boolean;

  easing?: CounterEasing;

  inView?: boolean;

  once?: boolean;

  amount?: number | "some" | "all";

  disabled?: boolean;

  className?: string;

  style?: CSSProperties;
}

// ==========================================
// NUMBER VALIDATION
// ==========================================

function normalizeNumber(
  value: number,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

// ==========================================
// FORMAT COUNTER OPTIONS
// ==========================================

export interface FormatCounterOptions {
  format?: CounterFormat;

  decimals?: number;

  locale?: string;

  currency?: string;

  prefix?: string;

  suffix?: string;

  useGrouping?: boolean;
}

// ==========================================
// FORMAT COUNTER VALUE
// ==========================================

export function formatCounterValue(
  value: number,
  {
    format = "number",

    decimals = 0,

    locale = "en-IN",

    currency = "INR",

    prefix = "",

    suffix = "",

    useGrouping = true,
  }: FormatCounterOptions = {},
): string {
  const safeValue = Number.isFinite(value) ? value : 0;

  const safeDecimals = Math.floor(normalizeNumber(decimals, 0, 0, 10));

  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: safeDecimals,

    maximumFractionDigits: safeDecimals,

    useGrouping,
  };

  let formattedValue: string;

  try {
    switch (format) {
      case "currency":
        formattedValue = new Intl.NumberFormat(locale, {
          ...options,

          style: "currency",

          currency,
        }).format(safeValue);

        break;

      case "percentage":
        formattedValue = new Intl.NumberFormat(locale, {
          ...options,

          style: "percent",
        }).format(safeValue / 100);

        break;

      case "compact":
        formattedValue = new Intl.NumberFormat(locale, {
          ...options,

          notation: "compact",

          compactDisplay: "short",
        }).format(safeValue);

        break;

      default:
        formattedValue = new Intl.NumberFormat(locale, options).format(
          safeValue,
        );
    }
  } catch {
    formattedValue = safeValue.toFixed(safeDecimals);
  }

  return `${prefix}${formattedValue}${suffix}`;
}

// ==========================================
// MAIN ANIMATED COUNTER
// ==========================================

export function AnimatedCounter({
  value,

  from = 0,

  duration = 1.5,

  delay = 0,

  decimals = 0,

  prefix = "",

  suffix = "",

  format = "number",

  locale = "en-IN",

  currency = "INR",

  useGrouping = true,

  easing = "easeOut",

  inView = true,

  once = true,

  amount = 0.2,

  disabled = false,

  className = "",

  style,
}: AnimatedCounterProps) {
  // ========================================
  // ELEMENT REFERENCE
  // ========================================

  const counterRef = useRef<HTMLSpanElement>(null);

  // ========================================
  // SAFE VALUES
  // ========================================

  const safeValue = Number.isFinite(value) ? value : 0;

  const safeFrom = Number.isFinite(from) ? from : 0;

  const safeDuration = normalizeNumber(duration, 1.5, 0, 60);

  const safeDelay = normalizeNumber(delay, 0, 0, 30);

  const safeAmount =
    typeof amount === "number" ? normalizeNumber(amount, 0.2, 0, 1) : amount;

  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion && safeDuration > 0;

  // ========================================
  // VIEWPORT DETECTION
  // ========================================

  const isInView = useInView(counterRef, {
    once,

    amount: safeAmount,
  });

  const canStart = !inView || isInView;

  // ========================================
  // COUNTER STATE
  // ========================================

  const [displayValue, setDisplayValue] = useState(
    disabled ? safeValue : safeFrom,
  );

  const currentValueRef = useRef(disabled ? safeValue : safeFrom);

  // ========================================
  // COUNTER ANIMATION
  // ========================================

  useEffect(() => {
    // Show final value immediately
    // when animation is disabled.

    if (!shouldAnimate) {
      const frame = requestAnimationFrame(() => {
        currentValueRef.current = safeValue;

        setDisplayValue(safeValue);
      });

      return () => {
        cancelAnimationFrame(frame);
      };
    }

    // Wait until counter enters viewport.

    if (!canStart) {
      if (!once) {
        const frame = requestAnimationFrame(() => {
          currentValueRef.current = safeFrom;

          setDisplayValue(safeFrom);
        });

        return () => {
          cancelAnimationFrame(frame);
        };
      }

      return;
    }

    // Animate from current displayed value.

    const controls = animate(
      currentValueRef.current,

      safeValue,

      {
        duration: safeDuration,

        delay: safeDelay,

        ease: easing,

        onUpdate(latest) {
          currentValueRef.current = latest;

          setDisplayValue(latest);
        },

        onComplete() {
          currentValueRef.current = safeValue;

          setDisplayValue(safeValue);
        },
      },
    );

    // Cleanup animation on unmount
    // or configuration change.

    return () => {
      controls.stop();
    };
  }, [
    safeValue,

    safeFrom,

    safeDuration,

    safeDelay,

    easing,

    shouldAnimate,

    canStart,

    once,
  ]);

  // ========================================
  // FORMAT DISPLAY VALUE
  // ========================================

  const formatOptions: FormatCounterOptions = {
    format,

    decimals,

    locale,

    currency,

    prefix,

    suffix,

    useGrouping,
  };

  const formattedValue = formatCounterValue(
    shouldAnimate ? displayValue : safeValue,

    formatOptions,
  );

  const accessibleValue = formatCounterValue(
    safeValue,

    formatOptions,
  );

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <span
      ref={counterRef}
      className={["inline-block tabular-nums", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {/* Screen readers receive final value */}

      <span className="sr-only">{accessibleValue}</span>

      {/* Animated visual counter */}

      <span aria-hidden="true">{formattedValue}</span>
    </span>
  );
}

// ==========================================
// NUMBER COUNTER
// ==========================================

export function NumberCounter(props: AnimatedCounterProps) {
  return <AnimatedCounter {...props} format="number" />;
}

// ==========================================
// CURRENCY COUNTER
// ==========================================

export function CurrencyCounter(props: AnimatedCounterProps) {
  return (
    <AnimatedCounter
      currency="INR"
      locale="en-IN"
      decimals={0}
      {...props}
      format="currency"
    />
  );
}

// ==========================================
// PERCENTAGE COUNTER
// ==========================================

export function PercentageCounter(props: AnimatedCounterProps) {
  return <AnimatedCounter decimals={0} {...props} format="percentage" />;
}

// ==========================================
// COMPACT COUNTER
// ==========================================

export function CompactCounter(props: AnimatedCounterProps) {
  return <AnimatedCounter decimals={1} {...props} format="compact" />;
}

// ==========================================
// STATISTICS COUNTER
// ==========================================

export function StatCounter(props: AnimatedCounterProps) {
  return (
    <AnimatedCounter duration={2} easing="easeOut" suffix="+" once {...props} />
  );
}

// ==========================================
// PRODUCT COUNTER
// ==========================================

export function ProductCounter(props: AnimatedCounterProps) {
  return (
    <AnimatedCounter duration={1.2} decimals={0} {...props} format="number" />
  );
}

// ==========================================
// DISCOUNT COUNTER
// ==========================================

export function DiscountCounter(props: AnimatedCounterProps) {
  return (
    <AnimatedCounter duration={1} decimals={0} {...props} format="percentage" />
  );
}

// ==========================================
// PRICE COUNTER
// ==========================================

export function PriceCounter(props: AnimatedCounterProps) {
  return (
    <AnimatedCounter
      duration={0.5}
      inView={false}
      currency="INR"
      locale="en-IN"
      {...props}
      format="currency"
    />
  );
}

// ==========================================
// STATISTIC ITEM TYPES
// ==========================================

export interface StatisticItem extends AnimatedCounterProps {
  id: string;

  label: string;

  description?: string;
}

export interface StatisticsCounterProps {
  items: StatisticItem[];

  columns?: 2 | 3 | 4;

  staggerDelay?: number;

  theme?: "light" | "dark";

  disabled?: boolean;

  className?: string;
}

// ==========================================
// GRID CONFIGURATION
// ==========================================

const columnClasses = {
  2: "grid-cols-2",

  3: "grid-cols-2 md:grid-cols-3",

  4: "grid-cols-2 lg:grid-cols-4",
};

// ==========================================
// STATISTICS COUNTER GROUP
// ==========================================

export function StatisticsCounter({
  items,

  columns = 4,

  staggerDelay = 0.15,

  theme = "light",

  disabled = false,

  className = "",
}: StatisticsCounterProps) {
  const isDark = theme === "dark";

  const safeStagger = normalizeNumber(staggerDelay, 0.15, 0, 5);

  return (
    <div
      className={[
        "grid gap-4 md:gap-6",

        columnClasses[columns],

        className,
      ].join(" ")}
    >
      {items.map(
        (
          {
            id,

            label,

            description,

            className: counterClassName,

            ...counterProps
          },
          index,
        ) => (
          <div
            key={id}
            className={[
              "rounded-2xl border p-5",

              "text-center md:p-8",

              isDark
                ? "border-white/10 bg-white/5"
                : "border-[#DED9D3] bg-white",
            ].join(" ")}
          >
            {/* Animated value */}

            <div
              className={[
                "font-serif text-3xl",

                "font-semibold md:text-5xl",

                isDark ? "text-[#D4A64E]" : "text-[#800020]",
              ].join(" ")}
            >
              <AnimatedCounter
                {...counterProps}
                delay={counterProps.delay ?? index * safeStagger}
                disabled={disabled || counterProps.disabled}
                className={counterClassName}
              />
            </div>

            {/* Statistic label */}

            <h3
              className={[
                "mt-3 text-sm font-medium",

                "md:text-base",

                isDark ? "text-white" : "text-[#0D0D0D]",
              ].join(" ")}
            >
              {label}
            </h3>

            {/* Optional description */}

            {description && (
              <p
                className={[
                  "mt-2 text-xs leading-relaxed",

                  "md:text-sm",

                  isDark ? "text-gray-400" : "text-gray-500",
                ].join(" ")}
              >
                {description}
              </p>
            )}
          </div>
        ),
      )}
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default AnimatedCounter;
