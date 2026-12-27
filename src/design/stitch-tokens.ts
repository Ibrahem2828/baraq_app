/**
 * Staged values from the approved Stitch design reference.
 *
 * These tokens are deliberately not wired into the existing themes: screens
 * migrate individually after their behaviour and accessibility are verified.
 * Keep this file identical to the other platform's stitch-tokens.ts.
 * Colour values are raw design references, not a guarantee that every
 * foreground/background pairing meets contrast requirements.
 */
export const stitchTokens = {
  colors: {
    background: "#0B0E1A",
    onBackground: "#F4F2FB",
    surface: "#10152A",
    surfaceCard: "#141A2C",
    surfaceRaised: "#191F35",
    border: "#262C46",
    muted: "#ABB0C8",
    primary: "#F2B84E",
    onPrimary: "#0B0E1A",
    primarySoft: "#2A2418",
    kholasa: "#E37DA0",
    fahes: "#6FB2E8",
    khota: "#E0725F",
    sada: "#A57AD1",
    rasheed: "#6BCB74",
    success: "#6BCB74",
    warning: "#F2B84E",
    error: "#E0725F",
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 },
  radius: { sm: 8, default: 12, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999 },
  motionMs: { stateChange: 150, surfaceEnter: 250, surfaceExit: 150 },
  minimumTouchTarget: 44,
} as const;
