export const theme = {
  colors: {
    primary: "#800020",
    primaryDark: "#590016",
    primaryLight: "#FFF0F4",

    black: "#0D0D0D",
    charcoal: "#171717",

    gold: "#D4A64E",
    goldLight: "#F2D184",
    goldDark: "#A67C32",

    background: "#F5F1EC",
    ivory: "#FAF8F5",
    white: "#FFFFFF",

    text: "#171717",
    muted: "#737373",
    border: "#DED9D3",

    success: "#15803D",
    danger: "#DC2626",
    warning: "#F59E0B",
  },

  animation: {
    fast: 0.2,
    normal: 0.4,
    slow: 0.8,
    stagger: 0.08,
  },

  layout: {
    maxWidth: 1440,
    mobilePadding: 16,
    tabletPadding: 24,
    desktopPadding: 40,
  },

  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    xxl: 1536,
  },
} as const;

export default theme;