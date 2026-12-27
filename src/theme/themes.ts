import { stitchTokens } from "../design/stitch-tokens";

export type AppThemeMode = "light" | "dark" | "fire";

export type AppThemeColors = {
  brand: {
    primary: string;
    gold: string;
    purple: string;
    green: string;
    blue: string;
    red: string;
    pink: string;
  };
  neutral: {
    white: string;
    black: string;
    gray50: string;
    gray100: string;
    gray200: string;
    gray300: string;
    gray400: string;
    gray500: string;
    gray600: string;
    gray700: string;
    gray800: string;
    gray900: string;
  };
  semantic: {
    success: string;
    successLight: string;
    warning: string;
    warningLight: string;
    error: string;
    errorLight: string;
    info: string;
    infoLight: string;
  };
  surface: {
    background: string;
    card: string;
    elevated: string;
    border: string;
    muted: string;
    overlay: string;
    scrim: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
    inverse: string;
    disabled: string;
  };
  characters: {
    khota: string;
    fahes: string;
    kholasa: string;
    rasheed: string;
    sada: string;
  };
};

export type AppThemeDefinition = {
  mode: AppThemeMode;
  label: string;
  colors: AppThemeColors;
};

const lightThemeColors: AppThemeColors = {
  brand: {
    primary: "#17233B",
    gold: "#E2A72E",
    purple: "#7B3FF2",
    green: "#1FA463",
    blue: "#1B8EF3",
    red: "#C92A35",
    pink: "#EF6AA5",
  },
  neutral: {
    white: "#FFFFFF",
    black: "#060B16",
    gray50: "#F8FAFF",
    gray100: "#EFF3FA",
    gray200: "#E5EAF4",
    gray300: "#D4DBE8",
    gray400: "#AEB9CC",
    gray500: "#8A95A8",
    gray600: "#6B7280",
    gray700: "#4B5565",
    gray800: "#2C3444",
    gray900: "#17233B",
  },
  semantic: {
    success: "#22C55E",
    successLight: "#DCFCE7",
    warning: "#F59E0B",
    warningLight: "#FEF3C7",
    error: "#EF4444",
    errorLight: "#FEE2E2",
    info: "#3B82F6",
    infoLight: "#DBEAFE",
  },
  surface: {
    background: "#F8FAFF",
    card: "#FFFFFF",
    elevated: "#FFFFFF",
    border: "#E5EAF4",
    muted: "#EFF3FA",
    overlay: "rgba(255,255,255,0.92)",
    scrim: "rgba(6,11,22,0.30)",
  },
  text: {
    // Light-theme text tokens are tuned to WCAG AA (4.5:1) on background, card and muted surfaces;
    // themeContrast.test.ts fails if an edit breaks that. `disabled` is exempt from AA.
    primary: "#17233B",
    secondary: "#4B5565",
    muted: "#5B6577",
    inverse: "#FFFFFF",
    disabled: "#7C879B",
  },
  characters: {
    khota: "#C92A35",
    fahes: "#1B8EF3",
    kholasa: "#D6417F",
    rasheed: "#1FA463",
    sada: "#7B3FF2",
  },
};

const palette = stitchTokens.colors;
const darkThemeColors: AppThemeColors = {
  brand: {
    primary: palette.primary,
    gold: palette.primary,
    purple: palette.sada,
    green: palette.rasheed,
    blue: palette.fahes,
    red: palette.khota,
    pink: palette.kholasa,
  },
  neutral: {
    white: "#FFFFFF",
    black: "#050816",
    gray50: "#111827",
    gray100: palette.surfaceRaised,
    gray200: "#22304A",
    gray300: "#31405E",
    gray400: "#5B6B89",
    gray500: "#7F8DAA",
    gray600: "#A8B4CC",
    gray700: palette.onBackground,
    gray800: "#E5ECF5",
    gray900: palette.onBackground,
  },
  semantic: {
    success: palette.rasheed,
    successLight: "#123223",
    warning: palette.primary,
    warningLight: palette.primarySoft,
    error: palette.khota,
    errorLight: "#3A1419",
    info: palette.fahes,
    infoLight: "#12263F",
  },
  surface: {
    background: palette.background,
    card: palette.surfaceCard,
    elevated: palette.surfaceRaised,
    border: palette.border,
    muted: palette.surface,
    overlay: "rgba(20,26,44,0.94)",
    scrim: "rgba(2,6,23,0.62)",
  },
  text: {
    primary: palette.onBackground,
    secondary: palette.onBackground,
    muted: palette.muted,
    inverse: palette.background,
    disabled: "#64748B",
  },
  characters: {
    khota: palette.khota,
    fahes: palette.fahes,
    kholasa: palette.kholasa,
    rasheed: palette.rasheed,
    sada: palette.sada,
  },
};

const fireThemeColors: AppThemeColors = {
  brand: {
    primary: "#FF6B2C",
    gold: "#F5B642",
    purple: "#F97316",
    green: "#FDBA74",
    blue: "#FB923C",
    red: "#EF4444",
    pink: "#F59E0B",
  },
  neutral: {
    white: "#FFF7ED",
    black: "#140A06",
    gray50: "#25130D",
    gray100: "#2B160E",
    gray200: "#3A1D10",
    gray300: "#5C2B14",
    gray400: "#7C2D12",
    gray500: "#9A3412",
    gray600: "#FDBA74",
    gray700: "#FED7AA",
    gray800: "#FFEDD5",
    gray900: "#FFF7ED",
  },
  semantic: {
    success: "#34D399",
    successLight: "#14342A",
    warning: "#FBBF24",
    warningLight: "#41270A",
    error: "#FB7185",
    errorLight: "#43131B",
    info: "#FDBA74",
    infoLight: "#4A2410",
  },
  surface: {
    background: "#1A0F0A",
    card: "#2B160E",
    elevated: "#331A10",
    border: "#7C2D12",
    muted: "#25130D",
    overlay: "rgba(43,22,14,0.95)",
    scrim: "rgba(26,15,10,0.70)",
  },
  text: {
    primary: "#FFF7ED",
    secondary: "#FDBA74",
    muted: "#FED7AA",
    inverse: "#1A0F0A",
    disabled: "#C2410C",
  },
  // Character accents keep their canonical hue family in every theme
  // (kholasa pink, sada purple, khota red, fahes blue, rasheed green); the
  // fire theme uses the brighter dark-surface values like the dark theme.
  characters: {
    khota: "#F87171",
    fahes: "#60A5FA",
    kholasa: "#F9A8D4",
    rasheed: "#4ADE80",
    sada: "#B388FF",
  },
};

export const appThemes: Record<AppThemeMode, AppThemeDefinition> = {
  light: {
    mode: "light",
    label: "فاتح",
    colors: lightThemeColors,
  },
  dark: {
    mode: "dark",
    label: "ليلي",
    colors: darkThemeColors,
  },
  fire: {
    mode: "fire",
    label: "ناري",
    colors: fireThemeColors,
  },
};
