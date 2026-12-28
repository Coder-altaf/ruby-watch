import type { HTMLAttributes, ReactNode } from "react";

// ==========================================
// CONTAINER TYPES
// ==========================================

export type ContainerSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "full";

export type ContainerPadding = "none" | "sm" | "md" | "lg" | "xl";

export type ContainerSpacing = "none" | "xs" | "sm" | "md" | "lg" | "xl";

export type ContainerBackground =
  | "transparent"
  | "white"
  | "cream"
  | "black"
  | "burgundy";

export type ContainerElement =
  | "div"
  | "section"
  | "main"
  | "article"
  | "header"
  | "footer"
  | "aside"
  | "nav";

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;

  as?: ContainerElement;

  size?: ContainerSize;

  padding?: ContainerPadding;

  spacing?: ContainerSpacing;

  background?: ContainerBackground;

  centered?: boolean;

  fluid?: boolean;
}

// ==========================================
// MAXIMUM WIDTH CONFIGURATION
// ==========================================

const sizeStyles: Record<ContainerSize, string> = {
  xs: "max-w-[480px]",

  sm: "max-w-[640px]",

  md: "max-w-[768px]",

  lg: "max-w-[1024px]",

  xl: "max-w-[1280px]",

  "2xl": "max-w-[1440px]",

  "3xl": "max-w-[1600px]",

  full: "max-w-none",
};

// ==========================================
// RESPONSIVE HORIZONTAL PADDING
// ==========================================

const paddingStyles: Record<ContainerPadding, string> = {
  none: "px-0",

  sm: "px-3 sm:px-4 lg:px-5",

  md: "px-4 sm:px-6 lg:px-8",

  lg: "px-5 sm:px-8 lg:px-10",

  xl: "px-6 sm:px-10 lg:px-16",
};

// ==========================================
// RESPONSIVE VERTICAL SPACING
// ==========================================

const spacingStyles: Record<ContainerSpacing, string> = {
  none: "py-0",

  xs: "py-2 sm:py-3",

  sm: "py-4 sm:py-6",

  md: "py-6 sm:py-8 lg:py-10",

  lg: "py-8 sm:py-12 lg:py-16",

  xl: "py-12 sm:py-16 lg:py-24",
};

// ==========================================
// BACKGROUND CONFIGURATION
// ==========================================

const backgroundStyles: Record<ContainerBackground, string> = {
  transparent: "bg-transparent",

  white: "bg-white text-[#0D0D0D]",

  cream: "bg-[#F5F1EC] text-[#0D0D0D]",

  black: "bg-[#0D0D0D] text-white",

  burgundy: "bg-[#800020] text-white",
};

// ==========================================
// MAIN CONTAINER COMPONENT
// ==========================================

export function Container({
  children,

  as: Component = "div",

  size = "2xl",

  padding = "md",

  spacing = "none",

  background = "transparent",

  centered = true,

  fluid = false,

  className = "",

  ...props
}: ContainerProps) {
  const containerClasses = [
    "box-border w-full min-w-0",

    fluid ? "max-w-none" : sizeStyles[size],

    centered ? "mx-auto" : "",

    paddingStyles[padding],

    spacingStyles[spacing],

    backgroundStyles[background],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component {...props} className={containerClasses}>
      {children}
    </Component>
  );
}

// ==========================================
// PAGE CONTAINER
// ==========================================

export function PageContainer({
  children,

  size = "2xl",

  padding = "md",

  spacing = "md",

  className = "",

  ...props
}: ContainerProps) {
  return (
    <Container
      as="main"
      size={size}
      padding={padding}
      spacing={spacing}
      className={className}
      {...props}
    >
      {children}
    </Container>
  );
}

// ==========================================
// SECTION CONTAINER
// ==========================================

export interface SectionContainerProps extends Omit<ContainerProps, "as"> {
  sectionClassName?: string;
}

export function SectionContainer({
  children,

  size = "2xl",

  padding = "md",

  spacing = "lg",

  background = "transparent",

  sectionClassName = "",

  className = "",

  ...props
}: SectionContainerProps) {
  return (
    <section
      {...props}
      className={["w-full", backgroundStyles[background], sectionClassName]
        .filter(Boolean)
        .join(" ")}
    >
      <Container
        size={size}
        padding={padding}
        spacing={spacing}
        className={className}
      >
        {children}
      </Container>
    </section>
  );
}

// ==========================================
// NARROW CONTAINER
// ==========================================

export function NarrowContainer({
  children,

  size = "md",

  padding = "md",

  spacing = "md",

  ...props
}: ContainerProps) {
  return (
    <Container size={size} padding={padding} spacing={spacing} {...props}>
      {children}
    </Container>
  );
}

// ==========================================
// FULL WIDTH CONTAINER
// ==========================================

export function FullWidthContainer({
  children,

  padding = "none",

  spacing = "none",

  ...props
}: ContainerProps) {
  return (
    <Container {...props} size="full" fluid padding={padding} spacing={spacing}>
      {children}
    </Container>
  );
}

// ==========================================
// FORM CONTAINER
// ==========================================

export function FormContainer({
  children,

  size = "xs",

  padding = "md",

  spacing = "lg",

  className = "",

  ...props
}: ContainerProps) {
  return (
    <Container
      size={size}
      padding={padding}
      spacing={spacing}
      className={className}
      {...props}
    >
      {children}
    </Container>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Container;
