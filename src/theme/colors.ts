import { appThemes, type AppThemeColors } from "./themes";

export const colors = appThemes.light.colors;

export const buildColorTokens = (themeColors: AppThemeColors) =>
  ({
    "brand.primary": themeColors.brand.primary,
    "brand.gold": themeColors.brand.gold,
    "brand.purple": themeColors.brand.purple,
    "brand.green": themeColors.brand.green,
    "brand.blue": themeColors.brand.blue,
    "brand.red": themeColors.brand.red,
    "brand.pink": themeColors.brand.pink,
    "neutral.white": themeColors.neutral.white,
    "neutral.black": themeColors.neutral.black,
    "neutral.gray50": themeColors.neutral.gray50,
    "neutral.gray100": themeColors.neutral.gray100,
    "neutral.gray200": themeColors.neutral.gray200,
    "neutral.gray300": themeColors.neutral.gray300,
    "neutral.gray400": themeColors.neutral.gray400,
    "neutral.gray500": themeColors.neutral.gray500,
    "neutral.gray600": themeColors.neutral.gray600,
    "neutral.gray700": themeColors.neutral.gray700,
    "neutral.gray800": themeColors.neutral.gray800,
    "neutral.gray900": themeColors.neutral.gray900,
    "semantic.success": themeColors.semantic.success,
    "semantic.successLight": themeColors.semantic.successLight,
    "semantic.warning": themeColors.semantic.warning,
    "semantic.warningLight": themeColors.semantic.warningLight,
    "semantic.error": themeColors.semantic.error,
    "semantic.errorLight": themeColors.semantic.errorLight,
    "semantic.info": themeColors.semantic.info,
    "semantic.infoLight": themeColors.semantic.infoLight,
    "surface.background": themeColors.surface.background,
    "surface.card": themeColors.surface.card,
    "surface.elevated": themeColors.surface.elevated,
    "surface.border": themeColors.surface.border,
    "surface.muted": themeColors.surface.muted,
    "surface.overlay": themeColors.surface.overlay,
    "surface.scrim": themeColors.surface.scrim,
    "text.primary": themeColors.text.primary,
    "text.secondary": themeColors.text.secondary,
    "text.muted": themeColors.text.muted,
    "text.inverse": themeColors.text.inverse,
    "text.disabled": themeColors.text.disabled,
    "characters.khota": themeColors.characters.khota,
    "characters.fahes": themeColors.characters.fahes,
    "characters.kholasa": themeColors.characters.kholasa,
    "characters.rasheed": themeColors.characters.rasheed,
    "characters.sada": themeColors.characters.sada,
  }) as const;

export const colorTokens = buildColorTokens(colors);

export type ThemeColors = AppThemeColors;
export type ThemeColorPath = keyof typeof colorTokens;
export type ThemeColorValue = (typeof colorTokens)[ThemeColorPath];

export const isThemeColorPath = (value: string): value is ThemeColorPath => value in colorTokens;

export const resolveColor = (
  value: ThemeColorPath | string,
  themeColors: AppThemeColors = colors,
): string => {
  const tokens = buildColorTokens(themeColors);
  return isThemeColorPath(value) ? tokens[value] : value;
};

/**
 * Applies alpha transparency to a `#rrggbb` hex color, e.g. withOpacity("#17233B", 12) → "#17233B1F".
 * Use instead of ad-hoc string concatenation like `${hex}12` (which appends decimal digits, not a valid alpha channel).
 */
export const withOpacity = (hexColor: string, alphaPercent: number): string => {
  const clamped = Math.max(0, Math.min(100, alphaPercent));
  const alphaHex = Math.round((clamped / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hexColor}${alphaHex}`;
};
