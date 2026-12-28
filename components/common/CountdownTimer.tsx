"use client";

import { useEffect, useRef, useState } from "react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { Clock3, Timer, CalendarClock } from "lucide-react";

// ==========================================
// COUNTDOWN TYPES
// ==========================================

export type CountdownTarget = string | number | Date;

export type CountdownSize = "sm" | "md" | "lg" | "xl";

export type CountdownVariant =
  | "default"
  | "premium"
  | "minimal"
  | "outline"
  | "inline";

export type CountdownTheme = "light" | "dark";

export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMilliseconds: number;
  isExpired: boolean;
}

export interface CountdownTimerProps {
  targetDate: CountdownTarget;

  title?: string;

  description?: string;

  size?: CountdownSize;

  variant?: CountdownVariant;

  theme?: CountdownTheme;

  showDays?: boolean;

  showHours?: boolean;

  showMinutes?: boolean;

  showSeconds?: boolean;

  showLabels?: boolean;

  showSeparator?: boolean;

  showIcon?: boolean;

  showProgress?: boolean;

  startDate?: CountdownTarget;

  hideOnExpire?: boolean;

  animated?: boolean;

  expiredMessage?: string;

  invalidMessage?: string;

  onExpire?: () => void;

  className?: string;
}

// ==========================================
// DATE PARSING
// ==========================================

export function parseCountdownDate(target: CountdownTarget): number {
  if (target instanceof Date) {
    return target.getTime();
  }

  if (typeof target === "number") {
    return new Date(target).getTime();
  }

  return new Date(target).getTime();
}

// ==========================================
// CALCULATE REMAINING TIME
// ==========================================

export function calculateTimeRemaining(
  targetDate: CountdownTarget,
  currentTime = Date.now(),
): CountdownTime {
  const target = parseCountdownDate(targetDate);

  const difference =
    Number.isFinite(target) && Number.isFinite(currentTime)
      ? Math.max(0, target - currentTime)
      : 0;

  const totalSeconds = Math.ceil(difference / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),

    hours: Math.floor((totalSeconds % 86400) / 3600),

    minutes: Math.floor((totalSeconds % 3600) / 60),

    seconds: totalSeconds % 60,

    totalMilliseconds: difference,

    isExpired: difference <= 0,
  };
}

// ==========================================
// FORMAT TIME
// ==========================================

export function formatCountdownValue(value: number): string {
  return String(
    Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0,
  ).padStart(2, "0");
}

// ==========================================
// CALCULATE SALE PROGRESS
// ==========================================

export function calculateCountdownProgress(
  startDate: CountdownTarget,
  targetDate: CountdownTarget,
  currentTime = Date.now(),
): number {
  const start = parseCountdownDate(startDate);

  const end = parseCountdownDate(targetDate);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    !Number.isFinite(currentTime) ||
    end <= start
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, ((currentTime - start) / (end - start)) * 100),
  );
}

// ==========================================
// SIZE CONFIGURATION
// ==========================================

const sizeConfig = {
  sm: {
    box: "min-w-10 px-2 py-1.5",
    number: "text-lg",
    label: "text-[8px]",
    gap: "gap-1",
    separator: "text-lg",
    icon: 14,
  },

  md: {
    box: "min-w-13 px-2.5 py-2",
    number: "text-2xl",
    label: "text-[9px]",
    gap: "gap-1.5",
    separator: "text-xl",
    icon: 16,
  },

  lg: {
    box: "min-w-16 px-3 py-3",
    number: "text-3xl",
    label: "text-[10px]",
    gap: "gap-2",
    separator: "text-2xl",
    icon: 20,
  },

  xl: {
    box: `
      min-w-16 px-3 py-3
      sm:min-w-20 sm:px-4 sm:py-4
    `,
    number: "text-3xl sm:text-4xl",
    label: "text-[10px] sm:text-xs",
    gap: "gap-2 sm:gap-3",
    separator: "text-2xl sm:text-3xl",
    icon: 24,
  },
};

// ==========================================
// THEME CONFIGURATION
// ==========================================

const themeConfig = {
  light: {
    text: "text-[#0D0D0D]",
    muted: "text-gray-500",
    number: "text-[#800020]",
    separator: "text-[#800020]",
    background: "bg-[#F5F1EC]",
    border: "border-[#DED9D3]",
    progress: "bg-[#800020]",
    track: "bg-[#E5E0DA]",
    expired: "text-red-600",
  },

  dark: {
    text: "text-white",
    muted: "text-gray-400",
    number: "text-[#D4A64E]",
    separator: "text-[#D4A64E]",
    background: "bg-[#1C1C1C]",
    border: "border-white/15",
    progress: "bg-[#D4A64E]",
    track: "bg-white/10",
    expired: "text-red-400",
  },
};

// ==========================================
// COUNTDOWN HOOK
// ==========================================

export function useCountdown(
  targetDate: CountdownTarget,
  onExpire?: () => void,
) {
  const target = parseCountdownDate(targetDate);

  const [currentTime, setCurrentTime] = useState<number | null>(null);

  const expiredTargetRef = useRef<number | null>(null);

  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      return;
    }

    let intervalId: ReturnType<typeof setInterval> | undefined;

    const updateCountdown = () => {
      const now = Date.now();

      setCurrentTime(now);

      if (now >= target) {
        if (intervalId !== undefined) {
          clearInterval(intervalId);
        }

        if (expiredTargetRef.current !== target) {
          expiredTargetRef.current = target;

          onExpireRef.current?.();
        }

        return true;
      }

      return false;
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updateCountdown();
      }
    };

    // Start after hydration.

    const timeoutId = setTimeout(() => {
      const isExpired = updateCountdown();

      if (!isExpired) {
        intervalId = setInterval(updateCountdown, 1000);
      }
    }, 0);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(timeoutId);

      if (intervalId !== undefined) {
        clearInterval(intervalId);
      }

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [target]);

  const isValid = Number.isFinite(target);

  const isReady = currentTime !== null;

  const timeRemaining = calculateTimeRemaining(target, currentTime ?? target);

  return {
    ...timeRemaining,

    isExpired: isReady && isValid && timeRemaining.isExpired,

    isValid,

    isReady,

    currentTime,
  };
}

// ==========================================
// COUNTDOWN UNIT
// ==========================================

interface CountdownUnitProps {
  value: number;

  label: string;

  size: CountdownSize;

  variant: CountdownVariant;

  theme: CountdownTheme;

  showLabel: boolean;

  animated: boolean;

  isReady: boolean;
}

function CountdownUnit({
  value,
  label,
  size,
  variant,
  theme,
  showLabel,
  animated,
  isReady,
}: CountdownUnitProps) {
  const reduceMotion = useReducedMotion();

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  const formattedValue = isReady ? formatCountdownValue(value) : "--";

  const variantStyles: Record<CountdownVariant, string> = {
    default: ["rounded-md border", colors.background, colors.border].join(" "),

    premium:
      theme === "dark"
        ? `
          rounded-lg border
          border-[#D4A64E]/50
          bg-[#171717] shadow-lg
        `
        : `
          rounded-lg border
          border-[#D4A64E]/40
          bg-white shadow-sm
        `,

    minimal: "bg-transparent",

    outline: ["rounded-md border", colors.border].join(" "),

    inline: "bg-transparent",
  };

  const shouldAnimate = animated && !reduceMotion && isReady;

  return (
    <div
      className={[
        "flex shrink-0 flex-col",

        "items-center justify-center",

        "gap-1 overflow-hidden",

        variant === "inline" ? "min-w-0 px-0.5" : styles.box,

        variantStyles[variant],
      ].join(" ")}
    >
      <div
        className={[
          "relative overflow-hidden",

          "font-semibold leading-none",

          "tabular-nums",

          variant === "inline" ? "text-sm" : styles.number,

          colors.number,
        ].join(" ")}
      >
        {shouldAnimate ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={formattedValue}
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
              transition={{
                duration: 0.18,
              }}
              className="block"
            >
              {formattedValue}
            </motion.span>
          </AnimatePresence>
        ) : (
          <span className="block">{formattedValue}</span>
        )}
      </div>

      {showLabel && (
        <span
          className={[
            "font-medium uppercase",

            "tracking-wider",

            styles.label,

            colors.muted,
          ].join(" ")}
        >
          {label}
        </span>
      )}
    </div>
  );
}

// ==========================================
// MAIN COUNTDOWN TIMER
// ==========================================

export function CountdownTimer({
  targetDate,

  title,

  description,

  size = "md",

  variant = "default",

  theme = "light",

  showDays = true,

  showHours = true,

  showMinutes = true,

  showSeconds = true,

  showLabels = true,

  showSeparator = true,

  showIcon = false,

  showProgress = false,

  startDate,

  hideOnExpire = false,

  animated = true,

  expiredMessage = "This offer has ended.",

  invalidMessage = "Countdown unavailable.",

  onExpire,

  className = "",
}: CountdownTimerProps) {
  const countdown = useCountdown(targetDate, onExpire);

  const styles = sizeConfig[size];

  const colors = themeConfig[theme];

  // ========================================
  // INVALID DATE
  // ========================================

  if (!countdown.isValid) {
    return (
      <p
        role="status"
        className={["text-sm", colors.muted, className].join(" ")}
      >
        {invalidMessage}
      </p>
    );
  }

  // ========================================
  // EXPIRED STATE
  // ========================================

  if (countdown.isExpired) {
    if (hideOnExpire) {
      return null;
    }

    return (
      <div
        role="status"
        className={[
          "inline-flex items-center",

          "gap-2 rounded-md",

          "text-sm font-medium",

          colors.expired,

          className,
        ].join(" ")}
      >
        <CalendarClock size={18} aria-hidden="true" />

        <span>{expiredMessage}</span>
      </div>
    );
  }

  // ========================================
  // VISIBLE COUNTDOWN UNITS
  // ========================================

  const totalSeconds = Math.ceil(countdown.totalMilliseconds / 1000);

  const definitions = [
    {
      key: "days",
      label: "Days",
      divisor: 86400,
      visible: showDays,
    },

    {
      key: "hours",
      label: "Hours",
      divisor: 3600,
      visible: showHours,
    },

    {
      key: "minutes",
      label: "Mins",
      divisor: 60,
      visible: showMinutes,
    },

    {
      key: "seconds",
      label: "Secs",
      divisor: 1,
      visible: showSeconds,
    },
  ];

  let remainingSeconds = totalSeconds;

  const units = definitions
    .filter((unit) => unit.visible)
    .map((unit) => {
      const value = Math.floor(remainingSeconds / unit.divisor);

      remainingSeconds %= unit.divisor;

      return {
        ...unit,
        value,
      };
    });

  // ========================================
  // SALE PROGRESS
  // ========================================

  const startTimestamp =
    startDate === undefined ? NaN : parseCountdownDate(startDate);

  const endTimestamp = parseCountdownDate(targetDate);

  const hasProgress =
    showProgress &&
    countdown.isReady &&
    Number.isFinite(startTimestamp) &&
    endTimestamp > startTimestamp;

  const progress = hasProgress
    ? calculateCountdownProgress(
        startTimestamp,
        endTimestamp,
        countdown.currentTime ?? 0,
      )
    : 0;

  const accessibilityLabel = countdown.isReady
    ? `${countdown.days} days, ` +
      `${countdown.hours} hours, ` +
      `${countdown.minutes} minutes, ` +
      `${countdown.seconds} seconds remaining`
    : "Loading countdown";

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={["flex min-w-0 flex-col", "gap-3", className].join(" ")}>
      {/* Title and description */}

      {(title || description) && (
        <div className="space-y-1">
          {title && (
            <h3 className={["font-semibold", colors.text].join(" ")}>
              {title}
            </h3>
          )}

          {description && (
            <p className={["text-sm", colors.muted].join(" ")}>{description}</p>
          )}
        </div>
      )}

      {/* Countdown display */}

      <div
        role="timer"
        aria-live="off"
        aria-label={accessibilityLabel}
        className={[
          "flex max-w-full",

          "flex-wrap items-center",

          styles.gap,
        ].join(" ")}
      >
        {showIcon && (
          <Clock3
            size={styles.icon}
            aria-hidden="true"
            className={colors.number}
          />
        )}

        {units.map((unit, index) => (
          <div
            key={unit.key}
            aria-hidden="true"
            className={["flex items-center", styles.gap].join(" ")}
          >
            {index > 0 && showSeparator && (
              <span
                className={[
                  "font-semibold",

                  styles.separator,

                  colors.separator,
                ].join(" ")}
              >
                :
              </span>
            )}

            <CountdownUnit
              value={unit.value}
              label={unit.label}
              size={size}
              variant={variant}
              theme={theme}
              showLabel={showLabels}
              animated={animated}
              isReady={countdown.isReady}
            />
          </div>
        ))}
      </div>

      {/* Sale time progress */}

      {hasProgress && (
        <div className="w-full space-y-2">
          <div
            className={[
              "flex items-center",

              "justify-between",

              "text-xs",

              colors.muted,
            ].join(" ")}
          >
            <span>Offer time remaining</span>

            <span>{Math.ceil(100 - progress)}%</span>
          </div>

          <div
            role="progressbar"
            aria-label="Offer time elapsed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className={[
              "h-1.5 w-full",

              "overflow-hidden",

              "rounded-full",

              colors.track,
            ].join(" ")}
          >
            <div
              className={[
                "h-full rounded-full",

                "transition-[width]",

                "duration-500",

                "motion-reduce:transition-none",

                colors.progress,
              ].join(" ")}
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// FLASH SALE COUNTDOWN
// ==========================================

export function FlashSaleCountdown(props: CountdownTimerProps) {
  return (
    <CountdownTimer
      size="md"
      variant="premium"
      showIcon
      expiredMessage="Flash sale has ended."
      {...props}
    />
  );
}

// ==========================================
// PREMIUM COUNTDOWN
// ==========================================

export function PremiumCountdown(props: CountdownTimerProps) {
  return <CountdownTimer size="xl" variant="premium" theme="dark" {...props} />;
}

// ==========================================
// INLINE COUNTDOWN
// ==========================================

export function InlineCountdown(props: CountdownTimerProps) {
  return (
    <CountdownTimer
      size="sm"
      variant="inline"
      showLabels={false}
      showIcon
      showDays={false}
      animated={false}
      {...props}
    />
  );
}

// ==========================================
// OFFER COUNTDOWN
// ==========================================

export function OfferCountdown(props: CountdownTimerProps) {
  return (
    <div
      className="
        flex flex-wrap items-center
        gap-3 rounded-lg
        border border-[#D4A64E]/30
        bg-[#F5F1EC] p-3
      "
    >
      <Timer size={20} aria-hidden="true" className="text-[#800020]" />

      <span
        className="
          text-sm font-medium
          text-[#800020]
        "
      >
        Offer ends in
      </span>

      <CountdownTimer
        size="sm"
        variant="minimal"
        showLabels={false}
        showDays={false}
        {...props}
      />
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default CountdownTimer;
