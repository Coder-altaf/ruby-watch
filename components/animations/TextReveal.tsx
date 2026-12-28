"use client";

import { Fragment, type CSSProperties } from "react";

import { motion, useReducedMotion, type Variants } from "framer-motion";

// ==========================================
// TEXT REVEAL TYPES
// ==========================================

export type TextRevealMode = "word" | "character" | "line" | "whole";

export type TextRevealVariant = "slide" | "fade" | "blur" | "scale" | "clip";

export type TextRevealDirection = "up" | "down" | "left" | "right";

export type TextRevealElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "span"
  | "div";

export type TextRevealAlign = "left" | "center" | "right";

export interface TextRevealProps {
  text: string;

  as?: TextRevealElement;

  mode?: TextRevealMode;

  variant?: TextRevealVariant;

  direction?: TextRevealDirection;

  align?: TextRevealAlign;

  duration?: number;

  delay?: number;

  staggerDelay?: number;

  distance?: number;

  blurAmount?: number;

  initialScale?: number;

  inView?: boolean;

  once?: boolean;

  amount?: number | "some" | "all";

  overflowHidden?: boolean;

  disabled?: boolean;

  className?: string;

  wordClassName?: string;

  characterClassName?: string;

  style?: CSSProperties;
}

// ==========================================
// NORMALIZE NUMBER
// ==========================================

function normalizeNumber(
  value: number,
  fallback: number,
  minimum = 0,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

// ==========================================
// TEXT DIRECTION OFFSET
// ==========================================

export function getTextRevealOffset(
  direction: TextRevealDirection,
  distance: number,
) {
  const safeDistance = normalizeNumber(distance, 30, 0, 200);

  switch (direction) {
    case "up":
      return {
        x: 0,
        y: safeDistance,
      };

    case "down":
      return {
        x: 0,
        y: -safeDistance,
      };

    case "left":
      return {
        x: safeDistance,
        y: 0,
      };

    case "right":
      return {
        x: -safeDistance,
        y: 0,
      };
  }
}

// ==========================================
// CLIP PATH CONFIGURATION
// ==========================================

const clipPathConfig: Record<TextRevealDirection, string> = {
  up: "inset(100% 0% 0% 0%)",

  down: "inset(0% 0% 100% 0%)",

  left: "inset(0% 0% 0% 100%)",

  right: "inset(0% 100% 0% 0%)",
};

// ==========================================
// TEXT ALIGNMENT
// ==========================================

const alignConfig: Record<TextRevealAlign, string> = {
  left: "text-left",

  center: "text-center",

  right: "text-right",
};

// ==========================================
// CHARACTER SEGMENTATION
// ==========================================

export function splitTextCharacters(text: string): string[] {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });

    return Array.from(segmenter.segment(text), (item) => item.segment);
  }

  return Array.from(text);
}

// ==========================================
// MAIN TEXT REVEAL COMPONENT
// ==========================================

export function TextReveal({
  text,

  as = "h2",

  mode = "word",

  variant = "slide",

  direction = "up",

  align = "left",

  duration = 0.6,

  delay = 0,

  staggerDelay = 0.08,

  distance = 30,

  blurAmount = 8,

  initialScale = 0.85,

  inView = true,

  once = true,

  amount = 0.15,

  overflowHidden = true,

  disabled = false,

  className = "",

  wordClassName = "",

  characterClassName = "",

  style,
}: TextRevealProps) {
  // ========================================
  // ACCESSIBILITY
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const shouldAnimate = !disabled && !prefersReducedMotion;

  // ========================================
  // DYNAMIC HTML ELEMENT
  // ========================================

  const Element = as;

  const MotionElement = motion[as];

  // ========================================
  // SAFE ANIMATION SETTINGS
  // ========================================

  const safeDuration = normalizeNumber(duration, 0.6, 0, 10);

  const safeDelay = normalizeNumber(delay, 0, 0, 10);

  const safeStaggerDelay = normalizeNumber(staggerDelay, 0.08, 0, 1);

  const safeBlur = normalizeNumber(blurAmount, 8, 0, 30);

  const safeScale = normalizeNumber(initialScale, 0.85, 0, 2);

  const safeAmount =
    typeof amount === "number" ? normalizeNumber(amount, 0.15, 0, 1) : amount;

  // ========================================
  // DIRECTION OFFSET
  // ========================================

  const offset = getTextRevealOffset(direction, distance);

  // ========================================
  // CONTAINER VARIANTS
  // ========================================

  const containerVariants: Variants = {
    hidden: {},

    visible: {
      transition: {
        delayChildren: safeDelay,

        staggerChildren: safeStaggerDelay,
      },
    },
  };

  // ========================================
  // TEXT ITEM VARIANTS
  // ========================================

  const itemVariants: Variants = {
    hidden: {
      opacity: variant === "clip" ? 1 : 0,

      x: variant === "slide" ? offset.x : 0,

      y: variant === "slide" ? offset.y : 0,

      scale: variant === "scale" ? safeScale : 1,

      ...(variant === "blur"
        ? {
            filter: `blur(${safeBlur}px)`,
          }
        : {}),

      ...(variant === "clip"
        ? {
            clipPath: clipPathConfig[direction],
          }
        : {}),
    },

    visible: {
      opacity: 1,

      x: 0,

      y: 0,

      scale: 1,

      ...(variant === "blur"
        ? {
            filter: "blur(0px)",
          }
        : {}),

      ...(variant === "clip"
        ? {
            clipPath: "inset(0% 0% 0% 0%)",
          }
        : {}),

      transition: {
        duration: safeDuration,

        ease: [0.22, 1, 0.36, 1],
      },

      transitionEnd: {
        ...(variant === "blur"
          ? {
              filter: "none",
            }
          : {}),

        ...(variant === "clip"
          ? {
              clipPath: "none",
            }
          : {}),
      },
    },
  };

  // ========================================
  // COMPONENT CLASSES
  // ========================================

  const containerClasses = [
    "whitespace-pre-wrap",

    alignConfig[align],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  const wrapperClasses = [
    "inline-block align-baseline",

    overflowHidden && variant === "slide" ? "overflow-hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // DISABLED ANIMATION
  // ========================================

  if (!shouldAnimate || !text) {
    return (
      <Element className={containerClasses} style={style}>
        {text}
      </Element>
    );
  }

  // ========================================
  // RENDER ANIMATED TEXT ITEM
  // ========================================

  function renderTextItem(value: string, key: string, itemClassName = "") {
    return (
      <span key={key} className={wrapperClasses}>
        <motion.span
          variants={itemVariants}
          className={["inline-block", itemClassName].filter(Boolean).join(" ")}
        >
          {value}
        </motion.span>
      </span>
    );
  }

  // ========================================
  // RENDER TEXT CONTENT
  // ========================================

  function renderContent() {
    // Whole text animation
    if (mode === "whole") {
      return renderTextItem(text, "whole", wordClassName);
    }

    // Explicit line-by-line animation
    if (mode === "line") {
      return text.split(/\r?\n/).map((line, index) => (
        <Fragment key={`line-${index}`}>
          {renderTextItem(line, `line-text-${index}`, wordClassName)}

          {index < text.split(/\r?\n/).length - 1 && <br />}
        </Fragment>
      ));
    }

    // Preserve whitespace between words
    const tokens = text.split(/(\s+)/);

    return tokens.map((token, index) => {
      if (!token) {
        return null;
      }

      // Preserve spaces and newlines
      if (/^\s+$/.test(token)) {
        return <Fragment key={`space-${index}`}>{token}</Fragment>;
      }

      // Character-by-character animation
      if (mode === "character") {
        return (
          <span
            key={`word-${index}`}
            className={["inline-block whitespace-nowrap", wordClassName]
              .filter(Boolean)
              .join(" ")}
          >
            {splitTextCharacters(token).map((character, charIndex) =>
              renderTextItem(
                character,
                `char-${index}-${charIndex}`,
                characterClassName,
              ),
            )}
          </span>
        );
      }

      // Word-by-word animation
      return renderTextItem(token, `word-${index}`, wordClassName);
    });
  }

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <MotionElement
      variants={containerVariants}
      initial="hidden"
      animate={inView ? undefined : "visible"}
      whileInView={inView ? "visible" : undefined}
      viewport={{
        once,

        amount: safeAmount,
      }}
      className={containerClasses}
      style={style}
    >
      {/* Accessible text for screen readers */}
      <span className="sr-only">{text}</span>

      {/* Animated visual text */}
      <span aria-hidden="true">{renderContent()}</span>
    </MotionElement>
  );
}

// ==========================================
// WORD REVEAL
// ==========================================

export function WordReveal(props: TextRevealProps) {
  return <TextReveal staggerDelay={0.08} {...props} mode="word" />;
}

// ==========================================
// CHARACTER REVEAL
// ==========================================

export function CharacterReveal(props: TextRevealProps) {
  return (
    <TextReveal
      staggerDelay={0.025}
      duration={0.45}
      distance={20}
      {...props}
      mode="character"
    />
  );
}

// ==========================================
// LINE REVEAL
// ==========================================

export function LineReveal(props: TextRevealProps) {
  return (
    <TextReveal staggerDelay={0.15} duration={0.7} {...props} mode="line" />
  );
}

// ==========================================
// FADE TEXT
// ==========================================

export function FadeText(props: TextRevealProps) {
  return <TextReveal {...props} variant="fade" />;
}

// ==========================================
// BLUR TEXT
// ==========================================

export function BlurText(props: TextRevealProps) {
  return <TextReveal blurAmount={8} duration={0.8} {...props} variant="blur" />;
}

// ==========================================
// SCALE TEXT
// ==========================================

export function ScaleText(props: TextRevealProps) {
  return (
    <TextReveal initialScale={0.85} duration={0.5} {...props} variant="scale" />
  );
}

// ==========================================
// CLIP TEXT REVEAL
// ==========================================

export function ClipTextReveal(props: TextRevealProps) {
  return <TextReveal duration={0.8} direction="up" {...props} variant="clip" />;
}

// ==========================================
// HERO HEADING ANIMATION
// ==========================================

export function HeroTextReveal(props: TextRevealProps) {
  return (
    <TextReveal
      as="h1"
      mode="word"
      variant="slide"
      direction="up"
      duration={0.8}
      staggerDelay={0.12}
      distance={45}
      inView={false}
      once
      {...props}
    />
  );
}

// ==========================================
// SECTION HEADING ANIMATION
// ==========================================

export function SectionTextReveal(props: TextRevealProps) {
  return (
    <TextReveal
      as="h2"
      mode="word"
      variant="slide"
      duration={0.6}
      staggerDelay={0.06}
      distance={24}
      once
      {...props}
    />
  );
}

// ==========================================
// SUBTITLE ANIMATION
// ==========================================

export function SubtitleReveal(props: TextRevealProps) {
  return (
    <TextReveal
      as="p"
      mode="whole"
      variant="fade"
      duration={0.6}
      delay={0.2}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default TextReveal;
