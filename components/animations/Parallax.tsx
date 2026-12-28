"use client";

import {
  useRef,
  useEffect,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";

import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";

// ==========================================
// PARALLAX TYPES
// ==========================================

export type ParallaxAxis = "x" | "y";

export type ParallaxDirection = "normal" | "reverse";

export interface ParallaxProps {
  children: ReactNode;

  speed?: number;

  distance?: number;

  axis?: ParallaxAxis;

  direction?: ParallaxDirection;

  smooth?: boolean;

  stiffness?: number;

  damping?: number;

  mass?: number;

  scale?: number;

  opacityEffect?: boolean;

  initialOpacity?: number;

  finalOpacity?: number;

  overflowHidden?: boolean;

  disableOnMobile?: boolean;

  mobileBreakpoint?: number;

  disabled?: boolean;

  className?: string;

  contentClassName?: string;

  style?: CSSProperties;

  contentStyle?: CSSProperties;
}

// ==========================================
// NORMALIZE NUMBER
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
// MOBILE DEVICE DETECTION
// ==========================================

export function useParallaxMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const safeBreakpoint = normalizeNumber(breakpoint, 768, 320, 1920);

    const mediaQuery = window.matchMedia(
      `(max-width: ${safeBreakpoint - 1}px)`,
    );

    function handleChange() {
      setIsMobile(mediaQuery.matches);
    }

    handleChange();

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [breakpoint]);

  return isMobile;
}

// ==========================================
// CALCULATE PARALLAX RANGE
// ==========================================

export function getParallaxRange(
  distance = 60,
  speed = 1,
  direction: ParallaxDirection = "normal",
): [number, number] {
  const safeDistance = normalizeNumber(distance, 60, 0, 500);

  const safeSpeed = normalizeNumber(speed, 1, 0, 3);

  const movement = safeDistance * safeSpeed;

  if (direction === "reverse") {
    return [-movement, movement];
  }

  return [movement, -movement];
}

// ==========================================
// MAIN PARALLAX COMPONENT
// ==========================================

export function Parallax({
  children,

  speed = 1,

  distance = 60,

  axis = "y",

  direction = "normal",

  smooth = true,

  stiffness = 100,

  damping = 30,

  mass = 0.5,

  scale = 1,

  opacityEffect = false,

  initialOpacity = 0.5,

  finalOpacity = 1,

  overflowHidden = false,

  disableOnMobile = true,

  mobileBreakpoint = 768,

  disabled = false,

  className = "",

  contentClassName = "",

  style,

  contentStyle,
}: ParallaxProps) {
  // ========================================
  // ELEMENT REFERENCE
  // ========================================

  const containerRef = useRef<HTMLDivElement>(null);

  // ========================================
  // ACCESSIBILITY AND RESPONSIVENESS
  // ========================================

  const prefersReducedMotion = useReducedMotion();

  const isMobile = useParallaxMobile(mobileBreakpoint);

  const shouldAnimate =
    !disabled && !prefersReducedMotion && !(disableOnMobile && isMobile);

  // ========================================
  // SAFE CONFIGURATION
  // ========================================

  const safeStiffness = normalizeNumber(stiffness, 100, 1, 1000);

  const safeDamping = normalizeNumber(damping, 30, 1, 100);

  const safeMass = normalizeNumber(mass, 0.5, 0.1, 10);

  const safeScale = normalizeNumber(scale, 1, 1, 2);

  const safeInitialOpacity = normalizeNumber(initialOpacity, 0.5, 0, 1);

  const safeFinalOpacity = normalizeNumber(finalOpacity, 1, 0, 1);

  // ========================================
  // TRACK ELEMENT SCROLL PROGRESS
  // ========================================

  const { scrollYProgress } = useScroll({
    target: containerRef,

    offset: ["start end", "end start"],
  });

  // ========================================
  // PARALLAX MOVEMENT RANGE
  // ========================================

  const movementRange = getParallaxRange(distance, speed, direction);

  const movement = useTransform(
    scrollYProgress,

    [0, 1],

    movementRange,
  );

  // ========================================
  // SMOOTH SPRING MOVEMENT
  // ========================================

  const smoothMovement = useSpring(movement, {
    stiffness: safeStiffness,

    damping: safeDamping,

    mass: safeMass,
  });

  const position = smooth ? smoothMovement : movement;

  // ========================================
  // OPTIONAL OPACITY EFFECT
  // ========================================

  const opacity = useTransform(
    scrollYProgress,

    [0, 0.5, 1],

    [safeInitialOpacity, 1, safeFinalOpacity],
  );

  // ========================================
  // CONTAINER CLASSES
  // ========================================

  const containerClasses = [
    "relative",

    overflowHidden ? "overflow-hidden" : "",

    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <div ref={containerRef} className={containerClasses} style={style}>
      <motion.div
        initial={false}
        style={{
          ...contentStyle,

          x: shouldAnimate && axis === "x" ? position : 0,

          y: shouldAnimate && axis === "y" ? position : 0,

          scale: shouldAnimate ? safeScale : 1,

          opacity: shouldAnimate && opacityEffect ? opacity : 1,
        }}
        className={contentClassName}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ==========================================
// VERTICAL PARALLAX
// ==========================================

export function VerticalParallax(props: ParallaxProps) {
  return <Parallax {...props} axis="y" />;
}

// ==========================================
// HORIZONTAL PARALLAX
// ==========================================

export function HorizontalParallax(props: ParallaxProps) {
  return <Parallax {...props} axis="x" />;
}

// ==========================================
// SLOW PARALLAX
// ==========================================

export function SlowParallax(props: ParallaxProps) {
  return <Parallax speed={0.35} distance={50} {...props} />;
}

// ==========================================
// FAST PARALLAX
// ==========================================

export function FastParallax(props: ParallaxProps) {
  return <Parallax speed={1.5} distance={60} {...props} />;
}

// ==========================================
// REVERSE PARALLAX
// ==========================================

export function ReverseParallax(props: ParallaxProps) {
  return <Parallax {...props} direction="reverse" />;
}

// ==========================================
// IMAGE PARALLAX
// ==========================================

export function ImageParallax({
  className = "",

  contentClassName = "",

  ...props
}: ParallaxProps) {
  return (
    <Parallax
      speed={0.6}
      distance={50}
      scale={1.15}
      {...props}
      overflowHidden
      className={["relative", className].join(" ")}
      contentClassName={["h-full w-full", contentClassName].join(" ")}
    />
  );
}

// ==========================================
// BACKGROUND PARALLAX
// ==========================================

export function BackgroundParallax({
  className = "",

  contentClassName = "",

  ...props
}: ParallaxProps) {
  return (
    <Parallax
      speed={0.4}
      distance={70}
      scale={1.2}
      {...props}
      overflowHidden
      className={["relative h-full w-full", className].join(" ")}
      contentClassName={["h-full w-full", contentClassName].join(" ")}
    />
  );
}

// ==========================================
// TEXT PARALLAX
// ==========================================

export function TextParallax(props: ParallaxProps) {
  return (
    <Parallax speed={0.25} distance={30} opacityEffect={false} {...props} />
  );
}

// ==========================================
// PRODUCT PARALLAX
// ==========================================

export function ProductParallax(props: ParallaxProps) {
  return (
    <Parallax
      speed={0.7}
      distance={50}
      stiffness={120}
      damping={25}
      {...props}
    />
  );
}

// ==========================================
// HERO PARALLAX
// ==========================================

export function HeroParallax(props: ParallaxProps) {
  return (
    <Parallax
      speed={0.5}
      distance={80}
      scale={1.2}
      smooth
      disableOnMobile
      {...props}
      overflowHidden
    />
  );
}

// ==========================================
// FADE PARALLAX
// ==========================================

export function FadeParallax(props: ParallaxProps) {
  return (
    <Parallax
      initialOpacity={0.3}
      finalOpacity={0.5}
      {...props}
      opacityEffect
    />
  );
}

// ==========================================
// PARALLAX LAYER TYPES
// ==========================================

export interface ParallaxLayerItem {
  id: string;

  children: ReactNode;

  speed?: number;

  distance?: number;

  axis?: ParallaxAxis;

  direction?: ParallaxDirection;

  scale?: number;

  zIndex?: number;

  className?: string;

  contentClassName?: string;

  pointerEvents?: boolean;
}

export interface ParallaxSceneProps {
  layers: ParallaxLayerItem[];

  children?: ReactNode;

  minHeight?: number | string;

  disableOnMobile?: boolean;

  disabled?: boolean;

  className?: string;

  contentClassName?: string;
}

// ==========================================
// MULTI-LAYER PARALLAX SCENE
// ==========================================

export function ParallaxScene({
  layers,

  children,

  minHeight = 400,

  disableOnMobile = true,

  disabled = false,

  className = "",

  contentClassName = "",
}: ParallaxSceneProps) {
  return (
    <div
      className={["relative isolate overflow-hidden", className].join(" ")}
      style={{
        minHeight,
      }}
    >
      {/* Animated background layers */}

      {layers.map((layer, index) => (
        <Parallax
          key={layer.id}
          speed={layer.speed ?? 0.5}
          distance={layer.distance ?? 50}
          axis={layer.axis ?? "y"}
          direction={layer.direction ?? "normal"}
          scale={layer.scale ?? 1}
          disabled={disabled}
          disableOnMobile={disableOnMobile}
          className={[
            "!absolute inset-0",

            layer.pointerEvents ? "pointer-events-auto" : "pointer-events-none",

            layer.className ?? "",
          ].join(" ")}
          contentClassName={[
            "h-full w-full",

            layer.contentClassName ?? "",
          ].join(" ")}
          style={{
            zIndex: layer.zIndex ?? index,
          }}
        >
          {layer.children}
        </Parallax>
      ))}

      {/* Static foreground content */}

      <div
        className={["relative", contentClassName].join(" ")}
        style={{
          zIndex:
            Math.max(
              0,
              ...layers.map((layer, index) => layer.zIndex ?? index),
            ) + 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Parallax;
