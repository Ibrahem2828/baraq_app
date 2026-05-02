const brand = {
  primary: "#17233B",
  gold: "#E2A72E",
  purple: "#7B3FF2",
  green: "#1FA463",
  blue: "#1B8EF3",
  red: "#C92A35",
  pink: "#EF6AA5",
} as const;

const neutral = {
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
} as const;

const semantic = {
  success: "#22C55E",
  successLight: "#DCFCE7",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  error: "#EF4444",
  errorLight: "#FEE2E2",
  info: "#3B82F6",
  infoLight: "#DBEAFE",
} as const;

const surface = {
  background: "#F8FAFF",
  card: "#FFFFFF",
  elevated: "#FFFFFF",
  border: "#E5EAF4",
  muted: "#EFF3FA",
} as const;

const text = {
  primary: neutral.gray900,
  secondary: neutral.gray600,
  muted: neutral.gray500,
  inverse: neutral.white,
  disabled: neutral.gray400,
} as const;

const characters = {
  khota: brand.red,
  fahes: brand.blue,
  kholasa: brand.pink,
  rasheed: brand.green,
  sada: brand.purple,
} as const;

export const colors = {
  brand,
  neutral,
  semantic,
  surface,
  text,
  characters,
} as const;

export const colorTokens = {
  "brand.primary": colors.brand.primary,
  "brand.gold": colors.brand.gold,
  "brand.purple": colors.brand.purple,
  "brand.green": colors.brand.green,
  "brand.blue": colors.brand.blue,
  "brand.red": colors.brand.red,
  "brand.pink": colors.brand.pink,
  "neutral.white": colors.neutral.white,
  "neutral.black": colors.neutral.black,
  "neutral.gray50": colors.neutral.gray50,
  "neutral.gray100": colors.neutral.gray100,
  "neutral.gray200": colors.neutral.gray200,
  "neutral.gray300": colors.neutral.gray300,
  "neutral.gray400": colors.neutral.gray400,
  "neutral.gray500": colors.neutral.gray500,
  "neutral.gray600": colors.neutral.gray600,
  "neutral.gray700": colors.neutral.gray700,
  "neutral.gray800": colors.neutral.gray800,
  "neutral.gray900": colors.neutral.gray900,
  "semantic.success": colors.semantic.success,
  "semantic.successLight": colors.semantic.successLight,
  "semantic.warning": colors.semantic.warning,
  "semantic.warningLight": colors.semantic.warningLight,
  "semantic.error": colors.semantic.error,
  "semantic.errorLight": colors.semantic.errorLight,
  "semantic.info": colors.semantic.info,
  "semantic.infoLight": colors.semantic.infoLight,
  "surface.background": colors.surface.background,
  "surface.card": colors.surface.card,
  "surface.elevated": colors.surface.elevated,
  "surface.border": colors.surface.border,
  "surface.muted": colors.surface.muted,
  "text.primary": colors.text.primary,
  "text.secondary": colors.text.secondary,
  "text.muted": colors.text.muted,
  "text.inverse": colors.text.inverse,
  "text.disabled": colors.text.disabled,
  "characters.khota": colors.characters.khota,
  "characters.fahes": colors.characters.fahes,
  "characters.kholasa": colors.characters.kholasa,
  "characters.rasheed": colors.characters.rasheed,
  "characters.sada": colors.characters.sada,
} as const;

export type ThemeColors = typeof colors;
export type ThemeColorPath = keyof typeof colorTokens;
export type ThemeColorValue = (typeof colorTokens)[ThemeColorPath];

export const isThemeColorPath = (value: string): value is ThemeColorPath => value in colorTokens;

export const resolveColor = (value: ThemeColorPath | string): string =>
  isThemeColorPath(value) ? colorTokens[value] : value;
